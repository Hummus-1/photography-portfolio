# Project Architecture & Database Schemas

This document summarizes the runtime architecture, Supabase database model, ISR caching strategy, and media/AI pipelines for **Dani's Stills** (Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4).

---

## Architecture Overview

```mermaid
graph TD
    Visitor([Blog Visitor]) -->|1. Cached ISR Pages| NextJS[Next.js 16 App Router]
    Admin([You / Admin via /limonada]) -->|2. Auth & Mutations| NextJS
    NextJS -->|3. EXIF + Sharp WebP + Palette| NextJS
    NextJS -->|4. Upload WebP Derivatives| R2[Cloudflare R2 Storage]
    NextJS -->|5. Vision Tagging & Curation| CF_AI[Cloudflare Workers AI]
    NextJS -->|6. Persist & Query| Supabase[(Supabase PostgreSQL)]
    NextJS -->|7. Verify Session / JWT| SupabaseAuth[Supabase Auth]
    Admin -->|8. Purge ISR Cache| Revalidate[revalidateAlbumPaths]
    Cron[Vercel Cron 0 4 * * *] -->|Daily Ping| KeepAlive[/api/cron/keep-alive]
    KeepAlive --> Supabase
```

---

## Database Schema (Supabase PostgreSQL)

> **Source of Truth:** `supabase/migrations/` is the canonical schema definition. Apply migrations via `pnpm db:migrate` (`node supabase/run_migrations.js`) rather than copying SQL from docs.

### Core Tables

- **`public.locations`** — Self-referential geographic hierarchy (`continent` → `sub-region` → `country` → `region` | `island` | `city` | `spot`):
  - `id` (`uuid` PK), `name` (`text`), `slug` (`text` NOT NULL, unique index `locations_slug_unique_idx`), `type` (`text`), `parent_id` (`uuid` FK → `locations.id`, unique `(name, parent_id)`), `iso_code`, `alpha_3`, `lat` (`numeric(9,6)`), `lng` (`numeric(9,6)`), `created_at`.
  - Check constraint ensures non-continents have a `parent_id` and continents have `parent_id IS NULL`.
- **`public.albums`** — Photography series / monographs:
  - `id` (`uuid` PK), `title`, `slug` (unique), `description`, `location` (legacy flat text), `location_id` (`uuid` FK → `locations.id`), `date` (nullable `date`), `cover_image_url`, `cover_color_palette` (`text[]`), `custom_hero_color` (`text`), `is_published` (`boolean`), `is_featured` (`boolean`), trigger-maintained `tags` (`text[]`) and `score` (`numeric(4,2)`), `created_at`.
- **`public.photos`** — Individual frames within an album:
  - `id` (`uuid` PK), `album_id` (`uuid` FK → `albums.id` ON DELETE CASCADE), `url`, `thumbnail_url`, `location`, `width`, `height`, `aspect_ratio` (`numeric(4,2)`), `sort_order` (`integer`), `tags` (`text[]`), `color_palette` (`text[]`), `exif` (`jsonb`), `score` (`numeric(4,2)`), `description` (`text`), `group_id` (`text`), `grid_layout` (`jsonb`), `created_at`.

### Views, Functions & Triggers

- **`public.albums_with_locations` (View):** Selects `albums.*` plus `get_location_path(location_id) AS location_path`.
  - **Important:** PostgreSQL expands `a.*` at view-creation time. Any migration adding/altering columns on `public.albums` must drop and recreate `public.albums_with_locations` in the same migration so PostgREST sees the new columns.
- **`public.get_location_path(loc_id uuid)`:** Recursive CTE returning `jsonb` ordered root → leaf (`id`, `name`, `slug`, `type`, `iso_code`, `lat`, `lng`).
- **`public.get_location_descendant_ids(root_id uuid)`:** Recursive CTE returning descendant location IDs for rolling up albums under parent places.
- **`public.slugify_location` & `trg_locations_ensure_slug`:** Deterministically generates unique, accent-folded kebab-case slugs on insert/update.
- **`trigger_update_album_tags` & `trigger_update_album_score`:** Maintain `albums.tags` (tags appearing in ≥ 50% of photos, min 2 when multi-photo) and `albums.score` (mean non-null photo score) on `photos` writes.

### Row Level Security (RLS)

- **Public (`anon`):** Read-only access to `locations`, `albums` where `is_published = true`, and `photos` belonging to published albums.
- **Admin (`authenticated` / service role):** Full CRUD across `albums`, `photos`, and `locations`.

---

## Rendering, ISR & Revalidation

| Route | Strategy | Revalidate | Notes |
| :--- | :--- | :--- | :--- |
| `/` (`src/app/page.tsx`) | ISR | `3600s` | Featured published albums (`is_featured = true`, fallback limit 6) |
| `/destinations` (`src/app/destinations/page.tsx`) | ISR | `3600s` | Place-first Spatial Index (`src/lib/locations.ts`) |
| `/destinations/[slug]` (`src/app/destinations/[slug]/page.tsx`) | ISR + SSG | `3600s` | `generateStaticParams` via `getActiveLocationSlugs()`; 1-series places redirect to `/album/[slug]` |
| `/album/[slug]` (`src/app/album/[slug]/page.tsx`) | ISR + SSG | `86400s` | `generateStaticParams` for published albums; `?preview` reads via secret key |
| `/limonada` (`src/app/limonada/page.tsx`) | Client Admin | — | Calls `revalidateAlbumPaths(slug?)` (`src/app/actions/revalidate.ts`) to purge `/`, `/destinations` (`layout`), and `/album/[slug]` |
| `/api/cron/keep-alive` (`vercel.json`) | Dynamic (`0 4 * * *`) | `0` | Queries 1 row from `albums` daily to prevent Supabase inactivity pausing |

---

## Media Upload & AI Pipelines

### 1. Photo Upload (`POST /api/upload`)
1. **Auth Check:** Validates Bearer JWT against Supabase Auth (`supabaseAdmin.auth.getUser(token)`).
2. **EXIF Extraction:** Prefers `clientExif` extracted pre-compression; falls back to `exifr` server-side (camera, lens, ISO, aperture, shutter, focal length, date, GPS).
3. **Dimensions & Color Palette:** Uses `sharp` to read `width`/`height`/`aspect_ratio` and sample a `64x64` raw buffer into `extractQuantizedPalette` (`src/lib/color-utils.ts`) for 5 dominant hex colors.
4. **WebP Compression & R2 Upload:**
   - Main image: max `2048x2048` (`fit: "inside"`, `withoutEnlargement: true`), WebP quality `80` → `albums/<albumId>/<uuid>-main.webp`.
   - Timeline thumbnail: max `300x300`, WebP quality `75` → `albums/<albumId>/<uuid>-thumb.webp`.
   - Uploaded to Cloudflare R2 via `@aws-sdk/client-s3` (`src/lib/r2.ts`).
5. **AI Vision Tagging & Scoring:** Resizes to max `1024x1024` JPEG and calls Cloudflare Workers AI `@cf/meta/llama-3.2-11b-vision-instruct` in JSON mode (`response_format: { type: "json_object" }`) to extract `description`, `tags` (10 lowercase keywords), and quality `score` (0–10).
6. **Rule-Based Tags & DB Insert:** Appends time-of-day (`night` / `night photography` when shot between `20:00` and `06:00`), year, and `Sony` camera tags (capped at 10 total), then inserts into `public.photos`.

### 2. Album Curation Helpers
- `POST /api/albums/auto-fill` — Authenticated endpoint using `@cf/meta/llama-3.1-8b-instruct` to generate album metadata/slug suggestions from photo tags and descriptions.
- `POST /api/albums/curate-layout` — Authenticated endpoint using `@cf/meta/llama-3.1-8b-instruct` (plus rhythm/color scoring) to group and sequence photos (`group_id`, `sort_order`).

---

## Environment Variables

See `.env.local.example` for exact variable names:
- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
- **Cloudflare R2:** `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `NEXT_PUBLIC_R2_PUBLIC_URL`
- **Cloudflare Workers AI:** `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`
- **Optional Cron / Integrations:** `CRON_SECRET` (checked by `/api/cron/keep-alive` when set), `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN`
