// La vie de Kaka et Kakette sur leur radeau, minute après minute. Que des règles : ni image, ni son. Le dessin est dans accueil.ts.
import type { NomPaire } from '../dessins/fesses';
import type { Tete } from '../dessins/couple';
import { doux, entre, part } from './mouvement';

export type Qui = 'kaka' | 'kakette';
const autre = (qui: Qui): Qui => (qui === 'kaka' ? 'kakette' : 'kaka');

/** Ce que font leurs bras. */
export type Bras = 'main' | 'coucou' | 'noeud' | 'croises' | 'pousse' | 'moulin' | 'pointe' | 'calin' | 'ventre' | 'front';
/** Quelqu'un, à un instant. `x` : le milieu de ses pieds. `y` : de combien il est en l'air. */
export interface Pose extends Omit<Tete, 'noeud'> {
  x: number;
  y?: number;
  bras?: Bras;
  /** Il tend une jambe vers l'eau : de 0 à 1. */
  jambe?: number;
}
/** Un petit dessin qui dit une émotion. `age` : depuis combien de temps il est là, en s. */
export interface Signe {
  quoi: 'coeur' | 'colere' | 'poussiere' | 'vitesse' | 'sueur' | 'fumee' | 'dodo' | 'eclat' | 'vapeur' | 'etoiles';
  x: number;
  y: number;
  age: number;
  sens?: -1 | 1;
}
export interface Tableau {
  kaka: Pose;
  kakette: Pose;
  signes: Signe[];
  /** Qui passe devant. */
  devant: Qui;
}

/** Ce que l'écran titre fait entendre. */
export type BruitDuTitre = 'bisou' | 'coeur' | 'dispute' | 'bouscule' | 'boude' | 'derape' | 'galope' | 'souffle' | 'pschitt' | 'rire' | 'baille' | 'eclat' | 'ronfle' | 'sursaut' | 'flaque' | 'coucou' | 'pouet' | 'tournis' | 'assis' | 'ombre' | 'occupe' | 'brule' | 'file' | 'pince' | 'ouf' | 'ploc';
type Repere = readonly [number, BruitDuTitre];

// Les scènes. Chacune est une petite partition : son temps donne tout le reste.

/** Suit des points [instant, valeur], en douceur de l'un à l'autre. */
function suivre(t: number, points: readonly (readonly [number, number])[]): number {
  let i = 0;
  while (i < points.length - 1 && t >= points[i + 1]![0]) i++;
  const [a, b] = [points[i]!, points[Math.min(points.length - 1, i + 1)]!];
  return b[0] <= a[0] ? a[1] : entre(a[1], b[1], doux(part(t, a[0], b[0])));
}
/** La valeur du moment : la dernière dont l'heure est passée. */
function selon<T>(t: number, moments: readonly (readonly [number, T])[]): T {
  let v = moments[0]![1];
  for (const [debut, valeur] of moments) if (t >= debut) v = valeur;
  return v;
}
const entreDeux = (t: number, a: number, b: number): boolean => t >= a && t < b;
/** Un petit bond, de 0 à 1 puis 0, entre deux instants. */
const bond = (t: number, a: number, b: number): number => (entreDeux(t, a, b) ? Math.sin(((t - a) / (b - a)) * Math.PI) : 0);
/** Un signe qui naît à `debut` et vit `duree`. */
const signe = (t: number, debut: number, duree: number, s: Omit<Signe, 'age'>): Signe[] => (entreDeux(t, debut, debut + duree) ? [{ ...s, age: t - debut }] : []);

interface Scene {
  duree: number;
  sons: readonly Repere[];
  jouer(t: number): Tableau;
}

/** La main dans la main. Ils se balancent, un cœur monte, et elle lui vole un bisou. */
const MAINS: Scene = {
  duree: 5.8,
  sons: [[0.7, 'coeur'], [3, 'bisou'], [3.5, 'coeur']],
  jouer(t) {
    const balance = Math.sin(t * 2.7) * 3;
    const bisou = suivre(t, [[0, 0], [2.5, 0], [3, 1], [3.4, 1], [3.8, 0]]);
    const pied = balance > 2 ? 1 : balance < -2 ? 2 : 0;
    return {
      kaka: { x: 165 + balance, penche: balance * 1.3, pied, humeur: selon(t, [[0, 'content'], [3, 'surpris'], [3.35, 'amoureux'], [5.2, 'tendre']] as const), regard: t < 2.6 ? [1, 0] : [1, 1], tourne: 2, tasse: entreDeux(t, 3, 3.3) ? -2 : 0, bras: 'main' },
      kakette: { x: 224 + balance - bisou * 15, penche: balance * 1.3 - bisou * 7, pied, humeur: selon(t, [[0, 'content'], [2.5, 'bisou'], [3.5, 'tendre'], [4.6, 'content']] as const), regard: [-1, 0], tourne: -2 - bisou * 2, bras: 'main' },
      signes: [...signe(t, 0.7, 1.9, { quoi: 'coeur', x: 195, y: 29 }), ...signe(t, 3.4, 1.9, { quoi: 'coeur', x: 188, y: 30 }), ...signe(t, 3.7, 1.8, { quoi: 'coeur', x: 200, y: 26 })],
      devant: 'kaka',
    };
  },
};

/** Ils se chamaillent, se bousculent, puis boudent dos à dos. Il jette quand même un œil. */
const DISPUTE: Scene = {
  duree: 6.2,
  sons: [[0.05, 'dispute'], [0.5, 'dispute'], [0.95, 'dispute'], [1.4, 'dispute'], [2, 'bouscule'], [2.6, 'bouscule'], [3.1, 'bouscule'], [4.1, 'boude'], [4.5, 'boude']],
  jouer(t) {
    const aQui = Math.floor(t / 0.45) % 2;
    const saute = Math.abs(Math.sin(((t % 0.45) / 0.45) * Math.PI)) * 4;
    const colle = entreDeux(t, 3.1, 3.7) ? Math.sin(t * 70) * 1.2 : 0;
    const kx = suivre(t, [[0, 160], [1.9, 162], [2.1, 142], [2.45, 142], [2.7, 180], [3, 174], [3.1, 173], [3.7, 173], [4.1, 167]]);
    const fx = suivre(t, [[0, 224], [1.75, 224], [2, 202], [2.4, 206], [2.65, 212], [2.85, 236], [3.1, 211], [3.7, 211], [4.1, 217]]);
    const crie = t < 1.8;
    return {
      kaka: {
        x: kx + colle, y: crie && !aQui ? saute : bond(t, 2, 2.2) * 5, tourne: t < 3.8 ? 3 : suivre(t, [[3.8, 3], [4.05, -4]]), regard: t < 3.9 ? [1, 0] : entreDeux(t, 5, 5.7) ? [1, 0] : [-1, 1],
        humeur: selon(t, [[0, aQui ? 'fache' : 'crie'], [1.8, 'fache'], [2, 'surpris'], [2.3, 'fache'], [2.6, 'effort'], [3.75, 'fache'], [4.1, 'boude'], [5, 'inquiet'], [5.7, 'boude']] as const),
        penche: suivre(t, [[0, 2], [1.95, 2], [2.1, -7], [2.45, 0], [2.65, 7], [3, 4], [3.7, 4], [4, 0]]), tasse: entreDeux(t, 3.1, 3.7) ? 2 : 0, bras: t < 1.8 ? (aQui ? undefined : 'pointe') : entreDeux(t, 2.5, 3.7) ? 'pousse' : t > 4.1 ? 'croises' : undefined,
      },
      kakette: {
        x: fx - colle, y: crie && aQui ? saute : bond(t, 2.7, 2.9) * 5, tourne: t < 3.8 ? -3 : suivre(t, [[3.8, -3], [4.05, 4]]), regard: t < 3.9 ? [-1, 0] : [1, 0],
        humeur: selon(t, [[0, aQui ? 'crie' : 'fache'], [1.8, 'effort'], [2.3, 'fache'], [2.65, 'surpris'], [3, 'effort'], [3.75, 'fache'], [4.15, 'boude']] as const),
        penche: suivre(t, [[0, -2], [1.75, -2], [2, -7], [2.4, 0], [2.65, 0], [2.8, 7], [3.1, -4], [3.7, -4], [4, 0]]), tasse: entreDeux(t, 3.1, 3.7) ? 2 : 0, bras: t < 1.8 ? (aQui ? 'pointe' : undefined) : entreDeux(t, 1.8, 2.3) || entreDeux(t, 3, 3.7) ? 'pousse' : t > 4.15 ? 'croises' : undefined,
      },
      signes: [
        ...[0, 1, 2, 3].flatMap((i) => signe(t, 0.1 + i * 0.45, 0.5, { quoi: 'colere', x: 192 + (i % 2 ? 9 : -7), y: 38 - (i % 3) * 8 })),
        ...[3.1, 3.3, 3.5].flatMap((d, i) => signe(t, d, 0.45, { quoi: 'colere', x: 192 + (i - 1) * 9, y: 46 - i * 3 })),
        ...signe(t, 2, 0.5, { quoi: 'poussiere', x: 154, y: 0, sens: -1 }), ...signe(t, 2.65, 0.5, { quoi: 'poussiere', x: 224, y: 0, sens: 1 }),
        ...signe(t, 4.15, 0.9, { quoi: 'vapeur', x: 148, y: 30, sens: -1 }), ...signe(t, 4.5, 0.9, { quoi: 'vapeur', x: 237, y: 30, sens: 1 }),
      ],
      devant: t < 2.4 ? 'kakette' : 'kaka',
    };
  },
};

/** Il lui court après, ne sait pas freiner, mouline au bord du vide. Alors c'est elle qui le poursuit. */
const COURSE: Scene = {
  duree: 6.3,
  sons: [[0.05, 'galope'], [0.6, 'galope'], [1.5, 'derape'], [2.1, 'rire'], [3.15, 'galope'], [3.7, 'galope'], [4.3, 'galope'], [5.1, 'souffle'], [5.6, 'souffle']],
  jouer(t) {
    const kx = suivre(t, [[0, 128], [1.25, 226], [1.75, 287], [2.75, 286], [3, 276], [3.1, 276], [3.75, 200], [5, 124]]);
    const fx = suivre(t, [[0, 186], [1.05, 258], [1.5, 238], [2.9, 234], [3.3, 258], [3.6, 250], [5, 176]]);
    const mouline = entreDeux(t, 1.7, 2.7);
    const souffle = t > 5 ? Math.round(1.5 + Math.sin(t * 11) * 1.5) : 0;
    return {
      kaka: {
        x: kx, tourne: selon(t, [[0, 3], [2.75, -3], [5, 3]]), regard: mouline ? [1, 1] : t < 2.8 ? [1, 0] : t < 5 ? [-1, 0] : [1, 0], y: bond(t, 3.1, 3.45) * 9,
        humeur: selon(t, [[0, 'malin'], [0.5, 'rit'], [1.45, 'surpris'], [1.7, 'terrorise'], [2.7, 'soulage'], [3, 'surpris'], [3.3, 'rit'], [5, 'essouffle']] as const),
        penche: t < 1.3 ? 6 : t < 1.7 ? -8 : mouline ? 3 + Math.sin(t * 13) * 6 : t < 3.1 ? 0 : t < 4.9 ? -6 : 0, tasse: souffle, pied: mouline ? (Math.sin(t * 16) > 0 ? 1 : 2) : undefined, bras: t < 1.3 ? 'pousse' : mouline ? 'moulin' : entreDeux(t, 2.7, 3) ? 'front' : undefined,
      },
      kakette: {
        x: fx, tourne: selon(t, [[0, 3], [1.15, 2], [3.4, -3]]), regard: t < 1 ? [-1, 0] : t < 3.3 ? [1, 0] : [-1, 0],
        humeur: selon(t, [[0, 'rit'], [1.5, 'surpris'], [1.95, 'rit'], [2.75, 'malin'], [3.4, 'effort'], [4, 'malin'], [5, 'essouffle']] as const),
        penche: t < 1 ? 6 : t < 1.4 ? -5 : t < 2.9 ? 0 : t < 3.3 ? 6 : t < 4.9 ? -6 : 0, tasse: t > 5 ? Math.round(1.5 + Math.sin(t * 11 + 2) * 1.5) : entreDeux(t, 1.95, 2.7) && Math.sin(t * 24) > 0 ? 1 : 0, bras: entreDeux(t, 1.95, 2.75) ? 'ventre' : entreDeux(t, 2.9, 4.9) ? 'pousse' : undefined,
      },
      signes: [
        ...(t < 1.2 ? [{ quoi: 'vitesse', x: kx - 26, y: 24, age: t, sens: -1 }] as const : []),
        ...(entreDeux(t, 3.5, 4.8) ? [{ quoi: 'vitesse', x: fx + 26, y: 24, age: t, sens: 1 }] as const : []),
        ...[1.3, 1.42, 1.54, 1.66].flatMap((d, i) => signe(t, d, 0.5, { quoi: 'poussiere', x: 236 + i * 13, y: 0, sens: -1 })), ...signe(t, 1.1, 0.5, { quoi: 'poussiere', x: 262, y: 0, sens: 1 }), ...signe(t, 3.35, 0.5, { quoi: 'poussiere', x: 264, y: 0, sens: 1 }),
        ...signe(t, 1.8, 0.9, { quoi: 'sueur', x: 287, y: 36 }), ...signe(t, 5, 1.3, { quoi: 'sueur', x: 124, y: 36 }), ...signe(t, 5.2, 1.1, { quoi: 'sueur', x: 176, y: 36 }),
      ],
      devant: t < 2.9 ? 'kaka' : 'kakette',
    };
  },
};

/** Chacun dans son coin, puis un pas, puis un autre. Et le câlin. */
const CALIN: Scene = {
  duree: 5.6,
  sons: [[2.45, 'assis'], [2.6, 'coeur'], [3.6, 'coeur'], [4.5, 'ouf']],
  jouer(t) {
    const serre = part(t, 2.3, 2.5);
    const berce = serre * Math.sin((t - 2.5) * 2.6) * 2.4 * (1 - part(t, 4.6, 5));
    const coups = (d: number): boolean => entreDeux(t, d, d + 0.45);
    return {
      kaka: {
        x: suivre(t, [[0, 134], [0.5, 134], [0.85, 142], [1.35, 142], [1.7, 150], [2.05, 150], [2.45, 181], [4.7, 181], [5.1, 176]]) + berce, y: bond(t, 2.05, 2.45) * 6,
        humeur: selon(t, [[0, 'inquiet'], [1.1, 'content'], [2.05, 'rit'], [2.45, 'tendre'], [4.5, 'soulage'], [5, 'amoureux']] as const), regard: coups(0.5) || t > 1.3 ? [1, 0] : [-1, 1], tourne: t < 0.4 ? -2 : 3, penche: berce * 1.6 + serre * 3 * (1 - part(t, 4.6, 5)), tasse: t > 2.4 && t < 2.6 ? 3 : 0, bras: entreDeux(t, 2.05, 4.8) ? 'calin' : undefined,
      },
      kakette: {
        x: suivre(t, [[0, 250], [0.9, 250], [1.25, 242], [1.7, 242], [2, 234], [2.1, 234], [2.45, 205], [4.7, 205], [5.1, 211]]) + berce, y: bond(t, 2.1, 2.45) * 6,
        humeur: selon(t, [[0, 'inquiet'], [1.4, 'content'], [2.05, 'rit'], [2.45, 'tendre'], [4.6, 'soulage'], [5.1, 'amoureux']] as const), regard: coups(0.9) || t > 1.5 ? [-1, 0] : [1, 1], tourne: t < 0.8 ? 2 : -3, penche: berce * 1.6 - serre * 3 * (1 - part(t, 4.6, 5)), tasse: t > 2.4 && t < 2.6 ? 3 : 0, bras: entreDeux(t, 2.1, 4.8) ? 'calin' : undefined,
      },
      signes: [[2.55, 148, 30], [2.7, 239, 32], [2.9, 193, 46], [3.7, 152, 24], [4, 236, 27]].flatMap(([d, x, y]) => signe(t, d!, 1.7, { quoi: 'coeur', x: x!, y: y! })),
      devant: 'kakette',
    };
  },
};

/** Un orteil dans l'eau. Mauvaise idée : ils sont solubles. */
const TREMPETTE: Scene = {
  duree: 6.2,
  sons: [[2.3, 'pschitt'], [2.75, 'rire'], [3.4, 'souffle'], [3.9, 'rire'], [4.2, 'souffle']],
  jouer(t) {
    const saute = entreDeux(t, 2.45, 4.3);
    return {
      kaka: {
        x: suivre(t, [[0, 138], [0.9, 108], [2.45, 106], [2.7, 124], [4.3, 138], [5, 140]]), y: bond(t, 2.42, 2.75) * 13 + (saute && t > 2.8 ? Math.abs(Math.sin((t - 2.8) * 9)) * 4 : 0),
        humeur: selon(t, [[0, 'content'], [1, 'inquiet'], [2.3, 'terrorise'], [3.1, 'effort'], [3.5, 'soulage'], [4.6, 'inquiet'], [5.5, 'content']] as const), regard: t < 2.4 ? [-1, 1] : t < 4.5 ? [-1, 1] : [1, 0], tourne: t < 4.5 ? -3 : 3,
        penche: suivre(t, [[0, 0], [1, 0], [2.2, 5], [2.45, 8], [2.7, 0]]), jambe: suivre(t, [[0, 0], [1.1, 0], [1.5, 0.5], [1.75, 0.3], [2.3, 1], [2.45, 1], [2.55, 0]]), pied: saute ? 1 : t > 1.1 && t < 2.5 ? 1 : undefined, bras: entreDeux(t, 2.4, 2.9) ? 'moulin' : undefined,
      },
      kakette: {
        x: suivre(t, [[0, 214], [2.7, 214], [5.2, 208]]), regard: [-1, 0], tourne: -3, humeur: selon(t, [[0, 'content'], [1.3, 'inquiet'], [2.3, 'surpris'], [2.7, 'rit'], [5.2, 'tendre']] as const),
        y: entreDeux(t, 2.7, 5) ? Math.abs(Math.sin(t * 8)) * 2 : 0, tasse: entreDeux(t, 2.7, 5) && Math.sin(t * 16) > 0 ? 2 : 0, penche: entreDeux(t, 2.7, 5) ? 2 : 0, bras: entreDeux(t, 2.7, 3.4) ? 'pointe' : entreDeux(t, 3.4, 5) ? 'ventre' : undefined,
      },
      signes: [
        ...[2.3, 2.38, 2.46, 2.56, 2.68].flatMap((d, i) => signe(t, d, 1.1, { quoi: 'fumee', x: 80 + (i % 3) * 5, y: -4 })),
        ...[2.9, 3.1, 3.3, 3.55, 3.8, 4.05].flatMap((d) => signe(t, d, 0.8, { quoi: 'fumee', x: 112 + (d - 2.9) * 11, y: 6 })), ...signe(t, 2.5, 0.8, { quoi: 'sueur', x: 118, y: 36 }),
      ],
      devant: 'kaka',
    };
  },
};

/** Elle arrange son nœud. Le temps qu'elle finisse, il dort, et il glisse contre elle. */
const SIESTE: Scene = {
  duree: 6.3,
  sons: [[0.55, 'baille'], [1.9, 'eclat'], [2.8, 'ronfle'], [4.3, 'ronfle'], [5.4, 'coeur']],
  jouer(t) {
    const glisse = suivre(t, [[0, 0], [2.6, 0], [3, 0.25], [3.3, 0.2], [3.9, 1]]);
    const hoche = entreDeux(t, 1.6, 2.6) ? Math.max(0, Math.sin((t - 1.6) * 6.3)) * 3 : 0;
    return {
      kaka: {
        x: 168 + glisse * 12, penche: glisse * 9, tasse: Math.round(hoche + glisse * 2 + (t > 3.9 ? Math.sin(t * 2.6) : 0)), tourne: glisse * 2, regard: [1, 1],
        humeur: selon(t, [[0, 'content'], [0.5, 'baille'], [1.4, 'sommeil'], [2.5, 'dort']] as const),
      },
      kakette: {
        x: 222 + part(t, 3.8, 3.9) * 2, tourne: t < 2.3 ? 2 : -2, penche: suivre(t, [[0, 0], [3.8, 0], [3.95, 3], [4.6, -3]]), regard: t < 2.4 ? [1, 0] : t < 3.8 ? [1, 1] : [-1, 1],
        humeur: selon(t, [[0, 'coquette'], [1.9, 'tendre'], [2.5, 'content'], [3.85, 'surpris'], [4.4, 'tendre']] as const), bras: t < 1.9 ? 'noeud' : undefined, noeudDe: t < 1.8 ? [Math.round(Math.sin(t * 9) * 1.4), Math.round(Math.cos(t * 7))] : [0, 0],
      },
      signes: [...signe(t, 1.85, 0.7, { quoi: 'eclat', x: 222, y: 44 }), ...[2.7, 3.5, 4.3, 5.1].flatMap((d) => signe(t, d, 1.5, { quoi: 'dodo', x: 146 + glisse * 6, y: 32, sens: -1 })), ...signe(t, 5.2, 1.1, { quoi: 'coeur', x: 255, y: 30 })],
      devant: 'kakette',
    };
  },
};

export const SCENES = { mains: MAINS, dispute: DISPUTE, course: COURSE, calin: CALIN, trempette: TREMPETTE, sieste: SIESTE } as const;
export type NomScene = keyof typeof SCENES;
export const NOMS_DES_SCENES = Object.keys(SCENES) as NomScene[];
/** Le temps de rejoindre sa place d'une scène à l'autre, en s. Compris dans les 5 à 7 secondes d'une scène. */
export const PASSAGE = 0.55;

// Un clic, une réaction.

interface Reaction {
  duree: number;
  bulle?: 'chatouille' | 'colle' | 'noeud' | 'mains';
  sons: readonly Repere[];
  jouer(t: number, x: number): { pose: Pose; signes?: Signe[] };
}
const REACTIONS: Record<Qui, Record<string, Reaction>> = {
  kaka: {
    sursaut: {
      duree: 0.95, bulle: 'chatouille', sons: [[0, 'sursaut']],
      jouer: (t, x) => ({ pose: { x, y: bond(t, 0, 0.42) * 15 + bond(t, 0.42, 0.66) * 4, humeur: t < 0.5 ? 'surpris' : 'content', tasse: t < 0.3 ? -4 : t < 0.5 ? 3 : 0, regard: [0, -1], bras: t < 0.45 ? 'moulin' : undefined }, signes: signe(t, 0.02, 0.6, { quoi: 'sueur', x, y: 50 }) }),
    },
    rire: {
      duree: 1.35, sons: [[0, 'rire'], [0.6, 'rire']],
      jouer: (t, x) => ({ pose: { x: x + Math.sin(t * 30) * 0.8, y: Math.abs(Math.sin(t * 13)) * 3, humeur: 'chatouille', tasse: Math.sin(t * 26) > 0 ? 3 : 0, penche: Math.sin(t * 9) * 4, bras: 'ventre' } }),
    },
    flaque: {
      duree: 2.3, bulle: 'colle', sons: [[0.02, 'flaque'], [1.5, 'flaque'], [1.85, 'pouet']],
      jouer(t, x) {
        const n = selon(t, [[0, 0], [0.04, 1], [0.1, 2], [0.17, 3], [0.25, 4], [1.5, 3], [1.6, 2], [1.7, 1], [1.8, 0]]);
        return { pose: { x, humeur: t < 1.8 ? 'surpris' : 'content', flaque: n, regard: t < 0.5 ? [0, -1] : Math.sin(t * 7) > 0 ? [1, -1] : [-1, -1], cligne: entreDeux(t, 0.95, 1.07), tasse: entreDeux(t, 1.8, 1.95) ? -4 : entreDeux(t, 1.95, 2.1) ? 2 : 0, y: bond(t, 1.8, 2) * 5 } };
      },
    },
    coucou: {
      duree: 1.4, sons: [[0.05, 'coucou']],
      jouer: (t, x) => ({ pose: { x, humeur: t < 0.9 ? 'content' : 'tendre', regard: [0, 0], penche: Math.sin(t * 8) * 3, y: bond(t, 0, 0.25) * 5, bras: 'coucou' } }),
    },
  },
  kakette: {
    coeur: {
      duree: 1.4, sons: [[0, 'bisou'], [0.3, 'coeur']],
      jouer: (t, x) => ({ pose: { x, humeur: t < 0.4 ? 'bisou' : 'amoureux', penche: t < 0.4 ? -4 : 0, tasse: t < 0.15 ? 2 : 0, y: bond(t, 0.15, 0.4) * 4 }, signes: [0.12, 0.3, 0.5].flatMap((d, i) => signe(t, d, 1, { quoi: 'coeur', x: x + (i - 1) * 22, y: i === 1 ? 44 : 34 })) }),
    },
    noeud: {
      duree: 1.45, bulle: 'noeud', sons: [[0, 'sursaut']],
      jouer: (t, x) => ({ pose: { x: x + (t < 0.7 ? Math.sin(t * 34) * 0.9 : 0), y: bond(t, 0, 0.22) * 6, humeur: t < 0.35 ? 'surpris' : 'fache', tasse: t < 0.25 ? -2 : 2, regard: [0, 0], bras: 'noeud' }, signes: signe(t, 0.3, 0.6, { quoi: 'colere', x: x + 27, y: 40 }) }),
    },
    dos: {
      duree: 1.6, bulle: 'mains', sons: [[0, 'boude']],
      jouer: (t, x) => ({ pose: { x, humeur: 'boude', tourne: t < 0.12 ? 4 : 0, dos: entreDeux(t, 0.12, 1.45), y: bond(t, 0, 0.24) * 5, penche: t > 0.5 && t < 1.4 ? Math.sin(t * 7) * 2 : 0 }, signes: signe(t, 0.2, 0.8, { quoi: 'vapeur', x: x + 20, y: 34, sens: 1 }) }),
    },
  },
};
export const NOMS_DES_REACTIONS = { kaka: Object.keys(REACTIONS.kaka), kakette: Object.keys(REACTIONS.kakette) } as const;
/** Cinq clics à moins d'une demi-seconde l'un de l'autre : la tête lui tourne. */
export const TOURNIS = { clics: 5, ecart: 0.55, vertige: 1, duree: 3.2 } as const;
/** Une bulle reste le temps d'être lue. */
export const LECTURE = 1.9;

export interface Bulle { qui: Qui; texte: 'chatouille' | 'colle' | 'noeud' | 'mains' | 'occupe' }

// Les fesses.

export const PAIRES_DU_TITRE: readonly NomPaire[] = ['presse', 'fontaine', 'constipe', 'raveuse', 'punk', 'licorne', 'regulier', 'siffleuse'];
/** Le premier passage, puis l'écart entre deux, en s. Chaque moment d'un passage, aussi. */
export const PASSAGES = { premier: 8, ecart: [15, 20], alerte: 1, descente: 1, suspense: 1.5, brulure: 0.5, fuite: 1, pince: 0.55, ouf: 1.3, doucement: 2.2 } as const;
/** Le bas des fesses quand elles sont installées, et quand on ne les voit plus. */
export const PLACE_DES_FESSES = { bas: 122, cache: -8, brule: 125 } as const;
/** Deux ronds, de chaque côté du milieu de l'image. */
export const RONDS = { ecart: 80, rx: 82, ry: 90 } as const;
type MomentDesFesses = 'alerte' | 'descente' | 'suspense' | 'brulure' | 'fuite';
export interface Passage {
  nom: NomPaire;
  moment: MomentDesFesses;
  /** Depuis le début de ce moment, en s. */
  age: number;
  /** D'où elles sont reparties, et si on les a pincées. */
  depuis: number;
  pince: boolean;
}

/** Ce qui change pour qui demande moins d'animations. */
export interface Confort { calme: boolean }

/** Un hasard qu'on peut rejouer : mêmes graines, mêmes surprises. */
function des(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let n = Math.imul(a ^ (a >>> 15), 1 | a);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

/** La place à toucher autour de quelqu'un, en px du jeu : au moins 44 px d'écran, et jamais plus bas que le radeau, loin des boutons. */
export function zoneATouche(px: number): { demi: number; haut: number; bas: number } {
  const [cote, bas] = [Math.max(50, 44 * px), 161];
  return { demi: cote / 2, haut: bas - Math.max(56, 44 * px), bas };
}

/** Serrés l'un contre l'autre, sous les fesses. */
const SERRES = { kaka: 176, kakette: 211 } as const;

export class VieDuCouple {
  scene: NomScene = 'mains';
  /** Où en est la scène, en s. Elle attend pendant une réaction et pendant les fesses. */
  t = 0;
  passage: Passage | undefined;
  /** Le temps avant les prochaines fesses. */
  avantLesFesses: number = PASSAGES.premier;
  bulles: (Bulle & { reste: number })[] = [];
  /** De combien la lumière a baissé : de 0 à 1. */
  nuit = 0;
  /** Ils soufflent encore, après les fesses. */
  private ouf = 0;
  private temps = 0;
  private reaction: { qui: Qui; nom: string; age: number; duree: number } | undefined;
  private derniere: Partial<Record<Qui, string>> = {};
  private dernierePaire: NomPaire | undefined;
  private paireSuivante: NomPaire;
  private clics: { qui: Qui; quand: number }[] = [];
  /** Là où on les voit, et d'où ils partent quand ils changent de place. */
  private vus = { kaka: 165, kakette: 224 };
  private depart = { kaka: 165, kakette: 224 };
  /** Avancement du changement de place, de 0 à 1. */
  private route = 1;
  private foulee = { kaka: 0, kakette: 0 };
  private bruits: BruitDuTitre[] = [];
  private readonly paquets = new Map<readonly string[], readonly string[]>();
  private readonly tirage: () => number;

  constructor(graine: number, private readonly confort: Confort = { calme: false }) {
    this.tirage = des(graine);
    this.paireSuivante = this.tirer(PAIRES_DU_TITRE, undefined);
  }

  /** Tire au sort comme dans un paquet de cartes : tout passe avant que rien ne revienne, et jamais deux fois la même chose de suite. */
  private tirer<T extends string>(liste: readonly T[], derniere: T | undefined): T {
    let paquet = (this.paquets.get(liste) ?? []) as T[];
    if (!paquet.some((v) => v !== derniere)) paquet = [...paquet, ...liste.filter((v) => !paquet.includes(v))];
    const choix = paquet.filter((v) => v !== derniere);
    const tiree = choix[Math.floor(this.tirage() * choix.length)]!;
    this.paquets.set(liste, paquet.filter((v) => v !== tiree));
    return tiree;
  }

  /** Le nom des fesses qui viennent, pour les peindre d'avance. */
  get prochaines(): NomPaire { return this.passage?.nom ?? this.paireSuivante; }
  get enReaction(): { qui: Qui; nom: string } | undefined { return this.reaction; }

  /** Fait passer le temps. Rend ce qu'on doit entendre. */
  avancer(dt: number): BruitDuTitre[] {
    this.temps += dt;
    this.bulles = this.bulles.filter((b) => (b.reste -= dt) > 0);
    this.avancerLesFesses(dt);
    const avant = { ...this.vus };
    if (this.reaction) this.avancerLaReaction(dt);
    else if (!this.passage && this.ouf <= 0) this.avancerLaScene(dt);
    else this.route = Math.min(1, this.route + dt / 0.45);
    if (!this.passage && this.ouf > 0) {
      this.ouf = Math.max(0, this.ouf - dt);
      // Ils ont soufflé : chacun rejoint sa place dans la scène.
      if (!this.ouf && !this.reaction) this.changerDePlace();
    }
    const { kaka, kakette } = this.brut();
    this.vus = { kaka: this.chemin('kaka', kaka.x), kakette: this.chemin('kakette', kakette.x) };
    for (const qui of ['kaka', 'kakette'] as const) this.foulee[qui] = Math.abs(this.vus[qui] - avant[qui]) > 6 * dt ? this.foulee[qui] + Math.abs(this.vus[qui] - avant[qui]) : 0;
    return this.bruits.splice(0);
  }

  private chemin(qui: Qui, vers: number): number {
    return entre(this.depart[qui], vers, doux(this.route));
  }
  /** Ils partent d'où on les voit, et rejoignent leur nouvelle place sans sauter. */
  private changerDePlace(): void {
    this.depart = { ...this.vus };
    this.route = 0;
  }

  private avancerLaScene(dt: number): void {
    if (this.route < 1) {
      this.route = Math.min(1, this.route + dt / PASSAGE);
      return;
    }
    const { duree, sons } = SCENES[this.scene];
    const avant = this.t;
    this.t += dt;
    this.entendre(sons, avant, this.t);
    if (this.t >= duree) this.jouerLaScene(this.tirer(NOMS_DES_SCENES, this.scene));
  }
  private entendre(sons: readonly Repere[], avant: number, apres: number): void {
    for (const [quand, bruit] of sons) if (quand >= avant && quand < apres) this.bruits.push(bruit);
  }

  /** Passe à cette scène. */
  jouerLaScene(nom: NomScene): void {
    this.reaction = undefined;
    this.scene = nom;
    this.t = 0;
    this.changerDePlace();
  }

  /** Qui est sous le pointeur ? Le couple d'abord, puis les fesses. `px` : combien de px du jeu dans un px de l'écran. */
  quiEstLa(x: number, y: number, px: number): Qui | 'fesses' | undefined {
    const { demi, haut, bas } = zoneATouche(px);
    const proche = (['kaka', 'kakette'] as const).map((qui) => ({ qui, loin: Math.abs(x - this.vus[qui]) })).sort((a, b) => a.loin - b.loin)[0]!;
    if (proche.loin <= demi && y >= haut && y <= bas) return proche.qui;
    return this.passage && this.passage.moment !== 'fuite' && this.surLesFesses(x, y) ? 'fesses' : undefined;
  }

  /** Un clic sur l'un des deux. La réaction part tout de suite. Rend ce qu'on doit entendre. */
  toucher(qui: Qui): BruitDuTitre[] {
    const { clics, ecart, duree } = TOURNIS;
    // Il a déjà le tournis : on le laisse retomber.
    if (this.reaction?.nom === 'tournis' && this.reaction.qui === qui) return [];
    this.clics = [...this.clics.filter((c) => c.qui === qui), { qui, quand: this.temps }].slice(-clics);
    const rapides = this.clics.length === clics && this.clics.every((c, i) => !i || c.quand - this.clics[i - 1]!.quand <= ecart);
    this.bulles = this.bulles.filter((b) => b.texte === 'occupe');
    if (rapides) {
      this.clics = [];
      this.reaction = { qui, nom: 'tournis', age: 0, duree };
      this.entendre([[0, 'tournis']], 0, 1);
    } else {
      const nom = this.tirer(NOMS_DES_REACTIONS[qui], this.derniere[qui]);
      this.derniere[qui] = nom;
      const { bulle, sons, duree } = REACTIONS[qui][nom]!;
      this.reaction = { qui, nom, age: 0, duree };
      if (bulle) this.bulles.push({ qui, texte: bulle, reste: LECTURE });
      this.entendre(sons, 0, 1e-6);
    }
    // Chacun s'arrête là où il est.
    this.depart = { ...this.vus };
    this.route = 1;
    return this.bruits.splice(0);
  }

  private avancerLaReaction(dt: number): void {
    const r = this.reaction!;
    const avant = r.age;
    r.age += dt;
    if (r.nom === 'tournis') this.entendre([[TOURNIS.vertige, 'assis'], [TOURNIS.vertige + 0.3, 'rire'], [TOURNIS.vertige + 1, 'rire']], avant, r.age);
    else this.entendre(REACTIONS[r.qui][r.nom]!.sons.filter(([q]) => q > 0), avant, r.age);
    if (r.age < r.duree) return;
    this.reaction = undefined;
    this.changerDePlace();
  }

  // Les fesses.

  /** Les fait venir tout de suite. */
  appelerLesFesses(): void {
    if (!this.passage) this.avantLesFesses = 0;
  }

  /** On les pince : elles sursautent, et remontent deux fois plus vite. Rien ne se passe s'il n'y a rien à pincer. */
  pincer(): BruitDuTitre[] {
    const p = this.passage;
    if (!p || p.moment === 'alerte' || p.moment === 'fuite' || this.basDesFesses() < 6) return [];
    Object.assign(p, { depuis: this.basDesFesses(), moment: 'fuite', age: 0, pince: true });
    return ['pince', 'file'];
  }

  private dureeDe({ moment, pince }: Passage): number {
    return moment === 'descente' && this.confort.calme ? PASSAGES.doucement : moment === 'fuite' && pince ? PASSAGES.pince : PASSAGES[moment];
  }

  private avancerLesFesses(dt: number): void {
    this.avantLesFesses -= dt;
    if (!this.passage && this.avantLesFesses <= 0 && this.ouf <= 0) {
      const [min, max] = PASSAGES.ecart;
      this.avantLesFesses += min + this.tirage() * (max - min);
      this.passage = { nom: this.paireSuivante, moment: 'alerte', age: 0, depuis: PLACE_DES_FESSES.brule, pince: false };
      this.dernierePaire = this.paireSuivante;
      this.paireSuivante = this.tirer(PAIRES_DU_TITRE, this.dernierePaire);
      // Ils s'arrêtent net.
      this.depart = { ...this.vus };
      this.route = 1;
      this.bruits.push('ombre');
    }
    const p = this.passage;
    if (p) {
      p.age += dt;
      if (p.age >= this.dureeDe(p)) {
        const reste = p.age - this.dureeDe(p);
        const suite: Record<MomentDesFesses, MomentDesFesses | undefined> = { alerte: 'descente', descente: 'suspense', suspense: 'brulure', brulure: 'fuite', fuite: undefined };
        const apres = suite[p.moment];
        if (!apres) this.finDesFesses();
        else {
          Object.assign(p, { moment: apres, age: reste });
          if (apres === 'descente') {
            if (!this.reaction) this.changerDePlace();
            this.bulles.push({ qui: 'kaka', texte: 'occupe', reste: 2.6 }, { qui: 'kakette', texte: 'occupe', reste: 2.6 });
            this.bruits.push('occupe');
          }
          if (apres === 'brulure') this.bruits.push('brule');
          if (apres === 'fuite') this.bruits.push('file');
        }
      }
    }
    const voulue = !this.passage || this.passage.moment === 'fuite' ? 0 : 1;
    this.nuit += Math.sign(voulue - this.nuit) * Math.min(Math.abs(voulue - this.nuit), dt / (voulue ? 0.9 : 0.55));
  }
  private finDesFesses(): void {
    this.passage = undefined;
    this.ouf = PASSAGES.ouf;
    this.bulles = this.bulles.filter((b) => b.texte !== 'occupe');
    this.bruits.push('ouf');
    // La scène reprend où elle en était. S'il n'en restait presque rien, on passe à la suivante.
    if (!this.reaction) this.changerDePlace();
    if (this.t > SCENES[this.scene].duree - 1.2) this.scene = this.tirer(NOMS_DES_SCENES, this.scene), (this.t = 0);
  }

  /** Le bas des fesses, en px du jeu. */
  basDesFesses(): number {
    const { bas, cache, brule } = PLACE_DES_FESSES;
    const p = this.passage;
    if (!p || p.moment === 'alerte') return cache;
    const a = p.age / this.dureeDe(p);
    switch (p.moment) {
      // Elles se posent, avec un petit rebond de poids lourd.
      case 'descente': return this.confort.calme ? entre(cache, bas, doux(a)) : entre(cache, bas, 1 - (1 - Math.min(1, a / 0.8)) ** 2.4) + bond(a, 0.72, 1) * 4;
      case 'suspense': return bas + (this.confort.calme ? 0 : Math.abs(Math.sin(p.age * 5.2)) * -2.5);
      case 'brulure': return entre(bas, brule, doux(Math.min(1, a * 2.5)));
      // Un petit coup vers le bas, et hop.
      case 'fuite': return entre(p.depuis + (this.confort.calme ? 0 : bond(a, 0, 0.16) * 5), cache - 6, part(a, 0.1, p.pince ? 0.9 : 0.72) ** 1.8);
    }
  }
  /** Elles cherchent leur place : un pas de côté, et un rond plus haut que l'autre. */
  dandinement(): { dx: number; cote: number } {
    const p = this.passage;
    if (!p || this.confort.calme) return { dx: 0, cote: 0 };
    if (p.moment === 'suspense') { const a = Math.sin(p.age * 5.2); return { dx: a * 9 * Math.sin((p.age / PASSAGES.suspense) * Math.PI), cote: a * 3 }; }
    if (p.moment === 'brulure') return { dx: Math.sin(p.age * 90) * 1.5, cote: 0 };
    return { dx: 0, cote: p.moment === 'fuite' && p.pince ? Math.sin(p.age * 40) * 2.5 : 0 };
  }
  /** De 0 à 1 : à quel point elles sont rouges. */
  rougeur(): number {
    const p = this.passage;
    return !p ? 0 : p.moment === 'brulure' ? part(p.age, 0, 0.25) : p.moment === 'fuite' && !p.pince ? 1 : 0;
  }
  /** Ce point de l'image est-il sur les fesses ? */
  surLesFesses(x: number, y: number): boolean {
    const bas = this.basDesFesses();
    if (bas < 6) return false;
    const { ecart, rx, ry } = RONDS;
    return y <= bas && [-1, 1].some((cote) => y < bas - ry || ((x - 192 - cote * ecart) / rx) ** 2 + ((y - bas + ry) / ry) ** 2 <= 1) && Math.abs(x - 192) <= ecart + rx;
  }

  // Ce qu'on voit.

  /** La scène, la réaction ou la peur du moment, avant de bouger qui que ce soit. */
  private brut(): Tableau {
    const scene = SCENES[this.scene].jouer(this.t);
    const r = this.reaction;
    const p = this.passage;
    let tableau: Tableau = this.route < 1 && !p && this.ouf <= 0 ? { ...scene, signes: [] } : scene;
    if (p || this.ouf > 0) tableau = this.sousLesFesses();
    if (!r) return tableau;
    const [lui, elle] = [this.depart[r.qui], this.depart[autre(r.qui)]];
    const vers = elle < lui ? 1 : -1;
    // Sous les fesses, l'autre continue d'avoir peur, mais là où il est.
    const peur = { ...tableau[autre(r.qui)], x: elle + (p && p.moment !== 'alerte' ? tableau[autre(r.qui)].x - SERRES[autre(r.qui)] : 0) };
    if (r.nom === 'tournis') {
      const tombe = r.age >= TOURNIS.vertige;
      const a = r.age - TOURNIS.vertige;
      return {
        ...tableau,
        [r.qui]: { x: lui + (tombe ? 0 : Math.sin(r.age * 9) * 5), y: tombe ? 0 : Math.abs(Math.sin(r.age * 9)) * 2, humeur: 'tournis', penche: tombe ? Math.sin(r.age * 5) * 3 : Math.sin(r.age * 9) * 8, assis: tombe, tasse: tombe && a < 0.14 ? 6 : tombe ? 2 : 0, bras: tombe ? undefined : 'moulin' },
        [autre(r.qui)]: tombe && a > 0.25 && !p ? { x: elle, humeur: a < 1.3 ? 'rit' : 'moque', tourne: vers * 3, regard: [vers, 0], y: a < 1.3 ? Math.abs(Math.sin(a * 11)) * 3 : 0, tasse: a < 1.3 && Math.sin(a * 22) > 0 ? 2 : 0, bras: a < 1.3 ? 'pointe' : 'ventre' } : p ? peur : { x: elle, humeur: 'surpris', tourne: vers * 3, regard: [vers, 0] },
        signes: [{ quoi: 'etoiles', x: lui, y: tombe ? 46 : 52, age: r.age }, ...signe(r.age, TOURNIS.vertige, 0.5, { quoi: 'poussiere', x: lui + 16, y: 0, sens: 1 }), ...signe(r.age, TOURNIS.vertige, 0.5, { quoi: 'poussiere', x: lui - 16, y: 0, sens: -1 })],
      } as Tableau;
    }
    const { pose, signes = [] } = REACTIONS[r.qui][r.nom]!.jouer(r.age, lui);
    return { ...tableau, [r.qui]: pose, [autre(r.qui)]: p ? peur : { x: elle, humeur: r.nom === 'noeud' || r.nom === 'flaque' ? 'surpris' : 'content', tourne: vers * 3, regard: [vers, r.nom === 'flaque' ? 1 : 0] }, signes, devant: r.qui } as Tableau;
  }

  private sousLesFesses(): Tableau {
    const p = this.passage;
    const { kaka, kakette } = SERRES;
    if (p?.moment === 'alerte') {
      // Ils s'arrêtent net, et lèvent les yeux.
      const humeur = p.age < 0.3 ? 'content' : 'inquiet';
      return { kaka: { x: this.depart.kaka, humeur, regard: [0, p.age < 0.15 ? 0 : -1], tasse: entreDeux(p.age, 0, 0.12) ? -2 : 0 }, kakette: { x: this.depart.kakette, humeur, regard: [0, p.age < 0.22 ? 0 : -1], tasse: entreDeux(p.age, 0.05, 0.17) ? -2 : 0 }, signes: [], devant: 'kaka' };
    }
    if (p) {
      const tremble = this.confort.calme ? 0 : Math.sin(this.temps * 62) * 0.8;
      const humeur = p.moment === 'fuite' || p.moment === 'brulure' ? 'surpris' : 'terrorise';
      const commun = { humeur, regard: [0, -1], tasse: p.moment === 'fuite' ? 0 : 3, bras: 'calin' } as const;
      return {
        kaka: { ...commun, x: kaka + tremble, tourne: 2, penche: 3 }, kakette: { ...commun, x: kakette - tremble, tourne: -2, penche: -3 }, devant: 'kaka',
        signes: p.moment === 'suspense' || p.moment === 'descente' ? [{ quoi: 'sueur', x: kaka - 4, y: 36, age: (this.temps * 1.1) % 1 }, { quoi: 'sueur', x: kakette + 6, y: 36, age: (this.temps * 1.1 + 0.5) % 1 }] : [],
      };
    }
    const a = PASSAGES.ouf - this.ouf;
    return {
      kaka: { x: kaka - part(a, 0.3, 0.8) * 4, humeur: 'soulage', tasse: Math.round(Math.max(0, Math.sin(a * 5)) * 3), tourne: 1, bras: a > 0.25 && a < 1 ? 'front' : undefined }, kakette: { x: kakette + part(a, 0.3, 0.8) * 4, humeur: a < 1 ? 'soulage' : 'tendre', tasse: Math.round(Math.max(0, Math.sin(a * 5 - 0.6)) * 3), tourne: -1 }, devant: 'kaka',
      signes: [...signe(a, 0.1, 0.9, { quoi: 'vapeur', x: kaka - 16, y: 24, sens: -1 }), ...signe(a, 0.35, 0.9, { quoi: 'vapeur', x: kakette + 18, y: 24, sens: 1 })],
    };
  }

  /** L'image du moment : chacun à sa place, ses pieds, ses paupières. */
  tableau(): Tableau {
    const brut = this.brut();
    const poser = (qui: Qui): Pose => {
      const pose = brut[qui];
      const foulee = this.foulee[qui];
      const marche = foulee > 0 && !pose.jambe && !pose.flaque && !pose.assis;
      const enRoute = this.route < 1;
      return {
        ...pose,
        x: this.vus[qui],
        pied: pose.pied ?? (marche ? ([1, 0, 2, 0] as const)[Math.floor(foulee / 7) % 4] : 0),
        y: (pose.y ?? 0) + (marche && pose.pied === undefined ? Math.abs(Math.sin((foulee / 14) * Math.PI)) * (enRoute ? 2 : 2.5) : 0),
        cligne: pose.cligne || (this.temps + (qui === 'kaka' ? 0 : 1.3)) % 3.3 < 0.12,
      };
    };
    return { ...brut, kaka: poser('kaka'), kakette: poser('kakette') };
  }
}
