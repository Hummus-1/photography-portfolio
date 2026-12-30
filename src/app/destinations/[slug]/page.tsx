import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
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

      <Footer />
    </div>
  );
}
