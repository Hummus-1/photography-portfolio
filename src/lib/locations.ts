import { cache } from "react";
import { supabase } from "@/lib/supabase";
import { selectBestAccentColor } from "@/lib/color-utils";
import { Album, Photo } from "@/lib/types";

export interface LocationRecord {
  id: string;
  name: string;
  slug: string;
  type: string;
  parent_id: string | null;
  iso_code: string | null;
  lat: number | null;
  lng: number | null;
}

export interface LocationBreadcrumb {
  id: string;
  name: string;
  slug: string;
  type: string;
  hasOwnPage: boolean;
  albumCount: number;
}

export interface SubLocationSummary {
  id: string;
  name: string;
  slug: string;
  type: string;
  albumCount: number;
  href: string;
}

export interface LocationAlbum extends Album {
  photoCount: number;
  coverUrl: string | null;
  coverThumbnailUrl: string | null;
  subLocationName: string | null;
}

interface ServerLocationAlbum extends Album {
  photos: Photo[];
  subLocationName: string | null;
}

export interface LocationCarouselItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  subtitle?: string;
  albumSlug: string;
  albumTitle: string;
  photo: Photo;
}

export type LocationPageResult =
  | { status: "not-found" }
  | { status: "redirect"; albumSlug: string }
  | {
      status: "ready";
      location: LocationRecord;
      breadcrumbs: LocationBreadcrumb[];
      subLocations: SubLocationSummary[];
      albums: LocationAlbum[];
      carouselItems: LocationCarouselItem[];
      totalStills: number;
      yearRange: string | null;
      accentColor: string;
    };

export function isPublicLocationType(type: string): boolean {
  return type !== "sub-region";
}

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function getDescendantSet(
  rootId: string,
  childrenMap: Map<string, LocationRecord[]>
): Set<string> {
  const result = new Set<string>([rootId]);
  const queue: string[] = [rootId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = childrenMap.get(currentId) ?? [];
    for (const child of children) {
      if (!result.has(child.id)) {
        result.add(child.id);
        queue.push(child.id);
      }
    }
  }

  return result;
}

function getSortedAlbumPhotos(album: ServerLocationAlbum): Photo[] {
  return [...(album.photos || [])].sort((a, b) => {
    const scoreDiff = (b.score ?? -1) - (a.score ?? -1);
    if (scoreDiff !== 0) return scoreDiff;
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });
}

function pickAlbumCoverPhoto(album: ServerLocationAlbum): Photo | undefined {
  const photos = album.photos || [];
  if (photos.length === 0) return undefined;

  if (album.cover_image_url) {
    const cover = photos.find(
      (p) =>
        p.url === album.cover_image_url ||
        p.thumbnail_url === album.cover_image_url ||
        p.id === album.cover_image_url
    );
    if (cover) return cover;
  }

  return photos[0];
}

export function buildLocationCarouselItems(
  albums: ServerLocationAlbum[],
  maxItems: number = 10
): LocationCarouselItem[] {
  const items: LocationCarouselItem[] = [];
  const seenKeys = new Set<string>();

  const pushPhoto = (album: ServerLocationAlbum, photo: Photo | undefined) => {
    if (!photo?.url || items.length >= maxItems) return false;
    const key = photo.id || photo.url;
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);

    const placeLabel =
      photo.location || album.subLocationName || album.location || undefined;
    items.push({
      id: key,
      src: photo.url,
      alt: photo.description || `${album.title}${placeLabel ? ` — ${placeLabel}` : ""}`,
      title: album.title,
      subtitle: placeLabel,
      albumSlug: album.slug,
      albumTitle: album.title,
      photo,
    });
    return true;
  };

  // Pass 1: Ensure every series in the location is represented by its cover
  for (const album of albums) {
    if (items.length >= maxItems) break;
    pushPhoto(album, pickAlbumCoverPhoto(album));
  }

  // Pass 2: Round-robin top-scored stills across all albums up to maxItems
  if (items.length < maxItems && albums.length > 0) {
    const pools = albums.map((album) => ({
      album,
      photos: getSortedAlbumPhotos(album),
      cursor: 0,
    }));

    let madeProgress = true;
    while (items.length < maxItems && madeProgress) {
      madeProgress = false;
      for (const pool of pools) {
        if (items.length >= maxItems) break;
        while (pool.cursor < pool.photos.length) {
          const candidate = pool.photos[pool.cursor++];
          if (pushPhoto(pool.album, candidate)) {
            madeProgress = true;
            break;
          }
        }
      }
    }
  }

  return items;
}

interface RawAlbumRow extends Album {
  photos?: Photo[] | null;
}

async function fetchLocationsAndAlbums() {
  const [{ data: locRows, error: locErr }, { data: albumRows, error: albumErr }] =
    await Promise.all([
      supabase
        .from("locations")
        .select("id, name, slug, type, parent_id, iso_code, lat, lng"),
      supabase
        .from("albums_with_locations")
        .select(`
          *,
          photos (
            id,
            url,
            thumbnail_url,
            width,
            height,
            aspect_ratio,
            location,
            tags,
            color_palette,
            sort_order,
            exif,
            score,
            description
          )
        `)
        .eq("is_published", true)
        .order("date", { ascending: false }),
    ]);

  if (locErr || albumErr || !locRows) {
    return null;
  }

  const locations: LocationRecord[] = locRows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    type: row.type,
    parent_id: row.parent_id ?? null,
    iso_code: row.iso_code ?? null,
    lat: toNumberOrNull(row.lat),
    lng: toNumberOrNull(row.lng),
  }));

  const albums = (albumRows ?? []) as RawAlbumRow[];
  return { locations, albums };
}

export const getLocationPageData = cache(
  async (slug: string): Promise<LocationPageResult> => {
    try {
      const fetched = await fetchLocationsAndAlbums();
      if (!fetched) return { status: "not-found" };

      const { locations, albums } = fetched;
      const locBySlug = new Map<string, LocationRecord>();
      const locById = new Map<string, LocationRecord>();
      const childrenMap = new Map<string, LocationRecord[]>();

      for (const loc of locations) {
        if (loc.slug) locBySlug.set(loc.slug, loc);
        locById.set(loc.id, loc);
        if (loc.parent_id) {
          const list = childrenMap.get(loc.parent_id) ?? [];
          list.push(loc);
          childrenMap.set(loc.parent_id, list);
        }
      }

      const targetLocation = locBySlug.get(slug);
      if (!targetLocation || !isPublicLocationType(targetLocation.type)) {
        return { status: "not-found" };
      }

      const targetDescendants = getDescendantSet(targetLocation.id, childrenMap);
      const matchedRawAlbums = albums.filter(
        (album) => album.location_id && targetDescendants.has(album.location_id)
      );

      if (matchedRawAlbums.length === 0) {
        return { status: "not-found" };
      }

      if (matchedRawAlbums.length === 1) {
        return { status: "redirect", albumSlug: matchedRawAlbums[0].slug };
      }

      // Compute descendant album counts for ancestors and sub-locations
      const getAlbumsForNode = (nodeId: string) => {
        const descendants = getDescendantSet(nodeId, childrenMap);
        return albums.filter((a) => a.location_id && descendants.has(a.location_id));
      };

      // Build ancestor breadcrumbs (skipping sub-region nodes, no 1-album loops)
      const chain: LocationRecord[] = [];
      let cursor: LocationRecord | undefined = targetLocation;
      const guard = new Set<string>();
      while (cursor && !guard.has(cursor.id)) {
        guard.add(cursor.id);
        if (isPublicLocationType(cursor.type)) {
          chain.unshift(cursor);
        }
        cursor = cursor.parent_id ? locById.get(cursor.parent_id) : undefined;
      }

      const breadcrumbs: LocationBreadcrumb[] = chain.map((node) => {
        const nodeAlbums = getAlbumsForNode(node.id);
        return {
          id: node.id,
          name: node.name,
          slug: node.slug,
          type: node.type,
          albumCount: nodeAlbums.length,
          hasOwnPage: node.id !== targetLocation.id && nodeAlbums.length >= 2,
        };
      });

      // Build visible child sub-locations (unwrapping through any sub-region nodes)
      const visibleChildren: LocationRecord[] = [];
      const queue = [...(childrenMap.get(targetLocation.id) ?? [])];
      while (queue.length > 0) {
        const child = queue.shift()!;
        if (isPublicLocationType(child.type)) {
          visibleChildren.push(child);
        } else {
          queue.push(...(childrenMap.get(child.id) ?? []));
        }
      }

      const subLocations: SubLocationSummary[] = visibleChildren
        .map((child) => {
          const childAlbums = getAlbumsForNode(child.id);
          if (childAlbums.length === 0) return null;
          return {
            id: child.id,
            name: child.name,
            slug: child.slug,
            type: child.type,
            albumCount: childAlbums.length,
            href:
              childAlbums.length >= 2
                ? `/destinations/${child.slug}`
                : `/album/${childAlbums[0].slug}`,
          };
        })
        .filter((item): item is SubLocationSummary => item !== null)
        .sort((a, b) => b.albumCount - a.albumCount || a.name.localeCompare(b.name));

      // Normalize albums with photos, palettes, and sub-location labels
      const enrichedAlbums: ServerLocationAlbum[] = matchedRawAlbums.map((raw) => {
        const photoList = [...(raw.photos ?? [])].sort(
          (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
        );
        const coverPhoto =
          photoList.find(
            (p) =>
              Boolean(raw.cover_image_url) &&
              (p.url === raw.cover_image_url ||
                p.thumbnail_url === raw.cover_image_url ||
                p.id === raw.cover_image_url)
          ) || photoList[0];

        const coverPalette =
          raw.cover_color_palette && raw.cover_color_palette.length > 0
            ? raw.cover_color_palette
            : coverPhoto?.color_palette || [];

        const leafLocation = raw.location_id ? locById.get(raw.location_id) : undefined;
        let subLocationName: string | null = null;
        if (leafLocation && leafLocation.id !== targetLocation.id) {
          subLocationName = leafLocation.name;
        } else if (raw.location && raw.location.toLowerCase() !== targetLocation.name.toLowerCase()) {
          subLocationName = raw.location;
        }

        return {
          ...raw,
          photos: photoList,
          cover_color_palette: coverPalette,
          subLocationName,
        };
      });

      const carouselItems = buildLocationCarouselItems(enrichedAlbums, 10);
      const totalStills = enrichedAlbums.reduce(
        (sum, album) => sum + album.photos.length,
        0
      );

      // Strip the full photos array from each album before serializing RSC props to the client
      const clientAlbums: LocationAlbum[] = enrichedAlbums.map((album) => {
        const coverPhoto = pickAlbumCoverPhoto(album);
        const { photos, ...albumRest } = album;
        return {
          ...albumRest,
          photoCount: photos.length,
          coverUrl: coverPhoto?.url || albumRest.cover_image_url || null,
          coverThumbnailUrl: coverPhoto?.thumbnail_url || null,
        };
      });

      const years = enrichedAlbums
        .map((a) => (a.date ? new Date(a.date).getFullYear() : NaN))
        .filter((y) => Number.isFinite(y));
      let yearRange: string | null = null;
      if (years.length > 0) {
        const minYear = Math.min(...years);
        const maxYear = Math.max(...years);
        yearRange = minYear === maxYear ? `${minYear}` : `${minYear} – ${maxYear}`;
      }

      const leadAlbum = enrichedAlbums[0];
      const accentColor = selectBestAccentColor(
        leadAlbum?.cover_color_palette,
        "#6184D8",
        leadAlbum?.custom_hero_color
      );

      return {
        status: "ready",
        location: targetLocation,
        breadcrumbs,
        subLocations,
        albums: clientAlbums,
        carouselItems,
        totalStills,
        yearRange,
        accentColor,
      };
    } catch {
      return { status: "not-found" };
    }
  }
);

export async function getActiveLocationSlugs(): Promise<string[]> {
  try {
    const [{ data: locRows, error: locErr }, { data: albumRows, error: albumErr }] =
      await Promise.all([
        supabase.from("locations").select("id, slug, type, parent_id"),
        supabase.from("albums").select("location_id").eq("is_published", true),
      ]);

    if (locErr || albumErr || !locRows || !albumRows) return [];

    const locations = locRows.map((row) => ({
      id: row.id as string,
      name: "",
      slug: row.slug as string,
      type: row.type as string,
      parent_id: (row.parent_id as string | null) ?? null,
      iso_code: null,
      lat: null,
      lng: null,
    }));

    const childrenMap = new Map<string, LocationRecord[]>();
    for (const loc of locations) {
      if (loc.parent_id) {
        const list = childrenMap.get(loc.parent_id) ?? [];
        list.push(loc);
        childrenMap.set(loc.parent_id, list);
      }
    }

    const activeSlugs: string[] = [];
    for (const loc of locations) {
      if (!loc.slug || !isPublicLocationType(loc.type)) continue;
      const descendants = getDescendantSet(loc.id, childrenMap);
      let count = 0;
      for (const album of albumRows) {
        if (album.location_id && descendants.has(album.location_id)) {
          count += 1;
          if (count >= 2) break;
        }
      }
      if (count >= 2) {
        activeSlugs.push(loc.slug);
      }
    }

    return activeSlugs;
  } catch {
    return [];
  }
}
