# ClassDex — ce qui change par rapport au site actuel

Le site existe déjà (structure, données, filtres, treemap, tableau). Ce fichier liste uniquement le delta.
Légende : **S** = style seulement (risque faible) · **B** = comportement ou données (à valider).

## À garder tel quel

- Architecture Astro, routes (`/`, `/explore`, `/about`), source des données, paramètre `?family=`.
- Structure des pages : accueil (haut de page centré → treemap → pied de page), Explore (filtres à gauche, tableau à droite, recherche, tri par année).
- Colonnes du tableau, calcul du treemap, encodage de la découvrabilité par la couleur.

## Global

| # | Type | Changement |
|---|---|---|
| G1 | S | Police : remplacer la serif des titres et la sans actuelle par Archivo (`@fontsource-variable/archivo/wdth.css`). |
| G2 | S | Charger `kit/src/styles/classdex.css` après les styles existants ; remplacer le bleu marine et les gris en dur par les variables `--cd-*`. |
| G3 | S | Fond de page blanc (au lieu du gris clair) ; retirer ombres, arrondis et halo coloré du haut de page. Les panneaux blancs deviennent des zones avec un filet noir en haut. |
| G4 | S | Logo : remplacer le pictogramme + texte par `Logo.astro` (144 × 40 dans l'en-tête). Remplacer les favicons par `kit/public/*` et supprimer `favicon_dark.svg`. |
| G5 | S | Menu : Explore / About / GitHub. Retirer Paper et Download « SOON » du menu et du pied de page. |
| G6 | S | Pilules « not findable » / « dataset ↗ » : remplacer par `.cd-status-missing` « Not found » et `.cd-badge` « Dataset ↗ ». |

## Accueil

| # | Type | Changement |
|---|---|---|
| A1 | S | Haut de page : logo 216 px au-dessus du titre ; titre en Archivo 500 / 30 px. |
| A2 | B | Remplacer l'encart des 4 chiffres, le bouton « Explore the registry » et la flèche ↓ par une barre de recherche (→ `/explore?q=`) et une ligne « Browse all benchmarks → · chiffres ». |
| A3 | S | Treemap : nouvelle rampe de couleur via `discoverabilityColor()` ; blocs à angles droits séparés par 2 px blancs ; légende « Most datasets findable → Few findable » ; sous-titre « Size = … · Colour = … ». |
| A4 | B | Treemap : exclure « Unassigned » (lien séparé sous le treemap) ; n'afficher le nom que si le bloc fait au moins 100 × 90 px. |
| A5 | B | Remplacer la description au survol par un panneau à droite piloté par le clic/le clavier (blocs en `<button aria-pressed>`), NLI sélectionné par défaut. Traduire les définitions en anglais. |
| A6 | S | Pied de page : bloc « Developed at » + logos actuels ; Data / Version · date / GitHub · Report an error. |

## Explore

| # | Type | Changement |
|---|---|---|
| E1 | S | Titre « All benchmarks » en Archivo 700 / 34 px ; retirer le compteur sous le titre (il passe dans la barre du tableau). |
| E2 | S | Filtres : listes simples sur fond blanc (plus de panneaux bordés), filet vertical entre filtres et tableau, libellés en majuscule initiale. |
| E3 | B | Filtres en cases à cocher multi-sélection (au lieu d'un seul choix par liste) ; ordre : Dataset, Family, Language, Application domain, Year. |
| E4 | B | Families : 10 premières + « + 15 more families and Unassigned » qui déplie sur place (au lieu du panneau à défilement). |
| E5 | B | Barre au-dessus du tableau : compteur recalculé, étiquettes des filtres actifs supprimables, « Clear all », tri en menu. |
| E6 | S | Tableau : en-têtes en majuscule initiale, années alignées à droite, titres en poids 500, colonne titre plus large (`table-layout: fixed`). |
| E7 | B | Ligne dépliable : famille › sous-tâche, Judgment, langue, domaine, venue complète, liens Paper / Dataset / Copy citation. |
| E8 | B | Bas de liste : « Showing X of N » + « Load 50 more » (si la liste actuelle charge déjà tout d'un coup, garder et ajouter juste le compteur). État vide. |
| E9 | B | État complet dans l'URL (q, filtres, tri, nombre chargé, ligne ouverte). |

## Ordre conseillé

1. G1–G6, A1, A3, A6, E1, E2, E6 : tout le style, sans toucher à la logique. Une PR.
2. E3, E5, E9 : filtres multi-sélection et leur retour visuel.
3. A2, A4, A5, E4, E7, E8 : nouveaux comportements, selon les données disponibles.
