-- ==============================================================================
-- EL CATADOR: Configuración global para productos/presentaciones con precio $0
-- Permite elegir desde CMS entre 'show_unavailable' ("No disponible") o 'hide'.
-- ==============================================================================

ALTER TABLE public.configuracion_tienda
  ADD COLUMN IF NOT EXISTS comportamiento_precio_cero TEXT NOT NULL DEFAULT 'show_unavailable'
  CHECK (comportamiento_precio_cero IN ('hide', 'show_unavailable'));

NOTIFY pgrst, 'reload schema';
