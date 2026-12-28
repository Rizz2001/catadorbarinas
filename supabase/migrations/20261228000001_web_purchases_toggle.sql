-- ============================================================================
-- MIGRACIÓN: Interruptor Maestro de Compras Web desde CMS (Solo Administradores)
-- Permite activar o pausar compras en línea desde /admin/configuracion
-- ============================================================================

ALTER TABLE public.configuracion_tienda
  ADD COLUMN IF NOT EXISTS compras_web_activas BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS compras_pausadas_mensaje TEXT;

UPDATE public.configuracion_tienda
SET compras_web_activas = COALESCE(compras_web_activas, true)
WHERE id = 'general';
