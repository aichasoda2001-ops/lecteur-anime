"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Anime } from "@/lib/anilist";

const FAVORITES_KEY = "lecteur-anime-anilist-favorites";
const FAVORITES_EVENT = "lecteur-anime:anilist-favorites-updated";
const EMPTY_FAVORITES = "[]";
const STORAGE_UNAVAILABLE = "__favorites-storage-unavailable__";

function isAnime(value: unknown): value is Anime {
  if (typeof value !== "object" || value === null) return false;
  const anime = value as Partial<Anime>;
  return (
    typeof anime.id === "number" &&
    typeof anime.title === "string" &&
    Array.isArray(anime.genres) &&
    anime.genres.every((genre) => typeof genre === "string") &&
    (anime.coverImage == null || typeof anime.coverImage === "string") &&
    (anime.score == null || typeof anime.score === "number") &&
    (anime.year == null || typeof anime.year === "number") &&
    (anime.episodes == null || typeof anime.episodes === "number")
  );
}

function subscribeToFavorites(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(FAVORITES_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(FAVORITES_EVENT, onChange);
  };
}

function getFavoritesSnapshot() {
  try {
    return window.localStorage.getItem(FAVORITES_KEY) ?? EMPTY_FAVORITES;
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

function getServerFavoritesSnapshot() {
  return EMPTY_FAVORITES;
}

export function writeAnimeFavorites(favorites: Anime[]) {
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function useAnimeFavorites() {
  const snapshot = useSyncExternalStore(
    subscribeToFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );

  return useMemo(() => {
    if (snapshot === STORAGE_UNAVAILABLE) {
      return {
        favorites: [],
        error: "Impossible de lire les favoris enregistrés sur cet appareil.",
      };
    }

    try {
      const parsed: unknown = JSON.parse(snapshot);
      if (!Array.isArray(parsed)) {
        return { favorites: [], error: "Les favoris enregistrés sont illisibles." };
      }

      const favorites = parsed.filter(isAnime);
      return {
        favorites,
        error:
          favorites.length === parsed.length
            ? null
            : "Certains favoris enregistrés sont illisibles.",
      };
    } catch {
      return {
        favorites: [],
        error: "Les favoris enregistrés sont illisibles.",
      };
    }
  }, [snapshot]);
}
