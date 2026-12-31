// Les musiques de la station, par l'orchestre du festival. Tout y est propre, poli, et un peu inquiétant.
import type { Concert, NoteConcert } from './concerts';
import { egrener, partitionDe } from './concerts-egouts';
import { accords, chant, lireVoix, MORCEAUX, motif, type Note } from './morceaux';

// L'affiche et la cabine : une bossa-nova d'ascenseur, beaucoup trop détendue pour quelqu'un qui perd son air.
const ACCORDS_BOSSA = [
  'D3 A3 C#4 F#4', 'B2 A3 D4 F#4', 'E3 G3 B3 D4', 'A2 G3 C#4 E4', 'F#2 E3 A3 C#4', 'B2 A3 D#4 F#4', 'E3 G3 B3 D4', 'A2 G3 C#4 E4',
  'G2 F#3 B3 D4', 'G2 F3 Bb3 D4', 'F#2 E3 A3 C#4', 'B2 A3 D#4 F#4', 'E3 G3 B3 D4', 'A2 G3 C#4 E4', 'D3 A3 B3 F#4', 'A2 G3 B3 C#4',
];
export const BOSSA: Concert = {
  genre: 'bossa-nova d’ascenseur',
  niveau: 1,
  coups: 1.4,
  pas: 0.205,
  longueur: 128,
  kit: 'salon',
  voix: [
    {
      timbre: 'flute',
      volume: 0.109,
      echo: 0.18,
      notes: chant(`F#5:5 F5:1 F#5:6 -:4 | G5:5 F#5:1 G5:4 E5:6 | A5:5 G#5:1 A5:6 F#5:4 | E5:12 -:4 |
        B5:5 A#5:1 B5:2 Bb5:5 A5:3 | A5:4 F#5:4 D#5:6 -:2 | G5:5 F#5:1 G5:4 E5:4 C#5:2 | D5:12 -:4`, 128),
    },
    { timbre: 'nylon', volume: 0.72, notes: ACCORDS_BOSSA.flatMap((a, m) => egrener([a], 8, (m % 2 ? [2, 5, 7] : [0, 3, 6]).flatMap((d) => [1, 2, 3].map((n) => [n, d, 2, d ? 0.8 : 1] as const))).map((n) => ({ ...n, debut: n.debut + m * 8 }))) },
    { timbre: 'ronde', volume: 0.5, notes: motif(ACCORDS_BOSSA.map((a) => a.split(' ')[0]!), 8, [[0, 0, 3], [7, 4, 3]]) },
  ],
  batterie: { k: ['x--ox--ox--ox--o'], u: ['x--x--x---x--x--'], h: ['oxooxooxooxooxoo'] },
};

// Le conduit : des nappes et des arpèges, presque pas de batterie. On flotte.
const ACCORDS_FLOTTANTS = ['G3 D4 A4 B4', 'E3 B3 F#4 G4', 'C3 G3 D4 E4', 'A2 E3 B3 C4', 'G3 D4 A4 B4', 'E3 B3 F#4 G4', 'C3 G3 D4 E4', 'D3 A3 C4 F#4'];
export const APESANTEUR: Concert = {
  genre: 'nappes en apesanteur',
  niveau: 1,
  coups: 2,
  pas: 60 / 84 / 4,
  longueur: 128,
  kit: 'salon',
  voix: [
    { timbre: 'brume', volume: 0.036, echo: 0.2, notes: accords(ACCORDS_FLOTTANTS, 16, [[0, 14]]) },
    // L'arpège monte d'une octave, hésite, et redescend.
    { timbre: 'cristal', volume: 0.165, echo: 0.45, notes: egrener(ACCORDS_FLOTTANTS, 16, [[0, 0, 1], [1, 1, 1, 0.7], [2, 2, 1, 0.8], [3, 3, 1], [2, 5, 1, 0.6], [3, 6, 1, 0.8], [1, 8, 1], [2, 9, 1, 0.7], [3, 10, 1, 0.9], [2, 12, 1, 0.6], [1, 13, 1, 0.6], [2, 15, 1, 0.5]]).map((n) => ({ ...n, hauteur: n.hauteur + 12 })) },
    { timbre: 'cristal', volume: 0.297, echo: 0.6, notes: chant('D5:12 C#5:2 D5:2 | F#5:12 E5:2 F#5:2 | E5:12 D5:2 E5:2 | C5:8 B4:8 | B5:12 A#5:2 B5:2 | G5:12 F#5:4 | E5:8 D5:8 | A4:8 F#5:4 -:4', 128) },
    { timbre: 'sub', volume: 0.2, notes: motif(['G2', 'E3', 'C3', 'A2', 'G2', 'E3', 'C3', 'D3'], 16, [[0, 0, 12]]) },
  ],
  batterie: { k: ['o---------------'], d: ['----------------', '------------o---'] },
};

// Le laboratoire : une électro minimale, faite de bips, de verre et de bulles.
const BULLES = [[0, 1], [7, 3], [3, 6], [10, 9], [5, 11], [12, 13]] as const;
export const EPROUVETTES: Concert = {
  genre: 'électro minimale',
  niveau: 1,
  coups: 1.2,
  pas: 60 / 124 / 4,
  longueur: 128,
  kit: 'verre',
  voix: [
    { timbre: 'pouls', volume: 0.6, notes: motif(['A2', 'A2', 'F2', 'F2', 'D3', 'D3', 'E3', 'E3'], 16, [[0, 2, 1], [0, 6, 1], [0, 7, 1], [12, 10, 1], [0, 14, 1]]) },
    { timbre: 'bipette', volume: 0.11, echo: 0.3, notes: motif(['A5', 'A5', 'A5', 'C6', 'A5', 'F5', 'E5', 'G#5'], 16, [[0, 0, 1], [0, 3, 1], [7, 6, 1], [0, 11, 1]]) },
    { timbre: 'verre', volume: 0.26, echo: 0.3, notes: chant('E5:4 C5:2 B4:2 A4:8 | -:8 C5:2 E5:2 G5:4 | A5:4 F5:2 E5:2 C5:8 | -:12 E5:4 | F5:4 D5:2 C5:2 A4:8 | -:8 F5:2 A5:2 D6:4 | B5:4 G#5:2 E5:2 B4:8 | -:8 E5:4 G#5:4', 128) },
    // Les bulles ne remontent jamais deux fois au même endroit.
    { timbre: 'bulle', volume: 0.45, echo: 0.2, notes: Array.from({ length: 8 }, (_, m) => BULLES.slice(m % 3, (m % 3) + 3).map(([ecart, d]) => ({ hauteur: 69 + ((ecart + m * 5) % 17), debut: m * 16 + d, duree: 1 }))).flat() },
  ],
  batterie: { k: ['x---x---x---x---'], u: ['---o--o----o-o--', '---o--o----o--oo'], h: ['--x---x---x---x-'] },
};

// La serre : une musique exotique de salon. Vibraphone, thérémine, et le chœur des fleurs, bien en rythme.
/** À quels pas de la mesure les fleurs ouvrent la bouche. Le décor lit la même liste. */
export const FLEURS_CHANTENT = [4, 12, 14] as const;
const ACCORDS_SERRE = ['E4 G4 B4', 'F4 A4 C5', 'E4 G4 B4', 'D4 F#4 A4', 'C4 E4 G4', 'B3 D#4 F#4', 'E4 G4 B4', 'E4 G4 B4'];
export const SERRE: Concert = {
  genre: 'exotique de salon',
  niveau: 1,
  coups: 1.3,
  pas: 60 / 120 / 4,
  longueur: 128,
  kit: 'salon',
  mesure: true,
  voix: [
    { timbre: 'vibra', volume: 0.23, echo: 0.15, notes: egrener(ACCORDS_SERRE.map((a) => `${a} ${a.split(' ')[0]!.replace(/\d/, (n) => String(Number(n) + 1))}`), 16, [[0, 0, 3], [1, 2, 3, 0.8], [2, 4, 3, 0.8], [3, 6, 4], [2, 10, 3, 0.7], [1, 13, 3, 0.7]]) },
    { timbre: 'theremine', volume: 0.0938, echo: 0.3, notes: lier(chant('B4:6 C5:2 B4:8 | A4:6 C5:2 E5:8 | G5:12 F#5:4 | A5:6 G5:2 F#5:8 | E5:6 G5:2 E5:8 | D#5:12 F#5:4 | E5:12 -:4 | -:16', 128)) },
    { timbre: 'fleurs', volume: 0.225, echo: 0.12, notes: accords(ACCORDS_SERRE.map((a) => a.split(' ').map((n) => n.replace(/\d/, (o) => String(Number(o) + 1))).join(' ')), 16, FLEURS_CHANTENT.map((d) => [d, d === 14 ? 2 : 1] as const)) },
    { timbre: 'ronde', volume: 0.462, notes: motif(['E2', 'F2', 'E2', 'D3', 'C3', 'B2', 'E2', 'E2'], 16, [[0, 0, 5], [7, 6, 2], [12, 8, 5], [7, 14, 2]]) },
  ],
  batterie: { g: ['x-ooxoo-x-ooxo-o', 'x-ooxoo-x-ooxxoo'], u: ['--x---x-----x---'], k: ['x-------o-------'] },
};
/** Chaque note part de la précédente : au thérémine, rien ne s'attrape, tout glisse. */
function lier(notes: readonly Note[]): NoteConcert[] {
  return notes.map((n, i) => (i && notes[i - 1]!.debut + notes[i - 1]!.duree === n.debut ? { ...n, glisse: notes[i - 1]!.hauteur } : n));
}

// ODILE : une politesse de robot, toujours la même, redite trois fois, chaque fois un demi-ton plus haut. Puis elle insiste.
const plusHaut = (partition: string): Note[] => {
  const { notes, longueur } = lireVoix(partition);
  if (longueur !== 64) throw new Error(`Politesse de ${longueur} pas au lieu de 64`);
  return [0, 1, 2].flatMap((cran) => notes.map((n) => ({ ...n, hauteur: n.hauteur + cran, debut: n.debut + cran * 64 })));
};
const ensuite = (partition: string): Note[] => chant(partition, 64).map((n) => ({ ...n, debut: n.debut + 192 }));
export const PROCEDURE: Concert = {
  genre: 'électro froide',
  niveau: 1,
  pas: 60 / 132 / 4,
  longueur: 256,
  kit: 'machine',
  voix: [
    {
      timbre: 'robot',
      volume: 0.34,
      echo: 0.16,
      notes: [
        ...plusHaut('E4:4 C#4:4 A3:4 C#4:4 | E4:4 E4:4 E4:6 -:2 | D4:4 B3:4 G#3:4 B3:4 | D4:2 C#4:2 B3:4 A3:6 -:2'),
        ...ensuite('F4:4 F4:4 C4:6 -:2 | G4:4 G4:4 D4:6 -:2 | A4:4 F#4:4 A4:4 F#4:4 | G#4:4 E4:4 B3:6 -:2'),
      ],
    },
    {
      timbre: 'piston',
      volume: 0.408,
      notes: [
        ...plusHaut(`${'A2:1 A2:1 -:1 A3:1 A2:1 -:1 A2:1 E3:1 '.repeat(4)} | ${'E2:1 E2:1 -:1 E3:1 E2:1 -:1 E2:1 B2:1 '.repeat(3)} A2:1 A2:1 -:1 A3:1 A2:2 -:2`),
        ...ensuite(`${'F2:1 F2:1 -:1 F3:1 F2:1 -:1 F2:1 C3:1 '.repeat(2)} | ${'G2:1 G2:1 -:1 G3:1 G2:1 -:1 G2:1 D3:1 '.repeat(2)} | ${'D3:1 D3:1 -:1 D4:1 D3:1 -:1 D3:1 A2:1 '.repeat(2)} | ${'E2:1 E2:1 -:1 E3:1 E2:1 -:1 E2:1 B2:1 '.repeat(2)}`),
      ],
    },
    { timbre: 'laser', volume: 0.175, echo: 0.4, notes: plusHaut('-:14 E5:2 | -:14 A5:2 | -:14 G#5:2 | -:10 E5:2 A5:2 -:2').concat(ensuite('-:12 C5:2 F5:2 | -:12 D5:2 G5:2 | -:12 F#5:2 A5:2 | -:8 G#5:2 G#5:2 G#5:2 G#5:2')) },
  ],
  batterie: { k: ['x---x---x---x---'], s: ['----x-------x---'], h: ['x-xxx-xxx-xxx-xx'], m: ['----------------', '------------x---', '----------------', '--------x---x-x-'] },
};

// Le cargo : la valse, avec de vraies cordes.
export const GRANDE_VALSE: Concert = {
  genre: 'valse',
  niveau: 1,
  pas: MORCEAUX.valse.pas,
  longueur: MORCEAUX.valse.longueur,
  voix: [
    { timbre: 'archet', volume: 0.085, echo: 0.22, notes: lier(partitionDe('valse', 0)) },
    { timbre: 'harpe', volume: 0.544, echo: 0.1, notes: partitionDe('valse', 1) },
    { timbre: 'cristal', volume: 0.24, echo: 0.35, notes: partitionDe('valse', 2) },
    { timbre: 'violoncelle', volume: 0.028, echo: 0.12, notes: partitionDe('valse', 3) },
    { timbre: 'ronde', volume: 0.646, notes: partitionDe('valse', 4) },
  ],
};
