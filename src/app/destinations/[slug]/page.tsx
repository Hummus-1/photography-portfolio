import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Globe } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { LocationPageClient } from "@/components/destinations/location-page-client";
import { getActiveLocationSlugs, getLocationPageData } from "@/lib/locations";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getActiveLocationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getLocationPageData(slug);

  if (result.status !== "ready") {
    return {
      title: "Location | Dani's Stills",
    };
  }

  return {
    title: `${result.location.name} | Spatial Archive — Dani's Stills`,
    description: `${result.albums.length} published photography series (${result.totalStills} stills) captured in ${result.location.name}.`,
    robots: {
      index: true,
      follow: true,
      noimageindex: true,
      googleBot: {
        index: true,
        follow: true,
        noimageindex: true,
      },
    },
    other: {
      "tdm-reservation": "1",
      "tdm-policy": "https://www.w3.org/community/tdmrep/",
      robots: "noai, noimageai",
    },
  };
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getLocationPageData(slug);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "redirect") {
    redirect(`/album/${result.albumSlug}`);
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300 selection:bg-primary selection:text-primary-foreground">
      <Navigation />

      <main id="main-content" tabIndex={-1} className="flex-grow w-full scroll-mt-20 outline-none">
        <LocationPageClient data={result} />
      </main>

      <footer className="mt-auto w-full py-12 px-4 sm:px-6 md:px-12 border-t border-border bg-background text-xs font-mono uppercase tracking-widest text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-left">
            <span className="text-balance tracking-wider sm:tracking-widest">
              © {new Date().getFullYear()} Daniel García. All Rights Reserved.
            </span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="text-[11px] normal-case tracking-normal">
              No AI Training / Text &amp; Data Mining Reserved
            </span>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-[11px] hover:text-primary transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span>Spatial Index</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
