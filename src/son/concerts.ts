// Les musiques du festival, écrites note par note. Six morceaux originaux à 120 battements par minute, puis trois musiques de fin.
// Chacun a ses instruments et sa batterie à lui. Celles des égouts et de la station ont leur fichier à part, mais le même orchestre.
// Sans navigateur, donc testable.
import * as egouts from './concerts-egouts';
import * as station from './concerts-station';
import { accords, chant, hauteurDe, motif, type Note } from './morceaux';
import type { KitAilleurs, PeauAilleurs, TimbreAilleurs } from './timbres';

export type NomConcert = 'hymne' | 'house' | 'trance' | 'acide' | 'hardcore' | 'rock' | 'finRock' | 'finGuitare' | 'finHarmonica' | NomConcertEgouts | NomConcertStation;
export type NomConcertEgouts = 'dub' | 'gouttes' | 'fanfare' | 'tripHop' | 'funk' | 'ballade' | 'adieu';
export type NomConcertStation = 'bossa' | 'apesanteur' | 'eprouvettes' | 'serre' | 'procedure' | 'valse';
export type TimbreConcert =
  | 'refrain' | 'large' | 'sourde' // l'hymne : la foule qui chante, de grands accords, une basse ronde
  | 'piano' | 'rebond' | 'sifflet' // la house
  | 'perle' | 'voile' | 'roule' // la trance
  | 'acide' | 'tole' // la techno acide
  | 'sirene' | 'aspirateur' | 'fusee' // le hardcore
  | 'saturee' | 'etouffee' | 'solo' | 'corde' // le rock
  | 'folk' | 'bouche' // la pop douce
  | 'harmonica'
  | TimbreAilleurs;
export type Kit = 'stade' | 'maison' | 'transe' | 'sec' | 'broyeur' | 'groupe' | 'balais' | KitAilleurs;

export interface NoteConcert extends Note {
  /** 1 si rien n'est dit. */
  force?: number;
  /** La hauteur d'où elle glisse. */
  glisse?: number;
}
export interface VoixConcert {
  timbre: TimbreConcert;
  volume: number;
  notes: readonly NoteConcert[];
  /** Elle s'efface à chaque coup de grosse caisse : toute la salle respire. */
  pompe?: boolean;
  /** Part envoyée dans l'écho. */
  echo?: number;
}
/** k grosse caisse, c claquement de mains, s caisse claire, h charleston fermé, o ouvert, r bord de caisse, m ferraille, t tambour, b tambourin, y cymbale. */
export type Peau = 'k' | 'c' | 's' | 'h' | 'o' | 'r' | 'm' | 't' | 'b' | 'y' | PeauAilleurs;
export interface Concert {
  genre: string;
  /** Durée d'un pas, en s : une double croche. */
  pas: number;
  /** Longueur de la boucle, en pas. */
  longueur: number;
  voix: readonly VoixConcert[];
  kit?: Kit;
  /** Pour chaque peau, des mesures de 16 pas qui tournent. x : fort, o : doux. */
  batterie?: Readonly<Partial<Record<Peau, readonly string[]>>>;
  /** Pour que tous les morceaux sonnent aussi fort les uns que les autres. */
  niveau: number;
  /** La force de sa batterie. 1 si rien n'est dit. */
  coups?: number;
  /** Il se joue pendant la partie : calé sur son horloge, et il suit le drop. */
  fete?: boolean;
  /** Il suit l'horloge de la partie, sans drop : ce qui bat à l'image bat avec lui. */
  mesure?: boolean;
  /** De combien il accélère quand Kaka est tout en bas de sa chute. 0,85 : presque deux fois plus vite. */
  elan?: number;
}

const PAS_120 = 60 / 120 / 4;
const fois = (n: number, ...mesures: string[]): string[] => Array.from({ length: n }, () => mesures).flat();

// L'hymne : de grands accords, des claquements de mains, et un refrain que tout le monde connaît dès la deuxième fois.
const ACCORDS_HYMNE = ['D3 A3 D4 F#4', 'C#3 A3 C#4 E4', 'B2 F#3 B3 D4', 'G2 G3 B3 D4', 'D3 A3 D4 F#4', 'C#3 A3 C#4 E4', 'G2 G3 B3 D4', 'A2 A3 C#4 E4', 'B2 F#3 B3 D4', 'G2 G3 B3 D4', 'D3 A3 D4 F#4', 'A2 A3 C#4 E4', 'B2 F#3 B3 D4', 'G2 G3 B3 D4', 'A2 A3 D4 E4', 'D3 A3 D4 F#4'];
const HYMNE: Concert = {
  genre: 'hymne pop',
  niveau: 0.95,
  pas: PAS_120,
  longueur: 256,
  kit: 'stade',
  voix: [
    {
      timbre: 'refrain',
      volume: 0.2,
      echo: 0.25,
      notes: chant(`F#4:4 F#4:2 G4:2 A4:8 | E4:4 E4:2 F#4:2 E4:8 | D4:4 D4:2 E4:2 F#4:4 B4:4 | A4:6 G4:2 G4:8 |
        F#4:4 F#4:2 G4:2 A4:4 D5:4 | C#5:6 B4:2 A4:8 | B4:4 A4:4 G4:4 F#4:4 | E4:12 -:4 |
        D5:6 C#5:2 B4:8 | D5:6 B4:2 G4:8 | A4:4 F#4:2 A4:2 D5:8 | C#5:4 B4:4 A4:8 |
        D5:6 C#5:2 B4:4 F#4:4 | G4:4 A4:2 B4:2 D5:8 | E5:6 D5:2 C#5:4 A4:4 | D5:12 -:4`, 256),
    },
    { timbre: 'large', volume: 0.075, pompe: true, notes: accords(ACCORDS_HYMNE, 16, [[0, 6], [6, 6], [12, 4]]) },
    { timbre: 'sourde', volume: 0.26, notes: motif(ACCORDS_HYMNE.map((a) => a.split(' ')[0]!), 16, [[0, 0, 5], [0, 6, 5], [0, 12, 3]]) },
  ],
  batterie: { k: ['x-----x-x-------'], c: ['----x-------x---', '----x-------x-x-'], b: ['x-o-x-o-x-o-x-o-'], t: [...fois(7, '----------------'), '--------x-x-xxxx'], y: ['x---------------', ...fois(7, '----------------')] },
};

// La house : grosse caisse sur chaque temps, basse qui rebondit, piano joyeux, charleston entre les temps. Zones 1 et 2.
const FONDS_HOUSE = ['F2', 'G2', 'A2', 'C3', 'F2', 'G2', 'E2', 'A2', 'F2', 'G2', 'A2', 'C3', 'F2', 'G2', 'E2', 'A2'];
const PIANO: Record<string, string> = { F2: 'F3 A4 C5 F5', G2: 'G3 B4 D5 G5', A2: 'A3 C5 E5 A5', C3: 'G3 C5 E5 G5', E2: 'E3 B4 E5 G5' };
const HOUSE: Concert = {
  genre: 'house',
  niveau: 1.2,
  pas: PAS_120,
  longueur: 256,
  kit: 'maison',
  fete: true,
  voix: [
    { timbre: 'piano', volume: 0.105, echo: 0.12, notes: accords(FONDS_HOUSE.map((f) => PIANO[f]!), 16, [[0, 2], [3, 2], [6, 2], [10, 2], [12, 1], [14, 2]]) },
    { timbre: 'rebond', volume: 0.25, notes: motif(FONDS_HOUSE, 16, [[0, 2, 1], [12, 3, 1], [0, 6, 1], [12, 7, 1], [0, 10, 1], [12, 11, 1], [0, 14, 1], [7, 15, 1]]) },
    {
      timbre: 'sifflet',
      volume: 0.095,
      echo: 0.3,
      notes: chant(`-:128 | A5:3 C6:3 A5:2 G5:6 -:2 | G5:3 B5:3 G5:2 D5:6 -:2 | E5:2 G5:2 A5:4 C6:3 B5:1 A5:4 | G5:10 -:2 E5:2 G5:2 |
        A5:3 C6:3 D6:2 C6:6 -:2 | B5:3 A5:3 G5:2 D5:4 G5:4 | E5:3 G5:3 B5:2 A5:4 G5:4 | A5:12 -:4`, 256),
    },
  ],
  batterie: { k: ['x---x---x---x---'], c: ['----x-------x---', '----x-------x--o'], o: ['--x---x---x---x-'], h: ['o--oo--oo--oo-oo'] },
};

// La trance : un arpège qui monte sans fin. Deux échelles se relaient, l'une s'efface quand l'autre arrive : on ne la voit jamais redescendre.
const ACCORDS_TRANCE = ['A C E', 'A C E', 'F A C', 'F A C', 'C E G', 'C E G', 'G B D', 'G B D'];
const ECHELLE_TRANCE = 12;
const arpegeSansFin = (): NoteConcert[] => ACCORDS_TRANCE.flatMap((accord, mesure) => {
  const barreaux = [2, 3, 4, 5, 6].flatMap((octave) => accord.split(' ').map((n) => hauteurDe(`${n}${octave}`))).sort((a, b) => a - b).slice(1, 1 + ECHELLE_TRANCE);
  return Array.from({ length: 16 }, (_, i) => i).flatMap((i) => [0, ECHELLE_TRANCE / 2].map((decalage) => {
    const barreau = (mesure * 16 + i + decalage) % ECHELLE_TRANCE;
    return { hauteur: barreaux[barreau]!, debut: mesure * 16 + i, duree: 1, force: Math.sin((Math.PI * (barreau + 0.5)) / ECHELLE_TRANCE) };
  }));
});
const TRANCE: Concert = {
  genre: 'trance',
  niveau: 1.65,
  pas: PAS_120,
  longueur: 128,
  kit: 'transe',
  fete: true,
  voix: [
    { timbre: 'perle', volume: 0.13, echo: 0.4, notes: arpegeSansFin() },
    { timbre: 'voile', volume: 0.03, pompe: true, notes: accords(ACCORDS_TRANCE.map((a) => a.split(' ').map((n) => `${n}4`).join(' ')), 16, [[0, 16]]) },
    { timbre: 'roule', volume: 0.22, notes: motif(['A2', 'A2', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2'], 16, [0, 4, 8, 12].flatMap((t) => [1, 2, 3].map((d) => [0, t + d, 1] as const))) },
  ],
  batterie: { k: ['x---x---x---x---'], h: ['oxoxoxoxoxoxoxox'], y: ['--o---o---o---o-'], s: [...fois(3, '----------------'), '------------o-ox'] },
};

// La techno acide de DJ ZONZON : une basse qui miaule et se tord, des percussions sèches, des échos.
/** A5 : la note. « ! » : elle mord plus fort. « / » : elle glisse depuis la précédente. */
const ligneAcide = (mesures: readonly string[]): NoteConcert[] => {
  const notes: NoteConcert[] = [];
  mesures.join(' ').split(/\s+/).forEach((signe, debut) => {
    if (signe === '-') return;
    const lu = /^([A-G][#b]?\d)(!?)(\/?)$/.exec(signe)!;
    const avant = notes.at(-1);
    notes.push({ hauteur: hauteurDe(lu[1]!), debut, duree: 1, force: lu[2] ? 1 : 0.62, ...(lu[3] && avant && { glisse: avant.hauteur }) });
  });
  return notes;
};
const [ACIDE_A, ACIDE_B, ACIDE_C, ACIDE_D] = [
  'A2! A2 A3/ - G2 A2! C3 - A2 - E3! D#3/ A2 A3! - G2',
  'A2! A2 A3/ - G2 A2! C3 C3/ A2 - D3! C3/ A2 G3! E3/ -',
  'A2! - A3 A3/ A2 Bb2! - A2 C4! A3/ - A2 Bb2 A2! E3 G3/',
  'A2! A2 A2 A3!/ A2 A2 C4!/ A3 A2 E3! A2 G3!/ A2 D#4!/ D4 A3/',
];
const ACIDE: Concert = {
  genre: 'techno acide',
  niveau: 0.5,
  pas: PAS_120,
  longueur: 128,
  kit: 'sec',
  fete: true,
  voix: [
    { timbre: 'acide', volume: 0.2, echo: 0.22, notes: ligneAcide([ACIDE_A, ACIDE_B, ACIDE_A, ACIDE_C, ACIDE_A, ACIDE_B, ACIDE_C, ACIDE_D]) },
    { timbre: 'tole', volume: 0.05, echo: 0.6, notes: motif(['A4', 'A4', 'Bb4', 'A4', 'A4', 'A4', 'Bb4', 'E5'], 16, [[0, 6, 1]]) },
  ],
  batterie: { k: ['x---x---x---x-o-'], r: ['--x--x-----x--x-', '--x--x-x---x----'], m: ['------------x---', '----------------'], h: ['--o---o---o---o-'] },
};

// Le hardcore de la ruée : grosse caisse saturée deux fois par temps, sirène, et des fusées qui montent très vite.
const FONDS_HARDCORE = ['E3', 'E3', 'G3', 'F#3', 'E3', 'E3', 'C3', 'D3'];
const HARDCORE: Concert = {
  genre: 'hardcore de rave',
  niveau: 0.72,
  pas: PAS_120,
  longueur: 128,
  kit: 'broyeur',
  fete: true,
  voix: [
    { timbre: 'aspirateur', volume: 0.11, echo: 0.15, notes: motif(FONDS_HARDCORE, 16, [[0, 0, 2], [0, 3, 2], [0, 6, 2], [3, 9, 1], [0, 10, 2], [7, 13, 1], [5, 14, 2]]) },
    // Elle monte pendant une mesure, elle redescend pendant l'autre.
    { timbre: 'sirene', volume: 0.05, notes: [0, 2, 4, 6].flatMap((m) => [{ hauteur: hauteurDe('E5'), glisse: hauteurDe('E4'), debut: m * 16, duree: 16 }, { hauteur: hauteurDe('E4'), glisse: hauteurDe('E5'), debut: m * 16 + 16, duree: 14 }]) },
    // Huit triples croches, un demi-ton à la fois.
    { timbre: 'fusee', volume: 0.075, echo: 0.2, notes: [1, 3, 5, 7].flatMap((m) => Array.from({ length: 16 }, (_, i) => ({ hauteur: hauteurDe('E4') + i, debut: m * 16 + 8 + i / 2, duree: 0.6, force: 0.5 + i / 32 }))) },
  ],
  batterie: { k: ['x-x-x-x-x-x-x-x-', 'x-x-x-x-x-x-xxxx'], c: ['----x-------x---'], o: ['-x-x-x-x-x-x-x-x'], s: [...fois(3, '----------------'), '--------x-x-xxxx'] },
};

// Le gros rock de Colombin : mi, si bémol, la. Trois notes, et la salle a compris qui arrive.
const [RIFF, REPONSE] = [
  [['E2', 0, 4], ['Bb2', 4, 4], ['A2', 8, 6]],
  [['E2', 0, 4], ['Bb2', 4, 4], ['A2', 8, 2], ['G2', 10, 2], ['E2', 12, 4]],
] as const;
/** Une quinte et une octave sur chaque note : l'accord des guitares fâchées. */
const puissance = (notes: readonly (readonly [string, number, number])[], mesure: number): NoteConcert[] =>
  notes.flatMap(([nom, debut, duree]) => [0, 7, 12].map((ecart) => ({ hauteur: hauteurDe(nom) + ecart, debut: mesure * 16 + debut, duree })));
const MARTELE = [2, 3, 5];
const ROCK: Concert = {
  genre: 'gros rock',
  niveau: 0.64,
  pas: PAS_120,
  longueur: 128,
  kit: 'groupe',
  fete: true,
  voix: [
    { timbre: 'saturee', volume: 0.3, notes: [0, 1, 2, 3, 4, 5, 6, 7].flatMap((m) => (m === 6 ? puissance([['C3', 0, 8], ['D3', 8, 8]], m) : puissance(m % 2 ? REPONSE : RIFF, m))) },
    // Entre les accords, la main droite étouffe les cordes.
    { timbre: 'etouffee', volume: 0.3, notes: [0, 2, 4].flatMap((m) => [14, 15].map((d) => ({ hauteur: hauteurDe('E2'), debut: m * 16 + d, duree: 1 }))).concat([1, 3, 5, 7].flatMap((m) => MARTELE.map((d) => ({ hauteur: hauteurDe('E2'), debut: m * 16 + d, duree: 1 })))) },
    { timbre: 'corde', volume: 0.3, notes: [0, 1, 2, 3, 4, 5, 6, 7].flatMap((m) => (m === 6 ? [['C3', 0, 8], ['D3', 8, 8]] as const : m % 2 ? REPONSE : RIFF).map(([nom, debut, duree]) => ({ hauteur: hauteurDe(nom), debut: m * 16 + debut, duree }))) },
    { timbre: 'solo', volume: 0.11, echo: 0.3, notes: chant('-:64 | -:16 | -:8 E5:2 G5:2 Bb5:2 A5:2 | G5:4 A5:4 Bb5:4 D6:4 | E6:6 D6:2 Bb5:2 A5:2 G5:2 E5:2', 128) },
  ],
  batterie: { k: ['x-----x-x-x-----', 'x-----x-x--x--x-'], s: ['----x-------x---', ...fois(1, '----x-------x---'), '----x-------x---', '----x-------x-xx'], h: ['x-x-x-x-x-x-x-x-'], y: ['x---------------', ...fois(3, '----------------')], t: [...fois(7, '----------------'), '----------xxxx--'] },
};

// « Grain » : le rock à fond, en majeur, plus vite que tout le reste.
const ACCORDS_FIN = ['A2', 'A2', 'D3', 'A2', 'E3', 'D3', 'A2', 'E3'];
const FIN_ROCK: Concert = {
  genre: 'rock à fond',
  niveau: 0.55,
  pas: 60 / 152 / 4,
  longueur: 128 * 2,
  kit: 'groupe',
  voix: [
    { timbre: 'saturee', volume: 0.26, notes: [...ACCORDS_FIN, ...ACCORDS_FIN].flatMap((nom, m) => [0, 2, 4, 6, 8, 10, 12, 14].flatMap((d) => [0, d % 8 >= 4 ? 9 : 7].map((ecart) => ({ hauteur: hauteurDe(nom) + ecart, debut: m * 16 + d, duree: 1.8, force: d % 4 ? 0.8 : 1 })))) },
    { timbre: 'corde', volume: 0.3, notes: motif([...ACCORDS_FIN, ...ACCORDS_FIN], 16, [[0, 0, 4], [4, 4, 4], [7, 8, 4], [9, 12, 4]]) },
    {
      timbre: 'solo',
      volume: 0.12,
      echo: 0.2,
      notes: chant(`A5:4 C#6:2 E6:2 E6:6 C#6:2 | B5:2 A5:2 F#5:4 A5:8 | D6:4 C#6:2 A5:2 F#5:4 A5:4 | A5:2 B5:2 C#6:2 E6:2 C#6:8 |
        E6:4 E6:2 D6:2 B5:4 G#5:4 | A5:4 B5:2 A5:2 F#5:8 | A5:2 C#6:2 E6:2 F#6:2 E6:4 C#6:4 | B5:4 G#5:4 E5:4 -:4 |
        A5:2 A5:2 C#6:2 E6:2 A6:8 | G6:2 F#6:2 E6:4 C#6:8 | F#6:4 D6:4 A5:4 D6:4 | C#6:2 E6:2 C#6:2 B5:2 A5:8 |
        G#5:2 B5:2 E6:4 G#6:8 | F#6:4 D6:4 A5:8 | C#6:2 E6:2 A6:4 E6:4 C#6:4 | B5:2 C#6:2 B5:2 G#5:2 E5:4 -:4`, 256),
    },
  ],
  batterie: { k: ['x---x-x-x---x---'], s: ['----x-------x---', '----x-------x-xx'], h: ['x-x-x-x-x-x-x-x-'], y: ['x---------------', ...fois(7, '----------------')] },
};

// « Entier » : une guitare folk, et quelqu'un qui sifflote. Personne n'a rien à prouver.
const ACCORDS_FOLK = ['G2 D3 B3 G4', 'E2 E3 B3 G4', 'C3 G3 C4 E4', 'D3 A3 D4 F#4', 'G2 D3 B3 G4', 'E2 E3 B3 G4', 'C3 G3 C4 E4', 'D3 A3 D4 F#4', 'C3 G3 C4 E4', 'G2 D3 B3 G4', 'A2 E3 C4 E4', 'D3 A3 D4 F#4', 'C3 G3 C4 E4', 'G2 D3 B3 G4', 'D3 A3 D4 F#4', 'G2 D3 B3 G4'];
const FIN_GUITARE: Concert = {
  genre: 'pop douce',
  niveau: 1.8,
  pas: 60 / 92 / 4,
  longueur: 256,
  kit: 'balais',
  voix: [
    {
      timbre: 'folk',
      volume: 0.34,
      notes: ACCORDS_FOLK.flatMap((accord, m) => {
        const [basse, quinte, tierce, haut] = accord.split(' ').map(hauteurDe) as [number, number, number, number];
        return ([[basse, 0], [tierce, 2], [haut, 4], [quinte, 6], [basse, 8], [tierce, 10], [haut, 12], [tierce, 14]] as const).map(([hauteur, d]) => ({ hauteur, debut: m * 16 + d, duree: 4, force: d % 8 ? 0.7 : 1 }));
      }),
    },
    {
      timbre: 'bouche',
      volume: 0.1,
      echo: 0.15,
      notes: chant(`-:32 | -:32 | D5:4 G5:4 B5:6 A5:2 | G5:8 E5:8 | C6:4 B5:4 A5:4 G5:4 | A5:12 -:4 | E5:4 G5:4 C6:6 B5:2 | B5:8 G5:8 |
        A5:4 C6:4 B5:4 A5:4 | A5:12 -:4 | E5:4 G5:4 C6:4 D6:4 | B5:8 G5:8 | A5:4 F#5:4 D5:4 F#5:4 | G5:12 -:4`, 256),
    },
    { timbre: 'sourde', volume: 0.13, notes: motif(ACCORDS_FOLK.map((a) => a.split(' ')[0]!), 16, [[0, 0, 7], [0, 8, 7]]) },
  ],
  batterie: { b: ['--o---o---o---o-'], h: ['o---o---o---o---'] },
};

// « Pur engrais » : un harmonica, tout seul, au bord d'un champ.
const FIN_HARMONICA: Concert = {
  genre: 'harmonica',
  niveau: 2.3,
  pas: 60 / 66 / 4,
  longueur: 96,
  voix: [
    {
      timbre: 'harmonica',
      volume: 0.2,
      echo: 0.35,
      notes: chant('E4:2 G4:2 A4:8 G4:4 | E4:3 D4:1 E4:8 -:4 | G4:2 A4:2 C5:6 A4:2 G4:4 | A4:3 G4:1 E4:4 D4:4 -:4 | E4:2 G4:2 A4:4 C5:4 D5:4 | C5:2 A4:2 G4:2 E4:2 A3:6 -:2', 96)
        .map((n) => (n.duree >= 6 ? { ...n, glisse: n.hauteur - 1 } : n)),
    },
  ],
};

export const CONCERTS: Readonly<Record<NomConcert, Concert>> = {
  hymne: HYMNE, house: HOUSE, trance: TRANCE, acide: ACIDE, hardcore: HARDCORE, rock: ROCK, finRock: FIN_ROCK, finGuitare: FIN_GUITARE, finHarmonica: FIN_HARMONICA,
  dub: egouts.DUB, gouttes: egouts.GOUTTES, fanfare: egouts.FANFARE, tripHop: egouts.TRIP_HOP, funk: egouts.FUNK, ballade: egouts.GRANDE_BALLADE, adieu: egouts.ADIEU,
  bossa: station.BOSSA, apesanteur: station.APESANTEUR, eprouvettes: station.EPROUVETTES, serre: station.SERRE, procedure: station.PROCEDURE, valse: station.GRANDE_VALSE,
};
export const estConcert = (nom: string): nom is NomConcert => nom in CONCERTS;
