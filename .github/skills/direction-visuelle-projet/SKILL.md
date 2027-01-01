---
name: direction-visuelle-projet
description: Définit et applique la direction visuelle du lecteur d'anime, inspirée des composants Flowbite et de l'univers d'Anime-Sama.
---

# Direction visuelle du projet

Utilise cette compétence pour concevoir ou modifier l'interface du lecteur d'anime. Le produit est une application React / Next.js en TypeScript qui exploite l'API GraphQL d'AniList. Ses parcours principaux sont l'accueil (tendances et recherche), les résultats filtrables par genre, les fiches anime et les favoris conservés en local. L'application reste en thème sombre à tout moment, indépendamment des préférences du système.

## Références et intention

- **Flowbite** (`https://flowbite.com/`) est la référence de structure et d'ergonomie : composants familiers, états explicites, hiérarchie claire, contrôles accessibles et responsive. Réutilise les patterns (cartes, boutons, champs, badges, navigation), pas leur identité de marque.
- **Anime-Sama** (`https://anime-sama.fr/`) est la référence de contexte : une destination dédiée aux anime, où l'accès aux œuvres et la découverte du catalogue priment. Utilise cette référence pour orienter la densité du catalogue et l'ambiance, sans reproduire son interface, ses textes, ses logos ou ses ressources.
- Le résultat doit rester une interface originale, soignée et lisible. Les affiches d'anime fournies par les données du catalogue sont les visuels principaux ; ne substitue pas d'images arbitraires ou protégées.

## Identité visuelle

- Garde toujours un thème sombre, y compris si le système demande un thème clair : fond charbon/bleu-noir, surfaces distinctes, texte clair et texte secondaire suffisamment contrasté.
- Utilise une palette d'accents monochromatiques brun clair et bleu clair (par exemple `#C5A587` et `#A9CAD9`) avec parcimonie. Réserve le brun aux actions et détails chaleureux, le bleu aux états actifs et aux repères de navigation. Respecte le contraste du texte et des contrôles.
- Réserve les dégradés, halos et effets lumineux aux zones de mise en avant ; ils ne doivent pas réduire la lisibilité ni concurrencer les affiches.
- Utilise une typographie sans-serif nette, des titres hiérarchisés, des espacements cohérents et des séparateurs subtils. Évite les textes minuscules, les surfaces uniformément noires et les décorations sans fonction.

## Composition et composants

- Construis d'abord une navigation simple : identité du produit, liens vers l'accueil et les favoris, puis recherche clairement repérable. Sur petit écran, conserve un accès évident à ces fonctions.
- Sur l'accueil, donne la priorité à une recherche utilisable, puis à une sélection d'anime tendance organisée en grilles de cartes. La zone d'introduction doit rester compacte pour laisser voir le catalogue rapidement.
- Présente chaque anime dans une carte cohérente : affiche au ratio portrait, titre lisible, score et informations secondaires utiles. Prévois le chargement différé et un état de remplacement si l'affiche manque ou échoue.
- Utilise les badges pour les genres ou statuts, sans les laisser remplacer une information textuelle importante. Les filtres de résultats doivent montrer clairement les critères actifs et permettre de les retirer.
- Sur la fiche anime, établis une hiérarchie évidente entre le titre, l'image, le synopsis et les métadonnées (score, genres, bande-annonce lorsqu'elle est disponible). Les favoris doivent avoir des états actif/inactif visibles et un libellé accessible.
- Garde des composants et états cohérents avec les patterns Flowbite, en suivant les composants et conventions déjà présents dans le projet plutôt qu'en ajoutant une bibliothèque UI sans nécessité.

## Comportement, accessibilité et responsive

- Les boutons, liens, champs et filtres doivent avoir des libellés accessibles, des états de focus visibles et des cibles tactiles confortables. Ne communique jamais un état par la couleur seule.
- Prévois les états de chargement, erreur, absence de résultats et absence de favoris ; ne laisse pas une zone vide ou un chargement indéfini remplacer un retour explicite.
- Conserve les proportions d'affiches. Adapte la grille au viewport (plusieurs colonnes sur grand écran, moins sur mobile) et évite le débordement horizontal.
- Respecte les préférences de réduction des animations. Utilise les animations uniquement pour clarifier une interaction, avec une durée courte et sans mouvement intrusif.
- Préserve les parcours et données du produit : recherche et genres s'appuient sur les données disponibles via AniList ; les favoris restent stockés localement comme prévu.

## À éviter

- Reproduire à l'identique une page Anime-Sama ou Flowbite, leur marque, leurs textes ou leurs ressources.
- Accumuler les couleurs d'accent, les dégradés, les animations, les effets de verre ou les bordures lumineuses.
- Sacrifier la lisibilité des titres, des synopsis et des contrôles au profit d'une esthétique « néon ».
- Ajouter des éléments fictifs, des données statiques présentées comme réelles, ou des actions qui ne fonctionnent pas.

Avant de terminer une modification d'interface, vérifie les états principaux et le rendu sur petit et grand écran, puis lance les vérifications disponibles correspondant aux fichiers modifiés.
