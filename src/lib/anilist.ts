export type Anime = {
  id: number;
  title: string;
  coverImage: string | null;
  score: number | null;
  year: number | null;
  episodes: number | null;
  genres: string[];
};

type AniListMedia = {
  id: number;
  title?: {
    userPreferred?: string | null;
    english?: string | null;
    romaji?: string | null;
    native?: string | null;
  } | null;
  coverImage?: {
    extraLarge?: string | null;
    large?: string | null;
    medium?: string | null;
  } | null;
  averageScore?: number | null;
  seasonYear?: number | null;
  episodes?: number | null;
  genres?: string[] | null;
};

type AniListResponse = {
  data?: {
    Page?: {
      media?: AniListMedia[] | null;
    } | null;
  } | null;
  errors?: Array<{ message?: string }> | null;
};

const API_URL = "https://graphql.anilist.co";

const MEDIA_FIELDS = `
  id
  title {
    userPreferred
    english
    romaji
    native
  }
  coverImage {
    extraLarge
    large
    medium
  }
  averageScore
  seasonYear
  episodes
  genres
`;

const POPULAR_ANIME_QUERY = `
  query PopularAnime($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
        ${MEDIA_FIELDS}
      }
    }
  }
`;

const SEARCH_ANIME_QUERY = `
  query SearchAnime($search: String!, $page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, search: $search, sort: SEARCH_MATCH, isAdult: false) {
        ${MEDIA_FIELDS}
      }
    }
  }
`;

function mapAnime(media: AniListMedia): Anime {
  const score = media.averageScore;

  return {
    id: media.id,
    title:
      media.title?.userPreferred ??
      media.title?.english ??
      media.title?.romaji ??
      media.title?.native ??
      "Titre indisponible",
    coverImage:
      media.coverImage?.extraLarge ??
      media.coverImage?.large ??
      media.coverImage?.medium ??
      null,
    score: typeof score === "number" ? score / 10 : null,
    year: media.seasonYear ?? null,
    episodes: media.episodes ?? null,
    genres: media.genres ?? [],
  };
}

async function requestAnime(
  query: string,
  variables: { page: number; perPage: number; search?: string },
  signal?: AbortSignal,
): Promise<Anime[]> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`AniList API a répondu avec le statut ${response.status}.`);
  }

  const result = (await response.json()) as AniListResponse;
  if (result.errors?.length) {
    throw new Error(
      result.errors
        .map((error) => error.message ?? "Erreur GraphQL inconnue.")
        .join(" "),
    );
  }

  const media = result.data?.Page?.media;
  if (!Array.isArray(media)) {
    throw new Error("La réponse d’AniList ne contient pas de liste d’anime.");
  }
  return media.map(mapAnime);
}

export function getTrendingAnime(signal?: AbortSignal): Promise<Anime[]> {
  return requestAnime(
    POPULAR_ANIME_QUERY,
    { page: 1, perPage: 20 },
    signal,
  );
}

export function searchAnime(query: string, signal?: AbortSignal): Promise<Anime[]> {
  return requestAnime(SEARCH_ANIME_QUERY, {
    page: 1,
    perPage: 24,
    search: query,
  }, signal);
}
