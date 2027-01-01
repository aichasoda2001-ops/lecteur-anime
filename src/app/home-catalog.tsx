"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useAnimeFavorites, writeAnimeFavorites } from "@/hooks/use-anime-favorites";
import { getTrendingAnime, searchAnime, type Anime } from "@/lib/anilist";

function AnimeCard({
  anime,
  isFavorite,
  onToggleFavorite,
}: {
  anime: Anime;
  isFavorite: boolean;
  onToggleFavorite: (anime: Anime) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="anime-card">
      <div className="poster">
        {anime.coverImage && !imageFailed ? (
          <Image
            src={anime.coverImage}
            alt={`Affiche de ${anime.title}`}
            fill
            sizes="(max-width: 640px) 44vw, (max-width: 1024px) 28vw, 18vw"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="poster-fallback" aria-label="Affiche indisponible">
            <span>Affiche indisponible</span>
          </div>
        )}
        <button
          className={`favorite-button${isFavorite ? " is-favorite" : ""}`}
          type="button"
          aria-label={
            isFavorite
              ? `Retirer ${anime.title} des favoris`
              : `Ajouter ${anime.title} aux favoris`
          }
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite(anime)}
        >
          {isFavorite ? "♥" : "♡"}
        </button>
        {anime.score != null && (
          <span className="score-badge" aria-label={`Note ${anime.score} sur 10`}>
            ★ {anime.score.toFixed(1)}
          </span>
        )}
      </div>
      <div className="anime-card-content">
        <h3>{anime.title}</h3>
        <p>
          {anime.year ?? "Année inconnue"}
          {anime.episodes ? ` · ${anime.episodes} épisodes` : ""}
        </p>
        <div className="genre-list">
          {anime.genres.slice(0, 2).map((genre) => (
            <span className="genre-tag" key={genre}>{genre}</span>
          ))}
        </div>
      </div>
    </article>
  );
}

function SiteHeader({ active }: { active: "catalogue" | "favorites" }) {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Neko — accueil">
        <span className="brand-mark" aria-hidden="true">猫</span>
        <span>neko<span className="brand-dot">.</span></span>
      </Link>
      <nav className="main-nav" aria-label="Navigation principale">
        <Link
          className={active === "catalogue" ? "nav-link active" : "nav-link"}
          href="/catalogue"
          aria-current={active === "catalogue" ? "page" : undefined}
        >
          Catalogue
        </Link>
        <Link
          className={active === "favorites" ? "nav-link active" : "nav-link"}
          href="/favoris"
          aria-current={active === "favorites" ? "page" : undefined}
        >
          Favoris
        </Link>
      </nav>
      <span className="header-note">Votre prochaine obsession commence ici</span>
    </header>
  );
}

export default function HomeCatalog({
  initialQuery = "",
  showFavorites = false,
}: {
  initialQuery?: string;
  showFavorites?: boolean;
}) {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [activeGenres, setActiveGenres] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(!showFavorites);
  const [error, setError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const { favorites, error: favoritesReadError } = useAnimeFavorites();

  useEffect(() => {
    if (showFavorites) return;
    const controller = new AbortController();
    const request = initialQuery
      ? searchAnime(initialQuery, controller.signal)
      : getTrendingAnime(controller.signal);

    request
      .then(setAnime)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        console.error("Impossible de charger le catalogue AniList.", cause);
        setError("Le catalogue est momentanément indisponible. Réessayez dans un instant.");
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [initialQuery, showFavorites]);

  const genres = useMemo(() => {
    const uniqueGenres = new Set<string>();
    for (const item of anime) {
      for (const genre of item.genres) uniqueGenres.add(genre);
    }
    return Array.from(uniqueGenres);
  }, [anime]);

  const visibleAnime = useMemo(() => {
    const source = showFavorites ? favorites : anime;
    if (activeGenres.length === 0 || showFavorites) return source;
    return source.filter((item) =>
      item.genres.some((genre) => activeGenres.includes(genre)),
    );
  }, [activeGenres, anime, favorites, showFavorites]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) {
      setError("Saisissez un titre avant de lancer la recherche.");
      return;
    }

    setActiveGenres([]);
    setIsLoading(true);
    setError(null);
    setSubmittedQuery(term);
    try {
      setAnime(await searchAnime(term));
    } catch (cause) {
      console.error("La recherche AniList a échoué.", cause);
      setError("La recherche n’a pas abouti. Vérifiez votre connexion et réessayez.");
      setAnime([]);
    } finally {
      setIsLoading(false);
    }
  }

  function toggleFavorite(selected: Anime) {
    const next = favorites.some((item) => item.id === selected.id)
      ? favorites.filter((item) => item.id !== selected.id)
      : [selected, ...favorites];
    try {
      writeAnimeFavorites(next);
      setStorageError(null);
    } catch (cause) {
      console.error("Impossible d'enregistrer les favoris locaux.", cause);
      setStorageError("Impossible d’enregistrer vos favoris sur cet appareil.");
    }
  }

  function toggleGenre(genre: string) {
    setActiveGenres((current) =>
      current.includes(genre)
        ? current.filter((item) => item !== genre)
        : [...current, genre],
    );
  }

  return (
    <main>
      <SiteHeader active={showFavorites ? "favorites" : "catalogue"} />

      <section className="catalogue catalogue-page" aria-labelledby="catalogue-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow section-eyebrow">
              {showFavorites ? "VOTRE COLLECTION" : "TENDANCES & DÉCOUVERTES"}
            </p>
            <h1 id="catalogue-title">
              {showFavorites
                ? "Vos favoris"
                : submittedQuery
                  ? `Résultats pour « ${submittedQuery} »`
                  : "Le catalogue anime"}
            </h1>
          </div>
          <p className="result-count">
            {isLoading ? "Chargement…" : `${visibleAnime.length} anime`}
          </p>
        </div>

        {!showFavorites && (
          <>
            <form className="catalogue-search search-form" onSubmit={handleSearch} role="search">
              <label className="sr-only" htmlFor="catalogue-search">
                Rechercher un anime dans le catalogue
              </label>
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un anime…"
              />
              <button type="submit" disabled={isLoading}>
                Rechercher <span aria-hidden="true">→</span>
              </button>
            </form>

            {genres.length > 0 && (
              <div className="genre-filters" aria-label="Filtrer par genre">
                {genres.map((genre) => (
                  <button
                    className={activeGenres.includes(genre) ? "filter-chip selected" : "filter-chip"}
                    type="button"
                    aria-pressed={activeGenres.includes(genre)}
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                  >
                    {genre}
                  </button>
                ))}
                {activeGenres.length > 0 && (
                  <button className="clear-filters" type="button" onClick={() => setActiveGenres([])}>
                    Effacer les filtres
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {(storageError ?? favoritesReadError) && (
          <p className="inline-notice" role="status">
            {storageError ?? favoritesReadError}
          </p>
        )}
        {error && <p className="inline-error" role="alert">{error}</p>}
        {isLoading ? (
          <div className="loading-state" role="status">
            <span className="loader" />
            <p>On prépare le catalogue…</p>
          </div>
        ) : visibleAnime.length > 0 ? (
          <div className="anime-grid">
            {visibleAnime.map((item) => (
              <AnimeCard
                key={item.id}
                anime={item}
                isFavorite={favorites.some((favorite) => favorite.id === item.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">{showFavorites ? "♡" : "⌕"}</span>
            <h2>
              {showFavorites ? "Votre collection commence ici" : "Aucun anime trouvé"}
            </h2>
            <p>
              {showFavorites
                ? "Ajoutez des anime à vos favoris depuis le catalogue."
                : "Essayez un autre titre ou retirez un filtre de genre."}
            </p>
            {showFavorites && <Link className="text-link" href="/catalogue">Explorer le catalogue →</Link>}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/" aria-label="Neko — retour à l’accueil">
          <span className="brand-mark" aria-hidden="true">猫</span>
          <span>neko<span className="brand-dot">.</span></span>
        </Link>
        <p>Les données du catalogue sont fournies par AniList.</p>
        <span>Fait pour les nuits sans générique de fin.</span>
      </footer>
    </main>
  );
}
