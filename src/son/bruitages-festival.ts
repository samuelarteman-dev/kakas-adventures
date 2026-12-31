// Les bruits du festival : ce qui se passe là-haut, ce qui en tombe, et tout ce que la foule en pense.
import { souffle, ton } from './instruments';
import { chanter } from './orchestre';

type Fabrique = (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void;
export type BruitDuFestival =
  | 'installe' | 'couic' | 'effort' | 'soupir' | 'chasseGeante' | 'vague' | 'cri' | 'ohhh' | 'acclame' | 'scande' | 'sifflets' | 'micro' | 'splatch'
  | 'pique' | 'diode' | 'panne' | 'disque' | 'ressort' | 'claque' | 'penche' | 'bain' | 'paquet' | 'floc' | 'nuageVert'
  | 'fuseeLancee' | 'boum' | 'boumLoin' | 'verrou' | 'tambourine' | 'roulement' | 'rebondPQ' | 'voixAuLoin' | 'ploc' | 'eclat' | 'etoile' | 'benne' | 'sac';

/** Des gens contents, ou pas : plusieurs gorges, jamais au même moment. */
const gorges = (c: BaseAudioContext, s: AudioNode, t: number, n: number, o: { bas: number; haut: number; vers: number; duree: number; volume: number; voyelle?: 'o' | 'a' | 'i' | 'u' }): void => {
  for (let i = 0; i < n; i++) {
    const part = (i * 0.618) % 1;
    const de = o.bas + (o.haut - o.bas) * part;
    chanter(c, s, t + ((i * 0.37) % 1) * 0.16, { de, a: de * o.vers, duree: o.duree * (0.75 + part * 0.35), volume: o.volume / Math.sqrt(n), voyelle: o.voyelle ?? 'o', attaque: 0.09, vibre: 14 });
  }
};
/** Du gaz qui passe où il peut. */
const vent = (c: BaseAudioContext, s: AudioNode, t: number, de: number, a: number, duree: number, volume = 0.14): void => {
  ton(c, s, t, { de, a, duree, volume, forme: 'sawtooth', filtre: 620 });
  ton(c, s, t, { de: de * 2.03, a: a * 2.03, duree: duree * 0.8, volume: volume * 0.3, forme: 'square', filtre: 1100 });
};

export const BRUITS_DU_FESTIVAL: Record<BruitDuFestival, Fabrique> = {
  // Le siège en plastique plie, puis tout le poids se pose.
  installe: (c, s, t) => {
    ton(c, s, t, { de: 260, a: 340, duree: 0.16, volume: 0.07, forme: 'sawtooth', filtre: 1500 });
    ton(c, s, t + 0.14, { de: 360, a: 230, duree: 0.14, volume: 0.07, forme: 'sawtooth', filtre: 1500 });
    ton(c, s, t + 0.24, { de: 110, a: 38, duree: 0.34, volume: 0.42 });
    souffle(c, s, t + 0.24, { de: 480, a: 180, duree: 0.22, volume: 0.28 });
  },
  // Une contraction : du caoutchouc qu'on serre.
  couic: (c, s, t) => {
    ton(c, s, t, { de: 520, a: 880, duree: 0.11, volume: 0.1, forme: 'triangle', attaque: 0.02 });
    ton(c, s, t + 0.02, { de: 210, a: 330, duree: 0.13, volume: 0.09, forme: 'sawtooth', filtre: 1300, attaque: 0.03 });
  },
  // « Nnnngh. » Le Constipé prévient deux fois.
  effort: (c, s, t) => {
    chanter(c, s, t, { de: 118, a: 172, duree: 0.9, volume: 0.24, voyelle: 'u', attaque: 0.12, vibre: 60 });
    for (let i = 0; i < 7; i++) ton(c, s, t + 0.1 + i * 0.1, { de: 150 + i * 14, a: 120 + i * 14, duree: 0.07, volume: 0.05, forme: 'sawtooth', filtre: 900 });
  },
  // « Aaaah. » On le comprend.
  soupir: (c, s, t) => {
    vent(c, s, t, 116, 78, 0.2, 0.12);
    souffle(c, s, t + 0.06, { de: 1500, a: 700, duree: 0.55, volume: 0.12, q: 0.9, attaque: 0.08 });
    chanter(c, s, t + 0.08, { de: 215, a: 128, duree: 0.5, volume: 0.09, voyelle: 'a', attaque: 0.1 });
  },
  // La chaîne, clonk, et 1,4 seconde de gargouillis.
  chasseGeante: (c, s, t) => {
    for (let i = 0; i < 7; i++) souffle(c, s, t + i * 0.027, { de: 4200 - i * 180, duree: 0.02, volume: 0.16, q: 7 });
    for (const [f, v] of [[196, 0.3], [311, 0.16], [523, 0.1]] as const) ton(c, s, t + 0.24, { de: f, a: f * 0.96, duree: 0.42, volume: v, forme: 'triangle' });
    ton(c, s, t + 0.24, { de: 150, a: 42, duree: 0.3, volume: 0.5 });
    souffle(c, s, t + 0.24, { de: 1900, duree: 0.05, volume: 0.42, q: 2 });
    for (let i = 0; i < 13; i++) {
      const [d, f] = [0.42 + i * 0.075, 90 + ((i * 71) % 90)];
      ton(c, s, t + d, { de: f, a: f * 2.3, duree: 0.09, volume: 0.16 + (i % 3) * 0.05 });
    }
    souffle(c, s, t + 0.4, { de: 220, a: 640, duree: 1.05, volume: 0.36, attaque: 0.7, q: 0.8 });
  },
  vague: (c, s, t) => {
    souffle(c, s, t, { de: 500, a: 2100, duree: 0.5, volume: 0.42, attaque: 0.1, q: 0.6 });
    souffle(c, s, t + 0.3, { de: 1900, a: 420, duree: 1.6, volume: 0.36, attaque: 0.25, q: 0.6 });
    souffle(c, s, t + 0.1, { de: 5200, duree: 1.3, volume: 0.07, type: 'highpass', attaque: 0.3 });
    ton(c, s, t, { de: 70, a: 48, duree: 1.1, volume: 0.26, attaque: 0.1 });
  },
  // Le secret : quelqu'un vient de découvrir Kaka. À un endroit inattendu.
  cri: (c, s, t) => {
    chanter(c, s, t, { de: 380, a: 1050, duree: 0.42, volume: 0.36, voyelle: 'a', vers: 'i', attaque: 0.02, vibre: 40 });
    chanter(c, s, t + 0.4, { de: 1050, a: 840, duree: 0.5, volume: 0.3, voyelle: 'i', attaque: 0.01, vibre: 90 });
    ton(c, s, t + 0.9, { de: 160, a: 60, duree: 0.2, volume: 0.3 });
    gorges(c, s, t + 1, 6, { bas: 170, haut: 420, vers: 0.8, duree: 0.7, volume: 0.22, voyelle: 'a' });
  },
  ohhh: (c, s, t) => gorges(c, s, t, 9, { bas: 130, haut: 330, vers: 0.66, duree: 0.95, volume: 0.42 }),
  acclame: (c, s, t) => {
    gorges(c, s, t, 9, { bas: 180, haut: 520, vers: 1.35, duree: 1, volume: 0.36, voyelle: 'a' });
    souffle(c, s, t, { de: 1300, a: 1900, duree: 1.4, volume: 0.2, attaque: 0.2, q: 0.6 });
  },
  // « Oh ! » Un coup par temps, et la salle entière tape du pied.
  scande: (c, s, t) => {
    gorges(c, s, t, 6, { bas: 140, haut: 300, vers: 0.94, duree: 0.24, volume: 0.24 });
    ton(c, s, t, { de: 90, a: 45, duree: 0.16, volume: 0.2 });
  },
  sifflets: (c, s, t) => {
    ton(c, s, t, { de: 1700, a: 2700, duree: 0.16, volume: 0.05, attaque: 0.03 });
    ton(c, s, t + 0.2, { de: 2600, a: 1500, duree: 0.34, volume: 0.05, attaque: 0.02 });
    ton(c, s, t + 0.75, { de: 1500, a: 2300, duree: 0.13, volume: 0.03, attaque: 0.02 });
  },
  // Quelqu'un tape sur le micro, tente un mot, et le micro répond.
  micro: (c, s, t) => {
    for (const d of [0, 0.32]) {
      ton(c, s, t + d, { de: 140, a: 60, duree: 0.09, volume: 0.13 });
      souffle(c, s, t + d, { de: 700, duree: 0.05, volume: 0.08 });
    }
    chanter(c, s, t + 0.75, { de: 170, a: 150, duree: 0.2, volume: 0.06, voyelle: 'u', attaque: 0.03 });
    chanter(c, s, t + 1, { de: 190, a: 140, duree: 0.26, volume: 0.06, voyelle: 'o', attaque: 0.03 });
    ton(c, s, t + 1.3, { de: 1180, a: 1320, duree: 0.9, volume: 0.045, attaque: 0.6 });
    ton(c, s, t + 1.4, { de: 2360, a: 2640, duree: 0.8, volume: 0.02, attaque: 0.5 });
  },
  splatch: (c, s, t) => {
    souffle(c, s, t, { de: 1100, a: 260, duree: 0.16, volume: 0.42, q: 0.9 });
    ton(c, s, t, { de: 420, a: 90, duree: 0.13, volume: 0.24, forme: 'square', filtre: 1500 });
    // Le casque roule tout seul, avec un reste de musique dedans.
    for (let i = 0; i < 4; i++) ton(c, s, t + 0.12 + i * 0.06, { de: 1320 - (i % 2) * 330, duree: 0.05, volume: 0.05, forme: 'square', filtre: 3000 });
  },

  // DJ ZONZON : ses ailes, son casque, ses enceintes.
  pique: (c, s, t) => {
    ton(c, s, t, { de: 170, a: 520, duree: 0.75, volume: 0.14, forme: 'sawtooth', attaque: 0.05, filtre: 1700 });
    ton(c, s, t, { de: 176, a: 540, duree: 0.75, volume: 0.12, forme: 'square', attaque: 0.05, filtre: 1300 });
  },
  diode: (c, s, t) => {
    ton(c, s, t, { de: 1500, a: 90, duree: 0.3, volume: 0.2, forme: 'square', filtre: 3200 });
    souffle(c, s, t, { de: 3600, a: 500, duree: 0.24, volume: 0.32, q: 1.6 });
    ton(c, s, t, { de: 130, a: 38, duree: 0.5, volume: 0.42 });
  },
  panne: (c, s, t) => {
    ton(c, s, t, { de: 330, a: 28, duree: 0.8, volume: 0.24, forme: 'sawtooth', filtre: 1200 });
    for (let i = 0; i < 5; i++) souffle(c, s, t + i * 0.11, { de: 4000, duree: 0.03, volume: 0.22, q: 3 });
  },
  // Un disque qu'on arrête avec le doigt.
  disque: (c, s, t) => {
    ton(c, s, t, { de: 700, a: 60, duree: 0.9, volume: 0.2, forme: 'sawtooth', filtre: 2200 });
    souffle(c, s, t, { de: 3000, a: 200, duree: 0.9, volume: 0.24, q: 2 });
  },

  // Colombin : le canapé, les claquettes, le bain.
  ressort: (c, s, t) => {
    for (let i = 0; i < 6; i++) ton(c, s, t + i * 0.07, { de: 210 + i * 40, a: 420 - i * 30, duree: 0.08, volume: 0.13 / (1 + i * 0.4), forme: 'triangle' });
    ton(c, s, t + 0.45, { de: 95, a: 40, duree: 0.3, volume: 0.42 });
    souffle(c, s, t + 0.45, { de: 380, duree: 0.2, volume: 0.24 });
  },
  claque: (c, s, t) => {
    souffle(c, s, t, { de: 1700, a: 700, duree: 0.07, volume: 0.42, q: 1.2 });
    ton(c, s, t, { de: 110, a: 34, duree: 0.45, volume: 0.48 });
    souffle(c, s, t, { de: 420, a: 130, duree: 0.4, volume: 0.32 });
  },
  penche: (c, s, t) => {
    chanter(c, s, t, { de: 104, a: 86, duree: 0.45, volume: 0.24, voyelle: 'o', attaque: 0.05 });
    ton(c, s, t + 0.1, { de: 300, a: 210, duree: 0.24, volume: 0.05, forme: 'sawtooth', filtre: 1300 });
  },
  bain: (c, s, t) => {
    ton(c, s, t, { de: 260, a: 48, duree: 0.3, volume: 0.48 });
    souffle(c, s, t + 0.03, { de: 1900, a: 300, duree: 1, volume: 0.48, q: 0.6 });
    for (let i = 0; i < 9; i++) ton(c, s, t + 0.35 + i * 0.09, { de: 120 + ((i * 53) % 90), a: 330 + ((i * 53) % 90), duree: 0.08, volume: 0.15 });
  },

  // Ce qui tombe, ce qui reste.
  floc: (c, s, t) => {
    ton(c, s, t, { de: 210, a: 58, duree: 0.2, volume: 0.4 });
    souffle(c, s, t, { de: 620, a: 200, duree: 0.2, volume: 0.32 });
  },
  paquet: (c, s, t) => {
    for (let i = 0; i < 6; i++) souffle(c, s, t + i * 0.05, { de: 5200 + ((i * 1700) % 2600), duree: 0.035, volume: 0.13, q: 2.5 });
    ton(c, s, t, { de: 520, a: 1500, duree: 0.34, volume: 0.09, forme: 'triangle' });
  },
  nuageVert: (c, s, t) => {
    vent(c, s, t, 96, 150, 0.26, 0.11);
    for (const [i, f] of [392, 494, 587, 740].entries()) ton(c, s, t + 0.1 + i * 0.07, { de: f, a: f * 1.02, duree: 0.6, volume: 0.05, attaque: 0.1 });
  },

  // L'ouverture et les fins.
  fuseeLancee: (c, s, t) => {
    ton(c, s, t, { de: 500, a: 2400, duree: 0.6, volume: 0.05, attaque: 0.05 });
    souffle(c, s, t, { de: 1800, a: 4200, duree: 0.6, volume: 0.08, attaque: 0.1, q: 3 });
  },
  boum: (c, s, t) => {
    ton(c, s, t, { de: 150, a: 32, duree: 0.7, volume: 0.42 });
    souffle(c, s, t, { de: 900, a: 200, duree: 0.6, volume: 0.36, q: 0.5 });
    for (let i = 0; i < 14; i++) souffle(c, s, t + 0.25 + i * 0.05 + (i % 3) * 0.02, { de: 5000 + ((i * 910) % 3000), duree: 0.025, volume: 0.09, q: 3 });
  },
  boumLoin: (c, s, t) => {
    ton(c, s, t, { de: 110, a: 30, duree: 0.6, volume: 0.18 });
    souffle(c, s, t, { de: 500, a: 150, duree: 0.5, volume: 0.14, q: 0.5 });
  },
  verrou: (c, s, t) => {
    for (const [i, d] of [0, 0.09].entries()) {
      souffle(c, s, t + d, { de: 3000 - i * 900, duree: 0.03, volume: 0.36, q: 3 });
      ton(c, s, t + d, { de: 320 - i * 110, a: 140, duree: 0.06, volume: 0.24, forme: 'square', filtre: 1800 });
    }
  },
  tambourine: (c, s, t) => {
    for (const d of [0, 0.13, 0.26, 0.52]) {
      ton(c, s, t + d, { de: 230, a: 120, duree: 0.09, volume: 0.22, forme: 'triangle' });
      souffle(c, s, t + d, { de: 800, duree: 0.05, volume: 0.13 });
    }
  },
  // Deux secondes de roulement, puis le coup de cymbale que tout le monde attend.
  roulement: (c, s, t) => {
    for (let i = 0; i < 44; i++) {
      const force = 0.05 + (i / 44) * 0.17;
      souffle(c, s, t + i * 0.04, { de: 1900, duree: 0.05, volume: force, q: 0.7, attaque: 0.001 });
      ton(c, s, t + i * 0.04, { de: 220, a: 170, duree: 0.04, volume: force * 0.6, forme: 'triangle' });
    }
    ton(c, s, t + 1.78, { de: 130, a: 40, duree: 0.4, volume: 0.42 });
    souffle(c, s, t + 1.78, { de: 5000, duree: 1.2, volume: 0.17, type: 'highpass', attaque: 0.002 });
  },
  rebondPQ: (c, s, t) => {
    ton(c, s, t, { de: 150, a: 520, duree: 0.22, volume: 0.3, forme: 'triangle' });
    souffle(c, s, t, { de: 700, duree: 0.08, volume: 0.24 });
  },
  // Sa voix s'éloigne.
  voixAuLoin: (c, s, t) => {
    chanter(c, s, t, { de: 760, a: 430, duree: 1.3, volume: 0.2, voyelle: 'a', attaque: 0.03, vibre: 40 });
  },
  ploc: (c, s, t) => ton(c, s, t, { de: 620, a: 1240, duree: 0.05, volume: 0.1 }),
  eclat: (c, s, t) => [1976, 2637, 3951].forEach((f, i) => ton(c, s, t + i * 0.05, { de: f, duree: 0.6, volume: 0.05 })),
  etoile: (c, s, t) => {
    for (let i = 0; i < 12; i++) ton(c, s, t + i * 0.07, { de: 3200 - i * 170, duree: 0.24, volume: 0.045 });
    souffle(c, s, t, { de: 5200, a: 900, duree: 1.2, volume: 0.1, attaque: 0.3, q: 1.5 });
  },
  benne: (c, s, t) => {
    for (let i = 0; i < 3; i++) ton(c, s, t + i * 0.7, { de: 988, duree: 0.34, volume: 0.08, forme: 'square', filtre: 2400 });
    ton(c, s, t, { de: 62, a: 55, duree: 2, volume: 0.2, forme: 'sawtooth', filtre: 260, attaque: 0.2 });
  },
  sac: (c, s, t) => {
    ton(c, s, t, { de: 100, a: 42, duree: 0.24, volume: 0.4 });
    for (let i = 0; i < 5; i++) souffle(c, s, t + i * 0.05, { de: 2600 - i * 300, duree: 0.06, volume: 0.17, q: 1 });
  },
};
