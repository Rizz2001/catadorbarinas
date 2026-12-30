-- ==============================================================================
-- EL CATADOR: Sistema de Despacho de Pilotos (Repartidores) y Tracking GPS en Vivo
-- 1. Agrega columnas de asignación y tiempos de ruta a public.pedidos.
-- 2. Crea public.repartidor_ubicaciones con Supabase Realtime para GPS en vivo.
-- 3. Configura RLS estricto para repartidores, admins y clientes.
-- 4. Enriquece trigger de mensajes automáticos con el nombre del piloto asignado.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. COLUMNAS E ÍNDICES EN PUBLIC.PEDIDOS
-- ------------------------------------------------------------------------------
ALTER TABLE public.pedidos
  ADD COLUMN IF NOT EXISTS repartidor_id UUID REFERENCES public.perfiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS requiere_piloto BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS asignado_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS en_camino_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS entregado_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_pedidos_repartidor_activo
  ON public.pedidos (repartidor_id)
  WHERE repartidor_id IS NOT NULL AND estado_pedido IN ('recibido', 'preparando', 'en_camino');

CREATE INDEX IF NOT EXISTS idx_pedidos_cola_pilotos
  ON public.pedidos (created_at DESC)
  WHERE requiere_piloto = true
    AND repartidor_id IS NULL
    AND tipo_entrega = 'delivery'
    AND estado_pedido IN ('recibido', 'preparando');

-- ------------------------------------------------------------------------------
-- 2. TABLA: public.repartidor_ubicaciones (Tracking GPS en Tiempo Real)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.repartidor_ubicaciones (
  repartidor_id UUID PRIMARY KEY REFERENCES public.perfiles(id) ON DELETE CASCADE,
  pedido_id UUID REFERENCES public.pedidos(id) ON DELETE SET NULL,
  latitud DOUBLE PRECISION NOT NULL,
  longitud DOUBLE PRECISION NOT NULL,
  precision_metros DOUBLE PRECISION,
  velocidad DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_repartidor_ubicaciones_pedido
  ON public.repartidor_ubicaciones (pedido_id)
  WHERE pedido_id IS NOT NULL;

ALTER TABLE public.repartidor_ubicaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repartidor_ubicaciones REPLICA IDENTITY FULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.repartidor_ubicaciones TO authenticated;
GRANT ALL ON public.repartidor_ubicaciones TO service_role;

-- ------------------------------------------------------------------------------
-- 3. FUNCIÓN AUXILIAR Y POLÍTICAS RLS PARA REPARTIDORES
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_repartidor()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.perfiles
    WHERE id = (SELECT auth.uid())
      AND rol = 'repartidor'
      AND COALESCE(suspendido, false) = false
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_repartidor() TO authenticated, service_role;

-- Lectura de pedidos para repartidores (Realtime + consultas)
DROP POLICY IF EXISTS "Repartidores ven bolsa disponible y sus pedidos asignados" ON public.pedidos;
CREATE POLICY "Repartidores ven bolsa disponible y sus pedidos asignados"
  ON public.pedidos
  FOR SELECT
  TO authenticated
  USING (
    public.is_repartidor()
    AND (
      repartidor_id = (SELECT auth.uid())
      OR (
        requiere_piloto = true
        AND repartidor_id IS NULL
        AND tipo_entrega = 'delivery'
        AND estado_pedido IN ('recibido', 'preparando')
      )
    )
  );

-- Lectura de items para repartidores
DROP POLICY IF EXISTS "Repartidores ven items de pedidos visibles" ON public.pedido_items;
CREATE POLICY "Repartidores ven items de pedidos visibles"
  ON public.pedido_items
  FOR SELECT
  TO authenticated
  USING (
    public.is_repartidor()
    AND EXISTS (
      SELECT 1
      FROM public.pedidos p
      WHERE p.id = pedido_items.pedido_id
        AND (
          p.repartidor_id = (SELECT auth.uid())
          OR (
            p.requiere_piloto = true
            AND p.repartidor_id IS NULL
            AND p.tipo_entrega = 'delivery'
            AND p.estado_pedido IN ('recibido', 'preparando')
          )
        )
    )
  );

-- Políticas de ubicación GPS en tiempo real
DROP POLICY IF EXISTS "Repartidores gestionan su propia ubicacion" ON public.repartidor_ubicaciones;
CREATE POLICY "Repartidores gestionan su propia ubicacion"
  ON public.repartidor_ubicaciones
  FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor())
  WITH CHECK ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor());

DROP POLICY IF EXISTS "Admins ven todas las ubicaciones de pilotos" ON public.repartidor_ubicaciones;
CREATE POLICY "Admins ven todas las ubicaciones de pilotos"
  ON public.repartidor_ubicaciones
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Clientes ven ubicacion de su piloto en ruta" ON public.repartidor_ubicaciones;
CREATE POLICY "Clientes ven ubicacion de su piloto en ruta"
  ON public.repartidor_ubicaciones
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pedidos p
      WHERE p.repartidor_id = repartidor_ubicaciones.repartidor_id
        AND p.usuario_id = (SELECT auth.uid())
        AND p.tipo_entrega = 'delivery'
        AND p.estado_pedido IN ('preparando', 'en_camino')
    )
  );

-- ------------------------------------------------------------------------------
-- 4. PUBLICACIÓN REALTIME PARA REPARTIDOR_UBICACIONES
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'repartidor_ubicaciones'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.repartidor_ubicaciones;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 5. TRIGGER DE MENSAJES DE ESTADO ENRIQUECIDO CON PILOTO
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_on_pedido_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mensaje TEXT := NULL;
  v_tipo TEXT := 'evento_estado';
  v_piloto_nombre TEXT := NULL;
BEGIN
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO public.pedido_mensajes (
      pedido_id,
      remitente_rol,
      remitente_nombre,
      mensaje,
      tipo_mensaje
    ) VALUES (
      NEW.id,
      'sistema',
      'Gran Catador Bot',
      '¡Hola! Hemos recibido tu pedido #' || NEW.numero_orden || '. Un administrador de Gran Catador está verificando tu orden en este momento por esta vía.',
      'evento_estado'
    );
    RETURN NEW;
  END IF;

  IF (NEW.repartidor_id IS NOT NULL) THEN
    SELECT nombre INTO v_piloto_nombre
    FROM public.perfiles
    WHERE id = NEW.repartidor_id;
  END IF;

  -- Notificación cuando un piloto toma o recibe la asignación del pedido
  IF (TG_OP = 'UPDATE' AND OLD.repartidor_id IS NULL AND NEW.repartidor_id IS NOT NULL) THEN
    INSERT INTO public.pedido_mensajes (
      pedido_id,
      remitente_rol,
      remitente_nombre,
      mensaje,
      tipo_mensaje
    ) VALUES (
      NEW.id,
      'sistema',
      'Gran Catador Bot',
      '🏍️ El piloto ' || COALESCE(v_piloto_nombre, 'asignado') || ' tomó tu pedido y se prepara para salir.',
      'evento_estado'
    );
  END IF;

  -- Cambio de estado del pedido
  IF (TG_OP = 'UPDATE' AND OLD.estado_pedido IS DISTINCT FROM NEW.estado_pedido) THEN
    IF (NEW.estado_pedido = 'preparando') THEN
      v_mensaje := '📦 Tu pedido está siendo preparado con cuidado en nuestro Bodegón (Depósito 01).';
    ELSIF (NEW.estado_pedido = 'en_camino') THEN
      IF (v_piloto_nombre IS NOT NULL) THEN
        v_mensaje := '🛵 ¡Tu pedido va en camino! El piloto ' || v_piloto_nombre || ' ya salió hacia tu ubicación en Barinas.';
      ELSE
        v_mensaje := '🛵 ¡Tu pedido va en camino! Nuestro repartidor ya salió hacia tu dirección en Barinas.';
      END IF;
    ELSIF (NEW.estado_pedido = 'entregado') THEN
      v_mensaje := '🎉 Pedido entregado con éxito. ¡Muchas gracias por comprar en EL CATADOR.!';
    ELSIF (NEW.estado_pedido = 'cancelado') THEN
      v_mensaje := '❌ El pedido ha sido cancelado. Puedes escribirnos aquí ante cualquier duda.';
    END IF;

    IF v_mensaje IS NOT NULL THEN
      INSERT INTO public.pedido_mensajes (
        pedido_id,
        remitente_rol,
        remitente_nombre,
        mensaje,
        tipo_mensaje
      ) VALUES (
        NEW.id,
        'sistema',
        'Gran Catador Bot',
        v_mensaje,
        v_tipo
      );
    END IF;
  END IF;

  -- Cambio de estado de pago
  IF (TG_OP = 'UPDATE' AND OLD.estado_pago IS DISTINCT FROM NEW.estado_pago) THEN
    IF (NEW.estado_pago = 'verificado') THEN
      INSERT INTO public.pedido_mensajes (
        pedido_id,
        remitente_rol,
        remitente_nombre,
        mensaje,
        tipo_mensaje
      ) VALUES (
        NEW.id,
        'sistema',
        'Gran Catador Bot',
        '✅ Tu pago ha sido verificado con éxito por administración. Avanzando orden.',
        'evento_estado'
      );
    ELSIF (NEW.estado_pago = 'rechazado') THEN
      INSERT INTO public.pedido_mensajes (
        pedido_id,
        remitente_rol,
        remitente_nombre,
        mensaje,
        tipo_mensaje
      ) VALUES (
        NEW.id,
        'sistema',
        'Gran Catador Bot',
        '⚠️ Hubo un detalle verificando tu comprobante de pago. Por favor escríbenos o adjunta una captura legible por aquí.',
        'solicitud_pago'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_pedido_status_change ON public.pedidos;
CREATE TRIGGER trg_pedido_status_change
  AFTER INSERT OR UPDATE OF estado_pedido, estado_pago, repartidor_id
  ON public.pedidos
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_on_pedido_status_change();

NOTIFY pgrst, 'reload schema';
