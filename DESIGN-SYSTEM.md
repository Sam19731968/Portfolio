# Design system — paolovendramini.com

Valeurs relevées directement dans le CSS et le JavaScript du site en ligne (Nuxt 3 + GSAP 3.13 + Lenis 1.3), déc. 2026.

---

## 1. Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--c-bg` | `#FFFFFF` | Fond des pages, panneau central, modules contact |
| `--c-text` | `#000000` | Texte, filets 1px, fond du loader |
| `--c-text-alt` | `#FFFFFF` | Texte sur image, menu mobile |
| `--c-bg-alt` | `#F6F2F2` | Fond de survol (liens « c-link ») |
| `--c-accent` | `#0000FF` | Pastille curseur, labels curseur, scrollbar, soulignés de survol |
| `--c-accent-deep` | `#000053` | Remplissage de la jauge « Click & Hold » |
| `--c-placeholder` | `#F8F8F8` | Fond d'image en chargement |

Opacités utilisées : `#0000001a` (filets de liste au repos), `#0000004d` (projet filtré/désactivé), `#0003` (voile du menu mobile), `rgba(0,0,0,.8)` (fond du loader en fin de chargement).

Le header, la nav et le CTA sont en **`mix-blend-mode: difference`** sur du blanc : ils restent lisibles sur n'importe quelle image.

---

## 2. Typographie

| Famille | Fichier | Rôle |
|---|---|---|
| **NeueMontreal Regular** | `.ff-base` | Texte courant |
| **NeueMontreal Bold** | `.ff-bold` | Labels, nav, logo, chiffres (toujours en CAPITALES) |
| **PP Nikkei Maru Medium** | `.ff-n` | Très grands titres éditoriaux (About, titre projet, BE / IG / IN / MAIL) |

> Ce sont des polices commerciales de Pangram Pangram. Il faut les licences pour les utiliser.

Base : `html { font-size: 10px }` → **1rem = 10px**. Tailles fluides en `clamp()`.

| Classe | Taille | Interligne | Usage |
|---|---|---|---|
| `.fs-160` | `clamp(5rem, 8vw, 16rem)` | 85% | Titre projet, lettres du loader |
| `.fs-menu` | `clamp(7rem, 8vw, 16rem)` | 85% | Menu mobile |
| `.fs-bt` | `clamp(4rem, 8vw, 16rem)` | 85% | « Big text » About |
| `.fs-50` | `clamp(2.5rem, 2.5vw, 5rem)` | 100% | Listes Clients / Agences |
| `.fs-35` | `clamp(2rem, 2vw, 3.5rem)` | 100% | « Close », filtres desktop |
| `.fs-28` / `.fs-base` | `clamp(1.8rem, 1.8vw, 2.8rem)` | 120% | Paragraphes |
| `.fs-logo` | `clamp(2.2rem, 2.2vw, 3rem)` | 100% | Logo, Menu |
| `.fs-16` | `1.6rem` | 140% | Valeurs de tableaux, footer |
| `.fs-14` | `1.4rem` | 100% | Nav, labels intercalés |
| `.fs-12` | `1.2rem` | 130% | Labels en capitales (index, catégories…) |

Variante **`.fsv-*`** : à partir de 960px, la taille est multipliée par `--vh` (= `innerHeight / 1000`, plafonné à 1). La typo s'adapte donc aussi à la **hauteur** de l'écran.

Rendu : `-webkit-font-smoothing: antialiased`, `font-kerning: none`, `text-rendering: optimizeSpeed`.

---

## 3. Grille & espacements

| | Mobile < 960 | Tablette ≥ 960 | Desktop ≥ 1280 |
|---|---|---|---|
| `--columns` | 4 | 8 | 16 |
| `--gutter` | 2rem | 2rem | `clamp(1.4rem, 1.4vw, 2rem)` |
| `--width` | 92vw | 95vw | 96vw |

Dérivés : `--offset` (marge latérale = (100vw − width)/2), `--offset-half`, `--offset-double`, `--col-1` … `--col-16` (largeur de n colonnes + gouttières). Classes `.col-N`, et `.col-N-d / -t / -m` par breakpoint.

Espacements verticaux (`.sp-*` = margin-bottom, `.of-*` = padding-bottom, `.spv-*` = × `--vh`) :
`250` 10→28rem · `160` 8→16rem · `120` 6→12rem · `100` 5→10rem · `60` 3→6rem · `40` 2→4rem · `20` 1.5→2rem.

---

## 4. Courbes & durées

| Nom | Valeur | Où |
|---|---|---|
| **easeOutExpo** | `cubic-bezier(.19,1,.22,1)` | ~90 % des transitions CSS (1s) |
| **easeOutQuart** | `cubic-bezier(.165,.84,.44,1)` | Labels curseur (.2s), projets du panneau (1s), filets (1.25s) |
| GSAP `expo` / `expo.out` | | Révélations de texte, loader |
| GSAP `expo.inOut` | | Flip du loader, vignettes |
| GSAP `power4.out` / `power4.inOut` | | Transitions de page, Flip panneau |
| GSAP `elastic.out` | | Le panneau qui « gonfle » pendant le Click & Hold |

Durée standard : **1s**. Décalages en cascade : `calc(var(--index) * .1s)` (nav), 15–25ms (lettres du logo), 0.03s (lettres BE/IG/IN).

---

## 5. Catalogue des animations

### Globales
1. **Scroll Lenis** : défilement inertiel synchronisé au ticker GSAP. Sur la home il est **infini**, et la page se cale sur le projet le plus proche quand on s'arrête (scrollTo, 1s).
2. **Curseur (style petragarmon.com)** : une pilule qui suit la souris avec un lissage de 0.1 et se place en haut à droite du pointeur (`translate(10px, -100% - 10px)`). Elle a une bordure de 1px, un rayon de 1rem, un fond flouté et une flèche qui défile en boucle. Son contenu change selon `data-cursor-action` sous la souris, avec un fondu de 0.2s :
   - *Scroll to explore* sur les fonds ;
   - *Keep scrolling* pendant le défilement ;
   - *Click to view · Hold for list* sur le panneau, avec une jauge de 1s quand on maintient le clic ;
   - *View project ↗* (pilule ronde) sur les vignettes et la liste.
   **Sa couleur suit le projet actif** : elle est tirée de l'image de fond, et le texte passe en noir ou en blanc selon la luminosité.

   | Projet | Couleur |
   |---|---|
   | Nidaba | `#A4533C` |
   | nu3 | `#306AB3` |
   | La Viarte | `#D74424` |
   | Liende Collection | `#D7B18F` |
   | Zija | `#D1B46D` |
   | Sium | `#8B7455` |
   | Coffee Foundation | `#B21103` |
3. **Logo P—V** : au survol, le tiret se rétracte et les masques s'ouvrent en largeur. Les lettres de « aolo » et « endramini » montent une à une (translateY 100%→0, 25ms de décalage). Le tout donne **PAOLO VENDRAMINI**.
4. **Lien « roll »** : le libellé monte de −120 % et un double (`::after`, `content: attr(data-label)`) arrive par en dessous (1s expo).
5. **Header** : il descend de −100 % à l'entrée (1s, délai .5s). La **nav** bas-gauche arrive lien par lien (stagger .1s), et une pastille blanche marque la page active.
6. **Loader** (1er chargement) : fond noir, « P » et « V » géants, « Brand / Designer / Art Director », et une barre blanche qui va de scaleX 0 → .3 → 1 au rythme du chargement des médias. Les textes entrent puis sortent par masque. Ensuite, la barre se transforme avec **Flip.fit** en panneau blanc de la home (1.25s expo.inOut).
7. **Transition de page** : la page s'assombrit (brightness .5) pendant qu'un calque blanc s'ouvre depuis le centre (clip-path inset 50%→0). Sur la page suivante, ce calque blanc se range dans le bloc de contenu (Flip.fit).
8. **Révélation de texte** (SplitText) : le texte est découpé en lignes masquées qui passent de yPercent 105 → 0 (1.3s `expo`, stagger .15, au déclenchement « top 90% »).
9. **Parallaxe image** : yPercent −10 → +10 et scale 1.1, en scrub. **Hero** : il descend de 30 % et s'assombrit (brightness 1 → .3) en scrub.

### Home
10. **Slider plein écran** : les médias défilent avec une parallaxe interne de yPercent −50 → +50.
11. **Panneau central** : index / total en haut, titre / catégories en bas. Le projet actif passe de flou à net (blur 5px→0, opacity 0→1, 1s quart). Les textes défilent avec `--progress` (la progression du scroll).
12. **Vignette centrale** : format 16/10, `clip-path: inset(10%)`, synchronisée sur le scroll. À l'intro elle passe de scale 2 / inset 50 % à scale 1 / inset 10 % (1.75s expo.out).
13. **Click & Hold** : il faut maintenir 1s. La jauge du label se remplit, le panneau gonfle (scale 1.1, elastic) et la pastille double. Le panneau s'agrandit ensuite via Flip (0.75s power4.inOut) et affiche la **liste des projets**, qui apparaît par scale .95→1 et blur→net.
14. **Liste** : au survol, la ligne s'élargit (padding ×2) et son filet noircit, pendant que le slider se cale sur le projet survolé. Les filtres réordonnent la liste avec Flip, et la vignette suit verticalement la souris (±30).
15. **Vers un projet** : les médias s'assombrissent, les textes du panneau s'échappent (±20rem) et la vignette s'étend en plein écran (1.5s power4.inOut). Elle fait le raccord avec le hero de la fiche.

### About
16. **Big text** : de grands mots en PP Nikkei Maru, entrecoupés de petits labels répartis sur la ligne. Ils sont révélés ligne par ligne.
17. **Tableaux** (Awards, Publications) : les filets se tracent de gauche à droite à l'entrée (scaleX 0→1, 1.25s).
18. **Liste de mots** : les mots sont séparés par des points. Au survol, un souligné bleu de 2px se dessine (scaleX depuis la droite, puis vers la gauche).
19. La nav remonte hors de l'écran (−75vh) au fil du scroll.

### Contact
20. Les deux modules blancs se séparent (gap → 2 gouttières, 2s expo.inOut). Les mains s'ouvrent par clip-path (inset 50%→0), et les éléments montent de 50vh (stagger .1).
21. **BE / IG / IN / MAIL** : chaque lettre roule (−120 %, un double arrive par en dessous) avec 0.03s de décalage entre les lettres.

### Fiche projet
22. Le hero est en parallaxe et s'assombrit. Le titre géant et le texte sont révélés par lignes, et chaque image a une parallaxe douce.
23. **Projets liés** : une vignette flotte et suit la souris. Elle s'ouvre par clip-path et change d'image selon la ligne survolée (0.75s quart).

---

## 6. Templates (composants de contenu)

- **Hero** plein écran (image ou vidéo)
- **Intro projet** : label « Project Name », titre `.fs-160 .ff-n`, description
- **Info** : colonne « Outputs »
- **media-full** (pleine largeur) / **media-full.is-boxed** (12 colonnes)
- **media-grid** : double / triple (en carrousel horizontal sur mobile)
- **text** : label + paragraphe (container « medium », 14 colonnes)
- **credits** : tableau label / valeur, avec filets
- **related** : liste de 3 projets + vignette flottante
- **big-text**, **table/list**, **words-list** (About)
- **contact__module** (Contact)
- **footer** : filet haut, liens « roll »
