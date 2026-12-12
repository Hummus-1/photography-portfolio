-- 1. Add slug column to public.locations
ALTER TABLE public.locations
ADD COLUMN IF NOT EXISTS slug text;

-- 2. Pure SQL location slugifier (Latin accent folding + kebab-case)
CREATE OR REPLACE FUNCTION public.slugify_location(input_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT COALESCE(
    NULLIF(
      trim(both '-' FROM
        regexp_replace(
          translate(
            replace(
              replace(
                replace(lower(COALESCE(input_text, '')), 'æ', 'ae'),
                'ß', 'ss'
              ),
              'þ', 'th'
            ),
            'áàäâãåāéèëêēíìïîīóòöôõøōúùüûūñçýÿžšđðłćźż',
            'aaaaaaaeeeeeiiiiiooooooouuuuuncyyzsddlczz'
          ),
          '[^a-z0-9]+',
          '-',
          'g'
        )
      ),
      ''
    ),
    'location'
  );
$$;

-- 3. Backfill slugs deterministically (higher-level places claim base slugs first)
DO $$
DECLARE
  rec RECORD;
  base_slug text;
  candidate_slug text;
  suffix int;
BEGIN
  FOR rec IN
    SELECT id, name, slug
    FROM public.locations
    WHERE slug IS NULL OR btrim(slug) = ''
    ORDER BY
      CASE type
        WHEN 'continent' THEN 1
        WHEN 'country' THEN 2
        WHEN 'sub-region' THEN 3
        WHEN 'region' THEN 4
        WHEN 'island' THEN 5
        WHEN 'city' THEN 6
        ELSE 7
      END,
      created_at ASC,
      id ASC
  LOOP
    base_slug := public.slugify_location(rec.name);
    candidate_slug := base_slug;
    suffix := 2;

    WHILE EXISTS (
      SELECT 1 FROM public.locations
      WHERE slug = candidate_slug AND id <> rec.id
    ) LOOP
      candidate_slug := base_slug || '-' || suffix;
      suffix := suffix + 1;
    END LOOP;

    UPDATE public.locations
    SET slug = candidate_slug
    WHERE id = rec.id;
  END LOOP;
END $$;

-- 4. Enforce NOT NULL and unique B-tree index for fast slug lookups
ALTER TABLE public.locations
ALTER COLUMN slug SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS locations_slug_unique_idx
ON public.locations (slug);

-- 5. Auto-assign unique slug on insert/update
CREATE OR REPLACE FUNCTION public.ensure_location_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  base_slug text;
  candidate_slug text;
  suffix int;
BEGIN
  IF NEW.slug IS NULL OR btrim(NEW.slug) = '' THEN
    base_slug := public.slugify_location(NEW.name);
  ELSE
    base_slug := public.slugify_location(NEW.slug);
  END IF;

  candidate_slug := base_slug;
  suffix := 2;

  WHILE EXISTS (
    SELECT 1 FROM public.locations
    WHERE slug = candidate_slug
      AND (NEW.id IS NULL OR id <> NEW.id)
  ) LOOP
    candidate_slug := base_slug || '-' || suffix;
    suffix := suffix + 1;
  END LOOP;

  NEW.slug := candidate_slug;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_locations_ensure_slug ON public.locations;

CREATE TRIGGER trg_locations_ensure_slug
BEFORE INSERT OR UPDATE OF name, slug
ON public.locations
FOR EACH ROW
EXECUTE FUNCTION public.ensure_location_slug();

-- 6. Update get_location_path to include slug and iso_code alongside lat/lng
CREATE OR REPLACE FUNCTION public.get_location_path(loc_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_path jsonb;
BEGIN
  IF loc_id IS NULL THEN
    RETURN NULL;
  END IF;

  WITH RECURSIVE location_hierarchy AS (
    SELECT id, name, slug, type, parent_id, iso_code, lat, lng, 1 AS depth
    FROM public.locations
    WHERE id = loc_id

    UNION ALL

    SELECT l.id, l.name, l.slug, l.type, l.parent_id, l.iso_code, l.lat, l.lng, lh.depth + 1
    FROM public.locations l
    INNER JOIN location_hierarchy lh ON l.id = lh.parent_id
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', id,
      'name', name,
      'slug', slug,
      'type', type,
      'iso_code', iso_code,
      'lat', lat,
      'lng', lng
    )
    ORDER BY depth DESC
  )
  INTO v_path
  FROM location_hierarchy;

  RETURN v_path;
END;
$$;

-- 7. Recursive descendant IDs helper for rolling up albums under parent locations
CREATE OR REPLACE FUNCTION public.get_location_descendant_ids(root_id uuid)
RETURNS TABLE (id uuid)
LANGUAGE sql
STABLE
AS $$
  WITH RECURSIVE tree AS (
    SELECT l.id
    FROM public.locations l
    WHERE l.id = root_id

    UNION ALL

    SELECT child.id
    FROM public.locations child
    INNER JOIN tree t ON child.parent_id = t.id
  )
  SELECT tree.id FROM tree;
$$;
