// Les bruitages, fabriqués en code. Un bruit = quelques notes et quelques souffles.
import type { Evenement } from '../regles/partie';
import { souffle, ton } from './instruments';

export type NomBruit =
  | 'saut' | 'atterrissage' | 'grain' | 'choc' | 'bulle' | 'dissous' | 'miettes' | 'rat' | 'lingette' | 'lingettePartie'
  | 'passage' | 'eau' | 'goutte' | 'bouchon' | 'alerte' | 'porte' | 'gratte' | 'charge' | 'percute' | 'dent' | 'rugit'
  | 'croque' | 'vie' | 'battement' | 'grille' | 'chasse' | 'plouf' | 'pop' | 'coeur' | 'glisse' | 'vanne';

type Fabrique = (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void;

/** Des bulles qui montent, l'une après l'autre. */
const bulles = (nombre: number, volume: number, ecart = 0.06): Fabrique => (ctx, s, t) => {
  for (let i = 0; i < nombre; i++) {
    const f = 260 + ((i * 137) % 5) * 90;
    ton(ctx, s, t + i * ecart, { de: f, a: f * 2.3, duree: 0.09, volume });
  }
};

export const BRUITAGES: Record<NomBruit, Fabrique> = {
  saut: (c, s, t) => ton(c, s, t, { de: 210, a: 520, duree: 0.14, volume: 0.2, forme: 'triangle' }),
  atterrissage: (c, s, t) => {
    ton(c, s, t, { de: 150, a: 70, duree: 0.07, volume: 0.2 });
    souffle(c, s, t, { de: 500, duree: 0.05, volume: 0.12 });
  },
  grain: (c, s, t) => {
    ton(c, s, t, { de: 988, duree: 0.07, volume: 0.14, forme: 'triangle' });
    ton(c, s, t + 0.06, { de: 1480, duree: 0.18, volume: 0.15, forme: 'triangle' });
  },
  croque: (c, s, t) => {
    // Trois coups de dents, puis une note qui monte.
    for (let i = 0; i < 3; i++) {
      souffle(c, s, t + i * 0.07, { de: 3200 - i * 500, a: 900, duree: 0.05, volume: 0.42, q: 1.6 });
      ton(c, s, t + i * 0.07, { de: 240, a: 120, duree: 0.04, volume: 0.13, forme: 'square', filtre: 1500 });
    }
    ton(c, s, t + 0.24, { de: 330, a: 990, duree: 0.42, volume: 0.2, forme: 'triangle', attaque: 0.02 });
    ton(c, s, t + 0.6, { de: 990, duree: 0.25, volume: 0.13, forme: 'triangle' });
  },
  vie: (c, s, t) => [659, 784, 1047, 1319, 1568].forEach((f, i) => ton(c, s, t + i * 0.08, { de: f, duree: i === 4 ? 0.6 : 0.16, volume: 0.14, forme: 'triangle' })),
  battement: (c, s, t) => [0, 0.2, 0.8, 1].forEach((d, i) => ton(c, s, t + d, { de: i % 2 ? 72 : 92, a: 40, duree: 0.16, volume: i % 2 ? 0.3 : 0.4 })),
  choc: (c, s, t) => {
    ton(c, s, t, { de: 320, a: 80, duree: 0.22, volume: 0.24, forme: 'square', filtre: 1400 });
    souffle(c, s, t, { de: 900, a: 300, duree: 0.16, volume: 0.24 });
  },
  bulle: (c, s, t) => {
    bulles(7, 0.2, 0.055)(c, s, t);
    ton(c, s, t, { de: 420, a: 130, duree: 0.4, volume: 0.13 });
  },
  dissous: (c, s, t) => {
    bulles(12, 0.17, 0.065)(c, s, t);
    ton(c, s, t, { de: 520, a: 90, duree: 0.9, volume: 0.16, forme: 'triangle' });
    souffle(c, s, t, { de: 1400, a: 300, duree: 0.9, volume: 0.12 });
  },
  miettes: (c, s, t) => {
    for (let i = 0; i < 7; i++) souffle(c, s, t + i * 0.045, { de: 2400 - i * 260, duree: 0.05, volume: 0.24, q: 3 });
    ton(c, s, t, { de: 260, a: 55, duree: 0.45, volume: 0.22, forme: 'square', filtre: 900 });
  },
  rat: (c, s, t) => {
    ton(c, s, t, { de: 1300, a: 2100, duree: 0.06, volume: 0.1, forme: 'square', filtre: 3500 });
    ton(c, s, t + 0.06, { de: 2000, a: 600, duree: 0.13, volume: 0.1, forme: 'square', filtre: 3500 });
    ton(c, s, t, { de: 190, a: 80, duree: 0.12, volume: 0.2 });
  },
  lingette: (c, s, t) => {
    souffle(c, s, t, { de: 700, a: 1900, duree: 0.16, volume: 0.42, q: 2 });
    ton(c, s, t + 0.1, { de: 300, a: 170, duree: 0.16, volume: 0.13, forme: 'triangle' });
  },
  lingettePartie: (c, s, t) => souffle(c, s, t, { de: 2600, a: 700, duree: 0.2, volume: 0.45, q: 2 }),
  passage: (c, s, t) => [523, 659, 784, 1047].forEach((f, i) => ton(c, s, t + i * 0.09, { de: f, duree: 0.34, volume: 0.13, forme: 'triangle' })),
  eau: (c, s, t) => {
    souffle(c, s, t, { de: 1500, a: 500, duree: 0.22, volume: 0.36 });
    ton(c, s, t + 0.03, { de: 260, a: 540, duree: 0.09, volume: 0.09 });
  },
  goutte: (c, s, t) => {
    ton(c, s, t, { de: 700, a: 1500, duree: 0.05, volume: 0.09 });
    souffle(c, s, t + 0.03, { de: 5200, duree: 0.16, volume: 0.05, type: 'highpass' });
  },
  bouchon: (c, s, t) => {
    souffle(c, s, t, { de: 700, a: 250, duree: 0.28, volume: 0.34 });
    ton(c, s, t, { de: 170, a: 60, duree: 0.2, volume: 0.28 });
  },
  alerte: (c, s, t) => [659, 523, 659, 523].forEach((f, i) => ton(c, s, t + i * 0.15, { de: f, duree: 0.13, volume: 0.13, forme: 'square', filtre: 2200 })),
  porte: (c, s, t) => {
    for (let i = 0; i < 5; i++) souffle(c, s, t + i * 0.05, { de: 1700, duree: 0.03, volume: 0.13, q: 5 });
    ton(c, s, t + 0.28, { de: 120, a: 42, duree: 0.45, volume: 0.38 });
    souffle(c, s, t + 0.28, { de: 420, duree: 0.25, volume: 0.28 });
  },
  gratte: (c, s, t) => {
    for (let i = 0; i < 3; i++) souffle(c, s, t + i * 0.19, { de: 900, a: 2300, duree: 0.13, volume: 0.42, q: 2.5 });
    ton(c, s, t, { de: 74, a: 92, duree: 0.55, volume: 0.16, forme: 'sawtooth', filtre: 420 });
  },
  charge: (c, s, t) => {
    for (let i = 0; i < 10; i++) {
      ton(c, s, t + i * 0.13, { de: 110, a: 48, duree: 0.1, volume: 0.24 });
      souffle(c, s, t + i * 0.13, { de: 330, duree: 0.06, volume: 0.13 });
    }
  },
  percute: (c, s, t) => {
    ton(c, s, t, { de: 130, a: 34, duree: 0.6, volume: 0.45 });
    souffle(c, s, t, { de: 900, a: 160, duree: 0.5, volume: 0.38 });
    for (let i = 0; i < 5; i++) souffle(c, s, t + 0.2 + i * 0.09, { de: 1600 - i * 170, duree: 0.04, volume: 0.1, q: 4 });
  },
  dent: (c, s, t) => {
    ton(c, s, t, { de: 190, a: 60, duree: 0.16, volume: 0.3 });
    [1760, 2637, 2093].forEach((f, i) => ton(c, s, t + 0.05 + i * 0.09, { de: f, duree: 0.13, volume: 0.1, forme: 'triangle' }));
  },
  rugit: (c, s, t) => {
    ton(c, s, t, { de: 210, a: 88, duree: 0.75, volume: 0.22, forme: 'sawtooth', attaque: 0.06, filtre: 1100 });
    ton(c, s, t, { de: 227, a: 81, duree: 0.75, volume: 0.17, forme: 'square', attaque: 0.06, filtre: 800 });
    souffle(c, s, t, { de: 1200, a: 420, duree: 0.7, volume: 0.13, attaque: 0.05 });
  },
  grille: (c, s, t) => {
    ton(c, s, t, { de: 110, a: 30, duree: 0.9, volume: 0.45 });
    souffle(c, s, t, { de: 700, a: 150, duree: 0.8, volume: 0.38 });
    [523, 740, 415, 622].forEach((f, i) => ton(c, s, t + i * 0.07, { de: f, a: f * 0.97, duree: 0.5, volume: 0.08, forme: 'square', filtre: 3000 }));
  },
  chasse: (c, s, t) => {
    ton(c, s, t, { de: 620, a: 340, duree: 0.07, volume: 0.16, forme: 'square', filtre: 1800 });
    souffle(c, s, t + 0.08, { de: 420, a: 1900, duree: 1.4, volume: 0.6, attaque: 0.25, q: 0.7 });
    souffle(c, s, t + 0.9, { de: 1700, a: 210, duree: 2.4, volume: 0.62, attaque: 0.4, q: 0.8 });
    for (let i = 0; i < 9; i++) ton(c, s, t + 2.2 + i * 0.11, { de: 120 + (i % 3) * 40, a: 250 + (i % 3) * 60, duree: 0.09, volume: 0.22 });
  },
  plouf: (c, s, t) => {
    ton(c, s, t, { de: 330, a: 75, duree: 0.16, volume: 0.33 });
    souffle(c, s, t + 0.03, { de: 2300, a: 420, duree: 0.55, volume: 0.32 });
    bulles(4, 0.11, 0.08)(c, s, t + 0.22);
  },
  pop: (c, s, t) => ton(c, s, t, { de: 190, a: 760, duree: 0.08, volume: 0.28 }),
  coeur: (c, s, t) => [784, 988, 1175, 1568].forEach((f, i) => ton(c, s, t + i * 0.07, { de: f, duree: 0.5, volume: 0.08 })),
  glisse: (c, s, t) => ton(c, s, t, { de: 900, a: 220, duree: 0.5, volume: 0.12, forme: 'triangle' }),
  vanne: (c, s, t) => {
    ton(c, s, t, { de: 95, a: 30, duree: 1, volume: 0.5 });
    souffle(c, s, t, { de: 520, a: 130, duree: 0.7, volume: 0.42 });
    [311, 466, 622].forEach((f) => ton(c, s, t + 0.01, { de: f, a: f * 0.985, duree: 1.3, volume: 0.07, forme: 'square', filtre: 2400 }));
  },
};

/** Le bruit de chaque événement des règles. */
export const BRUIT_DE: Partial<Record<Evenement, NomBruit>> = {
  saut: 'saut',
  atterrissage: 'atterrissage',
  bouchon: 'bouchon',
  grain: 'grain',
  trognon: 'croque',
  graineVie: 'vie',
  derniereChance: 'battement',
  choc: 'choc',
  passageMoyen: 'bulle',
  passagePetit: 'bulle',
  mortEau: 'dissous',
  mortChoc: 'miettes',
  rat: 'rat',
  lingette: 'lingette',
  lingettePartie: 'lingettePartie',
  passage: 'passage',
  pluieFaiblit: 'alerte',
  raoulArrive: 'porte',
  raoulPercute: 'percute',
  dent: 'dent',
  sortieOuverte: 'grille',
  // La station emprunte ces bruits aux égouts, en attendant les siens (étape 3).
  poussee: 'pop',
  bulle: 'eau',
  odileArrive: 'porte',
  odileVise: 'alerte',
  odileAspire: 'gratte',
  odileEtouffe: 'lingette',
  odileTombe: 'percute',
  odileRecrache: 'lingettePartie',
  bouton: 'dent',
};
