-- ==============================================================================
-- EL CATADOR: Endurecimiento de Seguridad (RLS Perfiles, Trigger Auth y Storage)
-- 1. Impide escalada de privilegios vía raw_user_meta_data en handle_new_user().
-- 2. Bloquea modificación directa de rol, suspensión y verificación desde clientes.
-- 3. Restringe subida en bucket 'chat-attachments' a pedidos del propietario/admin.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. HARDENING DE public.handle_new_user()
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_nombre TEXT;
  v_telefono TEXT;
  v_cedula_raw TEXT;
  v_cedula TEXT;
  v_direccion TEXT;
  v_confirmed BOOLEAN;
BEGIN
  v_nombre := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'nombre'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'nombre_completo'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
    split_part(NEW.email, '@', 1)
  );

  v_telefono := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'telefono'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'phone'), ''),
    ''
  );

  v_cedula_raw := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'cedula'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'cedula_rif'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'rif'), ''),
    ''
  );

  IF v_cedula_raw ~ '^[0-9]{6,10}$' THEN
    v_cedula := 'V-' || v_cedula_raw;
  ELSE
    v_cedula := upper(v_cedula_raw);
  END IF;

  v_direccion := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'direccion'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'address'), ''),
    ''
  );

  -- Seguridad Zero-Trust: todo registro público inicia estrictamente como 'cliente'
  -- y solo se marca correo_confirmado si Supabase Auth ya verificó el correo.
  v_confirmed := (NEW.email_confirmed_at IS NOT NULL);

  INSERT INTO public.perfiles (
    id,
    nombre,
    telefono,
    cedula,
    direccion,
    rol,
    correo_confirmado,
    created_at,
    updated_at
  ) VALUES (
    NEW.id,
    v_nombre,
    v_telefono,
    v_cedula,
    v_direccion,
    'cliente',
    v_confirmed,
    timezone('utc'::text, now()),
    timezone('utc'::text, now())
  )
  ON CONFLICT (id) DO UPDATE SET
    nombre = CASE WHEN public.perfiles.nombre = '' THEN EXCLUDED.nombre ELSE public.perfiles.nombre END,
    telefono = CASE WHEN EXCLUDED.telefono <> '' THEN EXCLUDED.telefono ELSE public.perfiles.telefono END,
    cedula = CASE WHEN EXCLUDED.cedula <> '' THEN EXCLUDED.cedula ELSE public.perfiles.cedula END,
    direccion = CASE WHEN EXCLUDED.direccion <> '' THEN EXCLUDED.direccion ELSE public.perfiles.direccion END,
    correo_confirmado = (public.perfiles.correo_confirmado OR EXCLUDED.correo_confirmado),
    updated_at = timezone('utc'::text, now());

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Error en handle_new_user para usuario %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$function$;

-- ------------------------------------------------------------------------------
-- 2. PROTECCIÓN DE COLUMNAS SENSIBLES EN public.perfiles
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_perfiles_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.rol IS DISTINCT FROM OLD.rol
     OR NEW.suspendido IS DISTINCT FROM OLD.suspendido
     OR NEW.motivo_suspension IS DISTINCT FROM OLD.motivo_suspension
     OR NEW.correo_confirmado IS DISTINCT FROM OLD.correo_confirmado
     OR NEW.token_confirmacion IS DISTINCT FROM OLD.token_confirmacion
     OR NEW.token_confirmacion_expira IS DISTINCT FROM OLD.token_confirmacion_expira THEN
    RAISE EXCEPTION 'Permisos insuficientes para modificar campos protegidos del perfil.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_perfiles_sensitive_columns ON public.perfiles;
CREATE TRIGGER trg_protect_perfiles_sensitive_columns
  BEFORE UPDATE ON public.perfiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_perfiles_sensitive_columns();

DROP POLICY IF EXISTS "Usuarios insertan su propio perfil" ON public.perfiles;
CREATE POLICY "Usuarios insertan su propio perfil"
  ON public.perfiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR auth.role() = 'service_role'
    OR (
      (SELECT auth.uid()) = id
      AND rol = 'cliente'
      AND suspendido = false
      AND correo_confirmado = false
      AND token_confirmacion IS NULL
      AND token_confirmacion_expira IS NULL
    )
  );

DROP POLICY IF EXISTS "Usuarios editan su propio perfil" ON public.perfiles;
CREATE POLICY "Usuarios editan su propio perfil"
  ON public.perfiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. ENDURECIMIENTO DE BUCKET 'chat-attachments' POR PEDIDO DEL PROPIETARIO
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Usuarios autenticados suben chat-attachments" ON storage.objects;
CREATE POLICY "Usuarios autenticados suben chat-attachments"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'chat-attachments'
    AND (
      public.is_admin()
      OR auth.role() = 'service_role'
      OR EXISTS (
        SELECT 1
        FROM public.pedidos p
        WHERE p.id::text = (storage.foldername(name))[1]
          AND (p.usuario_id = (SELECT auth.uid()) OR p.repartidor_id = (SELECT auth.uid()))
      )
    )
  );

NOTIFY pgrst, 'reload schema';
