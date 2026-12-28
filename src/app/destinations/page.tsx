import { Metadata } from "next";
import Link from "next/link";
import { Images } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { SpatialIndexClient } from "@/components/destinations/spatial-index-client";
import { getSpatialIndexData } from "@/lib/locations";

export const metadata: Metadata = {
  title: "Spatial Index | Dani's Stills",
  description:
    "Browse photographic monographs and regional archives indexed by continent, country, island, and region.",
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

export const revalidate = 3600; // ISR: revalidate at most once every hour

export default async function DestinationsPage() {
  const data = await getSpatialIndexData();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300 selection:bg-primary selection:text-primary-foreground">
      <Navigation />

      <main id="main-content" tabIndex={-1} className="flex-grow w-full scroll-mt-20 outline-none">
        <SpatialIndexClient data={data} />
      </main>

      <footer className="mt-auto w-full py-12 px-4 sm:px-6 md:px-12 border-t border-border bg-background text-xs font-mono uppercase tracking-widest text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-left">
            <span className="text-balance tracking-wider sm:tracking-widest">
              © {new Date().getFullYear()} Daniel García. All Rights Reserved.
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-border">•</span>
            <span className="text-xs normal-case tracking-normal">
              No AI Training / Text &amp; Data Mining Reserved
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-xs hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm min-h-[44px] sm:min-h-0 py-2.5 sm:py-1"
            >
              <Images aria-hidden="true" className="h-3.5 w-3.5 text-primary transition-transform group-hover:scale-105 motion-reduce:transform-none" />
              <span>Exhibition</span>
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center text-xs hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm min-h-[44px] sm:min-h-0 py-2.5 sm:py-1"
            >
              How It Works
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center text-xs hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm min-h-[44px] sm:min-h-0 py-2.5 sm:py-1"
            >
              About
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
