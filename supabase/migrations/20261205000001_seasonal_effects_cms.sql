-- ============================================================================
-- EL CATADOR: Efectos Visuales de Temporada configurables vía CMS
-- (Navidad/Nieve, Carnavales, Halloween, Pascuas, San Valentín, Año Nuevo)
-- ============================================================================

ALTER TABLE public.configuracion_tienda
  ADD COLUMN IF NOT EXISTS efecto_temporada JSONB DEFAULT '{"active":false,"theme":"navidad","intensity":"normal"}'::jsonb;
