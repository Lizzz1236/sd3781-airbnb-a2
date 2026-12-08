import imported from "./r6CatalogData.json";

export type GalleryPhoto = {
  src: string;
  alt: string;
  label: string;
  author: string;
  license: string;
  sourceUrl: string;
  licenseUrl: string;
  kind?: "bedroom" | "interior" | "bathroom" | "exterior" | "shared" | "other";
};
export type SpaceReference = {
  room: string;
  title: string;
  alt: string;
  src: string;
};
export type OfficialBedroom = {
  roomName: string;
  pageUrl: string;
  imageUrl: string;
  galleryCaption?: string;
  roomPage?: string;
};
export type CatalogStay = {
  id: string;
  name: string;
  country: string;
  style: string;
  typeLabel?: string;
  city: string;
  addressLocal: string;
  addressEn: string;
  description: string;
  officialUrl: string;
  sourceUrl: string;
  photo: string;
  photoAlt: string;
  photoAuthor: string;
  photoLicense: string;
  photoLicenseUrl: string;
  photoSourceUrl: string;
  rate: number;
  operator: string;
  hostNote: string;
  rooms: { name: string; description: string; sourceUrl?: string }[];
  amenities: string[];
  gallery: GalleryPhoto[];
  sourceUrls: string[];
  officialGalleryUrl?: string;
  photoNeeds?: string[];
  spaceRefs?: SpaceReference[];
  officialBedrooms?: OfficialBedroom[];
};
export const catalog: CatalogStay[] = (imported as CatalogStay[]).filter(s => s.country === "South Korea");
export const money = (n: number) =>
  "HK$" + n.toLocaleString("en-HK", { maximumFractionDigits: 2 });
export const detailLink = (s: CatalogStay, tab = "overview") =>
  `#detail/${encodeURIComponent(s.id)}/${tab}`;
/** Provenance stays in the catalog; Airbnb destinations are never guest links. */
export const safeUrl = (url: string) => {
  if (!/^https?:\/\//i.test(url)) return undefined;
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
    if (
      /(^|\.)airbnb\.[a-z0-9.-]+$/.test(hostname) ||
      hostname === "abnb.me" || hostname.endsWith(".abnb.me")
    ) return undefined;
    return url;
  } catch {
    return undefined;
  }
};
