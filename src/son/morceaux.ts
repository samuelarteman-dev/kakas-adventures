// La musique du titre, et les partitions de la ballade et de la valse : l'orchestre les joue avec ses propres instruments (voir concerts-egouts.ts).
// Mélodies originales, écrites note par note. Sans navigateur, donc testable.

export type NomMorceau = 'titre' | 'ballade' | 'valse';
export type Timbre = 'violon' | 'harpe' | 'nappe' | 'basse' | 'goutte' | 'claquement' | 'scie';

/** Une note : hauteur (numéro de touche de piano numérique), début et durée en pas. */
export interface Note {
  hauteur: number;
  debut: number;
  duree: number;
}
export interface Voix {
  timbre: Timbre;
  volume: number;
  notes: readonly Note[];
}
export interface Morceau {
  /** Durée d'un pas, en s. */
  pas: number;
  /** Longueur de la boucle, en pas. */
  longueur: number;
  voix: readonly Voix[];
  /** Une mesure de batterie, un signe par pas : k grosse caisse, s caisse claire, h charleston, t tambour grave. */
  batterie?: readonly string[];
}

const TOUCHES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** « F#4 » ou « Bb2 » vers un numéro de touche. */
export function hauteurDe(nom: string): number {
  const lu = /^([A-G])([#b]?)(\d)$/.exec(nom);
  if (!lu) throw new Error(`Note illisible : ${nom}`);
  return 12 * (Number(lu[3]) + 1) + TOUCHES[lu[1]!]! + (lu[2] === '#' ? 1 : lu[2] === 'b' ? -1 : 0);
}

/** Lit « D5:2 -:1 A4:1 » : note, puis durée en pas. Le tiret est un silence. */
export function lireVoix(partition: string): { notes: Note[]; longueur: number } {
  const notes: Note[] = [];
  let debut = 0;
  for (const signe of partition.split(/[\s|]+/).filter(Boolean)) {
    const [nom, valeur] = signe.split(':');
    const duree = Number(valeur);
    if (!(duree > 0)) throw new Error(`Durée illisible : ${signe}`);
    if (nom !== '-') notes.push({ hauteur: hauteurDe(nom!), debut, duree });
    debut += duree;
  }
  return { notes, longueur: debut };
}

/** Une mélodie. Elle doit remplir la boucle au pas près, sinon elle se décale à chaque tour. */
export function chant(partition: string, longueur: number): Note[] {
  const lu = lireVoix(partition);
  if (lu.longueur !== longueur) throw new Error(`Mélodie de ${lu.longueur} pas au lieu de ${longueur}`);
  return lu.notes;
}

/** Répète un motif sur chaque accord. `motif` : écart avec la fondamentale, début, durée. */
export function motif(fondamentales: readonly string[], mesure: number, dessin: readonly (readonly [ecart: number, debut: number, duree: number])[]): Note[] {
  return fondamentales.flatMap((nom, i) => dessin.map(([ecart, debut, duree]) => ({ hauteur: hauteurDe(nom) + ecart, debut: i * mesure + debut, duree })));
}

/** Des accords posés aux mêmes moments de chaque mesure. */
export function accords(liste: readonly string[], mesure: number, coups: readonly (readonly [debut: number, duree: number])[]): Note[] {
  return liste.flatMap((accord, i) => coups.flatMap(([debut, duree]) => accord.split(' ').map((n) => ({ hauteur: hauteurDe(n), debut: i * mesure + debut, duree }))));
}

// Le titre : une grande mélodie de cinéma, en do majeur, posée sur un pas de fanfare qui boite un peu. 16 mesures.
const ACCORDS_TITRE = ['C4 E4 G4', 'C4 E4 A4', 'C4 F4 A4', 'B3 D4 G4', 'C4 E4 G4', 'B3 E4 G#4', 'C4 F4 A4', 'B3 F4 G4', 'C4 E4 A4', 'B3 E4 G4', 'C4 F4 A4', 'C4 E4 G4', 'D4 F4 A4', 'C4 F4 Ab4', 'B3 F4 G4', 'C4 E4 G4'];
const TITRE: Morceau = {
  pas: 60 / 104 / 4,
  longueur: 256,
  voix: [
    {
      timbre: 'violon',
      volume: 0.2,
      notes: chant(`G4:2 C5:2 E5:6 D5:2 C5:2 E5:2 | A4:6 C5:2 E5:5 -:3 | F5:4 E5:2 D5:2 C5:4 A4:4 | D5:10 -:2 G4:2 B4:2 |
        G4:2 C5:2 E5:6 G5:2 E5:2 C5:2 | D5:4 B4:4 G#4:4 B4:4 | A4:2 C5:2 F5:4 A5:4 G5:2 F5:2 | G5:10 -:2 F5:2 D5:2 |
        E5:4 C5:2 E5:2 A5:6 G5:2 | G5:4 E5:4 B4:6 -:2 | A4:2 C5:2 F5:4 E5:4 C5:4 | G4:4 C5:4 E5:6 -:2 |
        F5:4 D5:2 F5:2 A5:4 F5:4 | Ab5:6 G5:2 F5:4 C5:4 | D5:4 G5:4 F5:2 D5:2 B4:4 | C5:12 -:4`, 256),
    },
    // La réponse, en gouttes : le même amour, mais dans les tuyaux.
    {
      timbre: 'goutte',
      volume: 0.13,
      notes: chant(`-:12 G5:2 E5:2 | -:12 C5:2 A4:2 | -:12 F5:2 C5:2 | -:4 B4:2 D5:2 G5:4 -:4 | -:12 E5:2 G5:2 | -:12 E5:2 D5:2 | -:12 C5:2 A4:2 | -:4 D5:2 F5:2 B5:4 -:4 |
        -:12 C5:2 E5:2 | -:12 G5:2 E5:2 | -:12 A5:2 F5:2 | -:12 E5:2 C5:2 | -:12 A5:2 D5:2 | -:12 F5:2 Ab4:2 | -:12 F5:2 D5:2 | -:4 E5:2 G5:2 C6:4 -:4`, 256),
    },
    { timbre: 'claquement', volume: 0.04, notes: accords(ACCORDS_TITRE, 16, [[4, 1], [12, 1], [14, 1]]) },
    { timbre: 'nappe', volume: 0.035, notes: accords(ACCORDS_TITRE, 16, [[0, 16]]) },
    {
      timbre: 'basse',
      volume: 0.24,
      notes: motif(['C2', 'A2', 'F2', 'G2', 'C2', 'E2', 'F2', 'G2', 'A2', 'E2', 'F2', 'C2', 'D2', 'F2', 'G2', 'C2'], 16, [[0, 0, 3], [7, 8, 3], [0, 14, 1]]),
    },
  ],
  // La batterie se fait attendre : balais d'abord, vrai rythme quand la mélodie s'envole.
  batterie: [...Array<string>(4).fill('h---h---h---h-h-'), ...Array<string>(3).fill('k-h-h-h-k-h-h-hh'), 'k-h-s-h-k-h-sshs', ...Array<string>(7).fill('k-h-s-h-k-k-s-hh'), 'k-h-s-h-k---s-ss'],
};

// La ballade : une valse lente en fa majeur, 16 mesures de 6 croches.
const ACCORDS_BALLADE = ['F3 A3 C4', 'D3 F3 A3', 'D3 F3 Bb3', 'E3 G3 C4', 'F3 A3 C4', 'E3 A3 C4', 'D3 F3 Bb3', 'E3 Bb3 C4', 'D3 F3 A3', 'D3 G3 Bb3', 'C3 F3 A3', 'C3 E3 G3', 'D3 F3 Bb3', 'D3 G3 Bb3', 'E3 Bb3 C4', 'F3 A3 C4'];
const BALLADE: Morceau = {
  pas: 0.33,
  longueur: 96,
  voix: [
    {
      timbre: 'violon',
      volume: 0.2,
      notes: chant(`A4:3 C5:1 F5:2 | E5:3 D5:3 | D5:2 F5:2 D5:2 | C5:5 -:1 |
        A4:3 C5:1 A5:2 | G5:3 E5:3 | F5:2 D5:2 Bb4:2 | C5:5 -:1 |
        D5:3 E5:1 F5:2 | G5:3 F5:1 D5:2 | C5:4 A4:2 | G4:2 C5:2 E5:2 |
        D5:3 C5:1 Bb4:2 | Bb4:2 D5:2 G5:2 | E5:3 D5:1 E5:2 | F5:5 -:1`, 96),
    },
    {
      timbre: 'harpe',
      volume: 0.13,
      notes: ACCORDS_BALLADE.flatMap((accord, i) => {
        const [a, b, c] = accord.split(' ').map(hauteurDe) as [number, number, number];
        return [a, b, c, a + 12, c, b].map((hauteur, k) => ({ hauteur, debut: i * 6 + k, duree: 2 }));
      }),
    },
    { timbre: 'nappe', volume: 0.05, notes: accords(ACCORDS_BALLADE, 6, [[0, 6]]) },
    { timbre: 'basse', volume: 0.16, notes: motif(['F2', 'D2', 'Bb2', 'C2', 'F2', 'A2', 'Bb2', 'C2', 'D2', 'G2', 'F2', 'C2', 'Bb2', 'G2', 'C2', 'F2'], 6, [[0, 0, 5]]) },
  ],
};

// Niveau 2. La valse : lente, à trois temps, un peu ivre. Chaque phrase glisse d'un demi-ton et se rattrape,
// et le troisième temps arrive toujours en retard. 16 mesures de 6 croches.
const ACCORDS_VALSE = ['G3 B3 D4', 'G#3 B3 F4', 'A3 C4 E4', 'F#3 A3 C4', 'G3 B3 D4', 'G#3 B3 D4', 'A3 C4 E4', 'F#3 A3 C4', 'G3 B3 E4', 'F#3 A3 D#4', 'G3 C4 E4', 'G3 B3 D4', 'G3 C4 E4', 'G3 C4 Eb4', 'F#3 C4 D4', 'G3 B3 D4'];
const VALSE: Morceau = {
  pas: 0.31,
  longueur: 96,
  voix: [
    {
      timbre: 'scie',
      volume: 0.204,
      notes: chant(`D5:4 C#5:1 D5:1 | F5:4 E5:1 F5:1 | E5:4 D#5:1 E5:1 | C5:4 A4:2 |
        B4:4 A#4:1 B4:1 | E5:4 D5:2 | C5:3 B4:1 A4:2 | F#4:5 -:1 |
        G5:4 F#5:1 G5:1 | A5:4 F#5:2 | G5:3 F#5:1 E5:2 | D5:5 -:1 |
        E5:2 G5:2 C6:2 | C6:3 G5:1 Eb5:2 | D5:2 C5:2 F#4:2 | G4:5 -:1`, 96),
    },
    { timbre: 'harpe', volume: 0.076, notes: accords(ACCORDS_VALSE, 6, [[2, 1], [4.22, 1]]) },
    // De petites bulles remplissent les silences.
    {
      timbre: 'goutte',
      volume: 0.085,
      notes: chant(`-:6 | -:6 | -:6 | -:3 F#5:1 A5:1 C6:1 | -:6 | -:6 | -:6 | -:2 A4:1 C5:1 D5:1 F#5:1 |
        -:6 | -:6 | -:6 | -:2 G5:1 F#5:1 G5:1 B5:1 | -:6 | -:6 | -:6 | -:2 D5:1 G5:1 B5:1 G5:1`, 96),
    },
    { timbre: 'nappe', volume: 0.025, notes: accords(ACCORDS_VALSE, 6, [[0, 6]]) },
    { timbre: 'basse', volume: 0.17, notes: motif(['G2', 'G#2', 'A2', 'D2', 'B2', 'E2', 'A2', 'D2', 'E2', 'B2', 'C2', 'B2', 'C2', 'C2', 'D2', 'G2'], 6, [[0, 0, 2]]) },
  ],
};

export const MORCEAUX: Record<NomMorceau, Morceau> = { titre: TITRE, ballade: BALLADE, valse: VALSE };
