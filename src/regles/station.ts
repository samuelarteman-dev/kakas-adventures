// Les deux éléments nouveaux de la station : les bulles d'eau et les souffles.
import { TUILE, type Reglages } from '../reglages';
import { categorieDe, type Kaka } from './kaka';
import { tuileEn, TUILES, type Monde, type Objet, type Point } from './monde';

/** Le milieu du corps de Kaka : c'est lui qui trempe, et c'est lui que le souffle attrape. */
export function milieuDuCorps(kaka: Kaka, reglages: Reglages): Point {
  return { x: kaka.x, y: kaka.y - reglages.categories[categorieDe(kaka.taille, reglages)].hauteur / 2 };
}

/** Montée et descente d'une bulle à cet instant, en px. Deux voisines ne bougent pas ensemble. */
export function flottement(temps: number, rang: number, reglages: Reglages): number {
  const { course, periode } = reglages.bulle;
  return (course / 2) * Math.sin((temps / periode + rang * 0.29) * Math.PI * 2);
}

/** Centre d'une bulle posée dans le décor. */
export function centreBulle(o: Objet, temps: number, reglages: Reglages): Point {
  return { x: o.x, y: o.y - TUILE / 2 + flottement(temps, o.col, reglages) };
}

export function dansUneBulle(corps: Point, centres: readonly Point[], reglages: Reglages): boolean {
  return centres.some((c) => Math.hypot(c.x - corps.x, c.y - corps.y) < reglages.bulle.rayon);
}

/** Le souffle qui tient Kaka : poussée de côté en px/s, et s'il le porte vers le haut. */
export function souffleEn(corps: Point, monde: Monde, reglages: Reglages): { cote: number; porte: boolean } {
  const tuile = tuileEn(monde, Math.floor(corps.x / TUILE), Math.floor(corps.y / TUILE));
  return {
    cote: tuile === TUILES.SOUFFLE_DROITE ? reglages.souffle.cote : tuile === TUILES.SOUFFLE_GAUCHE ? -reglages.souffle.cote : 0,
    porte: tuile === TUILES.SOUFFLE_HAUT,
  };
}
