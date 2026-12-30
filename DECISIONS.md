# Decision Log

Append-only log of settled architectural, product, and UX decisions for **Dani's Stills**.
When reversing or changing an earlier decision, append a new dated entry noting which entry it supersedes rather than silently editing history.

Format:
```markdown
### YYYY-MM-DD — Short Title
- **Decision:** What was chosen.
- **Why:** Constraints, trade-offs, and rejected alternatives.
- **Files:** Key paths affected.
```

---

### 2026-12-12 — Spatial Index Place-First Atlas & Single-Series Redirect
- **Decision:** Lock `/destinations` to Option B + Pure 3A (Editorial Place-First Atlas), where countries and regional archives lead. Public location nodes (`continent`, `country`, `region`, `island`, `city`, `spot` — excluding `sub-region`) with ≥ 2 published series render `/destinations/[slug]`, while locations with exactly 1 published series redirect directly to `/album/[slug]`.
- **Why:** The live archive is heavily Europe-centric with sparse coverage elsewhere; global-only world maps crowd Europe into one corner while leaving other continents empty. Redirecting 1-series places avoids thin intermediate pages.
- **Files:** `PRODUCT.md`, `src/app/destinations/page.tsx`, `src/components/destinations/spatial-index-client.tsx`, `src/app/destinations/[slug]/page.tsx`, `src/lib/locations.ts`

### 2026-12-12 — Unified Exhibition Primitives (PageHero, ArchivePlate, Darkroom)
- **Decision:** Extract shared `PageHero`, `ArchivePlate`, `darkroom.tsx`, and `ViewfinderBrackets` primitives used consistently across Home, Spatial Index, and Location exhibition views.
- **Why:** Prevents typography, safelight bloom, framing, and hover-reticle drift across exhibition routes.
- **Files:** `src/components/page-hero.tsx`, `src/components/archive-plate.tsx`, `src/components/darkroom.tsx`, `src/components/ui/viewfinder-brackets.tsx`, `src/components/hero.tsx`, `src/components/home/home-collections.tsx`, `src/components/destinations/spatial-index-client.tsx`, `src/components/destinations/location-page-client.tsx`

### 2026-12-12 — Mobile Chromium 3D Carousel Safeguards & 640px Card Images
- **Decision:** Serve Next.js optimized 640px images for destination carousel cards and keep explicit anti-Z-fighting / strip-tearing CSS & 3D transform safeguards for mobile Chromium.
- **Why:** High-resolution originals bloated `/destinations/[slug]` payloads and triggered mobile Chromium 3D compositing artifacts (tile slicing and Z-fighting).
- **Files:** `src/components/ui/circular-carousel.tsx`, `src/components/ui/circular-carousel.css`, `src/components/destinations/location-page-client.tsx`, `src/app/globals.css`, `src/lib/locations.ts`

### 2026-12-12 — Hierarchical Locations Tree with Auto-Slugs & Recursive Rollups
- **Decision:** Model locations as a self-referential `public.locations` hierarchy (`continent` → `sub-region` → `country` → `region`/`island`/`city`/`spot`) with deterministic DB-enforced unique slugs (`slugify_location` + `trg_locations_ensure_slug`), `get_location_path(uuid)`, `get_location_descendant_ids(uuid)`, and the `albums_with_locations` view.
- **Why:** Allows roll-up queries across arbitrary nesting levels without duplicating location strings on albums. Requires dropping and recreating `albums_with_locations` whenever `public.albums` columns change.
- **Files:** `supabase/migrations/20260706203100_locations.sql`, `supabase/migrations/20260727211500_location_lat_lng.sql`, `supabase/migrations/20260803220500_ensure_album_columns.sql`, `supabase/migrations/20261212160000_location_slugs.sql`, `src/lib/locations.ts`

### 2026-12-12 — "The Archival Darkroom" Design System & @base-ui/react
- **Decision:** Anchor the visual system in Archival Matte (`#faf8f5`) / Obsidian Darkroom (`#0c0d0e`) polarity (never pure `#ffffff`/`#000000`) with `Playfair Display` + `Geist` + `Geist Mono`, flat tonal layering, and `shadcn` `base-nova` built on `@base-ui/react` with `pnpm dlx`.
- **Why:** Keeps photography as the protagonist without SaaS chrome and standardizes accessible primitives without Radix UI dependency conflicts.
- **Files:** `DESIGN.md`, `components.json`, `src/components/ui/`, `src/app/globals.css`

### 2026-12-12 — ISR Caching, On-Demand Revalidation & Keep-Alive Cron
- **Decision:** Use static ISR (`3600s` on `/`, `/destinations`, `/destinations/[slug]`; `86400s` on `/album/[slug]`) paired with `revalidateAlbumPaths` triggered from `/limonada` admin mutations, plus a daily Vercel Cron (`0 4 * * *`) pinging `/api/cron/keep-alive`.
- **Why:** Delivers fast cached reads for visitors while updating instantly on admin edits, and prevents Supabase free-tier project pausing from inactivity.
- **Files:** `src/app/page.tsx`, `src/app/destinations/page.tsx`, `src/app/destinations/[slug]/page.tsx`, `src/app/album/[slug]/page.tsx`, `src/app/actions/revalidate.ts`, `src/app/limonada/page.tsx`, `vercel.json`, `src/app/api/cron/keep-alive/route.ts`

### 2026-12-12 — Defense-in-Depth Image & Anti-AI Protection
- **Decision:** Maintain layered protocol, header, client, and asset protections (`robots.ts`, `X-Robots-Tag: noai, noimageai`, W3C/EU TDM meta tags, `ImageGuard`, `ProgressiveImage`, WebP max-2048px derivatives). Automated GPU adversarial cloaking (Glaze/Nightshade via Modal) remains deferred.
- **Why:** Maximizes deterrence across compliant crawlers and casual scraping without adding GPU inference cost or latency to uploads.
- **Files:** `AI_PROTECTION_AND_SECURITY.md`, `src/app/robots.ts`, `next.config.ts`, `src/app/layout.tsx`, `src/components/image-guard.tsx`, `src/components/ui/progressive-image.tsx`

### 2026-12-28 — InfiniteSpiral Hero Showcase & Home Archival Polish
- **Decision:** Replace `ExpeditionRadarHero` on `/` with a zero-dependency CSS 3D `InfiniteSpiral` showcase (`src/components/ui/infinite-spiral.tsx`) fed round-robin from featured albums (up to 16 frames optimized via `getImageProps`), linking directly to `/album/[slug]`, and align `HeroShowcase`, `HomeCollections`, and the colophon footer with Archival Darkroom primitives (removing `01`/`02`/`05` section numbers, eyebrow kickers, and the background hairline grid).
- **Why:** Real photography frames represent a visual journal far better than simulated radar dots while preserving rectangular aspect framing without adding WebGL/`gl-matrix` bundle weight or R2 CORS texture issues. Fixed-pool slot recycling keeps animations flicker-free, and `touch-action: pan-y` avoids hijacking Lenis scroll.
- **Files:** `src/components/ui/infinite-spiral.tsx`, `src/components/ui/infinite-spiral.css`, `src/components/home/hero-showcase.tsx`, `src/components/home/home-collections.tsx`, `src/app/page.tsx`, `AGENTS.md`

### 2026-12-28 — Unified Archival Footer Colophon Primitive
- **Decision:** Replace five drifted inline `<footer>` implementations (`/`, `/destinations`, `/destinations/[slug]`, `/how-it-works`, `/about`) and add the missing footer on `/album/[slug]` using a shared `Footer` client component (`src/components/footer.tsx`) with stacked viewfinder brand lockup, `aria-label="Footer navigation"` matching `Navigation` links and active route indicator, external `danigh.dev` link with `rel="noopener noreferrer"`, WCAG AA `text-muted-foreground` copyright/TDM ledger, and a Lenis-aware `Top` button honoring `prefers-reduced-motion`.
- **Why:** Eliminates per-route footer drift, dead-end footers without navigation links, low-contrast `text-foreground/40` / `text-foreground/35` labels on `/about`, missing 44px mobile touch targets, and missing focus rings on `/destinations/[slug]`, while keeping admin (`/limonada`) and lab (`/loading-lab`) routes unobstructed.
- **Files:** `src/components/footer.tsx`, `src/app/page.tsx`, `src/app/destinations/page.tsx`, `src/app/destinations/[slug]/page.tsx`, `src/app/how-it-works/page.tsx`, `src/app/about/page.tsx`, `src/app/album/[slug]/page.tsx`, `AGENTS.md`
