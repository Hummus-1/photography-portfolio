import { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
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

      <Footer />
    </div>
  );
}
