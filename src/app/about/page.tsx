import { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Camera, Compass, Film, Mail, Sliders } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import { CopyEmailButton } from "@/components/about/copy-email-button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Daniel García | Dani's Stills",
  description:
    "Artist colophon, photographic practice, field kit, and correspondence for Daniel García — photographer and software engineer based in Santa Cruz de Tenerife.",
};

const PRACTICE_PILLARS = [
  {
    title: "Directional Light",
    description:
      "I prefer low sun, overcast weather, and natural shadow—keeping colors restrained rather than heavily processed.",
  },
  {
    title: "Remote Expeditions",
    description:
      "Volcanic coastlines, sea stacks, and northern water—each series is tied to where it was shot on the Spatial Index.",
  },
] as const;

interface KitItem {
  label: string;
  value: string;
  featured?: boolean;
}

interface KitBand {
  title: string;
  icon: typeof Camera;
  items: readonly KitItem[];
}

const KIT_BANDS: readonly KitBand[] = [
  {
    title: "Primary System",
    icon: Camera,
    items: [
      { label: "Body", value: "Fujifilm X-T5", featured: true },
      { label: "Standard Zoom", value: "Sigma 18-50mm f/2.8" },
      { label: "Ultra-Wide Zoom", value: "Sigma 10-18mm f/2.8" },
      { label: "Telephoto Zoom", value: "Fujinon 70-300mm" },
    ],
  },
  {
    title: "Secondary & Aerial",
    icon: Film,
    items: [
      { label: "Micro Four Thirds", value: "Olympus E-M10 II" },
      { label: "Compact APS-C", value: "Sony α6000" },
      { label: "Aerial Drone", value: "DJI Mini 3" },
    ],
  },
  {
    title: "Software",
    icon: Sliders,
    items: [
      { label: "RAW Processing", value: "DxO PhotoLab", featured: true },
      { label: "Film Simulations", value: "DxO FilmPack" },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/Hummus-1" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/daniel-garc%C3%ADa-hern%C3%A1ndez-866a99264/",
  },
  { label: "Behance", href: "https://www.behance.net/danielgarciaher2" },
] as const;

function DirectContactCard({
  headingId,
  className,
}: {
  headingId: string;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "rounded-xl border border-border bg-card p-5 space-y-0",
        className
      )}
    >
      {/* Header Row */}
      <div className="pb-3.5 border-b border-border">
        <h2
          id={headingId}
          className="font-mono text-xs uppercase tracking-[0.14em] text-primary font-semibold flex items-center gap-2"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Direct Contact</span>
        </h2>
      </div>

      {/* Row 1 — Email Address (Sibling Link + Copy Button) */}
      <div className="py-3.5 border-b border-border flex items-center justify-between gap-3">
        <a
          href="mailto:dani@danigh.dev"
          className="min-h-[44px] inline-flex flex-col justify-center group rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Email Address
          </span>
          <span className="font-mono text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            dani@danigh.dev
          </span>
        </a>

        <CopyEmailButton email="dani@danigh.dev" />
      </div>

      {/* Row 2 — Engineering Portfolio */}
      <div className="py-3.5 border-b border-border">
        <a
          href="https://www.danigh.dev/"
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] -mx-2 px-2 rounded-lg flex items-center justify-between gap-3 hover:bg-background/70 transition-colors group focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Engineering Portfolio
            </span>
            <span className="block font-mono text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
              danigh.dev
            </span>
          </span>
          <ArrowUpRight
            className="h-4 w-4 text-primary/80 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform motion-reduce:transform-none shrink-0"
            aria-hidden="true"
          />
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      </div>

      {/* Row 3 — Social Links */}
      <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.12em] text-foreground/80 hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span>{link.label}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300 selection:bg-primary selection:text-primary-foreground">
      <Navigation />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-grow w-full scroll-mt-20 outline-none py-10 sm:py-14 md:py-20 px-4 sm:px-6 md:px-12"
      >
        <div className="max-w-7xl mx-auto space-y-12 sm:space-y-16">
          {/* Masthead */}
          <header className="pb-10 sm:pb-12 border-b border-border space-y-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.025em] leading-[1.05] text-balance text-foreground">
              Daniel García
              <br />
              <span className="italic font-normal text-foreground/75">
                Notes on Light &amp; Software.
              </span>
            </h1>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Santa Cruz de Tenerife, Canary Islands · Photography &amp; Software
            </p>
          </header>

          {/* Main 2-Column Editorial Spread */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Left Sticky Rail (Portrait + Direct Contact on Desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="w-full lg:max-w-[min(100%,max(320px,calc((100vh-24rem)*0.8)))] space-y-5">
                <figure>
                  <ProgressiveImage
                    src="/about-portrait.jpg"
                    blurDataURL="data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAADQAQCdASoQAAsABUB8JZQCdAEOnyEjgAD+00y3G7Hn+7c8MOqe5oC3l9znO77od8iu8vympGMAAA=="
                    dominantColor="#b2bbc7"
                    alt="Daniel García standing at a misty mountain overlook"
                    aspectRatio="4/5"
                    frame="archival"
                    hoverEffect="none"
                    sizes="(max-width: 1024px) 100vw, 520px"
                    quality={90}
                    priority
                  />
                </figure>

                <DirectContactCard
                  headingId="contact-heading-desktop"
                  className="hidden lg:block"
                />
              </div>
            </div>

            {/* Right Editorial Column */}
            <div className="lg:col-span-7 space-y-12 sm:space-y-16">
              {/* Biography */}
              <section aria-labelledby="bio-heading" className="space-y-6">
                <h2 id="bio-heading" className="sr-only">
                  Biography
                </h2>
                <p className="text-xl sm:text-2xl font-serif text-foreground leading-snug max-w-[38ch]">
                  I build software and photograph landscapes—two different crafts that reward the same patience and attention to detail.
                </p>

                <div className="space-y-4 text-base sm:text-lg font-sans text-foreground/80 leading-relaxed max-w-[65ch]">
                  <p>
                    I&apos;m a photographer and software engineer based in the Canary Islands. Most of this archive comes from trips along volcanic coasts and northern landscapes—basalt cliffs in Tenerife, mountain ridges, and fjords in Norway.
                  </p>
                  <p>
                    I built Dani&apos;s Stills to show photographs without template clutter—keeping EXIF metadata intact, pulling each series&apos; color palette from the frames themselves, and pacing albums like a printed book. The technical details live on{" "}
                    <Link
                      href="/how-it-works"
                      className="text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary hover:decoration-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                    >
                      How It Works
                    </Link>
                    .
                  </p>
                  <p className="pt-1 text-sm text-muted-foreground">
                    Available for select landscape and architectural photography, as well as software engineering work.
                  </p>
                </div>
              </section>

              {/* Photographic Practice */}
              <section
                aria-labelledby="practice-heading"
                className="space-y-6 pt-8 border-t border-border"
              >
                <div className="flex items-center gap-2.5">
                  <Compass
                    className="h-4 w-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <h2
                    id="practice-heading"
                    className="font-serif text-2xl sm:text-3xl font-bold text-foreground"
                  >
                    Photographic Practice
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
                  {PRACTICE_PILLARS.map((pillar) => (
                    <div key={pillar.title} className="space-y-3">
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground">
                        {pillar.title}
                      </h3>
                      <span
                        className="block w-8 h-px bg-primary/70"
                        aria-hidden="true"
                      />
                      <p className="text-sm sm:text-base font-sans text-foreground/75 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Field Kit & Processing — 3-Band Architectural Ledger */}
              <section
                aria-labelledby="kit-heading"
                className="space-y-6 pt-8 border-t border-border"
              >
                <div className="flex items-center gap-2.5">
                  <Sliders
                    className="h-4 w-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <h2
                    id="kit-heading"
                    className="font-serif text-2xl sm:text-3xl font-bold text-foreground"
                  >
                    Field Kit &amp; Processing
                  </h2>
                </div>

                <div className="rounded-xl border border-border bg-card px-5 sm:px-7 divide-y divide-border">
                  {KIT_BANDS.map((band) => {
                    const Icon = band.icon;
                    return (
                      <div
                        key={band.title}
                        className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start"
                      >
                        <div className="sm:col-span-4 flex items-center gap-2.5">
                          <Icon
                            className="h-4 w-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-foreground font-semibold">
                            {band.title}
                          </h3>
                        </div>

                        <dl className="sm:col-span-8 divide-y divide-border font-mono text-xs tabular-nums">
                          {band.items.map((item) => (
                            <div
                              key={item.label}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-baseline justify-between gap-4"
                            >
                              <dt className="text-muted-foreground">
                                {item.label}
                              </dt>
                              <dd
                                className={cn(
                                  "text-foreground text-right",
                                  item.featured ? "font-semibold" : "font-medium"
                                )}
                              >
                                {item.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Mobile Direct Contact Card (After Field Kit on < lg) */}
              <DirectContactCard
                headingId="contact-heading-mobile"
                className="lg:hidden"
              />
            </div>
          </div>

          {/* Archival Closing Band */}
          <section
            aria-labelledby="archive-heading"
            className="pt-12 border-t border-border flex flex-col sm:flex-row sm:items-end justify-between gap-6"
          >
            <div className="space-y-2">
              <h2
                id="archive-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-foreground"
              >
                Explore the archive.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed max-w-lg">
                Browse featured series, trace locations on the Spatial Index, or read how Dani&apos;s Stills is built.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-mono text-xs uppercase tracking-widest font-semibold hover:bg-primary hover:text-primary-foreground active:translate-y-px transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span>Explore Exhibition</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/destinations"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-background text-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:border-foreground/40 transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span>Spatial Index</span>
              </Link>
              <Link
                href="/how-it-works"
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span>How It Works</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-primary/80" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
