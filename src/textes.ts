// Textes du jeu, repris mot pour mot de la section 9 du document.
export const TEXTES = {
  titre: "KAKA'S ADVENTURES",
  sousTitre: "L'amour, ça coule de source.",
  depart: 'Tirer la chasse',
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
  },
  score: 'Score : {score}',
  nouveauRecord: 'Nouveau record !',
  rejouer: 'Tirer encore la chasse',
  pause: 'Pause',
  reprendre: 'Reprendre',
  sonOui: 'Son : oui',
  sonNon: 'Son : non',
  portrait: 'Tourne ton téléphone. Kaka a besoin de place.',
} as const;

/** Inscription dessinée sur les lingettes, demandée en section 6. */
export const ETIQUETTE_LINGETTE = 'biodégradable';
