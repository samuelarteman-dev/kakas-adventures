// Le minutage des scènes : durée, moments clés et bruitages. Sans navigateur, donc testable.
import type { TypeFin } from '../regles/partie';
import type { NomBruit } from '../son/bruitages';

/** Un bruitage à jouer à un moment précis de la scène, en s. */
export type Repere = readonly [moment: number, bruit: NomBruit];

/** L'ouverture des égouts, en huit plans. Chaque valeur est le début d'un moment, en s. */
export const OUVERTURE = {
  leve: 1.7, // 1. la rue : la caméra quitte la plaque et remonte l'immeuble
  fenetre: 3, // 2. la fenêtre
  court: 3.55, // derrière la vitre, il passe
  porte: 5, // 3. la porte claque
  tombe: 5.35, // le pyjama
  journal: 5.85,
  cuvette: 6.5, // 4. vu du fond
  fesses: 7,
  chute: 8.3, // ils tombent, main dans la main
  eau: 9.5, // 5. dans l'eau
  coeur: 10.2,
  chaine: 11.5, // 6. la chasse
  chasse: 11.95,
  courant: 12.3, // l'eau rugit, et tout ralentit
  lachent: 13.9, // leurs mains se quittent
  immeuble: 15, // 7. l'immeuble en coupe
  separe: 16.2, // elle à droite, lui tout droit
  siphon: 17, // 8. il atterrit
  pose: 17.22,
  duree: 18,
} as const;

export const REPERES_OUVERTURE: readonly Repere[] = [
  [0.1, 'goutte'],
  [0.9, 'goutte'],
  [1.6, 'goutte'],
  [OUVERTURE.court, 'course'],
  [OUVERTURE.porte, 'claque'],
  [OUVERTURE.tombe + 0.2, 'floc'],
  [OUVERTURE.journal, 'journal'],
  [OUVERTURE.fesses, 'installe'],
  [OUVERTURE.chute, 'pop'],
  [OUVERTURE.eau, 'plouf'],
  [OUVERTURE.coeur, 'coeur'],
  [OUVERTURE.chaine + 0.3, 'verrou'],
  [OUVERTURE.chasse, 'chasse'],
  [OUVERTURE.lachent, 'glisse'],
  [OUVERTURE.immeuble, 'tuyauterie'],
  [OUVERTURE.siphon, 'pop'],
  [OUVERTURE.pose, 'atterrissage'],
];

export const ENTIER = { saut: 0.7, pose: 1.4, mains: 1.7, coeur: 2.3, glissade: 3, fonte: 4, bulles: 7, duree: 10 } as const;
export const GRAIN = { bras: 1.1, fonte: 2.4, chute: 4.4, flotte: 4.8, arrive: 7.3, serre: 7.9, duree: 10 } as const;
export const EPURATION = { arret: 1.3, vanne: 1.9, station: 3.3, champ: 6.3, clin: 7.6, duree: 10 } as const;

export const GAMEOVER = { couchant: 0.6, nuit: 3.4, coeur: 4, duree: 6 } as const;

/** Les fins du niveau 1. */
export const FINS: Record<Exclude<TypeFin, 'etoile' | 'engrais'>, { duree: number; reperes: readonly Repere[] }> = {
  entier: {
    duree: ENTIER.duree,
    reperes: [
      [ENTIER.saut, 'saut'],
      [ENTIER.pose, 'atterrissage'],
      [ENTIER.coeur, 'coeur'],
      [ENTIER.glissade + 0.3, 'plouf'],
      [ENTIER.fonte, 'bulle'],
      [ENTIER.fonte + 1.2, 'bulle'],
      [ENTIER.fonte + 2.2, 'bulle'],
      [ENTIER.bulles, 'coeur'],
    ],
  },
  grain: {
    duree: GRAIN.duree,
    reperes: [
      [GRAIN.fonte, 'bulle'],
      [GRAIN.fonte + 1, 'bulle'],
      [GRAIN.chute + 0.35, 'goutte'],
      [GRAIN.arrive, 'grain'],
      [GRAIN.serre + 0.4, 'coeur'],
    ],
  },
  epuration: {
    duree: EPURATION.duree,
    reperes: [
      [EPURATION.vanne, 'vanne'],
      [EPURATION.station, 'bulle'],
      [EPURATION.station + 1.4, 'bulle'],
      [EPURATION.clin, 'coeur'],
    ],
  },
  gameover: {
    duree: GAMEOVER.duree,
    reperes: [
      [GAMEOVER.couchant, 'goutte'],
      [GAMEOVER.nuit, 'bulle'],
      [GAMEOVER.coeur, 'coeur'],
    ],
  },
};

// Le niveau 2, « La station ».

/** La réincarnation : 8 secondes au maximum. */
export const REINCARNATION = {
  texte: 0.4, // « Ils s'aimaient trop… »
  nuages: 1, // le cœur les traverse
  noir: 2.6, // le ciel s'éteint, les étoiles s'allument
  station: 3.3, // un point, puis un monstre
  eclat: 5.5, // le cœur éclate contre le hublot
  titre: 5.9,
  duree: 8,
} as const;

export const REPERES_REINCARNATION: readonly Repere[] = [
  [0.1, 'bulle'],
  [REINCARNATION.nuages, 'bulle'],
  [REINCARNATION.noir, 'bulle'],
  [REINCARNATION.eclat, 'bulleDEau'],
  [REINCARNATION.eclat + 0.05, 'coeur'],
];

/** L'ouverture de la station : 18 secondes, sept plans. Les plans commencent en orbite, equipage, commandes, rose, bouton, odile et regard. */
export const OUVERTURE_STATION = {
  // 1. L'orbite, 3 s
  nom: 1.25, // le nom est au milieu de l'image
  plonge: 2.1, // la caméra plonge vers un hublot allumé, sans brusquer les yeux
  // 2. L'équipage, 3 s
  equipage: 3,
  cuisine: 3.75, // du tapis roulant à la nouille
  porte: 4.7, // de la nouille à la porte
  // 3. Les commandes, 2 s
  commandes: 6,
  ceinture: 6.35,
  pieds: 6.7,
  leviers: 6.95,
  // 4. L'apesanteur, 4 s
  rose: 8, // l'arrondi entre par le haut
  couple: 8.5, // ils apparaissent
  pret: 8.8, // les yeux fermés, prêts à tomber
  etonnes: 9.6, // ils ne tombent pas : ils se regardent
  valse: 10.2,
  coeur: 11.1,
  // 5. L'aspiration, 3 s
  bouton: 12,
  appuie: 12.4,
  aspire: 12.75, // le papier s'envole
  glisse: 13, // leurs mains glissent
  lachent: 13.5,
  disparue: 14.2, // Kakette est dans le conduit, Kaka tient la sangle
  // 6. ODILE, 1,5 s
  odile: 15,
  oeil: 15.2,
  intrus: 15.5,
  // 7. Kaka lâche, 1,5 s
  regard: 16.5,
  lache: 17.15,
  duree: 18,
} as const;

export const REPERES_OUVERTURE_STATION: readonly Repere[] = [
  [OUVERTURE_STATION.plonge, 'glisse'],
  [OUVERTURE_STATION.porte + 0.6, 'gratte'],
  [OUVERTURE_STATION.ceinture, 'bouton'],
  [OUVERTURE_STATION.pieds, 'pop'],
  [OUVERTURE_STATION.pieds + 0.15, 'pop'],
  [OUVERTURE_STATION.leviers + 0.3, 'bip'],
  [OUVERTURE_STATION.couple, 'pop'],
  [OUVERTURE_STATION.coeur, 'coeur'],
  [OUVERTURE_STATION.appuie, 'bouton'],
  [OUVERTURE_STATION.aspire, 'aspiration'],
  [OUVERTURE_STATION.lachent, 'glisse'],
  [OUVERTURE_STATION.disparue - 0.1, 'pop'],
  [OUVERTURE_STATION.oeil, 'bip'],
  [OUVERTURE_STATION.lache, 'glisse'],
  [OUVERTURE_STATION.lache + 0.6, 'pop'],
];

export const ENTIER_STATION = {
  elan: 0.8,
  rate: 1.7, // ils se croisent sans se toucher
  mur: 2.8, // chacun arrive au mur d'en face
  retour: 3.3,
  mains: 4.5,
  coeur: 4.9,
  detache: 6, // le cargo, vu du dehors
  terre: 7.4, // elle monte dans le hublot
  or: 8.4,
  duree: 10,
} as const;
export const GRAIN_STATION = { bras: 0.6, effrite: 1.5, part: 3, arrive: 5.8, garde: 6.5, detache: 7.9, duree: 10 } as const;
export const ETOILE = {
  sas: 0.5, // la porte saute
  silence: 2.2, // dehors : plus un son
  chute: 4.4, // il s'approche de la Terre
  flamme: 5.5,
  sol: 7, // la rivière, la nuit
  passe: 7.6, // l'étoile filante
  fenetre: 8.8,
  duree: 10,
} as const;

/** Les fins du niveau 2. */
export const FINS_STATION: Record<'entier' | 'grain' | 'etoile', { duree: number; reperes: readonly Repere[] }> = {
  entier: {
    duree: ENTIER_STATION.duree,
    reperes: [
      [ENTIER_STATION.elan, 'poussee1'],
      [ENTIER_STATION.mur, 'atterrissage'],
      [ENTIER_STATION.retour, 'poussee2'],
      [ENTIER_STATION.coeur, 'coeur'],
      [ENTIER_STATION.detache, 'sas'],
      [ENTIER_STATION.or, 'coeur'],
    ],
  },
  grain: {
    duree: GRAIN_STATION.duree,
    reperes: [
      [GRAIN_STATION.effrite, 'bulle'],
      [GRAIN_STATION.effrite + 0.8, 'bulle'],
      [GRAIN_STATION.arrive, 'grain'],
      [GRAIN_STATION.garde + 0.3, 'coeur'],
      [GRAIN_STATION.detache, 'sas'],
    ],
  },
  etoile: {
    duree: ETOILE.duree,
    // Après le sas, rien : dans l'espace, on n'entend rien. Le monde sonne à nouveau quand une fenêtre s'allume.
    reperes: [
      [0, 'bip'],
      [0.18, 'bip'],
      [0.34, 'bip'],
      [ETOILE.sas, 'sas'],
      [ETOILE.sas + 0.1, 'aspiration'],
      [ETOILE.fenetre, 'grain'],
    ],
  },
};

// Le niveau 3, « Le festival ».

/** La réincarnation : 4 secondes. Elle finit exactement là où l'ouverture commence. */
export const REINCARNATION_FESTIVAL = {
  chute: 0.2, // l'étincelle dorée du cargo tombe
  etoile: 1.5, // elle devient une étoile filante
  prairie: 2, // le sol arrive
  passe: 3.2, // elle disparaît derrière la colline
  duree: 4,
} as const;

export const REPERES_REINCARNATION_FESTIVAL: readonly Repere[] = [
  [REINCARNATION_FESTIVAL.chute, 'eclat'],
  [REINCARNATION_FESTIVAL.etoile, 'etoile'],
];

/** L'ouverture en huit plans : 18 secondes au maximum. */
export const OUVERTURE_FESTIVAL = {
  prairie: 0, // 1. la prairie, plan très large
  ecran: 0.7, // « Le festival »
  phrase: 1.7, // « Trois jours de musique. Une seule cabine. »
  refrain: 3.5, // 2. le feu d'artifice
  smiley: 4.2,
  plonge: 5.5, // 3. la descente au-dessus de la foule
  affiche: 6.75, // on passe devant l'affiche des concerts
  file: 8, // 4. la cabine, et la file
  tambourine: 8.45,
  occupe: 9.3,
  zoom: 10.5, // 5. à travers la porte
  porte: 11.1, // la musique s'étouffe
  trou: 11.6,
  fond: 12, // 6. la chute
  fesses: 12.05,
  tombent: 13.25,
  coeur: 13.75,
  separation: 14.5, // 7. la séparation
  rebond: 14.95,
  ploc: 16.5,
  loin: 17, // 8. là-bas, dans le noir
  eclat: 17.3,
  duree: 18,
} as const;

export const REPERES_OUVERTURE_FESTIVAL: readonly Repere[] = [
  [0, 'acclame'],
  [OUVERTURE_FESTIVAL.refrain - 0.5, 'fuseeLancee'],
  [OUVERTURE_FESTIVAL.refrain, 'boum'],
  [OUVERTURE_FESTIVAL.refrain + 0.05, 'acclame'],
  [OUVERTURE_FESTIVAL.smiley, 'boum'],
  [OUVERTURE_FESTIVAL.smiley + 0.6, 'boumLoin'],
  [OUVERTURE_FESTIVAL.plonge + 0.3, 'acclame'],
  [OUVERTURE_FESTIVAL.affiche + 0.2, 'sifflets'],
  [OUVERTURE_FESTIVAL.tambourine, 'tambourine'],
  [OUVERTURE_FESTIVAL.occupe, 'verrou'],
  [OUVERTURE_FESTIVAL.occupe + 0.1, 'ohhh'],
  [OUVERTURE_FESTIVAL.occupe + 0.55, 'tambourine'],
  [OUVERTURE_FESTIVAL.porte, 'claque'],
  [OUVERTURE_FESTIVAL.fesses, 'installe'],
  [OUVERTURE_FESTIVAL.tombent - 1.1, 'roulement'],
  [OUVERTURE_FESTIVAL.tombent, 'pop'],
  [OUVERTURE_FESTIVAL.coeur, 'coeur'],
  [OUVERTURE_FESTIVAL.rebond, 'rebondPQ'],
  [OUVERTURE_FESTIVAL.rebond + 0.1, 'voixAuLoin'],
  [OUVERTURE_FESTIVAL.ploc, 'ploc'],
  [OUVERTURE_FESTIVAL.eclat, 'eclat'],
];

/** « Entier » : la porte de la cabine, puis la colline. */
export const ENTIER_FESTIVAL = {
  coup: 0.4, // un premier coup de pied
  porte: 0.95, // le second est le bon
  air: 1.5,
  colline: 2.6,
  tete: 4, // la tête de l'un contre l'autre
  lampes: 4.8, // les premières lampes s'allument
  coeur: 6.4,
  bouquet: 8.4,
  duree: 10,
} as const;
/** « Grain » : le premier rang. */
export const GRAIN_FESTIVAL = {
  attaque: 1.1, // le groupe attaque
  leve: 2.2, // elle lève les bras
  cherche: 3.6, // un projecteur se promène
  trouve: 4.7, // et le trouve
  ecran: 5.4, // il devient énorme
  coeur: 7,
  duree: 10,
} as const;
/** « Pur engrais » : la benne, le tapis, la ferme. */
export const ENGRAIS_FESTIVAL = {
  tuyau: 0.7,
  aspire: 1.3,
  mains: 2.3,
  tapis: 3.2,
  secoue: 4.2,
  sac: 5.1,
  tampon: 5.8,
  ferme: 6.7,
  reveil: 7.6, // deux paires d'yeux s'ouvrent
  coeur: 8.5,
  duree: 10,
} as const;

/** Les fins du niveau 3. */
export const FINS_FESTIVAL: Record<'entier' | 'grain' | 'engrais', { duree: number; reperes: readonly Repere[] }> = {
  entier: {
    duree: ENTIER_FESTIVAL.duree,
    reperes: [
      [ENTIER_FESTIVAL.coup, 'verrou'],
      [ENTIER_FESTIVAL.porte, 'claque'],
      [ENTIER_FESTIVAL.air, 'soupir'],
      [ENTIER_FESTIVAL.lampes, 'eclat'],
      [ENTIER_FESTIVAL.lampes + 1.1, 'eclat'],
      [ENTIER_FESTIVAL.coeur, 'coeur'],
      [ENTIER_FESTIVAL.bouquet, 'boumLoin'],
      [ENTIER_FESTIVAL.bouquet + 0.5, 'boumLoin'],
    ],
  },
  grain: {
    duree: GRAIN_FESTIVAL.duree,
    reperes: [
      [0.2, 'scande'],
      [GRAIN_FESTIVAL.attaque, 'acclame'],
      [GRAIN_FESTIVAL.leve, 'saut'],
      [GRAIN_FESTIVAL.trouve, 'grain'],
      [GRAIN_FESTIVAL.ecran, 'acclame'],
      [GRAIN_FESTIVAL.ecran + 0.8, 'sifflets'],
      [GRAIN_FESTIVAL.coeur, 'coeur'],
      [GRAIN_FESTIVAL.coeur + 0.6, 'boum'],
    ],
  },
  engrais: {
    duree: ENGRAIS_FESTIVAL.duree,
    reperes: [
      [0, 'benne'],
      [ENGRAIS_FESTIVAL.tuyau, 'ressort'],
      [ENGRAIS_FESTIVAL.aspire, 'aspiration'],
      [ENGRAIS_FESTIVAL.mains, 'coeur'],
      [ENGRAIS_FESTIVAL.tapis + 0.1, 'charge'],
      [ENGRAIS_FESTIVAL.secoue, 'roulement'],
      [ENGRAIS_FESTIVAL.sac, 'sac'],
      [ENGRAIS_FESTIVAL.tampon, 'claque'],
      [ENGRAIS_FESTIVAL.reveil, 'pop'],
      [ENGRAIS_FESTIVAL.coeur, 'coeur'],
    ],
  },
};

/** L'écran titre : l'eau tourne, le radeau part vers le milieu, puis toute l'image est aspirée. */
export const TOURBILLON = { tourne: 0.5, duree: 1.9 } as const;

/** L'entrée dans une cabine : la porte s'ouvre en grand, ils entrent, on plonge derrière eux. */
export const ENTREE = { ouvre: 0.3, plonge: 0.35, duree: 1.05 } as const;

/** La boucle : 9 secondes au maximum, de la colline du festival à la fenêtre de Kévin. */
export const BOUCLE = { pousse: 0.3, fruits: 0.95, noeud: 1.75, main: 2.1, cueille: 2.55, assiette: 3.1, pique: 4.05, miam: 4.55, facade: 5, lumiere: 5.75, accueil: 8.2, duree: 9 } as const;
export const REPERES_BOUCLE: readonly Repere[] = [
  [BOUCLE.pousse, 'glisse'],
  [BOUCLE.fruits, 'pop'],
  [BOUCLE.fruits + 0.18, 'pop'],
  [BOUCLE.noeud, 'coeur'],
  [BOUCLE.cueille, 'bouchon'],
  [BOUCLE.assiette + 0.3, 'atterrissage'],
  [BOUCLE.assiette + 0.44, 'atterrissage'],
  [BOUCLE.pique, 'pique'],
  [BOUCLE.miam, 'croque'],
  [BOUCLE.lumiere, 'bouton'],
];
