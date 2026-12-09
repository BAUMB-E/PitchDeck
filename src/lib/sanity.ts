import { createClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageAsset } from "../types/deck";

export const sanityConfig = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || "",
  dataset: import.meta.env.VITE_SANITY_DATASET || "production",
  apiVersion: import.meta.env.VITE_SANITY_API_VERSION || "2025-01-01",
  useCdn: true,
};

export const isSanityConfigured = Boolean(sanityConfig.projectId);

export const sanityClient = isSanityConfigured ? createClient(sanityConfig) : null;

const builder = sanityClient ? imageUrlBuilder(sanityClient) : null;

export function urlFor(source?: SanityImageAsset, width = 2400): string | undefined {
  if (!source) return undefined;
  if (source.asset?.url) return source.asset.url;
  if (!builder || !source.asset?._ref) return undefined;
  return builder.image(source).width(width).auto("format").quality(88).url();
}

const DECK_PROJECTION = `{
  title,
  slug,
  backgroundColor,
  footerLeft,
  footerRight,
  noIndex,
  artistName,
  proposalTag,
  badges,
  logline,
  coverIndexLabel,
  coordinates,
  heroImage { ..., asset-> },
  sections[] {
    ...,
    heroRender { ..., asset-> },
    lightingDetail { ..., asset-> },
    materialDetail { ..., asset-> },
    qrImage { ..., asset-> },
    overviewImage { ..., asset-> },
    floorPlanImage { ..., asset-> },
    elevationImage { ..., asset-> },
    signalFlowImage { ..., asset-> },
    steps[] { ..., image { ..., asset-> } },
    detailImages[] { ..., image { ..., asset-> } }
  },
  includeBio,
  bioTag,
  portrait { ..., asset-> },
  bioArtistName,
  bioText,
  worksTag,
  pastWorks[] { ..., image { ..., asset-> } },
  contactTag,
  contacts,
  closingText
}`;

export const PITCH_DECK_BY_SLUG_QUERY = `*[_type == "pitchDeck" && slug.current == $slug][0] ${DECK_PROJECTION}`;

export const LATEST_PITCH_DECK_QUERY = `*[_type == "pitchDeck"] | order(_updatedAt desc)[0] ${DECK_PROJECTION}`;
