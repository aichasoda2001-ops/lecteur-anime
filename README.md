# Neko — catalogue d'anime

Application React / Next.js en TypeScript qui utilise l'API GraphQL publique d'AniList pour découvrir des anime. La page d'accueil propose les tendances, une recherche par titre, des filtres de genre et une liste de favoris conservée dans le navigateur. L'interface reste en mode sombre, indépendamment du thème du système.

## Parcours

- `/` : landing page avec affiches réelles de suggestions AniList et accès au catalogue.
- `/catalogue` : catalogue des tendances, recherche AniList et filtres par genre. La recherche d'accueil ouvre directement les résultats.
- `/favoris` : anime sauvegardés dans le stockage local du navigateur.

## Démarrer en local

Prérequis : Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000). Aucune clé API n'est nécessaire : les données proviennent de `https://graphql.anilist.co`.

## Vérifications

```bash
npm run lint
npm run build
```

Les requêtes et la normalisation des données AniList sont centralisées dans `src/lib/anilist.ts`. Les favoris sont enregistrés dans le stockage local du navigateur.
