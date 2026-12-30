// Le monde : une grille de tuiles lue dans un fichier texte.
import { TUILE, type Categorie } from '../reglages';

/** Ce que chaque caractère d'un fichier de niveau veut dire. */
export const TUILES = {
  VIDE: '.',
  MUR: '#',
  TUYAU: 'T',
  GRILLE: 'G',
  BOUCHON: 'B',
  FLAQUE: '~',
  EAU: 'E',
} as const;

export type Tuile = (typeof TUILES)[keyof typeof TUILES];
const DEPART = 'D';
const CONNUES = new Set<string>(Object.values(TUILES));

export interface Point {
  x: number;
  y: number;
}

export interface Monde {
  /** Largeur et hauteur en tuiles. */
  colonnes: number;
  lignes: number;
  tuiles: Tuile[][];
  /** Position des pieds de Kaka au départ, en px. */
  depart: Point;
}

/** Transforme le texte d'un fichier de niveau en monde. Refuse un fichier bancal. */
export function lireNiveau(texte: string): Monde {
  const rangees = texte
    .split(/\r?\n/)
    .map((ligne) => ligne.trimEnd())
    .filter((ligne) => ligne !== '' && !ligne.startsWith('//'));
  const colonnes = rangees[0]?.length ?? 0;
  if (colonnes === 0) throw new Error('Niveau vide.');

  let depart: Point | undefined;
  const tuiles = rangees.map((rangee, lig) => {
    if (rangee.length !== colonnes) {
      throw new Error(`Rangée ${lig + 1} : ${rangee.length} tuiles au lieu de ${colonnes}.`);
    }
    return [...rangee].map((caractere, col): Tuile => {
      if (caractere === DEPART) {
        depart = { x: (col + 0.5) * TUILE, y: (lig + 1) * TUILE };
        return TUILES.VIDE;
      }
      if (!CONNUES.has(caractere)) {
        throw new Error(`Caractère inconnu « ${caractere} », rangée ${lig + 1}, colonne ${col + 1}.`);
      }
      return caractere as Tuile;
    });
  });
  if (!depart) throw new Error('Il manque le départ (D).');
  return { colonnes, lignes: tuiles.length, tuiles, depart };
}

export function copierMonde(monde: Monde): Monde {
  return { ...monde, tuiles: monde.tuiles.map((rangee) => [...rangee]) };
}

/** Hors du décor : murs à gauche, à droite et en bas, ciel ouvert en haut. */
export function tuileEn(monde: Monde, col: number, lig: number): Tuile {
  if (col < 0 || col >= monde.colonnes || lig >= monde.lignes) return TUILES.MUR;
  if (lig < 0) return TUILES.VIDE;
  return monde.tuiles[lig]?.[col] ?? TUILES.VIDE;
}

/** Cette tuile arrête-t-elle Kaka, compte tenu de sa taille ? */
export function arrete(tuile: Tuile, categorie: Categorie): boolean {
  switch (tuile) {
    case TUILES.MUR:
    case TUILES.TUYAU:
      return true;
    case TUILES.GRILLE:
      return categorie !== 'petit';
    case TUILES.BOUCHON:
      return categorie !== 'gros';
    default:
      return false;
  }
}

/** Casse le bouchon touché, et tous les blocs de papier collés à lui. */
export function casserBouchon(monde: Monde, col: number, lig: number): void {
  const aVoir: [number, number][] = [[col, lig]];
  for (let suivant = aVoir.pop(); suivant; suivant = aVoir.pop()) {
    const [c, l] = suivant;
    if (tuileEn(monde, c, l) !== TUILES.BOUCHON) continue;
    monde.tuiles[l]![c] = TUILES.VIDE;
    aVoir.push([c - 1, l], [c + 1, l], [c, l - 1], [c, l + 1]);
  }
}
