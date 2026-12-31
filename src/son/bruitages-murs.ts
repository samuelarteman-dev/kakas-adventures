// Les bruits des murs, aux niveaux 1 et 2 : ce que font les voisins quand Kaka passe. Et les trois portes.
// Tout est discret : c'est du décor. Les notes suivent la gamme de la musique du quartier, sinon ça grince.
import { souffle, ton } from './instruments';
import { chanter } from './orchestre';

type Fabrique = (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void;
export type BruitDesMurs = 'bosse' | 'accordeon' | 'rires' | 'microbes' | 'fleurs' | 'oeil' | 'porteEgouts' | 'porteStation' | 'porteFestival';

/** Deux anches presque justes : c'est leur désaccord qui fait l'accordéon. */
const anche = (c: BaseAudioContext, s: AudioNode, t: number, f: number, duree: number, volume: number): void => {
  for (const d of [0.994, 1.007]) ton(c, s, t, { de: f * d, duree, volume, forme: 'sawtooth', filtre: 1900, attaque: 0.035 });
  ton(c, s, t, { de: f / 2, duree, volume: volume * 0.5, forme: 'square', filtre: 900, attaque: 0.04 });
};

export const BRUITS_DES_MURS: Record<BruitDesMurs, Fabrique> = {
  // Là-haut, on a tiré la chasse. Quelque chose de gros descend dans la fonte, et cogne à chaque collier.
  bosse: (c, s, t) => {
    souffle(c, s, t, { de: 260, a: 700, duree: 0.5, volume: 0.16, attaque: 0.2 });
    souffle(c, s, t + 0.15, { de: 520, a: 240, duree: 1.7, volume: 0.22, attaque: 0.4, q: 1.2 });
    for (let i = 0; i < 6; i++) {
      const quand = t + 0.22 + i * 0.27;
      const f = 128 - i * 7;
      ton(c, s, quand, { de: f, a: f * 0.55, duree: 0.2, volume: 0.24 - Math.abs(i - 2.5) * 0.03 });
      ton(c, s, quand, { de: f * 5.4, a: f * 5.2, duree: 0.16, volume: 0.035, forme: 'triangle' });
    }
    // Les becs crachent, l'un après l'autre.
    for (let i = 0; i < 3; i++) souffle(c, s, t + 0.8 + i * 0.4, { de: 1500 - i * 200, a: 600, duree: 0.5, volume: 0.09, attaque: 0.05 });
  },
  // Quelques notes, un verre dans le nez. L'air n'existe pas : il l'invente à mesure.
  accordeon: (c, s, t) => {
    const notes = [[0, 440, 0.2], [0.24, 466.2, 0.12], [0.38, 440, 0.3], [0.74, 349.2, 0.16], [0.94, 329.6, 0.16], [1.12, 392, 0.36], [1.54, 277.2, 0.16], [1.72, 293.7, 0.6]] as const;
    for (const [d, f, l] of notes) anche(c, s, t + d, f, l + 0.1, 0.042);
    for (const [d, f] of [[0, 146.8], [0.74, 110], [1.54, 146.8]] as const) anche(c, s, t + d, f * 1.5, 0.22, 0.024);
    souffle(c, s, t + 2.2, { de: 700, a: 300, duree: 0.4, volume: 0.04, attaque: 0.15 });
  },
  // Trois rats qui se tiennent les côtes. Des « hi hi hi » qui descendent.
  rires: (c, s, t) => {
    for (const [d, f, n] of [[0, 1180, 5], [0.12, 940, 4], [0.3, 1390, 6]] as const) for (let i = 0; i < n; i++) {
      const quand = t + d + i * 0.095;
      ton(c, s, quand, { de: f * (1.12 - i * 0.05), a: f * (0.92 - i * 0.05), duree: 0.07, volume: 0.045, forme: 'triangle', attaque: 0.01 });
      souffle(c, s, quand, { de: 3600, duree: 0.03, volume: 0.03, q: 2 });
    }
  },
  // Une ovation, à travers une vitre, par des gens d'un millième de millimètre.
  microbes: (c, s, t) => {
    for (let i = 0; i < 9; i++) {
      const f = [659, 784, 988, 880, 1175][i % 5]!;
      chanter(c, s, t + ((i * 0.37) % 1) * 0.22, { de: f * 0.86, a: f * 1.12, duree: 0.5 + (i % 3) * 0.14, volume: 0.022, voyelle: i % 2 ? 'i' : 'a', attaque: 0.05, vibre: 30 });
    }
    // Et des bulles, parce qu'ils applaudissent dans l'eau.
    for (let i = 0; i < 12; i++) ton(c, s, t + 0.1 + i * 0.055, { de: 900 + ((i * 271) % 7) * 90, a: 1700 + ((i * 271) % 7) * 90, duree: 0.045, volume: 0.03 });
  },
  // « Mmh ? » Deux fleurs se tournent. La deuxième a faim.
  fleurs: (c, s, t) => {
    chanter(c, s, t, { de: 494, a: 659, duree: 0.24, volume: 0.05, voyelle: 'u', attaque: 0.04, vibre: 14 });
    chanter(c, s, t + 0.2, { de: 659, a: 784, duree: 0.34, volume: 0.045, voyelle: 'o', attaque: 0.05, vibre: 18 });
    souffle(c, s, t, { de: 5200, a: 3000, duree: 0.2, volume: 0.025, type: 'highpass', attaque: 0.06 });
  },
  // Un petit moteur suit Kaka du regard, puis fait le point. Clic.
  oeil: (c, s, t) => {
    ton(c, s, t, { de: 620, a: 940, duree: 0.2, volume: 0.03, forme: 'square', filtre: 1700, attaque: 0.02 });
    ton(c, s, t + 0.2, { de: 940, a: 780, duree: 0.09, volume: 0.024, forme: 'square', filtre: 1700 });
    souffle(c, s, t + 0.33, { de: 4200, duree: 0.02, volume: 0.09, q: 6 });
    ton(c, s, t + 0.35, { de: 1319, duree: 0.16, volume: 0.035 });
  },
  // Une plaque de fonte qui glisse sur la pierre, puis une goutte, très loin en bas.
  porteEgouts: (c, s, t) => {
    ton(c, s, t, { de: 92, a: 62, duree: 0.5, volume: 0.22, forme: 'sawtooth', filtre: 420, attaque: 0.05 });
    souffle(c, s, t, { de: 700, a: 380, duree: 0.5, volume: 0.2, q: 2, attaque: 0.05 });
    ton(c, s, t + 0.46, { de: 180, a: 70, duree: 0.24, volume: 0.32 });
    ton(c, s, t + 0.46, { de: 830, a: 810, duree: 0.6, volume: 0.045, forme: 'triangle' });
    for (const [d, v] of [[0.86, 0.13], [1.04, 0.05]] as const) ton(c, s, t + d, { de: 760, a: 1500, duree: 0.07, volume: v });
  },
  // Le sas souffle, tourne, et souhaite la bienvenue en trois notes.
  porteStation: (c, s, t) => {
    ton(c, s, t, { de: 95, a: 40, duree: 0.3, volume: 0.3 });
    souffle(c, s, t, { de: 5200, a: 1100, duree: 0.75, volume: 0.24, type: 'highpass', attaque: 0.03 });
    ton(c, s, t + 0.12, { de: 220, a: 330, duree: 0.5, volume: 0.04, forme: 'square', filtre: 900, attaque: 0.08 });
    for (const [i, f] of [659.3, 880, 1318.5].entries()) ton(c, s, t + 0.6 + i * 0.1, { de: f, duree: 0.26, volume: 0.06 });
  },
  // La porte en plastique claque, et derrière, dix mille personnes et une grosse caisse.
  porteFestival: (c, s, t) => {
    ton(c, s, t, { de: 340, a: 250, duree: 0.14, volume: 0.08, forme: 'sawtooth', filtre: 1500, attaque: 0.02 });
    souffle(c, s, t + 0.12, { de: 1500, duree: 0.05, volume: 0.36, q: 1.4 });
    ton(c, s, t + 0.12, { de: 210, a: 120, duree: 0.09, volume: 0.24, forme: 'square', filtre: 800 });
    for (let i = 0; i < 3; i++) ton(c, s, t + 0.26 + i * 0.36, { de: 130, a: 40, duree: 0.24, volume: 0.36 });
    for (let i = 0; i < 6; i++) chanter(c, s, t + 0.24 + i * 0.03, { de: 210 + i * 38, a: 250 + i * 40, duree: 0.8, volume: 0.028, voyelle: 'o', attaque: 0.2, vibre: 24 });
  },
};
