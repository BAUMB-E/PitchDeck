import { useEffect, useState } from "react";
import { fallbackDeck } from "../data/fallbackDeck";
import {
  isSanityConfigured,
  LATEST_PITCH_DECK_QUERY,
  PITCH_DECK_BY_SLUG_QUERY,
  sanityClient,
} from "../lib/sanity";
import type { PitchDeckDocument } from "../types/deck";

function getSlugFromUrl(): string | null {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, "");
  if (!path) return null;
  return decodeURIComponent(path.split("/")[0]);
}

export function usePitchDeck() {
  const [deck, setDeck] = useState<PitchDeckDocument>(fallbackDeck);
  const [isReady, setIsReady] = useState<boolean>(!isSanityConfigured);

  useEffect(() => {
    if (!isSanityConfigured || !sanityClient) {
      setIsReady(true);
      return;
    }

    let cancelled = false;
    const slug = getSlugFromUrl();

    const request = slug
      ? sanityClient.fetch<PitchDeckDocument | null>(PITCH_DECK_BY_SLUG_QUERY, { slug })
      : sanityClient.fetch<PitchDeckDocument | null>(LATEST_PITCH_DECK_QUERY);

    request
      .then((data) => {
        if (!cancelled && data && data.title) {
          setDeck({
            ...fallbackDeck,
            ...data,
            sections: Array.isArray(data.sections) ? data.sections : [],
          });
        }
      })
      .catch((err) => {
        console.warn("[Sanity] Falling back to local deck data:", err);
      })
      .finally(() => {
        if (!cancelled) setIsReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { deck, isReady };
}
