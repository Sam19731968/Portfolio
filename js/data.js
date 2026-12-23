/* =========================================================
   DONNÉES — contenus d'origine (médias hébergés sur le CMS du site)
   Remplacez ici titres, catégories et images par les vôtres.
   ========================================================= */
const CMS = 'https://www.paolovendramini.com/cms/uploads/';
const img = (f) => CMS + f + '?format=webp';

window.PV_DATA = {
  categories: ['Strategy', 'Branding', 'Pack', 'Poster', 'Typography', 'Editorial Design', 'Social Media', 'Visual Identity', 'Motion Design', '3D Design'],

  // bg = média plein écran du slider · cover = vignette au centre du panneau
  // Projets affichés : un clic sur le rectangle blanc ouvre leur landing (work.html?p=slug)
  // color = couleur du curseur pour ce projet (tirée de son image de fond)
  projects: [
    { slug: 'vogue', color: '#e6cfab', title: 'VOGUE', counter: '2024', categories: ['Poster', 'Typography'], bg: 'img/vogue.jpg', cover: 'img/vogue.jpg' },
    { slug: 'buly', color: '#bd2b1a', title: 'Officine Universelle Buly', counter: '2026', categories: ['Editorial Design', 'Social Media'], bg: 'img/buly.jpg', cover: 'img/buly.jpg' },
    { slug: 'la-viarte', color: '#ff1a2e', title: 'Neon', counter: '2026', categories: ['Visual Identity', 'Motion Design', '3D Design'], bg: 'img/neon.jpg', cover: 'img/neon.jpg' },
    { slug: 'liende-collection', color: '#d7b18f', title: 'Liende Collection', categories: ['Branding', 'Pack'], bg: img('THUMB_LIENDE_COLLECTION_6c25917170.png'), cover: img('10_4d004088be.jpg') },
    { slug: 'zija', color: '#d1b46d', title: 'Zija', categories: ['Branding', 'Pack'], bg: img('THUMB_ZIJA_edd4934f8b.png'), cover: img('COVER_ZIJA_6195a08454.jpg') },
    { slug: 'sium', color: '#2b2e34', title: 'Sium', categories: ['Branding', 'Pack'], bg: img('THUMB_SIUM_b28b394a29.png'), cover: img('2_c479804935.jpg') },
    { slug: 'coffee-foundation', color: '#c83922', title: 'Coffee Foundation — Call Us Crazy', categories: ['Strategy', 'Branding', 'Pack'], bg: img('01_COFFEE_FOUNDATION_c432d98813.jpg'), cover: img('4_d50ed0a0c8.jpg') },
    // 8e projet : copie de nu3 (à remplacer par un nouveau projet)
    { slug: 'nu3-2', color: '#306ab3', title: 'nu3 — Balance your health', categories: ['Strategy', 'Branding', 'Pack'], bg: img('1080_765c6ad057.jpg'), cover: img('nu_cover_22fdcf2191.jpg') },
  ],

  // Contenu détaillé d'une fiche projet (modèle : Nidaba). Les autres projets
  // utilisent automatiquement leurs images bg/cover en attendant leur contenu.
  details: {
    nidaba: {
      hero: img('behance10_ab4d528254.jpg'),
      description: 'More than 40 years after opening, Nidaba enters a new phase. The award-winning gastropub is reintroduced through a new identity shaped by craft beer and food culture. This rebrand marks its most radical evolution to date. We redefined Nidaba’s positioning by embracing what it has always been: a place where beer and food exist on the same level. Not a pub. Not a restaurant. Something in between. The identity starts from the name itself, now anchored to its year of foundation and from the return of its symbol: Nidaba. The Phoenician goddess has been completely reimagined, shifting from ornament to presence a figure that embodies the renewed character of the place.',
      outputs: ['Strategy', 'Branding', 'Photography', 'Illustration'],
      // blocs : full | boxed | double | triple | text
      blocks: [
        { type: 'full', src: img('behance42_exp_199d26dd25.jpg') },
        { type: 'boxed', src: img('behance2_e0e98f9706.jpg') },
        { type: 'full', src: img('behance3_819cd90b0b.jpg') },
        { type: 'double', src: [img('behance7_625bcc4610.jpg'), img('behance8_709364ac4e.jpg')] },
        { type: 'full', src: img('behance9_8ea4b76e55.jpg') },
        { type: 'text', label: 'Heritage', text: 'The new logotype draws from English pub culture, echoing a sense of familiarity, heritage and permanence. A visual language where beer and food share the same space, without hierarchy. At the same time, Nidaba remains deeply rooted in gastronomy. Its cuisine follows the rhythm of the seasons, built on ingredients, care and continuity. Refined typographic choices and contemporary detailing introduce a new layer of precision. A quiet shift toward a more defined, current expression.' },
        { type: 'full', src: img('behance4_72a7e17de0.jpg') },
        { type: 'boxed', src: img('behance14_1be3b89c05.jpg') },
        { type: 'double', src: [img('behance23_fbe8db7b9d.jpg'), img('behance24_d6aca74aa3.jpg')] },
        { type: 'double', src: [img('behance11_271b1b2cf2.jpg'), img('behance12_56e875b401.jpg')] },
        { type: 'full', src: img('claim_exp_25401b3c0c.jpg') },
        { type: 'triple', src: [img('behance29_897fbeb2cb.jpg'), img('behance30_47150c8e0b.jpg'), img('behance31_1ad2a51167.jpg')] },
        { type: 'full', src: img('108010_3973c3e63b.jpg') },
        { type: 'double', src: [img('behance33_6bcc40dd01.jpg'), img('behance34_5f8b8e0b48.jpg')] },
        { type: 'text', label: 'Evolution', text: 'The evolution extends to the interiors, where new furnishings reinterpret the brand through materials and details. Deep greens and bronze tones reference its historical palette, recalling both its past identity and the warmth of the space. This is the affirmation of an institution. A place that has always existed in people’s habits, now expressed through a clearer, lasting identity.' },
        { type: 'full', src: img('behance25_5e9179e06e.jpg') },
        { type: 'double', src: [img('behance37_a771a79de6.jpg'), img('behance38_d4ccae3aff.jpg')] },
        { type: 'full', src: img('behance26_fbb07fe1ae.jpg') },
        { type: 'full', src: img('behance40_a5c9466575.jpg') },
      ],
      credits: [
        ['Creative Direction', 'Paolo Vendramini'],
        ['Art Direction & Graphic Design', 'Andrea Flemma'],
        ['Brand Strategy and Creative Copywriting', 'Tania Loschi'],
        ['Crest Illustrator', 'Andrea De Luca'],
        ['Photography', 'Mattia Mionetto'],
      ],
      related: ['la-viarte', 'mechanical-body', 'coffee-foundation'],
    },
  },

  // Landing pages (work.html?p=slug) : textes + galerie d'images (fichiers du CMS)
  landings: {
    "vogue": {
      "kicker": "Hybride ! / la mode dans la peau",
      "name": "Hybride",
      "field": "Fashion",
      "year": "2024",
      "intro": "Ce projet de campagne publicitaire pour Vogue explore la relation entre l’être humain et la nature, à travers un univers visuel mêlant esthétique, sensibilité et imaginaire. L’utilisation de différentes intelligences artificielles nous a permis d’explorer plusieurs pistes créatives et d’enrichir notre réflexion visuelle.",
      "about": "Ces explorations ont ensuite servi de base à un travail de photomontage, donnant naissance à des compositions dans lesquelles l’humain et les éléments naturels ne font plus qu’un.",
      "outputs": [
        "Poster",
        "Typography",
        "Art Direction",
        "Print"
      ],
      "gallery": [
        "@img/vogue.jpg"
      ],
      "rowsWidth": 299,
      "rows": [
        { "cols": [152, 144], "h": 167, "imgs": ["@img/vogue-vitrine.jpg", "@img/vogue-salon.jpg"] },
        { "cols": [144, 144], "h": 127, "imgs": ["@img/vogue-sombre.jpg", "@img/vogue-rue.jpg"] },
        "text",
        { "stack": true, "cols": [174, 110], "rows": [157, 100], "h": 272, "imgs": ["@img/vogue-detail-peche.jpg", "@img/vogue-detail-bleu.jpg", "@img/vogue-detail-rose.jpg"] },
        { "cols": [203, 80], "h": 124, "imgs": ["@img/vogue-trio.jpg", "@img/vogue-video.mp4"] },
        { "cols": [154, 126], "h": 102, "imgs": ["@img/vogue-champ.jpg", "@img/vogue-tabouret.jpg"] },
        { "cols": [96, 181], "h": 132, "imgs": ["@img/vogue-boite.jpg", "@img/vogue-magazines.jpg"] }
      ]
    },
    "nidaba": {
      "kicker": "Since 1982 / a gastropub reborn",
      "field": "Food culture",
      "year": "1982",
      "intro": "More than 40 years after opening, Nidaba enters a new phase: an identity shaped by craft beer and food culture, where both share the same level.",
      "about": "Not a pub. Not a restaurant. Something in between. The identity starts from the name, now anchored to its year of foundation, and from the return of its symbol — the goddess Nidaba, reimagined from ornament to presence.",
      "outputs": [
        "Strategy",
        "Branding",
        "Photography",
        "Illustration"
      ],
      "gallery": [
        "behance42_exp_199d26dd25.jpg",
        "behance2_e0e98f9706.jpg",
        "behance3_819cd90b0b.jpg",
        "behance7_625bcc4610.jpg",
        "behance8_709364ac4e.jpg",
        "behance9_8ea4b76e55.jpg",
        "behance4_72a7e17de0.jpg",
        "behance14_1be3b89c05.jpg",
        "behance23_fbe8db7b9d.jpg",
        "behance24_d6aca74aa3.jpg",
        "behance11_271b1b2cf2.jpg",
        "claim_exp_25401b3c0c.jpg"
      ]
    },
    "buly": {
      "kicker": "Editorial / social media",
      "field": "Beauty",
      "year": "2026",
      "intro": "An editorial book for Officine Universelle Buly: a journey through travel, scents and memory, told in images and words.",
      "about": "Dans le prolongement de l’édition collector, une déclinaison plus dynamique du concept a été pensée pour les réseaux sociaux. L’univers graphique du magazine a été adapté aux codes du digital à travers différents formats : carrousels, publications statiques, stories interactives et reel. L’objectif est de prolonger l’expérience du lecteur, de susciter sa curiosité et de renforcer son engagement tout en préservant l’identité visuelle et le caractère singulier du projet.",
      "outputs": [
        "Editorial Design",
        "Social Media"
      ],
      "gallery": [
        "@img/buly.jpg"
      ],
      "rowsWidth": 213,
      "rows": [
        { "cols": [132, 68], "h": 95, "imgs": ["@img/buly-livre-opiat.jpg", "@img/buly-colonnes.jpg"] },
        { "cols": [96, 104], "h": 117, "imgs": ["@img/buly-livre-tube.jpg", "@img/buly-livre-texte.jpg"] },
        { "cols": [1], "h": 75, "imgs": ["@img/buly-serpent.jpg"] },
        { "cols": [1], "h": 89, "imgs": ["@img/buly-livre-paysage.jpg"] },
        "text",
        { "stack": true, "cols": [88, 114], "rows": [89, 89], "h": 188, "imgs": ["@img/buly-tel-cascade.jpg", "@img/buly-tel-meduse.jpg", "@img/buly-tel-main.jpg"] },
        { "cols": [1], "h": 87, "imgs": ["@img/buly-tel-bureau.jpg"] },
        { "cols": [1], "h": 74, "imgs": ["@img/buly-carrousel-eau.jpg"] },
        { "cols": [1], "h": 75, "imgs": ["@img/buly-carrousel-opiat.jpg"] },
        { "cols": [142, 54], "h": 94, "imgs": ["@img/buly-stories.jpg", "@img/buly-video.mp4"] },
        { "cols": [1], "h": 150.1, "imgs": ["@img/buly-grille.jpg"], "explore": { "atlas": "img/buly-atlas.jpg?v=202612230653", "w": 5104, "h": 2748 } }
      ]
    },
    "nu3": {
      "kicker": "Science / nature / well-being",
      "field": "Wellness",
      "year": "nu3",
      "intro": "A brand in balance, where science, nature and human well-being converge. A strategic visual language for a leader in nutritional supplements.",
      "about": "A defined tone of voice, a new colour system, refined typography and a unifying conceptual form — the Tricle — to make nu3 unmistakable across sport, food and health.",
      "outputs": [
        "Strategy",
        "Branding",
        "Packaging",
        "Animation"
      ],
      "gallery": [
        "2_5e6257bd44.jpg",
        "3_B_963476b7b5.jpg",
        "5_d655a71a11.jpg",
        "6_VENDRAMINI_7e4b45237e.jpg",
        "9_A_85bb35bcde.jpg",
        "9_B_93a6e4311c.jpg",
        "10_b5bdb60af5.jpg",
        "12_A_150d31fee7.jpg",
        "12_B_fb681144cb.jpg",
        "13_d5681cebfd.jpg",
        "14_A_96a804c6d0.jpg",
        "15_585ab86758.jpg"
      ]
    },
    "la-viarte": {
      "kicker": "Neon",
      "name": "Neon",
      "year": "2026",
      "intro": "Ce projet de direction artistique pour un festival de cinéma autour de NEON explore la notion d’image persistante, celle qui continue de nous habiter bien après sa disparition. Notre réflexion s’est orientée vers le phénomène des images rémanentes négatives, établissant un parallèle entre la persistance visuelle et l’empreinte émotionnelle laissée par le cinéma.\n\nCe concept se déploie à travers la réalisation d’un teaser réunissant les films de la sélection, la conception d’un site web, la modélisation 3D d’une installation scénographique ainsi que le développement d’une identité visuelle déclinée sur différents supports : affiches, billets, bracelets et goodies. L’ensemble propose une expérience immersive qui prolonge l’impact de l’image au-delà de l’écran.",
      "about": "Prolongez l’expérience du festival en accédant au site web et votez pour votre film préféré, https://sam19731968.github.io/Site-Neon/index.html#.",
      "gallery": [],
      "rowsWidth": 229,
      "rows": [
        { "cols": [1], "h": 127, "imgs": ["@img/neon-teaser.mp4"] },
        { "cols": [1], "h": 38, "plain": true, "imgs": ["@img/neon-logos.png"] },
        { "cols": [65, 65, 86], "h": 65, "imgs": ["@img/neon-trophee-gris.jpg", "@img/neon-trophee-rouge.jpg", "@img/neon-kiosque-gris.jpg"] },
        { "stackR": true, "cols": [133, 86], "rows": [57, 63], "h": 128, "imgs": ["@img/neon-trophee.jpg", "@img/neon-kiosque.jpg", "@img/neon-kiosque-2.jpg"] },
        "text",
        { "cols": [1], "h": 120, "imgs": ["@img/neon-billets.jpg"], "explore": { "atlas": "img/neon-atlas.jpg?v=202612230653", "w": 4280, "h": 3656, "cols": 4 } },
        { "cols": [111, 109], "h": 77, "imgs": ["@img/neon-bracelet-duo.jpg", "@img/neon-bracelet-marron.jpg"] },
        { "cols": [80, 74, 54], "h": 57, "imgs": ["@img/neon-bracelet-bleu.jpg", "@img/neon-bracelet-vert.jpg", "@img/neon-bracelet-noir.jpg"] },
        { "cols": [115, 102], "h": 76, "imgs": ["@img/neon-bracelet-rose.jpg", "@img/neon-poignee.jpg"] },
        { "stackR": true, "cols": [136, 88], "rows": [46, 50], "h": 105, "imgs": ["@img/neon-drapeaux-rose.jpg", "@img/neon-bracelets-1.jpg", "@img/neon-bracelets-2.jpg"] },
        { "cols": [90, 126], "h": 128, "imgs": ["@img/neon-banniere.jpg", "@img/neon-drapeaux-orange.jpg"] },
        { "columns": [{ "w": 81, "rows": [80, 57], "imgs": ["@img/neon-tshirt-perfect.jpg", "@img/neon-tshirt-herbe.jpg"] }, { "w": 64, "rows": [55, 82], "imgs": ["@img/neon-tshirt-anora.jpg", "@img/neon-tshirt-parasite.jpg"] }, { "w": 76, "rows": [71, 69], "imgs": ["@img/neon-tshirt-portrait.jpg", "@img/neon-tshirt-anatomie.jpg"] }], "h": 147 }
      ]
    },
    "liende-collection": {
      "kicker": "A legend / in every bottle",
      "field": "Wine",
      "year": "Legend",
      "intro": "In Friulian, “Liende” means legend: not just a word, but a promise. A collection that tells La Viarte’s story through its labels.",
      "about": "Each label becomes a chapter of the legend — packaging, photography and art direction designed as one collectible series, awarded by Communication Arts.",
      "outputs": [
        "Branding",
        "Packaging",
        "Photography",
        "Art Direction"
      ],
      "gallery": [
        "2_2c584982d5.jpg",
        "3_91a1b3f82a.jpg",
        "01_LIENDE_COLLECTION_1ef7268bed.jpg",
        "5_abb07bee46.jpg",
        "6_6bac766d1c.jpg",
        "7_A_44d56f1d1c.jpg",
        "7_B_09d895891e.jpg",
        "8_9591880672.jpg",
        "9_A_0854fb69f2.jpg",
        "9_B_d2b625b41f.jpg",
        "11_ff7f7fa8ba.jpg",
        "12_5d4a4a2059.jpg"
      ]
    },
    "zija": {
      "kicker": "Texture / touch / wine",
      "field": "Wine",
      "year": "Zija",
      "intro": "Part of the La Viarte family, Zija turns its label into a tactile object — a wine you notice with your hands before you taste it.",
      "about": "A label in Fasson Cotton Touch paper, crafted to translate the character of the wine into texture, colour and form.",
      "outputs": [
        "Branding",
        "Packaging",
        "Photography",
        "Print"
      ],
      "gallery": [
        "1_92406f3521.jpg",
        "2_1de954e687.jpg",
        "3_d9b5ccdca1.jpg",
        "4_b1180c16e1.jpg",
        "5_6c777b84c6.jpg",
        "THUMB_ZIJA_edd4934f8b.png"
      ]
    },
    "sium": {
      "kicker": "Beyond / sensory pleasure",
      "field": "Wine",
      "year": "Siùm",
      "intro": "Siùm stands out as a wine that goes beyond simple sensory pleasure — a redesigned gold label that opens a door to a wider world.",
      "about": "A gold label for La Viarte’s most expressive wine: refined materials, precise typography and a presence made to stand out on the shelf.",
      "outputs": [
        "Branding",
        "Packaging",
        "Photography",
        "Print"
      ],
      "gallery": [
        "1_e047877ed6.jpg",
        "3_de3c446e82.jpg",
        "4_9b6adb26fa.jpg",
        "5_f58792a2e4.jpg",
        "THUMB_SIUM_b28b394a29.png"
      ]
    },
    "coffee-foundation": {
      "kicker": "Call us crazy / talk about it",
      "field": "Mental health",
      "year": "Coffee",
      "intro": "A visionary brand that uses the universal symbol of coffee to open conversations about mental health and promote awareness.",
      "about": "A bold, daring identity that reflects the courage it takes to speak up — from packaging to illustration to the platform where the community meets.",
      "outputs": [
        "Strategy",
        "Brand Identity",
        "Packaging",
        "Illustration"
      ],
      "gallery": [
        "5_A_8449a5dfd1.jpg",
        "6_49b892e1c9.jpg",
        "7_aeee8021b7.jpg",
        "8_e52fb6c79f.jpg",
        "9_2842efac7a.jpg",
        "10_A_037e4aa6cf.jpg",
        "10_B_ff8e4e9375.jpg",
        "11_02a98b70de.jpg",
        "12_B_d7b8aa654f.jpg",
        "14_B_638d35b593.jpg",
        "15_5819fabb9d.jpg",
        "17_cee4cb9f67.jpg"
      ]
    }
  },

  menu: [
    { label: 'Works', href: 'index.html' },
    { label: 'About', href: 'about.html' },
    { label: 'Contact', href: 'contact.html' },
  ],
  footer: [
    { label: 'Privacy', href: 'https://www.iubenda.com/privacy-policy/87357203' },
    { label: 'Policy', href: 'https://www.iubenda.com/privacy-policy/87357203/cookie-policy' },
    { label: 'Credits', href: 'https://e-t.studio/' },
  ],
};
