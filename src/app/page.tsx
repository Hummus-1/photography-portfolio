import { supabase } from "@/lib/supabase";
import { Navigation } from "@/components/navigation";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { HomeCollections, AlbumWithPhotos } from "@/components/home/home-collections";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Daniel García | Photography & Visual Portfolio",
  description: "Curated photography collections documenting landscapes, architectural studies, and travel series.",
};

export const revalidate = 3600; // ISR: revalidate at most once every hour

interface ArchiveSummary {
  totalSeries: number;
  countryCount: number;
}

const FEATURED_SELECT = `
  id,
  slug,
  title,
  description,
  date,
  location,
  location_path,
  cover_image_url,
  custom_hero_color,
  is_published,
  is_featured,
  photos (
    id,
    url,
    thumbnail_url,
    color_palette,
    exif
  )
`;

function processAlbumPhotos(data: AlbumWithPhotos[]): AlbumWithPhotos[] {
  return data.map((album) => {
    const rawPhotos = album.photos || [];
    const coverPhoto =
      rawPhotos.find((p) => p.url === album.cover_image_url) || rawPhotos[0];
    const cover_color_palette = coverPhoto?.color_palette || [];

    // Trim EXIF metadata off non-cover photos to keep the serialized payload lean
    const photos = rawPhotos.map((photo) =>
      photo.url === album.cover_image_url || photo === coverPhoto
        ? photo
        : { ...photo, exif: {} }
    );

    return {
      ...album,
      photos,
      cover_color_palette,
    };
  });
}

async function getFeaturedAlbums(): Promise<AlbumWithPhotos[]> {
  try {
    const { data, error } = await supabase
      .from("albums_with_locations")
      .select(FEATURED_SELECT)
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("date", { ascending: false });

    if (error || !data || data.length === 0) {
      const { data: fallbackData } = await supabase
        .from("albums_with_locations")
        .select(FEATURED_SELECT)
        .eq("is_published", true)
        .order("date", { ascending: false })
        .limit(6);

      if (!fallbackData || fallbackData.length === 0) {
        return [];
      }
      return processAlbumPhotos(fallbackData as unknown as AlbumWithPhotos[]);
    }

    return processAlbumPhotos(data as unknown as AlbumWithPhotos[]);
  } catch {
    return [];
  }
}

async function getArchiveSummary(): Promise<ArchiveSummary> {
  try {
    const { data, error } = await supabase
      .from("albums_with_locations")
      .select("id, location_path")
      .eq("is_published", true);

    if (error || !data) {
      return { totalSeries: 0, countryCount: 0 };
    }

    const countries = new Set<string>();
    for (const row of data as {
      id: string;
      location_path?: { type?: string; name?: string; iso_code?: string }[] | null;
    }[]) {
      const countryNode = row.location_path?.find((n) => n.type === "country");
      if (countryNode?.name) {
        countries.add(countryNode.name);
      } else if (countryNode?.iso_code) {
        countries.add(countryNode.iso_code);
      }
    }

    return {
      totalSeries: data.length,
      countryCount: countries.size,
    };
  } catch {
    return { totalSeries: 0, countryCount: 0 };
  }
}

export default async function HomePage() {
  const [featuredAlbums, archiveSummary] = await Promise.all([
    getFeaturedAlbums(),
    getArchiveSummary(),
  ]);

  const { totalSeries, countryCount } = archiveSummary;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-400">
      <Navigation />

      <main id="main-content" tabIndex={-1} className="flex-grow w-full scroll-mt-20 outline-none">
        <HeroShowcase featuredAlbums={featuredAlbums} />
        <HomeCollections albums={featuredAlbums} />

        {totalSeries > 0 && (
          <section
            aria-labelledby="archive-summary-heading"
            className="w-full border-t border-border py-14 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12"
          >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-2.5 max-w-xl">
                <h2
                  id="archive-summary-heading"
                  className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-foreground text-balance"
                >
                  Explore the Archive
                </h2>
                <p className="font-sans text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {featuredAlbums.length > 0
                    ? `Showing ${featuredAlbums.length} featured series from ${totalSeries} published series${
                        countryCount > 0
                          ? ` across ${countryCount} ${countryCount === 1 ? "country" : "countries"}`
                          : ""
                      }.`
                    : `Browse ${totalSeries} published series${
                        countryCount > 0
                          ? ` across ${countryCount} ${countryCount === 1 ? "country" : "countries"}`
                          : ""
                      }.`}
                </p>
              </div>

              <Link
                href="/destinations"
                className="inline-flex items-center justify-center gap-2 bg-foreground text-background min-h-[44px] px-6 sm:px-7 py-3 rounded-full text-xs font-mono uppercase tracking-[0.12em] font-semibold hover:bg-primary hover:text-primary-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all group whitespace-nowrap self-start sm:self-auto"
              >
                <span>Browse Spatial Index</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-300 motion-reduce:transform-none shrink-0"
                />
              </Link>
            </div>
          </section>
        )}
      </main>

      <footer className="w-full py-10 sm:py-12 px-4 sm:px-6 md:px-12 border-t border-border bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-6 pb-8 border-b border-border">
            <div className="flex flex-wrap items-baseline">
              <span className="font-serif text-base font-bold tracking-wider text-foreground">
                DANI&apos;S STILLS
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground ml-3">
                Visual Archive
              </span>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-mono uppercase tracking-[0.12em] text-muted-foreground"
            >
              <Link
                href="/destinations"
                className="min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0 inline-flex items-center py-2.5 sm:py-0.5 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                Spatial Index
              </Link>
              <Link
                href="/how-it-works"
                className="min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0 inline-flex items-center py-2.5 sm:py-0.5 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                How It Works
              </Link>
              <Link
                href="/about"
                className="min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0 inline-flex items-center py-2.5 sm:py-0.5 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                About
              </Link>
              <a
                href="https://www.danigh.dev/"
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0 inline-flex items-center gap-1 py-2.5 sm:py-0.5 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                <span>danigh.dev</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
            <span>© {new Date().getFullYear()} Daniel García. All Rights Reserved.</span>
            <span>No AI Training / Text &amp; Data Mining Reserved</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
