// La chasse d'eau : une vague qui traverse l'écran au ras du sol, ou un liquide qui monte d'un coup dans le mur.
import { TUILE, VUE_LARGEUR, type Reglages } from '../reglages';
import type { Boite } from './ennemis';
import { tuileEn, TUILES, type Monde } from './monde';

/** Quelqu'un tire la chaîne : tout gargouille, puis l'eau arrive. */
export interface Chasse {
  readonly debut: number;
  /** De quel côté la vague ira : elle arrive toujours de derrière Kaka. */
  readonly sens: -1 | 1;
}

/** Une vague ne change jamais sur place : sa position se calcule avec l'heure. */
export interface Vague {
  readonly depart: number;
  readonly sens: -1 | 1;
  /** Le milieu de la vague au départ, et le sol sur lequel elle court, en px. */
  readonly x: number;
  readonly sol: number;
}

/** Un vide plus large que ça avale la vague. En dessous, elle passe par-dessus, en tuiles. */
const VIDE_MAX = 3;

export function lancerLaVague(milieu: number, sol: number, sens: -1 | 1, temps: number, { chasse }: Reglages): Vague {
  return { depart: temps, sens, sol, x: milieu - sens * (VUE_LARGEUR / 2 + chasse.largeur / 2) };
}

export const placeDeLaVague = ({ x, sens, depart }: Vague, temps: number, { chasse }: Reglages): number => x + sens * chasse.vitesse * (temps - depart);

/** Toute la vague, telle qu'on la voit. */
export function boiteVague(vague: Vague, temps: number, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.chasse;
  const x = placeDeLaVague(vague, temps, reglages);
  return { gauche: x - largeur / 2, droite: x + largeur / 2, haut: vague.sol - hauteur, bas: vague.sol };
}

/** Ce qui ronge : un peu moins que ce qu'on voit. */
export function coeurDeLaVague(vague: Vague, temps: number, reglages: Reglages): Boite {
  const { gauche, droite, haut, bas } = boiteVague(vague, temps, reglages);
  const { indulgence } = reglages.chasse;
  return { gauche: gauche + indulgence, droite: droite - indulgence, haut: haut + indulgence, bas };
}

/** Elle a quitté l'écran, ou un grand vide l'a avalée. `bornes` : les bords du couloir, en px. */
export function vagueFinie(vague: Vague, temps: number, milieu: number, bornes: readonly [number, number], monde: Monde, reglages: Reglages): boolean {
  const x = placeDeLaVague(vague, temps, reglages);
  const marge = VUE_LARGEUR / 2 + reglages.chasse.largeur;
  if (vague.sens > 0 ? x > Math.min(milieu + marge, bornes[1]) : x < Math.max(milieu - marge, bornes[0])) return true;
  const [col, lig] = [Math.floor(x / TUILE), vague.sol / TUILE];
  for (let i = 0; i <= VIDE_MAX; i++) if (tuileEn(monde, col - vague.sens * i, lig) !== TUILES.VIDE) return false;
  return true;
}

/** Dans le mur : de combien le liquide est monté d'un coup, `age` secondes après, en px. */
export function houleEn(age: number, { chasse }: Reglages): number {
  const { houle, houleMonte, houleTient, houleDescend } = chasse;
  if (age < 0) return 0;
  if (age < houleMonte) return houle * (age / houleMonte);
  const descend = age - houleMonte - houleTient;
  return descend < 0 ? houle : houle * Math.max(0, 1 - descend / houleDescend);
}
export const dureeDeLaHoule = ({ chasse }: Reglages): number => chasse.houleMonte + chasse.houleTient + chasse.houleDescend;
