"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getTrendingAnime, type Anime } from "@/lib/anilist";

function animeUrl(anime: Anime) {
  return `/catalogue?q=${encodeURIComponent(anime.title)}`;
}

export default function LandingPage() {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [failedImages, setFailedImages] = useState<number[]>([]);
  const [featuredImageFailed, setFeaturedImageFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    getTrendingAnime(controller.signal)
      .then(setAnime)
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        console.error("Impossible de charger les suggestions AniList.", cause);
        setError("Les suggestions sont momentanément indisponibles.");
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, []);

  const featuredAnime = anime[0];

  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Neko — accueil">
          <span className="brand-mark" aria-hidden="true">猫</span>
          <span>neko<span className="brand-dot">.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Navigation principale">
          <Link className="nav-link" href="/catalogue">Catalogue</Link>
          <Link className="nav-link" href="/favoris">Favoris</Link>
        </nav>
        <span className="header-note">Votre prochaine obsession commence ici</span>
      </header>

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-copy">
          <p className="eyebrow"><span /> VOTRE PROCHAINE HISTOIRE</p>
          <h1 id="landing-title">
            Le prochain anime
            <br />
            que vous <span>allez adorer.</span>
          </h1>
          <p className="hero-description">
            Explorez les tendances AniList, trouvez une nouvelle histoire et
            gardez vos découvertes dans vos favoris.
          </p>
          <form className="search-form landing-search" action="/catalogue" method="get" role="search">
            <label className="sr-only" htmlFor="landing-search">Rechercher dans le catalogue</label>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              id="landing-search"
              type="search"
              name="q"
              placeholder="Un titre à retrouver…"
            />
            <button type="submit">Rechercher <span aria-hidden="true">→</span></button>
          </form>
          <Link className="landing-cta" href="/catalogue">
            Explorer le catalogue <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="landing-feature">
          {featuredAnime?.coverImage && !featuredImageFailed ? (
            <Image
              className="landing-feature-image"
              src={featuredAnime.coverImage}
              alt={`Affiche de ${featuredAnime.title}`}
              fill
              priority
              sizes="(max-width: 700px) 90vw, 40vw"
              onError={() => setFeaturedImageFailed(true)}
            />
          ) : (
            <div className="landing-feature-empty" aria-label="Affiche indisponible" />
          )}
          <div className="landing-feature-shade" />
          <div className="landing-feature-copy">
            <span className="feature-label">TENDANCE ANIList</span>
            <h2>{featuredAnime?.title ?? (isLoading ? "Chargement des tendances…" : "Découvrez une nouvelle histoire")}</h2>
            {featuredAnime && (
              <p>
                {[featuredAnime.year, featuredAnime.genres[0]]
                  .filter(Boolean)
                  .join(" · ")}
                {featuredAnime.score != null && ` · ★ ${featuredAnime.score.toFixed(1)}`}
              </p>
            )}
            {featuredAnime && (
              <Link className="feature-link" href={animeUrl(featuredAnime)}>
                Voir dans le catalogue <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="landing-suggestions" aria-labelledby="suggestions-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow section-eyebrow">À DÉCOUVRIR</p>
            <h2 id="suggestions-title">Quelques idées pour commencer</h2>
          </div>
          <Link className="text-link" href="/catalogue">
            Tout le catalogue <span aria-hidden="true">→</span>
          </Link>
        </div>

        {error && <p className="inline-error" role="alert">{error}</p>}
        {isLoading ? (
          <div className="landing-loading" role="status">Chargement des suggestions…</div>
        ) : anime.length > 1 ? (
          <div className="suggestion-grid">
            {anime.slice(1, 7).map((item) => (
              <Link className="suggestion-card" href={animeUrl(item)} key={item.id}>
                <div className="suggestion-poster">
                  {item.coverImage && !failedImages.includes(item.id) ? (
                    <Image
                      src={item.coverImage}
                      alt={`Affiche de ${item.title}`}
                      fill
                      sizes="(max-width: 640px) 42vw, (max-width: 1000px) 26vw, 16vw"
                      onError={() =>
                        setFailedImages((current) =>
                          current.includes(item.id) ? current : [...current, item.id],
                        )
                      }
                    />
                  ) : (
                    <span className="suggestion-no-image">Affiche indisponible</span>
                  )}
                  {item.score != null && (
                    <span className="score-badge">★ {item.score.toFixed(1)}</span>
                  )}
                </div>
                <h3>{item.title}</h3>
                <p>{[item.year, item.genres[0]].filter(Boolean).join(" · ")}</p>
              </Link>
            ))}
          </div>
        ) : !error ? (
          <div className="empty-state">
            <h3>Aucune suggestion disponible pour le moment</h3>
            <p>Consultez le catalogue pour lancer une recherche.</p>
            <Link className="text-link" href="/catalogue">Ouvrir le catalogue →</Link>
          </div>
        ) : null}
      </section>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/" aria-label="Neko — accueil">
          <span className="brand-mark" aria-hidden="true">猫</span>
          <span>neko<span className="brand-dot">.</span></span>
        </Link>
        <p>Les données du catalogue sont fournies par AniList.</p>
        <Link className="footer-link" href="/favoris">Mes favoris</Link>
      </footer>
    </main>
  );
}
