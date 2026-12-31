// Les musiques du jeu, écrites note par note. Mélodies originales. Sans navigateur, donc testable.

export type NomMorceau = 'titre' | 'ballade' | 'adieu' | 'egouts' | 'raoul' | 'valse' | 'station' | 'odile';
export type Timbre = 'violon' | 'harpe' | 'nappe' | 'basse' | 'goutte' | 'claquement' | 'cuivre' | 'gronde' | 'scie' | 'bip' | 'automate';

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

// Les égouts : ré mineur, 16 mesures de 16 doubles croches. La basse marche, la mélodie goutte.
const ACCORDS_EGOUTS = ['F4 A4 D5', 'F4 A4 C5', 'G4 B4 D5', 'F4 G4 B4', 'F4 Bb4 D5', 'E4 G4 C5', 'F4 A4 D5', 'E4 G4 C#5', 'F4 A4 C5', 'E4 G4 C5', 'D4 G4 Bb4', 'D4 F4 A4', 'D4 F4 Bb4', 'C4 F4 A4', 'D4 G4 Bb4', 'C#4 E4 A4'];
const EGOUTS: Morceau = {
  pas: 60 / 124 / 4,
  longueur: 256,
  voix: [
    {
      timbre: 'goutte',
      volume: 0.32,
      notes: chant(`D5:2 -:1 A4:1 C5:2 D5:2 F5:3 E5:1 D5:4 | A4:2 -:1 A4:1 C5:2 D5:2 C5:2 A4:2 G4:2 A4:2 |
        B4:2 -:1 G4:1 B4:2 D5:2 F5:3 E5:1 D5:4 | B4:2 -:1 B4:1 D5:2 G5:2 F5:2 D5:2 B4:2 G4:2 |
        F5:2 -:1 D5:1 F5:2 Bb5:2 A5:3 G5:1 F5:4 | E5:2 -:1 C5:1 E5:2 G5:2 G5:3 F5:1 E5:4 |
        F5:2 E5:2 D5:2 A4:2 D5:2 E5:2 F5:2 A5:2 | G5:3 F5:1 E5:2 C#5:2 A4:4 -:4 |
        A5:6 G5:2 F5:4 C5:4 | G5:6 F5:2 E5:4 C5:4 | Bb5:4 A5:2 G5:2 D5:4 G5:4 | F5:6 E5:2 D5:4 -:4 |
        D5:2 F5:2 Bb5:4 A5:2 G5:2 F5:4 | C5:2 F5:2 A5:4 G5:2 F5:2 C5:4 |
        D5:2 G5:2 Bb5:4 A5:2 G5:2 F5:2 E5:2 | E5:4 C#5:4 A4:2 B4:2 C#5:2 E5:2`, 256),
    },
    { timbre: 'claquement', volume: 0.05, notes: accords(ACCORDS_EGOUTS, 16, [[4, 1], [7, 1], [12, 1]]) },
    {
      timbre: 'basse',
      volume: 0.29,
      notes: motif(['D2', 'D2', 'G2', 'G2', 'Bb2', 'C2', 'D2', 'A2', 'F2', 'C2', 'G2', 'D2', 'Bb2', 'F2', 'G2', 'A2'], 16, [[0, 0, 2], [0, 3, 1], [12, 4, 2], [0, 6, 2], [7, 10, 2], [12, 12, 2], [7, 14, 2]]),
    },
  ],
  batterie: ['k-h-s-hhk-k-s-h-', 'k-h-s-hhk-k-s-hs'],
};

// Raoul : lourd, en mi, avec un fa qui frotte. 8 mesures de 16 doubles croches.
const RAOUL: Morceau = {
  pas: 60 / 96 / 4,
  longueur: 128,
  voix: [
    {
      timbre: 'gronde',
      volume: 0.17,
      notes: chant(`E2:3 E2:1 E2:2 G2:2 F2:4 E2:4 | E2:3 E2:1 E2:2 Bb2:2 A2:4 G2:2 F2:2 |
        E2:3 E2:1 E2:2 G2:2 F2:4 E2:4 | C2:3 C2:1 C2:2 E2:2 B2:4 B2:2 F2:2 |
        E2:3 E2:1 E2:2 G2:2 F2:4 E2:4 | E2:3 E2:1 E2:2 Bb2:2 A2:4 G2:2 F2:2 |
        A2:3 A2:1 A2:2 C3:2 Bb2:4 A2:4 | B2:3 B2:1 B2:2 F2:2 B2:4 D#2:4`, 128),
    },
    {
      timbre: 'cuivre',
      volume: 0.14,
      notes: chant(`E4:7 -:1 F4:4 E4:4 | Bb4:7 -:1 A4:4 F4:4 | E4:6 G4:2 F4:4 D4:4 | D#4:7 -:1 B3:7 -:1 |
        E4:4 B4:4 C5:6 B4:2 | Bb4:4 A4:4 G4:4 F4:4 | E4:4 A4:4 C5:4 E5:4 | D#5:7 -:1 F5:4 D#5:4`, 128),
    },
    { timbre: 'cuivre', volume: 0.08, notes: motif(['E3', 'E3', 'E3', 'C3', 'E3', 'E3', 'A3', 'B3'], 16, [[0, 0, 7], [7, 0, 7], [0, 8, 3], [1, 12, 3]]) },
  ],
  batterie: ['k--ks---k-k-s-tt', 'k--ks---k-kts-tt'],
};

/** La ballade au ralenti, pour Kakette toute seule. */
const ADIEU: Morceau = { ...BALLADE, pas: BALLADE.pas * 1.5 };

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

// La station : fa majeur, rapide et légère. Les machines font bip, et personne ne leur a demandé. 16 mesures.
const ACCORDS_STATION = ['F4 A4 C5', 'D4 G4 B4', 'E4 G4 B4', 'E4 A4 C5', 'F4 A4 C5', 'D4 G4 B4', 'E4 G4 C5', 'E4 G4 C5', 'F4 A4 D5', 'E4 G4 B4', 'F4 A4 C5', 'E4 A4 C5', 'F4 A4 D5', 'F4 Bb4 D5', 'D4 G4 B4', 'D4 F4 B4'];
const STATION: Morceau = {
  pas: 60 / 128 / 4,
  longueur: 256,
  voix: [
    {
      timbre: 'bip',
      volume: 0.204,
      notes: chant(`C5:1 -:1 C5:1 -:1 E5:2 -:1 C5:1 A5:3 G5:1 E5:4 | D5:1 -:1 D5:1 -:1 G5:2 -:1 D5:1 B5:3 A5:1 G5:4 |
        G5:2 E5:2 B4:2 E5:2 G5:3 A5:1 G5:2 E5:2 | C5:2 E5:2 A5:4 -:2 G5:2 E5:2 C5:2 |
        C5:1 -:1 C5:1 -:1 E5:2 -:1 C5:1 A5:3 G5:1 E5:4 | D5:1 -:1 D5:1 -:1 G5:2 -:1 D5:1 C6:3 B5:1 G5:4 |
        E5:2 G5:2 C6:4 -:2 B5:2 G5:2 E5:2 | D5:2 E5:2 C5:4 -:8 |
        A5:4 F5:2 D5:2 F5:4 E5:2 D5:2 | G5:4 E5:2 B4:2 E5:6 -:2 | A5:4 C6:2 A5:2 G5:4 F5:2 E5:2 | E5:6 C5:2 A4:4 -:4 |
        D5:2 F5:2 A5:4 G5:2 F5:2 D5:4 | D5:2 F5:2 Bb5:4 A5:2 F5:2 D5:4 |
        B4:2 D5:2 G5:2 B5:2 A5:2 G5:2 D5:2 B4:2 | D5:1 -:1 D5:1 -:1 D5:1 -:1 G5:2 F5:4 D5:4`, 256),
    },
    // Un télégraphe, au fond, qui n'attend aucune réponse.
    { timbre: 'automate', volume: 0.042, notes: motif(['C6', 'B5', 'B5', 'A5', 'C6', 'B5', 'G5', 'C6', 'A5', 'B5', 'C6', 'A5', 'A5', 'Bb5', 'B5', 'B5'], 16, [[0, 1, 1], [0, 3, 1], [0, 6, 1], [0, 9, 1], [0, 11, 1], [0, 12, 1], [0, 14, 1]]) },
    { timbre: 'claquement', volume: 0.054, notes: accords(ACCORDS_STATION, 16, [[2, 1], [6, 1], [10, 1], [14, 1]]) },
    {
      timbre: 'basse',
      volume: 0.324,
      notes: motif(['F2', 'G2', 'E2', 'A2', 'F2', 'G2', 'C2', 'C2', 'D2', 'E2', 'F2', 'A2', 'D2', 'Bb2', 'G2', 'G2'], 16, [[0, 0, 2], [12, 3, 1], [0, 6, 2], [0, 8, 1], [12, 11, 1], [7, 14, 2]]),
    },
  ],
  batterie: ['k---h---k-k-h---', ...Array<string>(6).fill('k-h-s-h-k-k-s-hh'), 'k-h-s-h-----s-ss', ...Array<string>(7).fill('k-hhs-h-k-hhs-h-'), 'k-h-s-h-s-s-s-ss'],
};

// ODILE : une politesse de robot, toujours la même, redite trois fois, chaque fois un demi-ton plus haut. Puis elle insiste.
const plusHaut = (partition: string): Note[] => {
  const { notes, longueur } = lireVoix(partition);
  if (longueur !== 64) throw new Error(`Politesse de ${longueur} pas au lieu de 64`);
  return [0, 1, 2].flatMap((cran) => notes.map((n) => ({ ...n, hauteur: n.hauteur + cran, debut: n.debut + cran * 64 })));
};
const ensuite = (partition: string): Note[] => chant(partition, 64).map((n) => ({ ...n, debut: n.debut + 192 }));
const ODILE: Morceau = {
  pas: 60 / 138 / 4,
  longueur: 256,
  voix: [
    {
      timbre: 'automate',
      volume: 0.221,
      notes: [
        ...plusHaut(`E5:2 C#5:2 A4:2 C#5:2 E5:2 E5:2 E5:4 | D5:2 B4:2 G#4:2 B4:2 D5:2 D5:2 D5:4 |
          C#5:2 D5:2 E5:2 F#5:2 G#5:2 A5:2 E5:2 C#5:2 | B4:2 D5:2 G#4:2 B4:2 A4:2 -:2 A4:2 -:2`),
        ...ensuite(`F5:2 F5:2 C5:4 A4:2 C5:2 F5:4 | G5:2 G5:2 D5:4 Bb4:2 D5:2 G5:4 |
          A5:2 F#5:2 D5:2 F#5:2 A5:4 F#5:4 | G#5:2 E5:2 D5:2 B4:2 G#4:4 -:4`),
      ],
    },
    // Dessous, la mécanique qui tourne, dent après dent.
    {
      timbre: 'claquement',
      volume: 0.085,
      notes: [
        ...plusHaut(`${'A3:1 E4:1 C#4:1 E4:1 '.repeat(4)} | ${'G#3:1 E4:1 D4:1 E4:1 '.repeat(4)} | ${'A3:1 E4:1 C#4:1 E4:1 '.repeat(4)} | ${'G#3:1 E4:1 D4:1 E4:1 '.repeat(2)} A3:1 E4:1 C#4:1 E4:1 A3:4`),
        ...ensuite(`${'A3:1 F4:1 C4:1 F4:1 '.repeat(4)} | ${'Bb3:1 G4:1 D4:1 G4:1 '.repeat(4)} | ${'A3:1 F#4:1 D4:1 F#4:1 '.repeat(4)} | ${'G#3:1 E4:1 D4:1 E4:1 '.repeat(4)}`),
      ],
    },
    {
      timbre: 'gronde',
      volume: 0.221,
      notes: [
        ...plusHaut(`A2:2 -:2 E2:2 -:2 A2:2 -:2 E2:2 -:2 | E2:2 -:2 B2:2 -:2 E2:2 -:2 B2:2 -:2 | A2:2 -:2 E2:2 -:2 A2:2 -:2 E2:2 -:2 | E2:2 -:2 E2:2 -:2 A2:4 -:4`),
        ...ensuite(`F2:2 -:2 C3:2 -:2 F2:2 -:2 C3:2 -:2 | G2:2 -:2 D3:2 -:2 G2:2 -:2 D3:2 -:2 | D2:2 -:2 A2:2 -:2 D2:2 -:2 A2:2 -:2 | E2:2 -:2 E2:2 -:2 E2:2 E2:2 E2:2 E2:2`),
      ],
    },
  ],
  batterie: [...Array<string>(3).fill('k-h-s-h-k-h-s-h-'), 'k-h-s-h-k---s---'],
};

export const MORCEAUX: Record<NomMorceau, Morceau> = { titre: TITRE, ballade: BALLADE, adieu: ADIEU, egouts: EGOUTS, raoul: RAOUL, valse: VALSE, station: STATION, odile: ODILE };
