import { cache } from "react";
import { supabase } from "@/lib/supabase";
import { selectBestAccentColor } from "@/lib/color-utils";
import { MOCK_ALBUMS_LIST } from "@/lib/mock-data";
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

export interface SpatialPreviewFrame {
  albumId: string;
  title: string;
  slug: string;
  url: string;
  thumbnailUrl: string | null;
  dominantColor: string | null;
}

export interface SpatialDestination {
  id: string;
  name: string;
  slug: string | null;
  isoCode: string | null;
  continentId: string;
  continentName: string;
  continentSlug: string | null;
  lat: number | null;
  lng: number | null;
  albumCount: number;
  totalStills: number;
  yearRange: string | null;
  latestDate: string | null;
  hasOwnPage: boolean;
  href: string;
  leadAlbumTitle: string;
  leadAlbumSlug: string;
  leadAlbumDescription: string | null;
  coverUrl: string | null;
  coverThumbnailUrl: string | null;
  coverPalette: string[];
  customHeroColor: string | null;
  previewFrames: SpatialPreviewFrame[];
  subLocations: SubLocationSummary[];
}

export interface SpatialContinentSummary {
  id: string;
  name: string;
  slug: string | null;
  destinationCount: number;
  albumCount: number;
  totalStills: number;
  hasOwnPage: boolean;
  href: string | null;
}

export interface SpatialIndexData {
  destinations: SpatialDestination[];
  continents: SpatialContinentSummary[];
  totals: {
    continents: number;
    destinations: number;
    series: number;
    stills: number;
  };
}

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

function formatYearRange(albums: Array<{ date?: string | null }>): string | null {
  const years = albums
    .map((a) => (a.date ? new Date(a.date).getFullYear() : NaN))
    .filter((y) => Number.isFinite(y));
  if (years.length === 0) return null;
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  return minYear === maxYear ? `${minYear}` : `${minYear} – ${maxYear}`;
}

function getLatestDateString(albums: Array<{ date?: string | null }>): string | null {
  let bestTime = -Infinity;
  let bestStr: string | null = null;
  for (const album of albums) {
    if (!album.date) continue;
    const t = new Date(album.date).getTime();
    if (Number.isFinite(t) && t > bestTime) {
      bestTime = t;
      bestStr = album.date;
    }
  }
  return bestStr;
}

function compareDatesDesc(a: string | null, b: string | null): number {
  const ta = a ? new Date(a).getTime() : 0;
  const tb = b ? new Date(b).getTime() : 0;
  const validA = Number.isFinite(ta) ? ta : 0;
  const validB = Number.isFinite(tb) ? tb : 0;
  return validB - validA;
}

function buildSpatialIndexFromRecords(
  locations: LocationRecord[],
  rawAlbums: RawAlbumRow[]
): SpatialIndexData {
  const locById = new Map<string, LocationRecord>();
  const childrenMap = new Map<string, LocationRecord[]>();

  for (const loc of locations) {
    locById.set(loc.id, loc);
    if (loc.parent_id) {
      const list = childrenMap.get(loc.parent_id) ?? [];
      list.push(loc);
      childrenMap.set(loc.parent_id, list);
    }
  }

  interface NormalizedIndexAlbum extends ServerLocationAlbum {
    continentId: string;
    continentName: string;
    continentSlug: string | null;
    countryKey: string;
    countryNode: LocationRecord | null;
    countryName: string;
    countryIso: string | null;
  }

  const normalizedAlbums: NormalizedIndexAlbum[] = [...rawAlbums]
    .sort((a, b) => compareDatesDesc(a.date ?? null, b.date ?? null))
    .map((raw) => {
      const photoList = [...(raw.photos ?? [])].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );

      // Resolve location hierarchy from locations table first, falling back to location_path
      const chain: LocationRecord[] = [];
      if (raw.location_id && locById.has(raw.location_id)) {
        let cursor: LocationRecord | undefined = locById.get(raw.location_id);
        const guard = new Set<string>();
        while (cursor && !guard.has(cursor.id)) {
          guard.add(cursor.id);
          chain.unshift(cursor);
          cursor = cursor.parent_id ? locById.get(cursor.parent_id) : undefined;
        }
      } else if (raw.location_path && raw.location_path.length > 0) {
        for (const node of raw.location_path) {
          chain.push({
            id: node.id,
            name: node.name,
            slug: node.slug ?? "",
            type: node.type,
            parent_id: null,
            iso_code: node.iso_code ?? null,
            lat: toNumberOrNull(node.lat),
            lng: toNumberOrNull(node.lng),
          });
        }
      }

      const continentNode = chain.find((n) => n.type === "continent") ?? null;
      const countryNode =
        chain.find((n) => n.type === "country") ??
        chain.find((n) => n.type !== "continent" && isPublicLocationType(n.type)) ??
        null;

      let countryName = countryNode?.name;
      if (!countryName) {
        if (raw.location && raw.location.includes(",")) {
          const parts = raw.location
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean);
          countryName = parts[parts.length - 1] || raw.location;
        } else {
          countryName = raw.location || "Uncategorized";
        }
      }

      const continentName = continentNode?.name || "Global";
      const continentId = continentNode?.id || `continent:${continentName.toLowerCase()}`;
      const continentSlug = continentNode?.slug || null;
      const countryKey = countryNode?.id || `country:${countryName.toLowerCase()}`;
      const countryIso = countryNode?.iso_code || raw.country_code || null;

      const coverPhoto = pickAlbumCoverPhoto({
        ...raw,
        photos: photoList,
        subLocationName: null,
      });
      const coverPalette =
        raw.cover_color_palette && raw.cover_color_palette.length > 0
          ? raw.cover_color_palette
          : coverPhoto?.color_palette || [];

      return {
        ...raw,
        photos: photoList,
        cover_color_palette: coverPalette,
        subLocationName: null,
        continentId,
        continentName,
        continentSlug,
        countryKey,
        countryNode,
        countryName,
        countryIso,
      };
    });

  // Group normalized albums by destination/country
  const groups = new Map<string, NormalizedIndexAlbum[]>();
  for (const album of normalizedAlbums) {
    const list = groups.get(album.countryKey) ?? [];
    list.push(album);
    groups.set(album.countryKey, list);
  }

  const destinations: SpatialDestination[] = [];

  for (const [countryKey, groupAlbums] of groups.entries()) {
    const first = groupAlbums[0];
    const countryNode = first.countryNode;

    const leadAlbum =
      groupAlbums.find((a) => Boolean(pickAlbumCoverPhoto(a)?.url || a.cover_image_url)) ??
      first;
    const leadCover = pickAlbumCoverPhoto(leadAlbum);

    const totalStills = groupAlbums.reduce((sum, a) => sum + a.photos.length, 0);
    const hasOwnPage = Boolean(countryNode?.slug && groupAlbums.length >= 2);
    const href = hasOwnPage
      ? `/destinations/${countryNode!.slug}`
      : `/album/${leadAlbum.slug}`;

    // Up to 3 additional series frames for multi-series contact strips
    const previewFrames: SpatialPreviewFrame[] = [];
    if (groupAlbums.length >= 2) {
      for (const album of groupAlbums) {
        if (album.id === leadAlbum.id) continue;
        if (previewFrames.length >= 3) break;
        const cp = pickAlbumCoverPhoto(album);
        const url = cp?.url || album.cover_image_url;
        if (!url) continue;
        previewFrames.push({
          albumId: album.id,
          title: album.title,
          slug: album.slug,
          url,
          thumbnailUrl: cp?.thumbnail_url ?? null,
          dominantColor:
            album.cover_color_palette?.[0] ?? cp?.color_palette?.[0] ?? null,
        });
      }
    }

    // Build navigable sub-locations within this country (unwrapping sub-region nodes)
    const subLocations: SubLocationSummary[] = [];
    if (countryNode) {
      const visibleChildren: LocationRecord[] = [];
      const queue = [...(childrenMap.get(countryNode.id) ?? [])];
      while (queue.length > 0) {
        const child = queue.shift()!;
        if (isPublicLocationType(child.type)) {
          visibleChildren.push(child);
        } else {
          queue.push(...(childrenMap.get(child.id) ?? []));
        }
      }

      for (const child of visibleChildren) {
        if (child.name.toLowerCase() === first.countryName.toLowerCase()) continue;
        const descendants = getDescendantSet(child.id, childrenMap);
        const childAlbums = groupAlbums.filter(
          (a) => a.location_id && descendants.has(a.location_id)
        );
        if (childAlbums.length === 0) continue;

        const childHasPage = Boolean(child.slug && childAlbums.length >= 2);
        subLocations.push({
          id: child.id,
          name: child.name,
          slug: child.slug,
          type: child.type,
          albumCount: childAlbums.length,
          href: childHasPage
            ? `/destinations/${child.slug}`
            : `/album/${childAlbums[0].slug}`,
        });
      }

      subLocations.sort(
        (a, b) => b.albumCount - a.albumCount || a.name.localeCompare(b.name)
      );
    }

    const lat = countryNode?.lat ?? toNumberOrNull(leadAlbum.lat);
    const lng = countryNode?.lng ?? toNumberOrNull(leadAlbum.lng);

    destinations.push({
      id: countryKey,
      name: first.countryName,
      slug: countryNode?.slug || null,
      isoCode: first.countryIso,
      continentId: first.continentId,
      continentName: first.continentName,
      continentSlug: first.continentSlug,
      lat,
      lng,
      albumCount: groupAlbums.length,
      totalStills,
      yearRange: formatYearRange(groupAlbums),
      latestDate: getLatestDateString(groupAlbums),
      hasOwnPage,
      href,
      leadAlbumTitle: leadAlbum.title,
      leadAlbumSlug: leadAlbum.slug,
      leadAlbumDescription: leadAlbum.description || null,
      coverUrl: leadCover?.url || leadAlbum.cover_image_url || null,
      coverThumbnailUrl: leadCover?.thumbnail_url ?? null,
      coverPalette: leadAlbum.cover_color_palette || [],
      customHeroColor: leadAlbum.custom_hero_color ?? null,
      previewFrames,
      subLocations,
    });
  }

  // Multi-series destinations first (by count, recency, name), then single-series dispatches
  destinations.sort((a, b) => {
    const aMulti = a.albumCount >= 2 ? 1 : 0;
    const bMulti = b.albumCount >= 2 ? 1 : 0;
    if (aMulti !== bMulti) return bMulti - aMulti;
    if (aMulti && b.albumCount !== a.albumCount) {
      return b.albumCount - a.albumCount;
    }
    const dateDiff = compareDatesDesc(a.latestDate, b.latestDate);
    if (dateDiff !== 0) return dateDiff;
    return a.name.localeCompare(b.name);
  });

  // Aggregate continent summaries
  const continentMap = new Map<string, SpatialContinentSummary>();
  for (const dest of destinations) {
    const existing = continentMap.get(dest.continentId);
    if (existing) {
      existing.destinationCount += 1;
      existing.albumCount += dest.albumCount;
      existing.totalStills += dest.totalStills;
    } else {
      continentMap.set(dest.continentId, {
        id: dest.continentId,
        name: dest.continentName,
        slug: dest.continentSlug,
        destinationCount: 1,
        albumCount: dest.albumCount,
        totalStills: dest.totalStills,
        hasOwnPage: false,
        href: null,
      });
    }
  }

  const continents = Array.from(continentMap.values())
    .map((c) => {
      const hasOwnPage = Boolean(c.slug && c.albumCount >= 2);
      return {
        ...c,
        hasOwnPage,
        href: hasOwnPage ? `/destinations/${c.slug}` : null,
      };
    })
    .sort(
      (a, b) =>
        b.destinationCount - a.destinationCount ||
        b.albumCount - a.albumCount ||
        a.name.localeCompare(b.name)
    );

  return {
    destinations,
    continents,
    totals: {
      continents: continents.length,
      destinations: destinations.length,
      series: normalizedAlbums.length,
      stills: destinations.reduce((sum, d) => sum + d.totalStills, 0),
    },
  };
}

export const getSpatialIndexData = cache(async (): Promise<SpatialIndexData> => {
  try {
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
              color_palette,
              sort_order
            )
          `)
          .eq("is_published", true)
          .order("date", { ascending: false }),
      ]);

    if (locErr || albumErr || !locRows || !albumRows || albumRows.length === 0) {
      if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
        return buildSpatialIndexFromRecords([], MOCK_ALBUMS_LIST as RawAlbumRow[]);
      }
      return {
        destinations: [],
        continents: [],
        totals: { continents: 0, destinations: 0, series: 0, stills: 0 },
      };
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

    return buildSpatialIndexFromRecords(locations, albumRows as RawAlbumRow[]);
  } catch {
    if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
      return buildSpatialIndexFromRecords([], MOCK_ALBUMS_LIST as RawAlbumRow[]);
    }
    return {
      destinations: [],
      continents: [],
      totals: { continents: 0, destinations: 0, series: 0, stills: 0 },
    };
  }
});
