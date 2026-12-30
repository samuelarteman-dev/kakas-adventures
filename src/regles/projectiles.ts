// Ce qui tombe des trous, et ce que ça fait : ronger, cogner, coller, glisser. Tout se calcule avec l'âge du projectile.
import { PAS, type Reglages } from '../reglages';
import type { Boite } from './ennemis';
import { dureeDeChute, dureeDeVie, type Projectile } from './trous';

/** Où il en est à cet instant. `x` et `y` : milieu et bas, en px. */
export interface Etat {
  phase: 'attend' | 'tombe' | 'au sol' | 'fini';
  x: number;
  y: number;
  /** Pour un jet : son bout d'en haut. */
  debut: number;
}

const onde = (age: number, periode: number): number => Math.sin((age / periode) * Math.PI * 2);
/** Zigzag : des lignes droites, pas des courbes. */
const zigzag = (age: number, periode: number): number => {
  const t = (((age / periode) % 1) + 1) % 1;
  return t < 0.25 ? 4 * t : t < 0.75 ? 2 - 4 * t : 4 * t - 4;
};

export function etatDe(p: Projectile, temps: number, reglages: Reglages): Etat {
  const age = temps - p.depart;
  if (age < -1e-6) return { phase: 'attend', x: p.x, y: p.haut, debut: p.haut };
  const { pipi, pq, emballage } = reglages;
  const { vitesse } = reglages[p.sorte];
  const y = Math.min(p.sol, p.haut + age * vitesse);
  const debut = p.sorte === 'pipi' ? Math.min(p.sol, p.haut + Math.max(0, age - pipi.duree) * vitesse) : y;
  const cote = p.sorte === 'pq' ? pq.ecart * onde(age, pq.balancement) : p.sorte === 'emballage' ? emballage.ecart * zigzag(age, emballage.zigzag) : 0;
  const phase = age >= dureeDeVie(p, reglages) - 1e-6 ? 'fini' : age >= dureeDeChute(p, reglages) - 1e-6 ? 'au sol' : 'tombe';
  return { phase, x: p.x + cote, y, debut };
}

const boite = (x: number, bas: number, largeur: number, hauteur: number): Boite => ({ gauche: x - largeur / 2, droite: x + largeur / 2, haut: bas - hauteur, bas });

/** Ce qui touche Kaka en tombant. Un jet touche sur toute sa longueur. */
export function boiteQuiTombe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  const { phase, x, y, debut } = etatDe(p, temps, reglages);
  const { pipi, caca, pq, emballage } = reglages;
  if (p.sorte === 'pipi') return phase !== 'attend' && y > debut ? { ...boite(x, y, pipi.largeur, 0), haut: debut } : undefined;
  if (phase !== 'tombe') return undefined;
  if (p.sorte === 'caca') return boite(x, y, caca.largeur, caca.hauteur - 4);
  return p.sorte === 'pq' ? boite(x, y, pq.largeur, pq.hauteur) : boite(x, y, emballage.cote, emballage.cote);
}

/** La flaque qu'un jet laisse au sol, en px. */
export function flaqueDe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  if (p.sorte !== 'pipi' || p.coule || etatDe(p, temps, reglages).phase !== 'au sol') return undefined;
  return boite(p.x, p.sol, reglages.pipi.largeurFlaque, reglages.profondeurFlaque);
}

/** Un caca au sol sert de marche. */
export function marcheDe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  if (p.sorte !== 'caca' || p.inoffensif || p.coule || etatDe(p, temps, reglages).phase !== 'au sol') return undefined;
  return boite(p.x, p.sol, reglages.caca.largeurMarche, reglages.caca.hauteur);
}

/** Temps qu'il reste à une marche avant de s'affaisser, en s. */
export function resteDeLaMarche(p: Projectile, temps: number, reglages: Reglages): number {
  return p.depart + dureeDeVie(p, reglages) - temps;
}

/** Vient-il de toucher le sol à ce pas de calcul ? */
export function vientDeTomber(p: Projectile, temps: number, reglages: Reglages): boolean {
  const age = temps - p.depart - dureeDeChute(p, reglages);
  return age >= -1e-6 && age < PAS - 1e-6;
}
