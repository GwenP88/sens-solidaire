# Guide de style — Sens Solidaires

Design system du site (React + Tailwind CSS v4). Source de vérité : `frontend/src/index.css` (bloc `@theme` pour les couleurs et polices, blocs `@utility` pour les styles réutilisables). En cas d'écart entre ce guide et `index.css`, c'est `index.css` qui fait foi.

---

## Couleurs du site public

Trois palettes sont écrites dans `index.css` ; seule la **palette 2 (bleu-vert et terracotta)** est active, les deux autres sont en commentaire. Toujours utiliser les tokens, jamais de code hexadécimal en dur.

| Token | Valeur | Usage |
|---|---|---|
| `primary` | `#2F5D62` | textes, titres, fonds sombres, boutons secondaires |
| `accent` | `#A44A2F` | terracotta : boutons principaux (appels à l'action) |
| `accent-2` | `#1F4D3A` | accent secondaire, fonds de sections foncées |
| `dark` | `#0D2B30` | fond très sombre (pied de page) |
| `surface` | `#F8F6F1` | fond clair principal |
| `surface-mid` | `#E8DFD1` | fond clair secondaire |
| `surface-dark` | `#D9CBB8` | fond clair tertiaire, bordures discrètes |

## Couleurs du dashboard

Le dashboard a sa propre palette, plus neutre :

| Token | Usage |
|---|---|
| `dash-action` | action principale, navigation |
| `dash-editorial` | médias, contenu éditorial |
| `dash-success` | actif, publié, succès |
| `dash-warning` | attention, temporaire |
| `dash-danger` | danger, erreur |
| `dash-title` | titres |
| `dash-text` | texte courant, libellés |
| `dash-legend` | texte secondaire, aides, légendes |

## Contraste (WCAG AA : 4,5 pour 1 minimum)

| Fond | Opacité minimale du texte |
|---|---|
| clair (`surface`, `surface-mid`) | `text-primary/90` (`/80` ne passe pas sur `surface`) |
| foncé (`primary`, `accent-2`) | `text-surface/80` |

Couleur venant de la base de données : `style={{ color: ... }}`. Tailwind v4 ne génère pas de classe à l'exécution.

---

## Typographie

| Famille | Token | Usage |
|---|---|---|
| Lora | `font-heading` | titres |
| Source Sans 3 | `font-body` | texte courant, libellés, légendes |

### Utilitaires de texte

Les tailles s'adaptent toutes seules à l'écran (375 / 768 / 1024 / 1280). La couleur s'ajoute à côté (`text-primary`, `text-surface`…).

| Utilitaire | Usage |
|---|---|
| `h1-style` | titre du hero (un seul par page) |
| `h2-style` | titre de section |
| `h3-style` | sous-titre, titre de carte |
| `text-lead` | accroche sous un titre |
| `text-body` | texte courant |
| `text-caption` | légende |
| `text-eyebrow` | surtitre au-dessus d'un titre |
| `text-label` | libellé |
| `text-mention` | mention discrète |
| `text-stat` | chiffre clé |
| `text-badge` | badge |
| `text-brand` | nom de l'association |
| `section-subtitle` | sous-titre de section |
| `rich-text` | conteneur d'un texte avec paragraphes et listes |

**Règle** : les marges après les titres et les textes sont **intégrées dans les utilitaires**. Ne pas ajouter de `mb-4`, `mb-8`… à côté.

---

## Liens

| Utilitaire | Usage |
|---|---|
| `link-nav` | menu principal |
| `link-footer` | pied de page |
| `link-inline` | lien dans un texte |
| `link-cta` | lien d'appel à l'action |

Lien interne : `<Link>` (React Router). Lien externe : `<a target="_blank" rel="noopener noreferrer">`.

---

## Espacements

| Utilitaire | Usage |
|---|---|
| `padding-x` | marges latérales de toutes les zones (hero, sections, filtres, menu d'ancres) |
| `padding-y` | marges haut et bas des sections de contenu |
| `hero-py` | hero de l'accueil |
| `hero-page-py` | hero des autres pages |
| `filter-py` | barres de filtres et menu d'ancres |
| `scroll-pb` | zones à défilement horizontal |

### Écart entre les blocs

Toujours l'un de ces 4 niveaux, jamais un `gap-X` inventé :

| Utilitaire | Valeur | Usage |
|---|---|---|
| `gap-xs` | 0,5 rem | éléments très proches (icône et texte) |
| `gap-sm` | 1 rem | intérieur d'une carte |
| `gap-md` | 1,5 rem | entre les cartes d'une grille |
| `gap-lg` | 2 rem (3 rem dès 1024 px) | entre les grands blocs d'une section |

Si une valeur sert à deux endroits ou plus, elle devient un utilitaire dans `index.css`.

---

## Mise en page

| Utilitaire | Usage |
|---|---|
| `section-header` | en-tête de section : titre à gauche, bouton à droite (empilés sur mobile) |
| `grid-cards-2` | grille de 1 colonne, puis 2 dès 1024 px |
| `grid-cards-3` | 1 colonne, puis 2 (768 px), puis 3 (1024 px) |
| `grid-cards-4` | 2 colonnes, puis 4 dès 1024 px |

Alternance des fonds recommandée : `bg-surface-mid` → `bg-surface` → `bg-surface-mid` → … → `bg-accent-2`.

---

## Composants

### Button (`components/ui/Button.jsx`)

| Prop | Rôle |
|---|---|
| `label` | texte du bouton (pas de `children`) |
| `variant` | `primary` (terracotta), `secondary` (bleu-vert), `light` (clair) |
| `to` | lien interne : rendu en `<Link>` |
| `href` | lien externe : rendu en `<a>`, nouvel onglet |
| `fullWidth`, `className`, `type`, `disabled`, `onClick` | apparence et comportement |

Ne jamais placer un `<Button>` à l'intérieur d'un `<a>` ou d'un `<Link>` : utiliser `to` ou `href`.

### Carousel (`components/ui/Carousel.jsx`)

| Prop | Rôle |
|---|---|
| `items` | données à afficher |
| `renderSlide` | rendu d'une diapositive |
| `showPagination` | points de pagination (`false` par défaut) |
| `color` | `primary` sur fond clair, `surface` sur fond foncé |

Le défilement en boucle n'est activé qu'à partir de 6 éléments ; les flèches sont masquées s'il y a peu d'éléments.

### Section ODD

`SectionODD` (Notre impact, Éducation) et `BandeauODD` (accueil, version compacte). Ne pas recopier le bloc dans une page.

### Vidéos

`YouTubeSlide` (miniature, aucun lecteur avant le clic) et `YouTubeModal` (lecteur `youtube-nocookie`).

### Formulaires et modales du dashboard

- Formulaires : `components/admin/FormElements.jsx` (`FormSection`, `Field`, `TextareaField`, `FormActionBar`, `ShortDescriptionPreview`) et `AdminFileUpload`. Erreurs affichées sous chaque champ, astérisque sur les champs obligatoires.
- Modales : `DashboardModal`, `ConfirmModal`, `ErrorModal`. Jamais d'`alert` ni de `window.confirm`.

---

## Icônes

Les icônes métier (durée, lieu, prix, inclus, non inclus…) sont centralisées dans `utils/icons.js`. Une nouvelle icône utilisée à plusieurs endroits y est ajoutée.

---

## Images

- Images statiques : `frontend/public/images/`, référencées en `.webp` (produites par `scripts/optimize-images.js`).
- Toujours un texte alternatif, et `width` / `height` sur les images au-dessus de la ligne de flottaison (pas de décalage de la page au chargement).
- `loading="lazy"` sur les images du site public, sauf le logo.
