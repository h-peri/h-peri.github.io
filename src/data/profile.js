// =====================================================================
//  📸  TOUS LES TEXTES DU SITE SONT ICI
//  Modifie ce fichier pour changer ce qui s'affiche, sans toucher au code.
//  Chaque texte existe en deux langues : { fr: '...', en: '...' }.
//  Après une modification : sauvegarde, puis git add / commit / push.
// =====================================================================

export const profile = {
  // Ton pseudo GitHub : les dépôts publics sont lus automatiquement.
  githubUser: 'h-peri',

  // Dépôts à NE PAS afficher dans la liste automatique (ex. le site lui-même).
  hiddenRepos: ['h-peri.github.io'],

  name: 'Peri',

  tagline: {
    fr: 'Étudiante en intelligence artificielle · France',
    en: 'Artificial intelligence student · France',
  },

  // --- À propos (s'ouvre en cliquant sur l'appareil photo) ---------------
  about: {
    fr: [
      "Salut, moi c'est Peri ! Je suis étudiante en intelligence artificielle en France.",
      "J'aime quand la technique rencontre la créativité : coder des modèles le jour, dessiner et imaginer des tenues le soir.",
    ],
    en: [
      "Hi, I'm Peri! I'm an artificial intelligence student based in France.",
      'I love it when tech meets creativity: training models by day, drawing and dreaming up outfits by night.',
    ],
  },

  // --- Passions (s'ouvrent avec le moodboard épinglé au mur) -------------
  // icon possibles : art, drawing, fashion, coding, reading, sport
  passions: [
    { icon: 'art', fr: 'Art', en: 'Art' },
    { icon: 'drawing', fr: 'Dessin', en: 'Drawing' },
    { icon: 'fashion', fr: 'Mode', en: 'Fashion' },
    { icon: 'coding', fr: 'Code', en: 'Coding' },
    { icon: 'reading', fr: 'Lecture', en: 'Reading' },
    { icon: 'sport', fr: 'Sport', en: 'Sports' },
  ],

  // --- Compétences (s'ouvrent avec la boîte de pellicules) ---------------
  skills: [
    {
      title: { fr: 'Code', en: 'Code' },
      items: ['Python', 'Java', 'HTML'],
    },
    {
      title: { fr: 'IA & data', en: 'AI & data' },
      items: [
        { fr: 'Machine learning', en: 'Machine learning' },
        { fr: 'Mathématiques', en: 'Mathematics' },
        { fr: 'Prompting', en: 'Prompting' },
        { fr: "Outils d'IA", en: 'AI tools' },
      ],
    },
    {
      title: { fr: 'Langues', en: 'Languages' },
      items: [
        { fr: 'Français', en: 'French' },
        { fr: 'Anglais', en: 'English' },
        { fr: 'Arabe', en: 'Arabic' },
      ],
    },
  ],

  // --- Projets vedettes (les tirages accrochés au fil) -------------------
  // image : un fichier dans le dossier public/images (png, jpg ou svg)
  // url   : le lien du projet. Laisse '' s'il n'y a pas encore de lien.
  // role  : optionnel, ex. "Collaboratrice"
  featured: [
    {
      title: 'AniMe Display',
      description: {
        fr: "Une appli Linux pour afficher une image ou un GIF sur l'écran LED AniMe Matrix au dos des PC portables ASUS, avec un aperçu en LED avant l'envoi.",
        en: 'A Linux app that shows a picture or GIF on the AniMe Matrix LED display on the back of ASUS laptops, with an LED preview before sending.',
      },
      image: '/images/anime-app.svg',
      url: 'https://github.com/h-peri/anime-display',
      tags: ['Python', 'GTK 4'],
    },
    {
      title: 'Brainomiet',
      description: {
        fr: 'Projet réalisé en équipe. (À compléter : décris le projet et ta contribution.)',
        en: 'A team project. (To do: describe the project and your contribution.)',
      },
      role: { fr: 'Collaboratrice', en: 'Collaborator' },
      image: '/images/brainomiet.svg',
      url: '',
      tags: [],
    },
  ],

  // --- Vinyles (l'étagère à gauche) --------------------------------------
  // cover  : image de la pochette (dans public/images/covers/)
  // colors : 3 couleurs [fond, motif, détail] — la 2e colore l'étiquette du disque
  // motif  : 'circle', 'stripes', 'wave' ou 'diamond' (utilisé seulement s'il n'y a pas de cover)
  // spotify : lien vers l'album (clic droit sur l'album dans Spotify → Partager → Copier le lien)
  vinyls: [
    {
      album: 'Nostalgia',
      cover: '/images/covers/nostalgia.jpg',
      motif: 'circle',
      artist: 'Chase Atlantic',
      colors: ['#2a0a12', '#d1284f', '#ffb3c7'],
      spotify: 'https://open.spotify.com/search/Nostalgia%20Chase%20Atlantic',
    },
    {
      album: 'Wiped Out!',
      cover: '/images/covers/wiped-out.jpg',
      motif: 'stripes',
      artist: 'The Neighbourhood',
      colors: ['#111111', '#e8e8e8', '#7a7a7a'],
      spotify: 'https://open.spotify.com/search/Wiped%20Out%20The%20Neighbourhood',
    },
    {
      album: 'AM',
      cover: '/images/covers/am.jpg',
      motif: 'wave',
      artist: 'Arctic Monkeys',
      colors: ['#050505', '#f4f4f4', '#3a3a3a'],
      spotify: 'https://open.spotify.com/search/AM%20Arctic%20Monkeys',
    },
    {
      album: 'Diamond Eyes',
      cover: '/images/covers/diamond-eyes.jpg',
      motif: 'diamond',
      artist: 'Deftones',
      colors: ['#cfe3ee', '#1c2a3a', '#ffffff'],
      spotify: 'https://open.spotify.com/search/Diamond%20Eyes%20Deftones',
    },
  ],

  // --- Livres (en bas de l'étagère à vinyles) ---------------------------
  // cover : couverture (dans public/images/books/)
  // spine : couleurs de la tranche dessinée dans la scène [fond, détail]
  books: [
    { title: "L'Étranger", author: 'Albert Camus', cover: '/images/books/etranger.jpg', spine: ['#efeae0', '#d1284f'] },
    { title: "L'Incolore Tsukuru Tazaki et ses années de pèlerinage", author: 'Haruki Murakami', cover: '/images/books/tsukuru.jpg', spine: ['#dfe6ee', '#2b4a7a'] },
    { title: 'The Perks of Being a Wallflower', author: 'Stephen Chbosky', cover: '/images/books/perks.jpg', spine: ['#d8e33a', '#1a1a1a'] },
    { title: 'A Court of Thorns and Roses', author: 'Sarah J. Maas', cover: '/images/books/acotar.jpg', spine: ['#e0303c', '#f5d547'] },
    { title: 'The Metamorphosis', author: 'Franz Kafka', cover: '/images/books/metamorphosis.jpg', spine: ['#e6dcc2', '#1a1426'] },
  ],

  // --- Contacts (la porte de la chambre noire) ---------------------------
  contacts: {
    email: 'hanna.peri@aivancity.education',
    linkedin: 'https://www.linkedin.com/in/peri-hanna-1b2b32372/',
    github: 'https://github.com/h-peri',
  },

  // --- Textes de l'interface ---------------------------------------------
  ui: {
    fr: {
      metaDescription: 'Portfolio de Peri, étudiante en intelligence artificielle.',
      hint: 'Clique sur les objets du studio',
      swipeHint: '← glisse pour tourner autour de la chambre →',
      views: { front: 'Vue de face', corner: 'Vue du coin', side: 'Vue de côté', back: 'Vue de dehors', role: 'Chambre en 3D' },
      menuTitle: 'Accès rapide',
      soundOn: 'Son : activé',
      soundOff: 'Son : coupé',
      close: 'Fermer',
      switchLang: 'English',
      objects: {
        prints: 'Projets',
        camera: 'À propos',
        film: 'Compétences',
        moodboard: 'Passions',
        door: 'Contact',
        vinyls: 'Vinyles',
        books: 'Livres',
      },
      projectsTitle: 'Tirages développés',
      featuredTitle: 'Projets vedettes',
      allReposTitle: 'Tous mes dépôts GitHub',
      reposEmpty: 'Les dépôts apparaîtront ici automatiquement.',
      noLinkYet: 'Lien bientôt',
      seeProject: 'Voir le projet',
      updated: 'mis à jour le',
      aboutTitle: 'Portrait',
      passionsTitle: 'Moodboard',
      skillsTitle: 'Pellicules',
      contactTitle: 'Chambre noire',
      contactIntro: 'La lumière rouge est allumée, mais tu peux frapper :',
      vinylsTitle: 'Sur la platine',
      roomCredit: 'Chambre 3D créée par',
      booksTitle: 'Ma bibliothèque',
      listen: 'Écouter sur Spotify',
      footer: 'Développé en chambre noire avec Astro',
    },
    en: {
      metaDescription: 'Portfolio of Peri, artificial intelligence student.',
      hint: 'Click the objects in the studio',
      swipeHint: '← drag to look around the room →',
      views: { front: 'Front view', corner: 'Corner view', side: 'Side view', back: 'Outside view', role: '3D room' },
      menuTitle: 'Quick access',
      soundOn: 'Sound: on',
      soundOff: 'Sound: off',
      close: 'Close',
      switchLang: 'Français',
      objects: {
        prints: 'Projects',
        camera: 'About',
        film: 'Skills',
        moodboard: 'Passions',
        door: 'Contact',
        vinyls: 'Vinyls',
        books: 'Books',
      },
      projectsTitle: 'Developed prints',
      featuredTitle: 'Featured projects',
      allReposTitle: 'All my GitHub repos',
      reposEmpty: 'Repositories will show up here automatically.',
      noLinkYet: 'Link coming soon',
      seeProject: 'See project',
      updated: 'updated',
      aboutTitle: 'Portrait',
      passionsTitle: 'Moodboard',
      skillsTitle: 'Film rolls',
      contactTitle: 'Darkroom',
      contactIntro: "The red light is on, but feel free to knock:",
      vinylsTitle: 'On the turntable',
      roomCredit: '3D room made by',
      booksTitle: 'My bookshelf',
      listen: 'Listen on Spotify',
      footer: 'Developed in the darkroom with Astro',
    },
  },
};
