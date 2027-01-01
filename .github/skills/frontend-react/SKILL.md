---
name: frontend-react
description: Applique les bonnes pratiques React, Next.js et TypeScript pour créer, corriger ou faire évoluer des interfaces frontend accessibles, fiables et performantes. À utiliser pour les composants, pages, hooks, formulaires, navigation, appels de données, état client et tests UI.
---

# Bonnes pratiques React et Next.js

Utilise cette compétence pour toute tâche frontend React dans ce projet. L'application est un catalogue d'anime en React / Next.js / TypeScript, alimenté par l'API GraphQL d'AniList : accueil et tendances, recherche, résultats filtrables par genre, fiches anime et favoris stockés localement. L'interface doit toujours rester en mode sombre, quel que soit le thème du système. Adapte les changements à l'architecture et aux dépendances déjà présentes ; n'introduis pas de nouvelle bibliothèque ou convention sans nécessité.

## Avant de modifier

- Lis les composants, pages, styles, types et tests concernés. Repère la version de Next.js, le routeur utilisé (App Router ou Pages Router), les conventions de nommage et les composants partagés avant de choisir une approche.
- Cherche les composants, hooks et utilitaires existants avant d'en créer de nouveaux. Garde le changement ciblé et cohérent avec le code en place.
- Confirme les formes des réponses AniList GraphQL et leurs cas optionnels dans les types ou les usages existants ; ne suppose pas qu'une propriété, une image ou une bande-annonce est toujours disponible.

## Composants et état

- Construis des composants petits et cohérents, avec une responsabilité claire. Extrais un composant partagé lorsque cela réduit une duplication réelle ; évite les abstractions prématurées et les composants configurables à l'excès.
- Préfère des composants fonctionnels, des props explicitement typées et des données immuables. Évite `any`, les assertions de type non justifiées et les états redondants dérivables des props ou d'autres états.
- Utilise `useState` pour l'état local d'interface. Utilise `useMemo` et `useCallback` seulement après avoir identifié un calcul coûteux ou un problème de stabilité de référence ; ne les ajoute pas par réflexe.
- Réserve `useEffect` à la synchronisation avec un système extérieur (événements navigateur, abonnement, API impérative). Ne l'utilise pas pour calculer un état dérivé, gérer un clic ou orchestrer le rendu. Nettoie les abonnements et temporisateurs.
- Les mises à jour d'état basées sur la valeur précédente doivent utiliser la forme fonctionnelle, par exemple `setPage(current => current + 1)`.
- Garde les composants purs pendant le rendu : pas de mutation, d'accès à `localStorage`, de requête réseau ni d'autres effets de bord dans le corps du composant.

## Next.js et récupération des données

- Respecte le routeur en place. Avec l'App Router, privilégie les composants serveur pour les pages et la récupération de données ; ajoute `"use client"` uniquement aux composants qui ont réellement besoin d'interactivité, d'état React ou d'API du navigateur. Avec le Pages Router, conserve ses conventions au lieu de migrer l'architecture.
- Place l'accès à AniList dans une fonction GraphQL réutilisable et typée, plutôt que de dupliquer les requêtes dans les composants. Vérifie `response.ok`, traite les erreurs réseau, les erreurs GraphQL et les réponses invalides explicitement, et expose un état d'erreur compréhensible à l'interface.
- Type les données utiles avec des champs optionnels lorsque l'API peut les omettre. Valide ou normalise les données à la frontière de l'application si nécessaire ; ne propage pas une réponse API non vérifiée comme si elle était toujours complète.
- Pour la recherche, évite une requête à chaque frappe : utilise un déclenchement adapté (soumission ou temporisation), annule les requêtes obsolètes lorsque c'est pertinent et empêche un ancien résultat d'écraser le plus récent.
- Respecte les limites et comportements de l'API : évite les requêtes répétées sans nécessité, gère les listes vides et la pagination, et n'affiche pas de données de démonstration comme des résultats AniList réels.
- Présente des états distincts et visibles de chargement, erreur, résultats vides et contenu disponible. Utilise les mécanismes de chargement et d'erreur du routeur lorsqu'ils sont déjà configurés.

Exemple de frontière GraphQL (adapter les types au modèle AniList déjà utilisé) :

```ts
async function fetchAnime(query: string, signal?: AbortSignal): Promise<Anime[]> {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: ANIME_SEARCH_QUERY, variables: { search: query } }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Impossible de charger les anime (${response.status}).`);
  }

  const result: AniListResponse = await response.json();
  if (result.errors?.length || !result.data?.Page?.media) {
    throw new Error("AniList n'a pas renvoyé les résultats attendus.");
  }
  return result.data.Page.media.map(normalizeAnime);
}
```

## Client, serveur et favoris

- Ne lis ni n'écris `window`, `document` ou `localStorage` lors du rendu serveur. Les favoris persistés dans le navigateur doivent être initialisés et synchronisés côté client, avec un état de chargement ou une stratégie qui évite les divergences d'hydratation.
- Encapsule la persistance des favoris dans le mécanisme existant (hook ou utilitaire) afin que les pages et cartes partagent le même comportement. Gère les données absentes ou mal formées sans faire planter l'interface, et conserve les interactions synchrones attendues par l'utilisateur.
- Utilise des identifiants stables (par exemple l'identifiant AniList) comme `key` pour les listes ; n'utilise pas l'index lorsque la liste peut être filtrée, triée ou modifiée.
- Utilise les liens du routeur Next.js pour la navigation interne et des contrôles interactifs sémantiquement corrects : bouton pour une action, lien pour naviguer.

Exemple de props et d'événement typés :

```tsx
type FavoriteButtonProps = {
  isFavorite: boolean;
  onToggle: () => void;
};

function FavoriteButton({ isFavorite, onToggle }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      onClick={onToggle}
    >
      {isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
    </button>
  );
}
```

## Accessibilité et interface

- Utilise le HTML sémantique, une hiérarchie de titres logique, des libellés associés aux champs et des noms accessibles pour les contrôles iconographiques.
- Assure un usage complet au clavier, un focus visible, des messages d'erreur associés aux champs et un contraste suffisant. Ne communique jamais un état uniquement par la couleur.
- Conserve les états et la direction visuelle du projet : thème sombre permanent, accents brun clair et bleu clair, affiches au ratio portrait et grilles adaptées aux petits écrans. Ne suis pas la préférence de thème du système pour changer l'apparence. Suis aussi la compétence `direction-visuelle-projet` pour toute tâche de conception d'interface.
- Prévois les images manquantes ou en échec, utilise un texte alternatif pertinent et le composant d'image Next.js lorsqu'il est déjà utilisé et configuré dans le projet.
- Respecte `prefers-reduced-motion` et évite les animations qui gênent la lecture ou la navigation. Vérifie que le contenu ne déborde pas horizontalement sur mobile.

## Qualité et vérification

- Ajoute ou ajuste des tests ciblés pour les nouveaux comportements ou les bugs corrigés, en privilégiant les outils déjà installés. Couvre notamment les états d'erreur et les valeurs facultatives lorsque le changement les concerne.
- Lance le test, le lint ou la vérification TypeScript la plus ciblée disponible après modification. Si une commande échoue, distingue les régressions introduites des problèmes préexistants.
- Vérifie les parcours affectés : recherche, filtres, navigation fiche, favoris et états de chargement/erreur selon le périmètre du changement ; contrôle le rendu mobile et grand écran pour les modifications d'interface.
- Ne masque pas les erreurs avec un `catch` vide, une valeur de repli qui ressemble à un succès ou des assertions de type. Fournis un retour utilisateur approprié et conserve assez d'information pour diagnostiquer l'échec.
