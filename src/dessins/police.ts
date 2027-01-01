// L'alphabet du jeu, dessiné pixel par pixel. Majuscules de 7 px, minuscules de 5 px.
import { Calque, type Couleur } from './calque';

/** Chaque planche : une ligne de lettres, puis leurs dessins côte à côte, séparés par une espace. */
const PLANCHES = [
  `A B C D E F G H I J K L M
.###. ####. .#### ####. ##### ##### .#### #...# ### ..### #...# #.... #...#
#...# #...# #.... #...# #.... #.... #.... #...# .#. ...#. #..#. #.... ##.##
#...# #...# #.... #...# #.... #.... #.... #...# .#. ...#. #.#.. #.... #.#.#
##### ####. #.... #...# ####. ####. #..## ##### .#. ...#. ##... #.... #.#.#
#...# #...# #.... #...# #.... #.... #...# #...# .#. ...#. #.#.. #.... #...#
#...# #...# #.... #...# #.... #.... #...# #...# .#. #..#. #..#. #.... #...#
#...# ####. .#### ####. ##### #.... .#### #...# ### .##.. #...# ##### #...#`,
  `N O P Q R S T U V W X Y Z
#...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# #####
##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# #...# #...# ....#
##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. .#.#. ...#.
#.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. ..#.. ..#..
#..## #...# #.... #.#.# #.#.. ....# ..#.. #...# .#.#. #.#.# .#.#. ..#.. .#...
#..## #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. ##.## #...# ..#.. #....
#...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. #...# #...# ..#.. #####`,
  `a b c d e f g h i j k l m
..... #.... ..... ....# ..... ..## ..... #.... # ..# #... # .....
..... #.... ..... ....# ..... .#.. ..... #.... . ... #... # .....
.###. ####. .#### .#### .###. #### .#### ####. # ..# #..# # ####.
....# #...# #.... #...# #...# .#.. #...# #...# # ..# #.#. # #.#.#
.#### #...# #.... #...# ##### .#.. #...# #...# # ..# ##.. # #.#.#
#...# #...# #.... #...# #.... .#.. #...# #...# # ..# #.#. # #.#.#
.#### ####. .#### .#### .#### .#.. .#### #...# # ..# #..# # #.#.#
..... ..... ..... ..... ..... .... ....# ..... . #.# .... . .....
..... ..... ..... ..... ..... .... .###. ..... . .#. .... . .....`,
  `n o p q r s t u v w x y z
..... ..... ..... ..... .... .... .... ..... ..... ..... ..... ..... ....
..... ..... ..... ..... .... .... .#.. ..... ..... ..... ..... ..... ....
####. .###. ####. .#### #.## .### #### #...# #...# #...# #...# #...# ####
#...# #...# #...# #...# ##.. #... .#.. #...# #...# #.#.# .#.#. #...# ...#
#...# #...# #...# #...# #... .##. .#.. #...# #...# #.#.# ..#.. #...# .##.
#...# #...# #...# #...# #... ...# .#.. #...# .#.#. #.#.# .#.#. #...# #...
#...# .###. ####. .#### #... ###. ..## .#### ..#.. .#.#. #...# .#### ####
..... ..... #.... ....# .... .... .... ..... ..... ..... ..... ....# ....
..... ..... #.... ....# .... .... .... ..... ..... ..... ..... .###. ....`,
  `0 1 2 3 4 5 6 7 8 9
.###. .#. .###. ####. ...#. ##### .###. ##### .###. .###.
#...# ##. #...# ....# ..##. #.... #.... ....# #...# #...#
#..## .#. ....# ....# .#.#. ####. #.... ...#. #...# #...#
#.#.# .#. ...#. .###. #..#. ....# ####. ..#.. .###. .####
##..# .#. ..#.. ....# ##### ....# #...# ..#.. #...# ....#
#...# .#. .#... ....# ...#. ....# #...# ..#.. #...# ....#
.###. ### ##### ####. ...#. ####. .###. ..#.. .###. .###.`,
  `. , ! ? : ' « » - / +
. .. # .###. . # ..... ..... ... ..# ...
. .. # #...# . # ..... ..... ... ..# ...
. .. # ....# # . ..#.# #.#.. ... .#. .#.
. .. # ..##. . . .#.#. .#.#. ### .#. ###
. .. # ..#.. . . #.#.. ..#.# ... .#. .#.
. .. . ..... # . .#.#. .#.#. ... #.. ...
# .# # ..#.. . . ..#.# #.#.. ... #.. ...
. #. . ..... . . ..... ..... ... ... ...`,
];

/** Accents : posés sur les deux rangées au-dessus des minuscules. */
const ACCENTS: Record<string, { base: string; dessin: readonly [string, string] }> = {
  é: { base: 'e', dessin: ['...#.', '..#..'] },
  è: { base: 'e', dessin: ['.#...', '..#..'] },
  ê: { base: 'e', dessin: ['..#..', '.#.#.'] },
  à: { base: 'a', dessin: ['.#...', '..#..'] },
  â: { base: 'a', dessin: ['..#..', '.#.#.'] },
  ù: { base: 'u', dessin: ['.#...', '..#..'] },
  û: { base: 'u', dessin: ['..#..', '.#.#.'] },
  ô: { base: 'o', dessin: ['..#..', '.#.#.'] },
  î: { base: 'i', dessin: ['.#.', '#.#'] },
  ï: { base: 'i', dessin: ['#.#', '...'] },
};

const GLYPHES = new Map<string, readonly string[]>();
for (const planche of PLANCHES) {
  const [lettres, ...rangees] = planche.split('\n');
  lettres!.split(' ').forEach((lettre, i) => {
    const dessin = rangees.map((r) => r.split(' ')[i]!);
    while (dessin.length < 9) dessin.push('.'.repeat(dessin[0]!.length));
    GLYPHES.set(lettre, dessin);
  });
}
for (const [lettre, { base, dessin }] of Object.entries(ACCENTS)) {
  const largeur = dessin[0].length;
  const socle = GLYPHES.get(base)!.map((r) => (r.length < largeur ? `.${r}.` : r));
  GLYPHES.set(lettre, [...dessin, ...socle.slice(2)]);
}
// La cédille, et l'espace fine des grands nombres.
GLYPHES.set('ç', [...GLYPHES.get('c')!.slice(0, 7), '..#..', '.#...']);
// Les majuscules accentuées ont le corps des autres : leur accent dépasse, au-dessus de la ligne.
const ACCENTS_HAUTS: Record<string, { base: string; points: readonly (readonly [number, number])[] }> = {
  É: { base: 'E', points: [[2, -2], [3, -3]] },
  À: { base: 'A', points: [[2, -2], [1, -3]] },
};
for (const [lettre, { base }] of Object.entries(ACCENTS_HAUTS)) GLYPHES.set(lettre, GLYPHES.get(base)!);
// Deux lettres de plus, pour la station.
for (const [lettre, dessin] of [
  ['Ç', '.#### #.... #.... #.... #.... #.... .#### ..#.. .#...'],
  ['œ', '......... ......... .###.###. #...#...# #...##### #...#.... .###.####'],
] as const) {
  const rangees = dessin.split(' ');
  while (rangees.length < 9) rangees.push('.'.repeat(rangees[0]!.length));
  GLYPHES.set(lettre, rangees);
}
const ESPACES: Record<string, number> = { ' ': 3, '\u00a0': 3, '\u202f': 2 };

/** Ce qu'il faut de place en plus au-dessus d'une ligne : 3 px si elle contient un « É » ou un « À », sinon rien. */
export const placeDesAccents = (ligne: string): number => ([...ligne].some((l) => l in ACCENTS_HAUTS) ? 3 : 0);

/** Hauteur d'une ligne de texte, en px. */
export const LIGNE = 11;

export function connait(lettre: string): boolean {
  return lettre in ESPACES || GLYPHES.has(lettre);
}

export function largeurTexte(texte: string): number {
  let l = 0;
  for (const lettre of texte) l += (ESPACES[lettre] ?? glyphe(lettre)[0]!.length) + 1;
  return Math.max(0, l - 1);
}

function glyphe(lettre: string): readonly string[] {
  const g = GLYPHES.get(lettre);
  if (!g) throw new Error(`Lettre absente de l'alphabet du jeu : « ${lettre} »`);
  return g;
}

/** Écrit une ligne sur un calque. (x, y) est le coin haut gauche des majuscules : leur accent monte 3 px plus haut. */
export function ecrire(calque: Calque, texte: string, x: number, y: number, c: Couleur | string): void {
  for (const lettre of texte) {
    const espace = ESPACES[lettre];
    if (espace !== undefined) {
      x += espace + 1;
      continue;
    }
    const g = glyphe(lettre);
    g.forEach((rangee, j) => {
      for (let i = 0; i < rangee.length; i++) if (rangee[i] === '#') calque.point(x + i, y + j, c);
    });
    for (const [i, j] of ACCENTS_HAUTS[lettre]?.points ?? []) calque.point(x + i, y + j, c);
    x += g[0]!.length + 1;
  }
}

/** Coupe un texte en lignes qui tiennent dans `largeur` px, sans laisser un mot seul à la fin. */
export function couperEnLignes(texte: string, largeur: number): string[] {
  const couper = (max: number): string[] => {
    const lignes: string[] = [];
    for (const paragraphe of texte.split('\n')) {
      let ligne = '';
      for (const mot of paragraphe.split(' ')) {
        const essai = ligne ? `${ligne} ${mot}` : mot;
        if (ligne && largeurTexte(essai) > max) {
          lignes.push(ligne);
          ligne = mot;
        } else ligne = essai;
      }
      lignes.push(ligne);
    }
    return lignes;
  };
  const nombre = couper(largeur).length;
  let max = largeur;
  // On resserre tant que le nombre de lignes ne change pas : elles deviennent de longueur voisine.
  while (max > 20 && couper(max - 4).length === nombre && Math.max(...couper(max - 4).map(largeurTexte)) <= max - 4) max -= 4;
  return couper(max);
}

/** Un bloc de texte centré, ou rangé à gauche, avec un contour d'un pixel si on le demande. */
export function blocDeTexte(texte: string, largeur: number, c: string, contour?: string, aGauche = false): Calque {
  const lignes = couperEnLignes(texte, largeur - 2);
  const l = Math.max(...lignes.map(largeurTexte)) + 2;
  const calque = new Calque(l, lignes.length * LIGNE + 1 + lignes.reduce((h, ligne) => h + placeDesAccents(ligne), 0));
  let y = 1;
  for (const ligne of lignes) {
    y += placeDesAccents(ligne);
    ecrire(calque, ligne, aGauche ? 1 : 1 + Math.round((l - 2 - largeurTexte(ligne)) / 2), y, c);
    y += LIGNE;
  }
  return contour ? calque.contour(contour) : calque;
}
