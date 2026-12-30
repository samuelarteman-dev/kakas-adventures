// Le minutage des scènes : durée, moments clés et bruitages. Sans navigateur, donc testable.
import type { TypeFin } from '../regles/partie';
import type { NomBruit } from '../son/bruitages';

/** Un bruitage à jouer à un moment précis de la scène, en s. */
export type Repere = readonly [moment: number, bruit: NomBruit];

/** L'ouverture : 12 secondes au maximum. Chaque valeur est le début d'un moment, en s. */
export const OUVERTURE = {
  chute: 1.1, // ils apparaissent sous l'arrondi rose
  main: 2.95, // gros plan sur leurs mains
  plouf: 5, // ils touchent l'eau
  coeur: 5.5,
  chasse: 6.7,
  glisse: 7.3, // le courant les écarte
  lachent: 8, // leurs mains se quittent
  aspiree: 8.9, // Kakette a disparu, Kaka tient le bord
  regard: 9.1, // il regarde le trou
  lache: 10.3, // il lâche prise
  duree: 11.5,
} as const;

export const REPERES_OUVERTURE: readonly Repere[] = [
  [OUVERTURE.chute - 0.1, 'pop'],
  [OUVERTURE.plouf, 'plouf'],
  [OUVERTURE.coeur, 'coeur'],
  [OUVERTURE.chasse, 'chasse'],
  [OUVERTURE.lachent, 'glisse'],
  [OUVERTURE.lache, 'glisse'],
  [OUVERTURE.lache + 0.75, 'plouf'],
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

/** L'ouverture de la station : 12 secondes au maximum. */
export const OUVERTURE_STATION = {
  rose: 0.4, // l'arrondi entre par le haut
  couple: 1.5, // ils apparaissent
  pret: 2, // les yeux fermés, prêts à tomber
  etonnes: 2.9, // ils ne tombent pas : ils se regardent
  valse: 3.8,
  coeur: 6,
  aspire: 7.1, // les toilettes démarrent, le papier s'envole
  glisse: 7.5, // leurs mains glissent
  lachent: 8.2,
  disparue: 9, // Kakette est dans le conduit, Kaka tient la sangle
  regard: 9.3,
  lache: 10.5,
  duree: 11.6,
} as const;

export const REPERES_OUVERTURE_STATION: readonly Repere[] = [
  [OUVERTURE_STATION.couple, 'pop'],
  [OUVERTURE_STATION.coeur, 'coeur'],
  [OUVERTURE_STATION.aspire, 'aspiration'],
  [OUVERTURE_STATION.lachent, 'glisse'],
  [OUVERTURE_STATION.disparue - 0.1, 'pop'],
  [OUVERTURE_STATION.lache, 'glisse'],
  [OUVERTURE_STATION.lache + 0.8, 'pop'],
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
