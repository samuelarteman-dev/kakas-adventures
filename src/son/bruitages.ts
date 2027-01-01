// Les bruitages, fabriqués en code. Un bruit = quelques notes et quelques souffles.
import type { Evenement } from '../regles/partie';
import { BRUITS_DU_FESTIVAL, type BruitDuFestival } from './bruitages-festival';
import { BRUITS_DES_MURS, type BruitDesMurs } from './bruitages-murs';
import { BRUITS_DU_TITRE, type BruitDuCouple } from './bruitages-titre';
import { souffle, ton } from './instruments';

export type NomBruit =
  | 'saut' | 'atterrissage' | 'grain' | 'choc' | 'bulle' | 'dissous' | 'miettes' | 'rat' | 'lingette' | 'lingettePartie'
  | 'passage' | 'eau' | 'goutte' | 'bouchon' | 'alerte' | 'porte' | 'gratte' | 'charge' | 'percute' | 'dent' | 'rugit'
  | 'croque' | 'vie' | 'battement' | 'grille' | 'chasse' | 'plouf' | 'pop' | 'coeur' | 'glisse' | 'vanne'
  | 'poussee1' | 'poussee2' | 'poussee3' | 'bulleDEau' | 'aspirobot' | 'aspiration' | 'etouffe' | 'bouton' | 'sas' | 'bip'
  | 'course' | 'journal' | 'tuyauterie'
  | 'affaire' | 'lest' | 'lestRepris' | 'lestRefuse' | 'lestFond' | 'lestMange' | 'lestEcrase' | 'renifle'
  | BruitDesMurs | BruitDuFestival | BruitDuCouple;

export type BruitsDe = Partial<Record<Evenement, NomBruit | readonly NomBruit[]>>;
type Fabrique = (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void;

/** Des bulles qui montent, l'une après l'autre. */
const bulles = (nombre: number, volume: number, ecart = 0.06): Fabrique => (ctx, s, t) => {
  for (let i = 0; i < nombre; i++) {
    const f = 260 + ((i * 137) % 5) * 90;
    ton(ctx, s, t + i * ecart, { de: f, a: f * 2.3, duree: 0.09, volume });
  }
};

/** Une petite poussée de gaz. Chaque note : retard, fréquence de départ, d'arrivée, durée. */
const prout = (c: BaseAudioContext, s: AudioNode, t: number, notes: readonly (readonly [number, number, number, number])[]): void => {
  for (const [retard, de, a, duree] of notes) {
    ton(c, s, t + retard, { de, a, duree, volume: 0.17, forme: 'sawtooth', filtre: 640 });
    ton(c, s, t + retard, { de: de * 2.02, a: a * 2.02, duree: duree * 0.8, volume: 0.05, forme: 'square', filtre: 1100 });
    souffle(c, s, t + retard, { de: 900, a: 600, duree, volume: 0.06 });
  }
};

export const BRUITAGES: Record<NomBruit, Fabrique> = {
  saut: (c, s, t) => ton(c, s, t, { de: 210, a: 520, duree: 0.14, volume: 0.2, forme: 'triangle' }),
  lest: (c, s, t) => {
    prout(c, s, t, [[0, 165, 96, 0.1]]);
    ton(c, s, t + 0.08, { de: 240, a: 84, duree: 0.1, volume: 0.24 });
    souffle(c, s, t + 0.09, { de: 620, a: 300, duree: 0.06, volume: 0.16 });
  },
  lestRepris: (c, s, t) => {
    souffle(c, s, t, { de: 400, a: 1500, duree: 0.13, volume: 0.24, q: 2 });
    ton(c, s, t, { de: 130, a: 430, duree: 0.14, volume: 0.2, forme: 'triangle' });
  },
  lestRefuse: (c, s, t) => [170, 140].forEach((f, i) => ton(c, s, t + i * 0.16, { de: f, a: f * 0.9, duree: 0.11, volume: 0.17, forme: 'square', filtre: 700 })),
  lestFond: (c, s, t) => bulles(4, 0.13, 0.07)(c, s, t),
  lestMange: (c, s, t) => {
    for (let i = 0; i < 2; i++) souffle(c, s, t + i * 0.09, { de: 2600 - i * 500, a: 800, duree: 0.05, volume: 0.3, q: 1.6 });
    ton(c, s, t + 0.2, { de: 210, a: 120, duree: 0.16, volume: 0.15, forme: 'sawtooth', filtre: 600 });
  },
  lestEcrase: (c, s, t) => {
    souffle(c, s, t, { de: 1100, a: 260, duree: 0.13, volume: 0.34 });
    ton(c, s, t, { de: 150, a: 52, duree: 0.13, volume: 0.24 });
  },
  renifle: (c, s, t) => [0, 0.11, 0.2].forEach((d) => souffle(c, s, t + d, { de: 1900, a: 3000, duree: 0.06, volume: 0.2, q: 3 })),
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
  affaire: (c, s, t) => {
    // Une fermeture éclair, puis trois notes qui n'en reviennent pas.
    souffle(c, s, t, { de: 700, a: 3600, duree: 0.16, volume: 0.24, q: 3 });
    [587, 880, 1109].forEach((f, i) => ton(c, s, t + 0.13 + i * 0.1, { de: f, a: i === 2 ? f * 1.06 : f, duree: i === 2 ? 0.45 : 0.12, volume: 0.13, forme: 'square', filtre: 2600 }));
    ton(c, s, t + 0.33, { de: 277, duree: 0.5, volume: 0.14, forme: 'triangle' });
  },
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

  // La station. Trois petites poussées discrètes : dans l'espace, personne n'est censé les entendre.
  poussee1: (c, s, t) => prout(c, s, t, [[0, 118, 84, 0.15]]),
  poussee2: (c, s, t) => prout(c, s, t, [[0, 150, 128, 0.05], [0.06, 132, 96, 0.1]]),
  poussee3: (c, s, t) => prout(c, s, t, [[0, 104, 188, 0.17]]),
  bulleDEau: (c, s, t) => {
    ton(c, s, t, { de: 190, a: 620, duree: 0.13, volume: 0.2 });
    bulles(4, 0.12, 0.045)(c, s, t + 0.06);
    souffle(c, s, t, { de: 700, a: 1500, duree: 0.16, volume: 0.14 });
  },
  aspirobot: (c, s, t) => {
    // La coque claque, deux bips vexés, et le moteur qui tourne dans le vide.
    souffle(c, s, t, { de: 1500, a: 700, duree: 0.06, volume: 0.3, q: 2 });
    ton(c, s, t, { de: 240, a: 110, duree: 0.09, volume: 0.2, forme: 'triangle' });
    ton(c, s, t + 0.07, { de: 1175, duree: 0.07, volume: 0.08, forme: 'square', filtre: 3200 });
    ton(c, s, t + 0.17, { de: 784, duree: 0.13, volume: 0.08, forme: 'square', filtre: 3200 });
    ton(c, s, t + 0.1, { de: 310, a: 70, duree: 0.7, volume: 0.07, forme: 'sawtooth', filtre: 900 });
  },
  aspiration: (c, s, t) => {
    souffle(c, s, t, { de: 260, a: 1700, duree: 1.7, volume: 0.62, attaque: 0.35, q: 0.7 });
    ton(c, s, t, { de: 78, a: 205, duree: 1.6, volume: 0.16, forme: 'sawtooth', attaque: 0.3, filtre: 700 });
  },
  etouffe: (c, s, t) => {
    // Un moteur qui tousse : cinq hoquets de plus en plus bas, puis un sifflet bouché.
    for (let i = 0; i < 5; i++) {
      ton(c, s, t + i * 0.11, { de: 210 - i * 26, a: 120 - i * 14, duree: 0.08, volume: 0.17, forme: 'sawtooth', filtre: 900 });
      souffle(c, s, t + i * 0.11, { de: 900 - i * 110, duree: 0.07, volume: 0.24, q: 2 });
    }
    ton(c, s, t + 0.55, { de: 900, a: 210, duree: 0.4, volume: 0.09, forme: 'square', filtre: 1800 });
  },
  bouton: (c, s, t) => {
    ton(c, s, t, { de: 210, a: 90, duree: 0.09, volume: 0.36 });
    souffle(c, s, t, { de: 2400, duree: 0.03, volume: 0.26, q: 2 });
    ton(c, s, t + 0.06, { de: 392, duree: 0.2, volume: 0.13, forme: 'square', filtre: 1700 });
    ton(c, s, t + 0.06, { de: 415, duree: 0.2, volume: 0.13, forme: 'square', filtre: 1700 });
  },
  sas: (c, s, t) => {
    ton(c, s, t, { de: 95, a: 36, duree: 0.35, volume: 0.42 });
    souffle(c, s, t, { de: 5200, a: 900, duree: 1.1, volume: 0.36, type: 'highpass', attaque: 0.03 });
    souffle(c, s, t + 0.1, { de: 480, a: 160, duree: 0.9, volume: 0.36 });
    ton(c, s, t + 0.85, { de: 130, a: 48, duree: 0.3, volume: 0.3 });
  },
  bip: (c, s, t) => {
    ton(c, s, t, { de: 1047, duree: 0.09, volume: 0.1 });
    ton(c, s, t, { de: 1047, duree: 0.05, volume: 0.035, forme: 'square', filtre: 3000 });
  },
  // L'ouverture des égouts : des charentaises pressées, un journal, et deux voyageurs dans la fonte.
  course: (c, s, t) => {
    for (let i = 0; i < 9; i++) {
      ton(c, s, t + i * 0.13, { de: i % 2 ? 150 : 175, a: 70, duree: 0.06, volume: 0.26 });
      souffle(c, s, t + i * 0.13, { de: 900, duree: 0.03, volume: 0.15 });
    }
  },
  journal: (c, s, t) => {
    for (let i = 0; i < 5; i++) souffle(c, s, t + i * 0.045 + (i > 2 ? 0.08 : 0), { de: 3200 + (i % 2) * 1600, a: 2200, duree: 0.07, volume: 0.17, type: 'highpass' });
  },
  tuyauterie: (c, s, t) => {
    // Chaque coude sonne, de plus en plus bas.
    souffle(c, s, t, { de: 900, a: 320, duree: 1.3, volume: 0.24, attaque: 0.1, q: 1.4 });
    [0.1, 0.28, 0.47, 0.72, 0.9, 1.15].forEach((d, i) => {
      ton(c, s, t + d, { de: 620 - i * 62, a: 580 - i * 62, duree: 0.2, volume: 0.09, forme: 'triangle' });
      ton(c, s, t + d, { de: (620 - i * 62) * 2.76, duree: 0.09, volume: 0.035 });
    });
    ton(c, s, t + 1.2, { de: 900, a: 1500, duree: 0.7, volume: 0.045 });
  },
  ...BRUITS_DES_MURS,
  ...BRUITS_DU_TITRE,
  ...BRUITS_DU_FESTIVAL,
};

/** Le bruit de chaque événement des règles. Plusieurs noms : on en tire un au hasard. */
export const BRUIT_DE: BruitsDe = {
  saut: 'saut',
  atterrissage: 'atterrissage',
  bouchon: 'bouchon',
  grain: 'grain',
  trognon: 'croque',
  graineVie: 'vie',
  affaire1: 'affaire',
  affaire2: 'affaire',
  affaire3: 'affaire',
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
  poussee: ['poussee1', 'poussee2', 'poussee3'],
  bulle: 'bulleDEau',
  odileArrive: 'porte',
  odileVise: 'alerte',
  odileAspire: 'aspiration',
  odileEtouffe: 'etouffe',
  odileTombe: 'percute',
  odileRecrache: 'lingettePartie',
  bouton: 'bouton',
  lest: 'lest',
  lestRepris: 'lestRepris',
  lestRefuse: 'lestRefuse',
  lestPlouf: 'eau',
  lestAttire: 'renifle',
  lestFond: 'lestFond',
  lestMange: 'lestMange',
  lestEcrase: 'lestEcrase',
};
