# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

Dani's Stills is a personal photography portfolio and archival visual journal by Daniel García, showcasing curated photographic series organized as editorial monographs and a hierarchical spatial archive.

## Operating Context

- Single photographer/author curates and publishes albums via an authenticated admin dashboard (`/limonada`).
- Content is stored in Supabase (albums, photos, EXIF metadata, extracted color palettes, and a hierarchical `locations` tree with slugs, ISO codes, and GPS coordinates) and served via Next.js App Router with Cloudflare R2 media delivery.

## Capabilities and Constraints

- **Site architecture:**
  - `/` (Exhibition): Curated showcase displaying **featured** albums only (`is_featured = true`, fallback limit 6).
  - `/destinations` (Spatial Index): Primary geographic entry point and complete archive index.
  - `/destinations/[slug]` (Location Exhibition): Dedicated exhibition page (hero, 3D carousel, sub-locations index, published series grid) for any public location node (`continent`, `country`, `region`, `island`, `city`, `spot` — excluding `sub-region`) with **≥ 2 published series**. Locations with exactly 1 published series redirect directly to `/album/[slug]`.
  - `/album/[slug]` (Series Monograph): Full individual photography series viewer and lightbox.
  - `/how-it-works` and `/about`: Technical colophon and photographer biography.
- **Image protection & AI opt-out:** All gallery imagery must preserve anti-drag/protection (`ProgressiveImage`, `ImageGuard`) and `noai` / `noimageai` / TDM reservation policies.
- **UI library constraint:** `@base-ui/react` (`shadcn` `base-nova`) with `pnpm` (no Radix UI, no `npx`).

## Brand Commitments

- Brand name: **Dani's Stills** (`VISUAL ARCHIVE`) by Daniel García.
- Visual design system is documented separately in `DESIGN.md` ("The Archival Darkroom").

## Evidence on Hand

- **Live archive geographic distribution (confirmed):** Most published photography is concentrated in **Europe** — including Spain, Ireland, UK, Norway, Montenegro, France, Germany, Switzerland, and others. Outside Europe, only select **Canada** and **UAE** albums exist so far.
- **Design implication of geographic spread:** Spatial navigation and layouts must feel balanced and intentional under a Europe-heavy distribution (avoiding sparse global-only views that crowd Europe into one corner while leaving other continents nearly empty).
- Real photography metadata available on published records: EXIF specs, quantized color palettes, GPS coordinates, and hierarchical location paths.

## Open Decisions

- `/destinations` redesign locked to **Option B + Pure 3A (Editorial Place-First Atlas)** — countries and regional archives lead; multi-series places route to `/destinations/[slug]` with inline sub-location links, and single-series places route directly to `/album/[slug]`.
- A dedicated `/albums` (or `/series`) chronological archive page is planned separately in the future (not yet implemented).
