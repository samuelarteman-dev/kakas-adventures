// Les musiques des égouts, par l'orchestre du festival. Six morceaux, et un seul air : celui de la ballade.
// Il revient partout, déguisé : à l'harmonica, en gouttes, en fanfare, à la trompette bouchée, en disco. Puis à visage découvert, sur la rivière.
import type { Concert, NoteConcert } from './concerts';
import { accords, chant, hauteurDe, MORCEAUX, motif, type NomMorceau, type Note } from './morceaux';

/** Un accord égrené : quelle note, à quel pas, combien de temps. */
export const egrener = (liste: readonly string[], mesure: number, dessin: readonly (readonly [note: number, debut: number, duree: number, force?: number])[]): NoteConcert[] =>
  liste.flatMap((accord, m) => {
    const notes = accord.split(' ').map(hauteurDe);
    return dessin.map(([n, debut, duree, force = 1]) => ({ hauteur: notes[n]!, debut: m * mesure + debut, duree, force }));
  });
/** Rien sous le mi grave : aucun petit haut-parleur ne le rendrait. */
const audible = (notes: readonly Note[]): NoteConcert[] => notes.map((n) => (n.hauteur < hauteurDe('E2') ? { ...n, hauteur: n.hauteur + 12 } : n));
/** La partition d'une voix d'un ancien morceau, à confier à un autre instrument. */
export const partitionDe = (morceau: NomMorceau, voix: number): NoteConcert[] => audible(MORCEAUX[morceau].voix[voix]!.notes);

// Le dub de l'affiche et des quais : une basse énorme, une guitare à contretemps, un harmonica, et des échos partout.
const ACCORDS_DUB = ['D4 F4 A4', 'D4 F4 Bb4', 'D4 G4 Bb4', 'C4 F4 A4', 'D4 F4 A4', 'C4 E4 G4', 'D4 G4 Bb4', 'C#4 E4 A4'];
export const DUB: Concert = {
  genre: 'dub',
  niveau: 1,
  coups: 1.7,
  pas: 60 / 76 / 4,
  longueur: 128,
  kit: 'dub',
  voix: [
    { timbre: 'sub', volume: 0.345, notes: motif(['D3', 'Bb2', 'G2', 'F2', 'D3', 'C3', 'G2', 'A2'], 16, [[0, 0, 4], [0, 6, 1], [7, 7, 2], [12, 10, 2], [7, 14, 2]]) },
    { timbre: 'gratte', volume: 0.7, echo: 0.3, notes: accords(ACCORDS_DUB, 16, [[2, 1], [6, 1], [10, 1], [14, 1]]) },
    {
      timbre: 'harmonica',
      volume: 0.312,
      echo: 0.55,
      notes: chant(`A4:3 C5:1 F5:8 -:4 | E5:4 D5:10 -:2 | D5:3 F5:3 D5:8 -:2 | C5:12 -:4 |
        A4:3 C5:1 A5:8 -:4 | G5:4 E5:10 -:2 | F5:3 D5:3 Bb4:8 -:2 | A4:4 C#5:6 -:6`, 128),
    },
  ],
  batterie: { k: ['--------x-------'], s: ['--------x-------', '--------x------o'], h: ['x-o-x-o-x-o-x-oo'], r: ['----------------', '----x-----o-----', '----------------', '------x--x------'] },
};

// Le siphon et la colonne : des gouttes, des claquements de doigts, un marimba. Dans la chute, tout s'emballe.
const ACCORDS_CHUTE = ['D4 F4 A4 D5', 'C4 E4 G4 C5', 'Bb3 D4 F4 Bb4', 'A3 C#4 E4 A4'];
export const GOUTTES: Concert = {
  genre: 'gouttes et marimba',
  niveau: 1,
  coups: 2.6,
  pas: 60 / 96 / 4,
  longueur: 128,
  elan: 0.85,
  voix: [
    { timbre: 'marimba', volume: 0.422, notes: egrener([...ACCORDS_CHUTE, ...ACCORDS_CHUTE], 16, [[0, 0, 2], [2, 2, 1, 0.7], [3, 3, 2], [1, 5, 1, 0.7], [2, 6, 2, 0.8], [3, 8, 2], [2, 10, 1, 0.7], [0, 11, 2], [1, 13, 1, 0.7], [2, 14, 2, 0.8]]) },
    {
      timbre: 'gouttelette',
      volume: 0.576,
      echo: 0.35,
      notes: chant(`A4:2 C5:2 F5:4 -:2 E5:2 D5:4 | D5:2 F5:2 D5:4 C5:4 -:4 | A4:2 C5:2 A5:4 -:2 G5:2 E5:4 | F5:2 D5:2 Bb4:4 C#5:4 -:4 |
        A5:2 C6:2 F6:4 -:2 E6:2 D6:4 | D6:2 F6:2 D6:4 C6:4 -:4 | A5:2 F5:2 D5:4 -:2 F5:2 Bb5:4 | A5:2 G5:2 E5:4 C#5:4 -:4`, 128),
    },
    { timbre: 'pizz', volume: 0.576, notes: motif(['D3', 'C3', 'Bb2', 'A2', 'D3', 'C3', 'Bb2', 'A2'], 16, [[0, 0, 2], [7, 6, 1], [0, 8, 2], [12, 11, 1], [7, 14, 1]]) },
  ],
  batterie: { d: ['----x-------x---', '----x-------x--o'], u: ['--------o-------'] },
};

// La ville des rats et le marché : une fanfare et un accordéon, un peu éméchés. Personne n'attaque tout à fait ensemble.
const tituber = (notes: readonly Note[], force: number): NoteConcert[] => notes.map((n, i) => ({ ...n, debut: n.debut + force * (0.5 + 0.5 * Math.sin(i * 2.4)), ...(i % 5 === 2 && { glisse: n.hauteur - 2 }) }));
export const FANFARE: Concert = {
  genre: 'fanfare éméchée',
  niveau: 1,
  coups: 1.35,
  pas: 60 / 108 / 4,
  longueur: 128,
  kit: 'fanfare',
  voix: [
    {
      timbre: 'trompette',
      volume: 0.14,
      echo: 0.08,
      notes: tituber(chant(`A4:2 C5:2 F5:4 E5:2 D5:4 -:2 | D5:2 F5:2 D5:4 C5:6 -:2 | A4:2 C5:2 A5:4 G5:2 E5:4 -:2 | F5:2 D5:2 Bb4:4 C5:6 -:2 |
        D5:2 E5:2 F5:4 G5:4 F5:2 D5:2 | C5:6 A4:2 G4:2 C5:2 E5:4 | D5:2 C5:2 Bb4:2 D5:2 G5:4 E5:2 D5:2 | E5:2 C5:2 F5:4 C5:2 F5:4 -:2`, 128), 0.42),
    },
    { timbre: 'accordeon', volume: 0.036, notes: accords(['F4 A4 C5', 'F4 Bb4 D5', 'E4 G4 C5', 'F4 Bb4 D5', 'F4 A4 D5', 'F4 A4 C5', 'G4 Bb4 D5', 'E4 Bb4 C5'], 16, [[4, 2], [7, 1], [12, 2], [14, 2]]) },
    // Son ami lui répond, une tierce plus bas et un demi-verre plus tard.
    { timbre: 'accordeon', volume: 0.065, notes: tituber(chant('-:16 | -:8 A4:2 C5:2 A4:2 F4:2 | -:16 | -:8 A4:2 G4:2 F4:2 E4:2 | Bb4:4 A4:4 Bb4:4 A4:4 | A4:6 F4:2 E4:4 G4:4 | Bb4:4 G4:4 Bb4:4 C5:4 | G4:4 A4:4 A4:2 A4:4 -:2', 128), 0.7) },
    { timbre: 'tuba', volume: 0.16, notes: tituber(motif(['F2', 'Bb2', 'C3', 'Bb2', 'D3', 'F2', 'G2', 'C3'], 16, [[0, 0, 3], [7, 8, 3], [0, 13, 1]]), 0.3) },
  ],
  batterie: { k: ['x-------x-------'], s: ['----x-------x---', '----x-------x-oo'], y: ['----------------', '----------------', '----------------', '--------------o-'], t: ['----------------', '----------------', '----------------', '----------xx----'] },
};

// Le vieux réseau : un trip-hop lent et sombre. Dans la file, on entend le club à travers le mur : ses 120 battements glissent sous les 80 d'ici.
const PAS_TRIP = 60 / 80 / 4;
/** Un battement du club, en pas d'ici : trois battements là-bas pour deux ici. */
const BATTEMENT_VOISIN = 0.5 / PAS_TRIP;
const BASSE_VOISINE = ['D3', 'D3', 'F3', 'G3', 'D3', 'D3', 'C3', 'A2'];
export const TRIP_HOP: Concert = {
  genre: 'trip-hop',
  niveau: 1,
  pas: PAS_TRIP,
  longueur: 128,
  kit: 'trip',
  voix: [
    { timbre: 'rhodes', volume: 0.15, echo: 0.2, notes: accords(['F3 A3 C4 E4', 'F3 A3 C4 E4', 'F3 A3 C4 D4', 'F3 A3 Bb3 D4', 'F3 A3 C4 E4', 'E3 Bb3 C4 D4', 'F3 A3 Bb3 D4', 'G3 Bb3 C#4 E4'], 16, [[0, 6], [10, 4]]) },
    { timbre: 'sub', volume: 0.319, notes: motif(['D3', 'D3', 'Bb2', 'G2', 'D3', 'C3', 'G2', 'A2'], 16, [[0, 0, 5], [0, 7, 1], [7, 11, 3]]) },
    {
      timbre: 'plainte',
      volume: 0.111,
      echo: 0.45,
      notes: chant('A4:6 C5:2 F5:8 | E5:6 D5:10 | -:4 D5:4 F5:4 D5:4 | C5:10 -:6 | A4:6 C5:2 A5:8 | G5:4 E5:10 -:2 | F5:6 D5:6 Bb4:4 | A4:4 C#5:8 -:4', 128),
    },
    { timbre: 'mur', volume: 0.806, notes: Array.from({ length: 48 }, (_, i) => ({ hauteur: hauteurDe(BASSE_VOISINE[i % 8]!), debut: i * BATTEMENT_VOISIN, duree: BATTEMENT_VOISIN })) },
  ],
  batterie: { k: ['x------x--x-----', 'x------x--x--o--'], s: ['----x-------x---', '----x--o----x---'], h: ['x-oox-ooxo-ox-oo'], v: ['o--o-----o--o---', '-o----o---o----o', '---o-o------o-o-'] },
};

// Raoul : un disco-funk musclé, à 120 par minute. Ses enceintes battent avec l'horloge de la partie.
export const FUNK: Concert = {
  genre: 'disco-funk',
  niveau: 1,
  pas: 60 / 120 / 4,
  longueur: 128,
  kit: 'disco',
  mesure: true,
  voix: [
    { timbre: 'slap', volume: 0.42, notes: motif(['D3', 'D3', 'C3', 'Bb2', 'Bb2', 'C3', 'D3', 'A2'], 16, [[0, 0, 2], [12, 2, 1], [0, 5, 1], [10, 6, 1], [12, 7, 1], [0, 8, 2], [12, 10, 1], [7, 12, 1], [10, 13, 1], [12, 14, 2]]) },
    { timbre: 'wah', volume: 0.0925, notes: accords(['F4 A4 C5', 'F4 A4 C5', 'E4 G4 C5', 'F4 Bb4 D5', 'F4 Bb4 D5', 'E4 G4 C5', 'F4 A4 C5', 'E4 G4 C#5'], 16, [[2, 1], [3, 1], [6, 1], [9, 1], [11, 1], [14, 1]]) },
    {
      timbre: 'section',
      volume: 0.0682,
      echo: 0.15,
      notes: chant(`A4:2 C5:2 F5:8 E5:2 D5:2 | D5:2 F5:2 D5:8 C5:4 | A4:2 C5:2 A5:8 G5:2 E5:2 | F5:2 D5:2 Bb4:8 C5:4 |
        D5:4 F5:4 Bb5:8 | C6:4 G5:4 E5:8 | F5:2 E5:2 D5:4 A5:8 | G5:4 E5:4 C#5:8`, 128),
    },
    // Les cuivres tapent du poing sur la table.
    { timbre: 'poing', volume: 0.0825, notes: [1, 3, 5, 7].flatMap((m) => accords([['D4 F4 A4 D5', 'D4 F4 Bb4 D5', 'E4 G4 C5 E5', 'E4 G4 C#5 E5'][(m - 1) / 2]!], 16, [[10, 1], [13, 2]]).map((n) => ({ ...n, debut: n.debut + m * 16 }))) },
  ],
  batterie: { k: ['x---x---x---x---'], s: ['----x-------x---'], c: ['----x-------x---'], o: ['--x---x---x---x-'], h: ['x--ox--ox--ox--o'], y: ['x---------------', '----------------', '----------------', '----------------'], t: ['----------------', '----------------', '----------------', '----------xxxx--'] },
};

// La rivière : la ballade, avec de vraies cordes. L'air enlève enfin son déguisement.
export const GRANDE_BALLADE: Concert = {
  genre: 'ballade',
  niveau: 1,
  pas: MORCEAUX.ballade.pas,
  longueur: MORCEAUX.ballade.longueur,
  voix: [
    { timbre: 'archet', volume: 0.0893, echo: 0.22, notes: partitionDe('ballade', 0) },
    { timbre: 'harpe', volume: 0.66, echo: 0.1, notes: partitionDe('ballade', 1) },
    { timbre: 'violoncelle', volume: 0.0264, echo: 0.12, notes: partitionDe('ballade', 2) },
    { timbre: 'violoncelle', volume: 0.09, notes: partitionDe('ballade', 3) },
  ],
};
/** La même, pour quelqu'un de tout seul : un violoncelle, une harpe, et beaucoup de vide autour. */
export const ADIEU: Concert = {
  ...GRANDE_BALLADE,
  genre: 'ballade au ralenti',
  pas: MORCEAUX.ballade.pas * 1.5,
  voix: [
    { timbre: 'violoncelle', volume: 0.139, echo: 0.3, notes: partitionDe('ballade', 0).map((n) => ({ ...n, hauteur: n.hauteur - 12 })) },
    { timbre: 'harpe', volume: 0.672, echo: 0.2, notes: partitionDe('ballade', 1) },
  ],
};
