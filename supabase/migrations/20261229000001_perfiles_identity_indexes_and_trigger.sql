-- Migration: Normalización de identidad en perfiles, índices rápidos y mejora en handle_new_user()

CREATE OR REPLACE FUNCTION public.normalize_cedula_key(raw_val TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  cleaned TEXT;
  first_char TEXT;
  digits TEXT;
BEGIN
  cleaned := regexp_replace(upper(COALESCE(raw_val, '')), '[^VEJPG0-9]', '', 'g');
  IF cleaned = '' THEN
    RETURN NULL;
  END IF;

  first_char := substr(cleaned, 1, 1);
  IF first_char IN ('V', 'E', 'J', 'P', 'G') THEN
    digits := regexp_replace(substr(cleaned, 2), '[^0-9]', '', 'g');
    IF digits = '' THEN
      RETURN NULL;
    END IF;
    RETURN first_char || digits;
  END IF;

  digits := regexp_replace(cleaned, '[^0-9]', '', 'g');
  IF digits = '' THEN
    RETURN NULL;
  END IF;
  RETURN 'V' || digits;
END;
$$;

CREATE OR REPLACE FUNCTION public.normalize_phone_key(raw_val TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  digits TEXT;
BEGIN
  digits := regexp_replace(COALESCE(raw_val, ''), '[^0-9]', '', 'g');
  IF length(digits) < 10 THEN
    RETURN NULL;
  END IF;
  RETURN right(digits, 10);
END;
$$;

CREATE INDEX IF NOT EXISTS idx_perfiles_cedula_key
  ON public.perfiles (public.normalize_cedula_key(cedula))
  WHERE cedula IS NOT NULL AND trim(cedula) <> '';

CREATE INDEX IF NOT EXISTS idx_perfiles_phone_key
  ON public.perfiles (public.normalize_phone_key(telefono))
  WHERE telefono IS NOT NULL AND trim(telefono) <> '';

-- Actualizar trigger handle_new_user para normalizar cédula y marcar correo_confirmado cuando venga verificado (ej. Google OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_nombre TEXT;
  v_telefono TEXT;
  v_cedula_raw TEXT;
  v_cedula TEXT;
  v_direccion TEXT;
  v_rol TEXT;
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

  v_rol := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'rol'), ''),
    'cliente'
  );

  v_confirmed := (NEW.email_confirmed_at IS NOT NULL) OR COALESCE((NEW.raw_user_meta_data->>'correo_confirmado')::boolean, false);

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
    v_rol,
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
