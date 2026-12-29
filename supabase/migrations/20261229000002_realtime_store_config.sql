-- Migration: Habilitar Supabase Realtime para configuracion_tienda (actualización instantánea de tasa BCV y config global)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'configuracion_tienda'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.configuracion_tienda;
  END IF;
END $$;
