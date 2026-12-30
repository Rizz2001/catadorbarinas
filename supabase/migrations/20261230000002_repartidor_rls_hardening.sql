-- ==============================================================================
-- EL CATADOR: Endurecimiento RLS y permisos RPC para despacho de pilotos
-- 1. Consolida políticas SELECT en repartidor_ubicaciones en una sola política.
-- 2. Revoca EXECUTE público/anon en is_repartidor() y fn_on_pedido_status_change().
-- ==============================================================================

REVOKE ALL ON FUNCTION public.is_repartidor() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_repartidor() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_repartidor() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.fn_on_pedido_status_change() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.fn_on_pedido_status_change() FROM anon, authenticated;

DROP POLICY IF EXISTS "Repartidores gestionan su propia ubicacion" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Admins ven todas las ubicaciones de pilotos" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Clientes ven ubicacion de su piloto en ruta" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Lectura autorizada de ubicaciones de pilotos" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Repartidores insertan su propia ubicacion" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Repartidores actualizan su propia ubicacion" ON public.repartidor_ubicaciones;
DROP POLICY IF EXISTS "Repartidores eliminan su propia ubicacion" ON public.repartidor_ubicaciones;

CREATE POLICY "Lectura autorizada de ubicaciones de pilotos"
  ON public.repartidor_ubicaciones
  FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor())
    OR EXISTS (
      SELECT 1
      FROM public.pedidos p
      WHERE p.repartidor_id = repartidor_ubicaciones.repartidor_id
        AND p.usuario_id = (SELECT auth.uid())
        AND p.tipo_entrega = 'delivery'
        AND p.estado_pedido IN ('preparando', 'en_camino')
    )
  );

CREATE POLICY "Repartidores insertan su propia ubicacion"
  ON public.repartidor_ubicaciones
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor());

CREATE POLICY "Repartidores actualizan su propia ubicacion"
  ON public.repartidor_ubicaciones
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor())
  WITH CHECK ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor());

CREATE POLICY "Repartidores eliminan su propia ubicacion"
  ON public.repartidor_ubicaciones
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = repartidor_id AND public.is_repartidor());

NOTIFY pgrst, 'reload schema';
