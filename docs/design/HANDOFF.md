# ClassDex — handoff design → code

Ce document décrit l'état cible. Le site existe déjà : commencer par `CHANGES.md`, qui liste uniquement ce qui change par rapport à l'interface actuelle. Bureau uniquement.

## Contenu du dossier

| Chemin | Rôle |
|---|---|
| `reference/home.png`, `reference/explore.png` | Captures cibles (1440 px). À comparer au rendu. |
| `reference/home.html`, `reference/explore.html` | Les mêmes pages en HTML statique, pour lire les tailles, espacements et couleurs exacts (pas d'interactivité). |
| `kit/src/styles/classdex.css` | Variables CSS et styles de base. |
| `kit/src/lib/discoverability.ts` | Couleur des blocs du treemap à partir de la part de datasets trouvables. |
| `kit/src/components/Logo.astro` | Logo vectoriel (`variant="horizontal"` ou `"compact"`), couleur `currentColor`. |
| `kit/public/` | `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`. |

## Règles globales

- Police : Archivo variable (`@fontsource-variable/archivo/wdth.css`), partout. L'extra-gras large est réservé au logo.
- Fond blanc partout, pas de cartes ni d'ombres ni d'arrondis. Une zone de contenu = un filet noir 1 px en haut (`.cd-zone`).
- Gris uniquement pour : en-tête du tableau, ligne dépliée, panneau de la famille sélectionnée, pied de page.
- Bleu `--cd-accent` uniquement pour liens, sous-tâches et éléments interactifs. Le treemap utilise sa propre rampe bleue (les blocs sont cliquables).
- Conteneur 1320 px, gouttière 40 px. En-tête 80 px avec filet clair en bas, logo 144 × 40.
- Chiffres tabulaires partout ; nombres et années alignés à droite dans les tableaux.

## Accueil

1. En-tête : logo, puis Explore / About / GitHub (poids 500). Retirer Paper et Download du menu.
2. Haut de page centré : logo 216 px, `h1` « The Text Classification Benchmark Registry » en poids 500 / 30 px, intro, barre de recherche (680 px, bouton noir « Search ») qui envoie vers `/explore?q=…`, puis une ligne « Browse all benchmarks → · N benchmarks · 25 task families · 43 sub-tasks · ACL Anthology 2013–2025 ».
3. Section « Task families » (`.cd-zone`) : sous-titre « Size = number of benchmarks · Colour = share of datasets that can be found ».
   - Treemap à gauche (876 × 560), « Unassigned » exclu. Chaque bloc est un `<button aria-pressed>` ; nom affiché seulement si le bloc fait au moins 100 × 90 px, sinon seulement le nombre ; `aria-label` complet sur tous.
   - Panneau à droite (fond `--cd-surface`) : « Selected family · click a block to change », nom, nombre, « x % with a findable dataset », définition, liste des sous-tâches (liens vers Explore filtré), bouton « Explore {famille} benchmarks → ». NLI sélectionné par défaut, bloc sélectionné entouré de noir 3 px.
   - Sous le treemap : légende « Most datasets findable [dégradé] Few findable » et lien « N benchmarks not yet assigned to a family → ».
4. Pied de page (fond `--cd-surface-2`) : « Developed at » + logos RALI et UdeM (garder les SVG actuels) ; à droite Data / Version · date / GitHub · Report an error.

## Explore

1. `h1` « All benchmarks » + recherche à droite (520 px, raccourci `/`).
2. Grille : filtres 249 px (avec filet vertical à droite) | résultats.
3. Filtres, dans cet ordre : Dataset (Findable / Not found), Family (10 plus grosses + bouton « + 15 more families and Unassigned » qui déplie sur place), puis Language, Application domain, Year repliés. Cases à cocher, sélection multiple, comptes alignés à droite.
4. Barre au-dessus du tableau : « N benchmarks » (recalculé), une étiquette supprimable par filtre actif (« Family: NLI × »), « Clear all », tri à droite.
5. Tableau : Benchmark (titre poids 500, chevron) | Family | Year ↓ (droite) | Venue | Dataset (`.cd-badge` « Dataset ↗ » ou `.cd-status-missing` « Not found »).
6. Ligne dépliable (clic sur le titre, `aria-expanded`) : famille › sous-tâche, Judgment, puis Language, Application domain, venue complète, liens Paper ↗ / Dataset ↗ / Copy citation.
7. Bas de liste : « Showing X of N » + bouton « Load 50 more ». État vide avec « Clear all filters ».
8. Tout l'état (recherche, filtres, tri, nombre chargé, ligne ouverte) doit vivre dans l'URL, pour partager une vue et retrouver sa position au retour.

## Données nécessaires (ne rien inventer)

- Nombre de benchmarks de référence (le site affiche 1 312, le papier 1 185) : une seule source pour tous les compteurs.
- Par famille : part de datasets trouvables, définition en anglais (certaines sont en français aujourd'hui).
- Par benchmark : sous-tâche, langue(s), domaine, Judgment, nom complet de la venue, lien article, lien dataset, BibTeX.
- Version des données et date de mise à jour.

Si un champ manque dans le modèle de données, le signaler et laisser un emplacement visible plutôt que de deviner.

## Critères d'acceptation

- Rendu à 1440 px visuellement conforme à `reference/*.png`.
- Contrastes texte ≥ 4,5:1, focus visible au clavier sur blocs, filtres, étiquettes, lignes.
- Les compteurs de l'accueil, des filtres et du tableau proviennent de la même source.
- Aucune couleur seule pour transmettre une information (statut dataset = texte + signe).
