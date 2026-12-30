# AGENTS.md

Repository instructions for **Dani's Stills (`VISUAL ARCHIVE`)**, a personal photography portfolio and spatial archive built with **Next.js 16** (App Router), **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase** (PostgreSQL + Auth), **Cloudflare R2**, and **Cloudflare Workers AI**.

## Hard Rules

- **Package manager:** Always use `pnpm` and `pnpm dlx` (never `npm`, `npx`, or `yarn`).
- **UI primitives:** Use `@base-ui/react` (`shadcn` `base-nova` style) components in `src/components/ui/`. Load the `shadcn` skill before adding or modifying primitives. Never install or use Radix UI.
- **Image & AI protection:** Preserve `ProgressiveImage`, `ImageGuard`, `draggable={false}`, `X-Robots-Tag: noai, noimageai`, and TDM reservation metadata on all photography surfaces.
- **Scroll & motion:** Lenis controls root document scrolling (`lenis-provider.tsx`). Add `data-lenis-prevent="true"` to scrollable overlays/modals and honor `prefers-reduced-motion`.
- **Database view rule:** Whenever a migration adds or alters columns on `public.albums`, it **must** `DROP VIEW IF EXISTS public.albums_with_locations; CREATE VIEW public.albums_with_locations AS ...` in the same migration so PostgREST picks up the updated columns.
- **ISR revalidation:** Call `revalidateAlbumPaths(slug?)` (`src/app/actions/revalidate.ts`) after admin mutations affecting published albums or locations.
- **Secrets:** Never print, log, or commit `.env.local`.

## Commands

- `pnpm dev` — Start local Next.js dev server.
- `pnpm build` — Production build.
- `pnpm lint` — Run ESLint.
- `pnpm db:migrate` — Apply pending SQL migrations (`node supabase/run_migrations.js`).

## Repo Map

- **Public routes:**
  - `src/app/page.tsx` (`/`) — Exhibition showcase (featured albums, `revalidate = 3600`).
  - `src/app/destinations/page.tsx` (`/destinations`) — Spatial Index (`revalidate = 3600`).
  - `src/app/destinations/[slug]/page.tsx` (`/destinations/[slug]`) — Location exhibition (`revalidate = 3600`; 1-series locations redirect to `/album/[slug]`).
  - `src/app/album/[slug]/page.tsx` (`/album/[slug]`) — Series monograph (`revalidate = 86400`, `?preview` uses secret key).
  - `src/app/about/page.tsx`, `src/app/how-it-works/page.tsx`, `src/app/robots.ts`.
- **Admin & API:**
  - `src/app/limonada/page.tsx` — Authenticated admin dashboard (`src/components/admin/`).
  - `src/app/api/upload/route.ts` — Auth → EXIF (`exifr`) → Sharp WebP + quantized palette → R2 → Llama 3.2 Vision metadata → Supabase.
  - `src/app/api/albums/auto-fill/route.ts`, `src/app/api/albums/curate-layout/route.ts` — AI-assisted metadata & layout curation (`@cf/meta/llama-3.1-8b-instruct`).
  - `src/app/api/cron/keep-alive/route.ts` — Daily Supabase keep-alive ping (`vercel.json`).
  - `src/app/actions/revalidate.ts` — On-demand ISR purge (`revalidateAlbumPaths`).
- **Shared Exhibition Primitives:**
  - `src/components/footer.tsx`, `src/components/page-hero.tsx`, `src/components/archive-plate.tsx`, `src/components/darkroom.tsx`, `src/components/ui/viewfinder-brackets.tsx`.
  - `src/components/ui/progressive-image.tsx`, `src/components/ui/circular-carousel.tsx`, `src/components/ui/infinite-spiral.tsx`, `src/components/image-guard.tsx`, `src/components/lightbox.tsx`, `src/components/aperture-toggle.tsx`, `src/components/color-palette-pill.tsx`.
- **Data & Infra:**
  - `src/lib/locations.ts`, `src/lib/types.ts`, `src/lib/supabase.ts`, `src/lib/r2.ts`, `src/lib/color-utils.ts`, `src/lib/geocoding.ts`.
  - `supabase/migrations/` — Canonical database schema source of truth.

## Read On Demand

Load these files only when relevant to the current task:
- `DESIGN.md` — Before creating or modifying UI, styling, colors, or typography ("The Archival Darkroom").
- `PRODUCT.md` — Before changing routes, information architecture, or product scope.
- `ARCHITECTURE.md` — Before modifying database schema, media/AI pipelines, or ISR caching.
- `AI_PROTECTION_AND_SECURITY.md` — Before changing photo viewers, `robots.ts`, HTTP headers, or R2 config.
- `DECISIONS.md` — Before refactoring shared primitives or revisiting settled architectural/UX trade-offs.

## Maintenance

- Append a short dated entry to `DECISIONS.md` whenever a non-trivial architectural, product, or UX decision is made (supersede older entries rather than rewriting history).
- Keep the **Repo Map** above and `ARCHITECTURE.md` in sync when adding major routes, shared primitives, or tables.
