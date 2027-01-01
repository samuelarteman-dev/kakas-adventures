// Les petits bruits de l'écran titre : le couple, les fesses et la goutte. Tous discrets, la musique passe devant.
import type { BruitDuTitre } from '../scenes/vie-du-couple';
import { souffle, ton } from './instruments';

type Fabrique = (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void;
export type BruitDuCouple = `titre ${BruitDuTitre}`;
export const bruitDuTitre = (nom: BruitDuTitre): BruitDuCouple => `titre ${nom}`;

/** Une voix de dessin animé : deux notes qui glissent, un peu nasales. */
const voix = (c: BaseAudioContext, s: AudioNode, t: number, notes: readonly (readonly [number, number, number, number])[], volume = 0.05): void => {
  for (const [retard, de, a, duree] of notes) {
    ton(c, s, t + retard, { de, a, duree, volume, forme: 'sawtooth', filtre: 1500, attaque: 0.012 });
    ton(c, s, t + retard, { de: de * 2, a: a * 2, duree: duree * 0.9, volume: volume * 0.5, forme: 'triangle', attaque: 0.012 });
  }
};

export const BRUITS_DU_TITRE: Record<BruitDuCouple, Fabrique> = {
  'titre bisou': (c, s, t) => { ton(c, s, t, { de: 900, a: 1900, duree: 0.06, volume: 0.08, forme: 'triangle' }); souffle(c, s, t + 0.04, { de: 3200, a: 4200, duree: 0.05, volume: 0.07 }); },
  'titre coeur': (c, s, t) => [988, 1319, 1760].forEach((f, i) => ton(c, s, t + i * 0.08, { de: f, duree: 0.35, volume: 0.03 })),
  'titre dispute': (c, s, t) => voix(c, s, t, [[0, 330, 410, 0.07], [0.09, 430, 350, 0.06], [0.17, 360, 300, 0.1]], 0.035),
  'titre bouscule': (c, s, t) => { ton(c, s, t, { de: 170, a: 80, duree: 0.13, volume: 0.16 }); souffle(c, s, t, { de: 700, a: 300, duree: 0.1, volume: 0.08 }); },
  'titre boude': (c, s, t) => { voix(c, s, t, [[0, 260, 190, 0.18]], 0.035); souffle(c, s, t + 0.05, { de: 1800, a: 900, duree: 0.25, volume: 0.05 }); },
  'titre derape': (c, s, t) => { ton(c, s, t, { de: 1250, a: 620, duree: 0.32, volume: 0.045, forme: 'sawtooth', filtre: 2600 }); souffle(c, s, t, { de: 2400, a: 900, duree: 0.34, volume: 0.07 }); },
  'titre galope': (c, s, t) => [0, 0.09, 0.2, 0.29, 0.4].forEach((d, i) => ton(c, s, t + d, { de: i % 2 ? 210 : 250, a: 110, duree: 0.05, volume: 0.09 })),
  'titre souffle': (c, s, t) => { souffle(c, s, t, { de: 900, a: 1600, duree: 0.18, volume: 0.05, attaque: 0.05 }); souffle(c, s, t + 0.24, { de: 1500, a: 600, duree: 0.24, volume: 0.06, attaque: 0.03 }); },
  'titre pschitt': (c, s, t) => { souffle(c, s, t, { de: 5200, a: 2400, duree: 0.7, volume: 0.13, attaque: 0.01, q: 0.8 }); voix(c, s, t + 0.06, [[0, 520, 980, 0.16]], 0.05); },
  'titre rire': (c, s, t) => [0, 0.1, 0.2, 0.3, 0.42].forEach((d, i) => voix(c, s, t + d, [[0, 620 - i * 34, 500 - i * 34, 0.07]], 0.035)),
  'titre baille': (c, s, t) => voix(c, s, t, [[0, 230, 340, 0.3], [0.28, 340, 170, 0.42]], 0.03),
  'titre eclat': (c, s, t) => [2093, 2637, 3136].forEach((f, i) => ton(c, s, t + i * 0.05, { de: f, duree: 0.3, volume: 0.022 })),
  'titre ronfle': (c, s, t) => { ton(c, s, t, { de: 74, a: 96, duree: 0.5, volume: 0.08, forme: 'sawtooth', filtre: 420, attaque: 0.12 }); souffle(c, s, t + 0.6, { de: 1200, a: 700, duree: 0.45, volume: 0.03, attaque: 0.1 }); },
  'titre sursaut': (c, s, t) => voix(c, s, t, [[0, 380, 900, 0.1]], 0.06),
  'titre flaque': (c, s, t) => { ton(c, s, t, { de: 300, a: 70, duree: 0.2, volume: 0.14 }); souffle(c, s, t + 0.02, { de: 900, a: 260, duree: 0.24, volume: 0.13, q: 2 }); },
  'titre coucou': (c, s, t) => voix(c, s, t, [[0, 660, 640, 0.14], [0.2, 520, 510, 0.2]], 0.045),
  'titre pouet': (c, s, t) => voix(c, s, t, [[0, 180, 420, 0.12]], 0.05),
  'titre tournis': (c, s, t) => { for (let i = 0; i < 5; i++) ton(c, s, t + i * 0.19, { de: 620 - i * 60, a: 820 - i * 70, duree: 0.16, volume: 0.045, forme: 'triangle', attaque: 0.03 }); },
  'titre assis': (c, s, t) => { ton(c, s, t, { de: 150, a: 60, duree: 0.16, volume: 0.17 }); ton(c, s, t + 0.03, { de: 130, a: 96, duree: 0.12, volume: 0.06, forme: 'sawtooth', filtre: 600 }); },
  'titre ombre': (c, s, t) => { ton(c, s, t, { de: 58, a: 41, duree: 1.3, volume: 0.17, attaque: 0.3 }); ton(c, s, t, { de: 87, a: 62, duree: 1.3, volume: 0.07, forme: 'triangle', attaque: 0.4 }); },
  'titre occupe': (c, s, t) => { voix(c, s, t + 0.05, [[0, 500, 560, 0.09], [0.11, 620, 600, 0.08], [0.21, 760, 980, 0.24]], 0.06); voix(c, s, t + 0.08, [[0, 640, 700, 0.09], [0.11, 780, 760, 0.08], [0.21, 940, 1240, 0.24]], 0.04); },
  'titre brule': (c, s, t) => { souffle(c, s, t, { de: 4200, a: 1700, duree: 0.55, volume: 0.12, attaque: 0.02, q: 0.7 }); ton(c, s, t + 0.08, { de: 240, a: 620, duree: 0.24, volume: 0.06, forme: 'sawtooth', filtre: 1300 }); },
  'titre file': (c, s, t) => { ton(c, s, t, { de: 260, a: 1500, duree: 0.34, volume: 0.06, forme: 'triangle' }); souffle(c, s, t + 0.04, { de: 500, a: 2600, duree: 0.4, volume: 0.09, attaque: 0.06 }); },
  'titre pince': (c, s, t) => { ton(c, s, t, { de: 1500, a: 500, duree: 0.06, volume: 0.1, forme: 'square', filtre: 2600 }); voix(c, s, t + 0.04, [[0, 420, 1150, 0.2]], 0.07); },
  'titre ouf': (c, s, t) => { souffle(c, s, t, { de: 1500, a: 500, duree: 0.55, volume: 0.07, attaque: 0.06 }); voix(c, s, t + 0.04, [[0, 340, 200, 0.34]], 0.025); },
  'titre ploc': (c, s, t) => ton(c, s, t, { de: 420, a: 1150, duree: 0.07, volume: 0.07 }),
};
