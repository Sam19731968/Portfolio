# Base de travail — reprise de paolovendramini.com

## Lancer
Les liens entre pages et `sessionStorage` demandent un petit serveur local :
```
cd pv-site
python3 -m http.server 8000     # puis http://localhost:8000
```
GSAP 3.13 (ScrollTrigger, Flip, SplitText) et Lenis 1.3.4 sont chargés depuis jsDelivr.

## Structure
```
index.html      Home : slider infini + panneau « Click & Hold »
about.html      About : big text, Awards, Publications, Clients, Agences
contact.html    Contact : 2 modules + BE / IG / IN / MAIL
work.html       Fiche projet (template) → work.html?p=nidaba
css/base.css         tokens (couleurs, grille, easings), @font-face, reset
css/utilities.css    échelle typo, espacements, colonnes (généré)
css/components.css   logo, header, nav, menu mobile, curseur, loader, transitions, liens
css/home.css         slider / panneau / liste / vignettes
css/pages.css        about / contact / work
js/data.js      ← tous les contenus (projets, textes, médias) : c'est ici que l'on change les choses
js/core.js      Lenis, curseur, logo, loader, transitions, révélations, parallaxes
js/home.js      logique du slider
js/pages.js     about / contact / work
DESIGN-SYSTEM.md     tokens + catalogue des 23 animations
```

## À savoir
- **Polices** : NeueMontreal et PP Nikkei Maru sont payantes (Pangram Pangram). Placez vos fichiers `.woff2` sous licence dans `/fonts` (mêmes noms que dans `base.css`). Sans eux, l'affichage se fait en Helvetica.
- **Médias** : images et vidéos sont lues directement sur le serveur du site d'origine (les liens Vimeo signés peuvent expirer).
- **Contenu** : identité, textes et visuels sont ceux de Paolo Vendramini. Cette version est une base de travail locale, pas une version à mettre en ligne telle quelle.
- Le loader ne s'affiche qu'au premier chargement de l'onglet. Pour le revoir, ouvrez un nouvel onglet ou videz `sessionStorage`.
- Ce qui est simplifié par rapport à l'original : le site d'origine est une SPA Nuxt, les transitions s'y font sans rechargement. Ici, les pages sont séparées, et les sorties et entrées reproduisent les mêmes animations de part et d'autre du changement de page. Les fiches projet autres que Nidaba utilisent un contenu provisoire, généré à partir de leurs images.
