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
export const FINS: Record<Exclude<TypeFin, 'etoile'>, { duree: number; reperes: readonly Repere[] }> = {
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
