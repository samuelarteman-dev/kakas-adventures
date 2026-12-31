// Textes du jeu, repris mot pour mot de la section 9 du document, et de la section 5 des finitions.
export const TEXTES = {
  titre: "KAKA'S ADVENTURES",
  sousTitre: "L'amour, ça coule de source.",
  depart: 'Tirer la chasse',
  egouts: 'Les égouts',
  station: 'La station',
  festival: 'Le festival',
  record: 'Record : {score}',
  passer: 'Passer',
  aideAvance: "Avance. Elle t'attend.",
  aideSaut: 'Saute.',
  aideEau: "L'eau te ronge. Ne traîne pas.",
  aideFeuille: 'Garde le saut appuyé : ouvre la feuille.',
  aideRat: 'Vise la tête.',
  aideLingette: 'Secoue-toi ! Saute, saute, saute.',
  passageMoyen: 'Tu as fondu. Tu sautes plus haut.',
  passagePetit: 'Il ne reste presque rien de toi. Plus un choc.',
  passage: 'Sauvé des eaux.',
  mortEau: 'Dissous.',
  mortChoc: 'En miettes.',
  trognon: 'Des fibres ! Te revoilà en forme.',
  graineVie: '+1 vie. Le maïs survit à tout.',
  derniereChance: 'Dernière chance.',
  pluieFaiblit: 'La pluie faiblit !',
  raoulArrive: 'RAOUL, videur',
  raoulReplique: "« T'es pas sur la liste. »",
  raoulVaincu: 'Raoul a perdu ses dents. Et son poste.',
  fins: {
    entier: {
      titre: 'Enfin réunis',
      texte: "Ils se sont dissous l'un dans l'autre. Les poissons en parlent encore.",
    },
    grain: {
      titre: "Un grain, c'est tout",
      texte: "Kakette l'a gardé contre elle. Le maïs, lui, reste toujours.",
    },
    epuration: {
      titre: "Station d'épuration",
      texte: "La pluie s'est arrêtée. Kaka a fini en engrais. Au moins, il aura servi à quelque chose.",
    },
    gameover: {
      titre: 'Game over',
      texte: 'Il ne reste rien de Kaka. Kakette, elle, attend toujours.',
    },
  },
  score: 'Score : {score}',
  nouveauRecord: 'Nouveau record !',
  rejouer: 'Tirer encore la chasse',
  suivante: 'Vie suivante',
  pause: 'Pause',
  reprendre: 'Reprendre',
  sonOui: 'Son : oui',
  sonNon: 'Son : non',
  portrait: 'Tourne ton téléphone. Kaka a besoin de place.',
} as const;

/** Les textes du niveau 2, mot pour mot. */
export const TEXTES_STATION = {
  phrase: "Dans l'espace, personne ne t'entend pousser.",
  reincarnation: "Ils s'aimaient trop pour une seule vie.",
  aideDepart: 'Elle est tout au bout de la station.',
  aideSaut: 'Ici, tu pèses trois fois rien.',
  aideBulle: "L'eau flotte. Elle ronge toujours.",
  aideConduit: 'Plus de sol. Saute, saute encore.',
  aidePoussee: "Chaque poussée t'arrache un bout de toi.",
  aideAspirobot: 'Vise le dessus.',
  passage: 'Bien arrimé.',
  cargo: 'Le cargo va partir !',
  odileArrive: 'ODILE, service hygiène',
  odileReplique: '« Déchet non conforme. »',
  odileCombat: 'Attire-la sur une lingette.',
  odileTombe: 'Ça bouche ! Vite, le bouton rouge !',
  odileVaincue: 'ODILE redémarre. Mise à jour 1 sur 4\u202f812.',
  fins: {
    entier: {
      titre: 'Même vaisseau',
      texte: 'Même vaisseau, même hublot, même odeur. La Terre peut attendre.',
    },
    grain: {
      titre: 'Un grain à bord',
      texte: 'Il flotte dans la cabine. Kakette ne le quitte pas des yeux.',
    },
    etoile: {
      titre: 'Étoile filante',
      texte: "Kaka a traversé le ciel en trois secondes. En bas, quelqu'un a fait un vœu.",
    },
  },
} as const;

/** Les textes du niveau 3, mot pour mot. */
export const TEXTES_FESTIVAL = {
  phrase: 'Trois jours de musique. Une seule cabine.',
  reincarnation: 'Retombés sur Terre. Au pire endroit possible.',
  occupe: 'Occupé',
  aideDepart: 'Kakette est tombée plus loin. Cherche-la.',
  aideFesses: "Là-haut, quelqu'un s'installe.",
  aideOmbre: 'Une ombre au sol ? Bouge.',
  aideChasse: 'Il tire la chasse ! En hauteur !',
  aideMarche: 'Le caca sec fait une bonne marche.',
  aideGlisse: 'Ça glisse !',
  aidePQ: 'Ça colle ! Saute, saute, saute.',
  aideMouche: 'Mouche mélomane. Vise le casque.',
  aideNuage: 'Tu planes.',
  ruee: 'Fin du concert ! Ils arrivent tous !',
  montee: 'La fosse monte. Grimpe !',
  passage: 'Un rouleau plein ! Miracle.',
  benne: 'La benne arrive !',
  zonzonArrive: "DJ ZONZON, tête d'affiche",
  zonzonReplique: "« J'entends les couleurs. »",
  zonzonCombat: 'Quand elle pique, saute sur le casque.',
  zonzonVaincue: 'DJ ZONZON a perdu le rythme.',
  carreVip: 'Colombin a trouvé Kakette avant toi.',
  colombinArrive: 'COLOMBIN, roi de la fosse',
  colombinReplique: '« Dégage, crottin. »',
  colombinCombat: 'Attends-le au bord. Il se penche, tu sautes.',
  colombinVaincu: 'Colombin a pris un bain. Le dernier.',
  fins: {
    entier: {
      titre: 'Pass trois jours',
      texte: 'Ils ont fini par voir un concert. De loin, au propre, ensemble.',
    },
    grain: {
      titre: 'Premier rang',
      texte: "Kakette le porte à bout de bras. Il n'a jamais été aussi haut.",
    },
    engrais: {
      titre: 'Pur engrais',
      texte: "Ils ont fini dans le même sac. Les tomates n'ont jamais été aussi belles.",
    },
  },
  sac: 'PUR AMOUR',
} as const;

/** Inscription dessinée sur les lingettes, demandée en section 6. */
export const ETIQUETTE_LINGETTE = 'biodégradable';
