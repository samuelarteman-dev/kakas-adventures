// Kaka et Kakette : une seule fonction de dessin. Le nœud rouge est la seule différence.
import type { Categorie } from '../reglages';
import { Calque, depuisTexte } from './calque';

export const PALETTE_CACA = {
  K: '#3B1F0E', // contour
  B: '#8A4B20', // corps
  L: '#B86C34', // lumière
  D: '#6B3716', // ombre
  W: '#FFFFFF', // yeux
  P: '#141414', // pupilles
  R: '#DE202E', // nœud
  r: '#96101E', // centre du nœud
} as const;

/** Les dessins de la section 2 du document, recopiés tels quels. Un test les compare au document. */
export const DESSINS: Record<Categorie, readonly string[]> = {
  gros: [
    '........................',
    '........................',
    '..............KK........',
    '.............KLBK.......',
    '............KLBBK.......',
    '..........KKLBBDK.......',
    '.........KLLBBBDK.......',
    '........KLLBBBBBDK......',
    '........KBBBBBBBDK......',
    '.......KKDDDDDDDDKK.....',
    '......KLLBBBBBBBBBBK....',
    '.....KLLWWWBBBWWWBBBK...',
    '.....KLBWWWBBBWWWBBDK...',
    '.....KBBWPPBBBWPPBBDK...',
    '.....KBBWPPBBBWPPBBDK...',
    '....KKDDDDDDDDDDDDDDKK..',
    '...KLLBBBKBBBBBKBBBBBBK.',
    '..KLLBBBBBKKKKKBBBBBBBDK',
    '..KLBBBBBBBBBBBBBBBBBBDK',
    '..KBBBBBBBBBBBBBBBBBBDDK',
    '...KDDDDDDDDDDDDDDDDDDK.',
    '....KKKKKKKKKKKKKKKKKK..',
    '......KDDK......KDDK....',
    '......KKKK......KKKK....',
  ],
  moyen: [
    '..................',
    '.........KK.......',
    '........KLBK......',
    '.......KLBDK......',
    '......KLBBBDK.....',
    '......KDDDDDK.....',
    '.....KLBBBBBBK....',
    '....KLWWBBWWBDK...',
    '....KBWPBBWPBDK...',
    '....KBWPBBWPBDK...',
    '...KKDDDDDDDDDKK..',
    '..KLBBBKBBKBBBBBK.',
    '..KLBBBBKKBBBBBDK.',
    '..KBBBBBBBBBBBDDK.',
    '...KDDDDDDDDDDDK..',
    '....KKKKKKKKKKK...',
    '.....KDK...KDK....',
    '.....KKK...KKK....',
  ],
  petit: [
    '............',
    '......KK....',
    '.....KLBK...',
    '....KLBDK...',
    '....KDDDK...',
    '...KWPBWPK..',
    '...KWPBWPK..',
    '..KKDDDDDKK.',
    '..KLBKKBBDK.',
    '..KDDDDDDDK.',
    '...KKKKKKK..',
    '...KK...KK..',
  ],
};
export const NOEUD: readonly string[] = [
  'RR.....RR',
  'RRR.r.RRR',
  'RRRrrrRRR',
  'RRR.r.RRR',
  'RR.....RR',
];
/** Coin supérieur gauche du nœud sur le dessin Gros : colonne, ligne. */
export const PLACE_NOEUD = [7, 3] as const;

export interface OptionsCaca {
  categorie: Categorie;
  /** Kakette porte le nœud, Kaka non. Rien d'autre ne change. */
  noeud?: boolean;
  /** Pied levé : aucun, gauche ou droit. */
  pied?: 0 | 1 | 2;
  pose?: 'normal' | 'etire' | 'ecrase';
  yeux?: 'ouverts' | 'fermes' | 'pieds' | 'haut';
}

/** Ce qui varie d'une taille à l'autre : rangées des pieds, des yeux, et rangée du corps qui s'étire. */
const ANATOMIE: Record<Categorie, { pieds: readonly [number, number]; yeux: readonly [number, number]; ventre: number }> = {
  gros: { pieds: [22, 23], yeux: [11, 14], ventre: 18 },
  moyen: { pieds: [16, 17], yeux: [7, 9], ventre: 12 },
  petit: { pieds: [11, 11], yeux: [5, 6], ventre: 9 },
};

/** Le dessin fait une rangée de plus que le modèle, en haut, pour le corps étiré. */
export function dessinerCaca({ categorie, noeud = false, pied = 0, pose = 'normal', yeux = 'ouverts' }: OptionsCaca): Calque {
  const { pieds, yeux: hauteurs, ventre } = ANATOMIE[categorie];
  let rangees = DESSINS[categorie].map((r) => [...r]);
  const largeur = rangees[0]!.length;

  if (yeux !== 'ouverts') {
    const [haut, bas] = hauteurs;
    for (let x = 0; x < largeur; x++) {
      const oeil = rangees.slice(haut, bas + 1).some((r) => 'WP'.includes(r[x]!));
      if (!oeil) continue;
      const colonne = rangees.slice(haut, bas + 1).map((r) => r[x]!);
      for (let y = haut; y <= bas; y++) rangees[y]![x] = yeux === 'haut' ? colonne[bas - y]! : 'B';
      if (yeux === 'haut') continue;
      if (yeux === 'fermes') rangees[bas]![x] = 'K';
      else {
        // Il regarde ses pieds : paupières baissées, pupilles tout en bas.
        rangees[bas]![x] = 'P';
        rangees[bas - 1]![x] = 'W';
      }
    }
  }

  if (noeud) {
    NOEUD.forEach((r, j) => {
      [...r].forEach((lettre, i) => {
        if (lettre !== '.') rangees[PLACE_NOEUD[1] + j]![PLACE_NOEUD[0] + i] = lettre;
      });
    });
  }

  if (pied !== 0) {
    const [haut, bas] = pieds;
    const milieu = largeur / 2;
    for (let x = 0; x < largeur; x++) {
      if (x < milieu !== (pied === 1)) continue;
      for (let y = haut; y < bas; y++) rangees[y]![x] = rangees[y + 1]![x]!;
      rangees[bas]![x] = '.';
    }
  }

  const vide = (): string[] => Array<string>(largeur).fill('.');
  if (pose === 'etire') rangees = [...rangees.slice(0, ventre + 1), [...rangees[ventre]!], ...rangees.slice(ventre + 1)];
  else if (pose === 'ecrase') rangees = [vide(), vide(), ...rangees.filter((_, y) => y !== ventre)];
  else rangees = [vide(), ...rangees];

  return depuisTexte(
    rangees.map((r) => r.join('')),
    PALETTE_CACA,
  );
}
