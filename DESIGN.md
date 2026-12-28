---
name: "Dani's Stills"
description: "Personal photography portfolio and archival visual journal framed in matte paper and darkroom obsidian."
colors:
  darkroom-cobalt: "#6184D8"
  safelight-coral: "#E2856E"
  archival-matte: "#faf8f5"
  parchment-card: "#f1ede5"
  linen-muted: "#e5dfd5"
  graphite-ink: "#151618"
  slate-caption: "#5c606a"
  obsidian-darkroom: "#0c0d0e"
  darkroom-tray: "#131518"
  charcoal-muted: "#1b1e22"
  silver-paper: "#f0ede6"
  ash-caption: "#8b909a"
  signal-crimson: "#dc2626"
  darkroom-crimson: "#ef4444"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "4.5rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.05em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.375
    letterSpacing: "0em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.1em"
  micro:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.18em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  2xl: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  2xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.darkroom-cobalt}"
    textColor: "{colors.archival-matte}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
  button-outline:
    backgroundColor: "{colors.archival-matte}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
  button-cta-pill:
    backgroundColor: "{colors.graphite-ink}"
    textColor: "{colors.archival-matte}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "14px 28px"
  card-archival:
    backgroundColor: "{colors.parchment-card}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input-base:
    backgroundColor: "{colors.archival-matte}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
    height: "32px"
  nav-header:
    backgroundColor: "{colors.archival-matte}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.label}"
    padding: "0 48px"
    height: "80px"
  palette-pill:
    backgroundColor: "{colors.archival-matte}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.micro}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  aperture-toggle:
    backgroundColor: "{colors.archival-matte}"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    size: "36px"
---

# Design System: Dani's Stills

## Overview
**Creative North Star: "The Archival Darkroom"**

Dani's Stills treats a personal photography portfolio like an intimate physical exhibition paired with a precision optical darkroom. Photographs are the unquestioned protagonist; interface chrome recedes into warm archival paper in daylight and low-glare obsidian in darkroom mode, punctuated by subtle analog film grain and tactile camera-instrument cues such as f-stop aperture indicators (`F/1.4` and `F/22`), 35mm rangefinder corner reticles, and EXIF technical ledgers.

Every surface rejects generic SaaS chrome—no neon gradients, no heavy drop shadows, and no noisy status badges competing with still imagery. Color is disciplined and purposeful: system controls stay quiet in neutral matte tones while hero stages dynamically sample each series' own extracted color palette to illuminate the surrounding canvas without tinting the photograph itself.

**Key Characteristics:**
- Dual tactile polarity switching seamlessly between warm Archival Matte (`#faf8f5`) and Obsidian Darkroom (`#0c0d0e`) via a circular aperture view-transition.
- Three-voice typographic discipline pairing editorial serif titles (`Playfair Display`), neutral sans prose (`Geist`), and uppercase technical metadata (`Geist Mono`).
- Flat archival tonal layering across pages and panels, reserving frosted glass (`backdrop-filter: blur`) exclusively for floating controls, sticky navigation, and lightbox overlays.
- Quiet optical craft details including a subtle SVG film-grain overlay, film-frame sprocket notches (`.film-notch`), and hover-revealed 35mm viewfinder brackets.

## Colors
The palette anchors all UI chrome in warm paper neutrals and deep charcoal darkroom surfaces, accented by cool cobalt and muted safelight coral.

### Primary
- **Darkroom Cobalt** (`#3B5FBF` light / `#6184D8` dark): Primary brand accent, active navigation indicators, interactive focus rings, and primary action buttons paired with `#faf8f5` text in light mode (~5.8:1 WCAG AA) or `#0c0d0e` text in dark mode.

### Secondary
- **Safelight Coral** (`#E2856E`): Warm secondary accent evoking darkroom safelight warmth for secondary badges, supporting highlights, and complementary interactive controls.

### Neutral
- **Archival Matte** (`#faf8f5`): Primary light-mode canvas, popover surface, and crisp light primary-button foreground.
- **Parchment Card** (`#f1ede5`): Light-mode elevated card tray and sidebar surface creating gentle tonal separation from the canvas.
- **Linen Muted** (`#e5dfd5`): Light-mode muted fills, secondary containers, and active sidebar accents.
- **Graphite Ink** (`#151618`): Primary light-mode ink, high-contrast pill CTA background, and hairline border base (`#15161818`).
- **Slate Caption** (`#5c606a`): Light-mode secondary prose, muted labels, and supporting metadata.
- **Obsidian Darkroom** (`#0c0d0e`): Primary dark-mode canvas, popover surface, and dark primary-button foreground.
- **Darkroom Tray** (`#131518`): Dark-mode card and sidebar container surface.
- **Charcoal Muted** (`#1b1e22`): Dark-mode muted fills and subtle hover/active surfaces.
- **Silver Paper** (`#f0ede6`): Primary dark-mode ink, high-contrast pill CTA fill, and hairline border base (`#f0ede618`).
- **Ash Caption** (`#8b909a`): Dark-mode secondary prose and muted metadata labels.

### Semantic & Dynamic
- **Signal Crimson** (`#dc2626`) / **Darkroom Crimson** (`#ef4444`): Destructive actions, validation error borders, and invalid-input focus rings in light and dark modes respectively.
- **Series-Extracted Accent** (`--hero-accent` / `--hero-secondary`, `#d96b27` fallback): Computed per album from the cover photograph's dominant palette (with contrast checking) to drive ambient hero blur orbs, viewfinder reticles, and location pins.

### Named Rules
**The Archival & Darkroom Polarity Rule.** Never use sterile pure white (`#ffffff`) or pure black (`#000000`) for page canvases or cards; always use Archival Matte (`#faf8f5`) or Obsidian Darkroom (`#0c0d0e`) so photographs rest on paper-calibrated tones.

**The Extracted Accent Rule.** Dynamic album colors (`--hero-accent`, `--hero-secondary`) belong exclusively to exhibition hero atmospheres, rangefinder brackets, and palette pills—never override core system navigation or admin form tokens with per-photo colors.

## Typography
**Display / Body / Label-Mono Fonts:** `Playfair Display` (`--font-playfair`) carries editorial exhibition authority, `Geist` (`--font-geist-sans`) keeps UI controls and descriptions effortlessly legible, and `Geist Mono` (`--font-geist-mono`) renders camera specs, dates, and navigation like an archival contact sheet.

### Hierarchy
- **Display** (`700` weight, `4.5rem` / `72px` desktop scaling from `2.25rem` mobile, `1.04` line-height, `-0.025em` tracking): Exhibition hero titles (`h1`) in `Playfair Display`.
- **Headline** (`700` weight, `1.25rem` / `20px`, `1.2` line-height, `0.05em` tracking): Brand wordmark (`DANI'S STILLS`) and editorial section headings in `Playfair Display`.
- **Title** (`500` weight, `1rem` / `16px`, `1.375` line-height, `0em` tracking): Component headers (`CardTitle`, `DialogTitle`) and button labels in `Geist`.
- **Body** (`400` weight, `1rem` / `16px`, `1.625` line-height, `0em` tracking): Album descriptions, narrative paragraphs (`max-w-xl` measure), and form text in `Geist`.
- **Label** (`500` weight, `0.75rem` / `12px`, `1.2` line-height, `0.1em` tracking): Uppercase navigation links, f-stop aperture readouts (`F/1.4`, `F/22`), metadata rows, and primary pill CTAs in `Geist Mono`.
- **Micro** (`500` weight, `0.625rem` / `10px`, `1.2` line-height, `0.18em` tracking): `Palette` pill prefix, `VISUAL ARCHIVE` subtitle, copy tooltips (`9px`), and hover EXIF film badges (`9px`) in `Geist Mono`.

### Named Rules
**The EXIF Ledger Rule.** Technical metadata—focal length, aperture, shutter speed, ISO, photo counts, and coordinates—always renders in uppercase `Geist Mono` with wide tracking (`0.1em`–`0.2em`), never in sans or serif body copy.

## Layout
Layouts prioritize generous exhibition breathing room around full-bleed or aspect-locked photographs while keeping navigation and metadata predictable.

- **Stage Container & Gutters:** Primary editorial sections center inside a `1280px` max-width container (`max-w-7xl`) with responsive horizontal padding (`16px` base, `24px` at `640px`, `48px` at `768px+`).
- **Sticky Exhibition Header:** Spans full viewport width at `64px` height on mobile and `80px` at `640px+`, anchored to `top: 0` with a `1px` bottom hairline.
- **Hero Exhibition Split:** Occupies `88vh` minimum (`92vh` on `1024px+`) using a 12-column grid (`48px`–`64px` gap) pairing left-aligned editorial metadata (`6` columns) with a `16:10` interactive cover stage (`6` columns).
- **Aspect-Fitted Photo Frames & Parallax:** Standalone gallery photographs constrain width to the viewport height (`min(100%, calc((100vh - 90px) * aspect_ratio))`) so tall portraits remain viewable in a single frame. Multi-column desktop rows (`768px+`) apply opposing scroll-linked vertical parallax offsets (`30px`–`45px` range), automatically zeroed when `prefers-reduced-motion` is active.
- **Smooth Scroll Containment:** Lenis smooth scrolling governs the root document; scrollable overlays and modals must set `data-lenis-prevent="true"` (plus wheel/touch attributes) to avoid scroll hijacking.

## Elevation & Depth
Visual hierarchy relies on **flat archival tonal layering**—stepping cleanly between canvas (`#faf8f5` / `#0c0d0e`), card tray (`#f1ede5` / `#131518`), and muted recess (`#e5dfd5` / `#1b1e22`) separated by subtle `1px` hairlines—while **frosted glass is reserved strictly for floating controls, sticky headers, and lightbox chrome**.

### Shadow Vocabulary
- **Orb Idle Glow** (`0 0 12px color-mix(in srgb, var(--primary) 70%, transparent)`): Subtle indicator glow for resting status orbs (`--shadow-orb-idle`).
- **Orb Active Glow** (`0 0 16px color-mix(in srgb, var(--primary) 80%, transparent)`): Elevated status orb glow during active processing (`--shadow-orb-thinking`).
- **Darkroom Glass Lift** (`0 12px 30px -10px rgba(0, 0, 0, 0.5)`): Hover elevation for `.glass-card-hover` floating panels, paired with a `-1px` vertical lift and `rgba(255, 255, 255, 0.2)` border brightening.
- **Exhibition Print Shadow** (`0 20px 40px rgba(0, 0, 0, 0.3)` at rest; `0 0 45px -5px <hero-accent>50` on hover): Ambient stage depth beneath the hero cover frame and resting/hover photograph cards (`shadow-lg` → `shadow-2xl`).
- **Pill Micro-Shadow** (`0 1px 2px rgba(0, 0, 0, 0.05)`): Minimal grounding beneath the floating `ColorPalettePill`.

### Named Rules
**The Darkroom Glass Rule.** Keep standard cards, admin forms, and content sections flat on tonal parchment or darkroom trays; apply translucent backdrop blur (`backdrop-blur-md` to `backdrop-blur-lg`) only to sticky navigation, floating pills, aperture toggles, and lightbox/modal overlays.

## Shapes
Shape language moves intentionally from crisp optical precision on metadata to soft archival framing around photographs.

- **Corner Radius Ladder:** Micro EXIF film tags use crisp edges (`4px` / `rounded`), buttons and inputs use restrained utility corners (`8px` / `rounded-lg`), structural cards and dialogs step up (`12px` / `rounded-xl`), inner image mounts match (`16px` / `rounded-2xl`), outer framed photographs hold generous gallery mattes (`24px` / `rounded-3xl`), and interactive pills, CTAs, and aperture rings use full pills (`9999px` / `rounded-full`).
- **Hairline Framing:** Borders remain whisper-thin (`1px`) using translucent ink (`#15161818` light, `#f0ede618` dark, or `foreground/10` rings).
- **Signature Motifs:** Film-frame sprocket cutouts (`.film-notch` `4px × 8px` side notches matching `--background`) and 35mm rangefinder corner brackets (`20px × 20px` L-shaped borders revealed inward on hover).

## Components
All standard form and overlay primitives build on `@base-ui/react` (`shadcn` `base-nova` style) with uniform focus, invalid, and disabled contracts.

### Buttons
Crisp, compact action triggers spanning admin controls and high-contrast exhibition CTAs.
- **Anatomy & Shape:** Base UI `Button` (`32px` default height, `0 10px` horizontal padding, `8px` radius; `xs` `24px`, `sm` `28px`, `lg` `36px`, `icon` `32px` square) plus the hero **Editorial CTA Pill** (`14px 28px` padding, `9999px` pill, `12px` uppercase mono).
- **Color Roles:** `default` uses Darkroom Cobalt (`#6184D8`) with `#faf8f5` / `#0c0d0e` foreground; `outline` pairs transparent/canvas fill with `1px` border; `secondary` uses Safelight Coral (`#E2856E`); `destructive` uses tinted crimson (`10%`–`20%` opacity fill with `#dc2626` / `#ef4444` text). Hero CTA inverts canvas/ink (`foreground` fill, `background` text).
- **States:** Hover softens fill (`bg-primary/80` or `bg-muted`); focus-visible shows a `3px` cobalt ring (`ring-3 ring-ring/50`); active depresses `1px` (`translate-y-px`); invalid applies `destructive` ring; disabled drops to `50%` opacity with pointer events disabled.

### Archival Cards & Photo Cards
Tonal exhibition mounts balancing structured metadata with distraction-free framing.
- **Anatomy & Shape:** `Card` (`12px` radius, `16px` padding `--card-spacing`, `12px` in `sm` size, `1px` `foreground/10` ring) and `PhotoCard` (`24px` outer radius, `1px` `foreground/10` border).
- **Color Roles:** `Card` uses `Parchment Card` (`#f1ede5`) in light mode and `Darkroom Tray` (`#131518`) in dark mode, with `CardFooter` recessed to `50%` muted fill and top hairline.
- **States:** `PhotoCard` reveals subtle scale/elevation (`shadow-lg` → `shadow-2xl`) over `500ms` on hover without altering photo color fidelity.

### Inputs
Low-profile technical fields engineered for admin metadata and search without visual bulk.
- **Anatomy & Shape:** Base UI `Input` (`32px` height, `4px 10px` padding, `8px` radius, `1px` `--input` border).
- **Color Roles:** Transparent in light mode (`dark:bg-input/30` in dark mode) with `Slate Caption` / `Ash Caption` placeholder text.
- **States:** Focus-visible highlights border and `3px` cobalt ring; invalid switches border and ring to `Signal Crimson` / `Darkroom Crimson`; disabled dims to `50%` opacity on muted fill (`bg-input/50`).

### Navigation
A persistent, unobtrusive exhibition bar anchoring brand identity and spatial routes.
- **Anatomy & Shape:** Sticky full-width header (`64px` mobile / `80px` desktop, `16px`–`48px` horizontal padding) featuring the viewfinder logo box (`12px` radius with corner tech ticks), `DANI'S STILLS` serif wordmark, uppercase mono links (`Exhibition`, `Spatial Index`, `How It Works`, `About`, plus auth-gated `Dashboard`), and a `44px × 44px` minimum mobile drawer toggle pill.
- **Color Roles:** Translucent `background/80` with `backdrop-blur-lg` and `1px` bottom border; active routes turn Darkroom Cobalt (`#6184D8`) with a `2px` cobalt bottom indicator pill.
- **States:** Hover transitions link opacity from `70%` to `100%` over `300ms`; mobile drawer animates height smoothly with `backdrop-blur-xl`.

### Dialogs & Lightbox
Focused darkroom inspection layers that isolate photographs or forms from page scroll.
- **Anatomy & Shape:** `DialogContent` (`12px` radius, `16px` padding, `90vh` max height, `1px` `foreground/10` ring) over a `bg-black/10` blurred backdrop; full-screen `Lightbox` adds keyboard (`←`/`→`/`Esc`/`I`), swipe, and autoplay slideshow controls with `.glass-card` metadata drawers.
- **States:** Smooth fade/zoom entry (`100ms` on dialogs) and `data-lenis-prevent` scroll isolation.

### Signature: ApertureToggle
A mechanical lens-ring theme switcher linking light/dark modes to optical f-stops.
- **Anatomy & Shape:** Inline button pairing a vertically sliding `48px × 24px` mono readout (`F/1.4` light, `F/22` dark) with a `36px` circular 8-blade SVG lens ring (`border-foreground/25`, `bg-background/50 backdrop-blur-xs`).
- **States:** Hover brightens border to `50%` and rotates lens blades `30°`; clicking triggers a `400ms` radial `clip-path` circular ripple via `document.startViewTransition` (falling back cleanly when `prefers-reduced-motion` is set).

### Signature: ColorPalettePill
An interactive series-palette strip that expands on hover or tap to copy extracted hex swatches.
- **Anatomy & Shape:** `9999px` glass pill (`6px 12px` padding, `bg-background/40`, `backdrop-blur-md`) with a `10px` `Palette` mono label, a continuous gradient bar (`90px` collapsed → `36px` expanded), and up to five `16px` circular swatch buttons.
- **States:** Hover/tap smoothly springs open individual color dots; clicking any dot copies its hex value, flips the icon from `Copy` to `Check`, and displays a floating mono tooltip (`Copied!` / uppercase hex).

## Do's and Don'ts

### Do:
- **Do** use semantic CSS variables (`bg-background`, `text-foreground`, `bg-card`, `text-primary`) and existing `@base-ui/react` primitives in `src/components/ui/` so light (`#faf8f5`) and dark (`#0c0d0e`) themes stay synchronized.
- **Do** keep `Playfair Display` for exhibition titles/wordmarks, `Geist` for readable prose/UI controls, and uppercase `Geist Mono` (`0.1em`–`0.2em` tracking) for EXIF specs, dates, and navigation labels.
- **Do** preserve flat archival tonal layering on standard surfaces and reserve `backdrop-blur` glass effects strictly for sticky headers, floating pills, aperture toggles, and lightbox/dialog overlays.
- **Do** honor `prefers-reduced-motion` on animated hero orbs, parallax `PhotoCard` transforms, and `ApertureToggle` view transitions, and include `data-lenis-prevent="true"` on scrollable overlays.
- **Do** maintain full-bleed photograph integrity with `ProgressiveImage`, anti-drag protection (`ImageGuard`), and `noai`/`noimageai` metadata headers.

### Don't:
- **Don't** introduce generic SaaS chrome—no neon gradients, no heavy multi-layered drop shadows, and no noisy colored status badges competing with photographs.
- **Don't** use pure `#ffffff` or `#000000` backgrounds for pages or cards; stay anchored to Archival Matte (`#faf8f5`), Parchment Card (`#f1ede5`), Obsidian Darkroom (`#0c0d0e`), and Darkroom Tray (`#131518`).
- **Don't** leak per-album `--hero-accent` or `--hero-secondary` colors into global navigation, admin forms, or destructive states.
- **Don't** place glassmorphic blur or heavy elevation shadows on static content cards, forms, or editorial text blocks.
- **Don't** use Radix UI primitives or legacy `npx` commands—this codebase runs `@base-ui/react` (`shadcn` `base-nova`) with `pnpm dlx`.
