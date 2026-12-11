ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS slug text;

UPDATE public.properties
SET slug = COALESCE(
  NULLIF(
    trim(both '-' from regexp_replace(lower(COALESCE(title, '')), '[^a-z0-9]+', '-', 'g')),
    ''
  ),
  'property'
) || '-' || id::text
WHERE slug IS NULL OR btrim(slug) = '';

WITH duplicate_slugs AS (
  SELECT
    id,
    row_number() OVER (PARTITION BY slug ORDER BY id) AS duplicate_number
  FROM public.properties
)
UPDATE public.properties AS property
SET slug = COALESCE(
  NULLIF(
    trim(both '-' from regexp_replace(lower(COALESCE(property.title, '')), '[^a-z0-9]+', '-', 'g')),
    ''
  ),
  'property'
) || '-' || property.id::text
FROM duplicate_slugs
WHERE property.id = duplicate_slugs.id
  AND duplicate_slugs.duplicate_number > 1;

ALTER TABLE public.properties
  ALTER COLUMN slug SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS properties_slug_uidx
  ON public.properties (slug);

CREATE OR REPLACE FUNCTION public.set_property_slug()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  base_slug text;
BEGIN
  IF NEW.slug IS NULL OR btrim(NEW.slug) = '' THEN
    base_slug := trim(
      both '-' from regexp_replace(lower(COALESCE(NEW.title, '')), '[^a-z0-9]+', '-', 'g')
    );
    NEW.slug := COALESCE(NULLIF(base_slug, ''), 'property') || '-' || NEW.id::text;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_property_slug ON public.properties;
CREATE TRIGGER set_property_slug
  BEFORE INSERT OR UPDATE OF title ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.set_property_slug();

NOTIFY pgrst, 'reload schema';
