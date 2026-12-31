// Ce qui tombe du haut de l'écran, et ce que ça fait : ronger, cogner, coller, glisser. Tout se calcule avec l'âge du projectile.
import { PAS, TUILE, type Reglages } from '../reglages';
import type { Boite } from './ennemis';
import { arrete, tuileEn, TUILES, type Monde } from './monde';

export type NomProjectile = 'pipi' | 'caca' | 'pq' | 'emballage';
export const PROJECTILES: readonly NomProjectile[] = ['pipi', 'caca', 'pq', 'emballage'];

/** Ce qui tombe, dès que son ombre apparaît. Sa place se calcule avec son âge : rien ne bouge « à la main ». */
export interface Projectile {
  /** Les paillettes de la Licorne ne blessent pas : elles finissent en nuage. */
  readonly sorte: NomProjectile | 'paillettes';
  /** Numéro de la paire de fesses qui l'annonce, ou 0 s'il vient d'ailleurs. */
  readonly de: number;
  /** Là où ça tombe : l'ombre est exactement là. Puis le départ et le sol, en px. */
  readonly x: number;
  readonly haut: number;
  readonly sol: number;
  /** L'instant où ça part. Avant, ce n'est qu'une ombre. */
  readonly depart: number;
  /** L'instant où l'ombre apparaît. */
  readonly annonce?: number;
  /** D'où ça part, si la paire n'est pas pile au-dessus, en px. */
  readonly origine?: number;
  /** Un jet qui se déplace : la distance, négative vers la gauche, en px. */
  readonly balaye?: number;
  /** Le caca énorme du Constipé : sa largeur, en px. */
  readonly largeur?: number;
  /** Derrière la grille de la première paire, rien ne touche Kaka. */
  readonly inoffensif?: true;
  /** Il finit dans un liquide : ni flaque, ni marche. */
  readonly coule?: true;
}

/** Où il en est à cet instant. `x` et `y` : milieu et bas, en px. */
export interface Etat {
  phase: 'attend' | 'tombe' | 'au sol' | 'fini';
  x: number;
  y: number;
  /** Pour un jet : son bout d'en haut. */
  debut: number;
}

/**
 * Le premier vrai sol sous un point, en px. Les plateformes sont trop minces pour arrêter ce qui tombe.
 * `coule` : c'est une fosse pleine de liquide, ou un vide sans fond.
 */
export function solSous(monde: Monde, x: number, y: number): { sol: number; coule: boolean } {
  const col = Math.floor(x / TUILE);
  for (let l = Math.max(0, Math.floor(y / TUILE)); ; l++) {
    const tuile = tuileEn(monde, col, l);
    if (tuile === TUILES.EAU) return { sol: l * TUILE, coule: true };
    if (arrete(tuile, 'gros')) return { sol: l * TUILE, coule: false };
  }
}

/** Temps de chute jusqu'au sol, en s. */
export function dureeDeChute({ sorte, haut, sol }: Pick<Projectile, 'sorte' | 'haut' | 'sol'>, reglages: Reglages): number {
  return (sol - haut) / reglages[sorte].vitesse;
}

/** Temps pendant lequel un jet coule, en s. */
export function dureeDuJet({ balaye }: Pick<Projectile, 'balaye'>, { pipi, fesses }: Reglages): number {
  return balaye ? Math.abs(balaye) / fesses.fontaine.vitesse : pipi.duree;
}

/** Ça blesse, si ça touche Kaka en tombant. Une feuille colle et un emballage fait glisser : ils ne blessent pas. */
export const blesse = ({ sorte, inoffensif }: Projectile): boolean => !inoffensif && (sorte === 'caca' || sorte === 'pipi');

/** De quand à quand il tombe, en temps de jeu. */
export function fenetreDe(p: Projectile, reglages: Reglages): readonly [number, number] {
  return [p.depart, p.depart + dureeDeChute(p, reglages) + (p.sorte === 'pipi' ? dureeDuJet(p, reglages) : 0)];
}

/** Tout ce qu'il peut toucher en tombant, de gauche à droite, en px. C'est aussi la largeur de son ombre. */
export function etendueDe(p: Pick<Projectile, 'sorte' | 'x' | 'balaye' | 'largeur'>, reglages: Reglages): { gauche: number; droite: number } {
  const { sorte } = p;
  const demi = sorte === 'pipi' ? (reglages.pipi.largeur + Math.abs(p.balaye ?? 0)) / 2
    : sorte === 'caca' ? (p.largeur ?? reglages.caca.largeur) / 2
    : sorte === 'pq' ? reglages.pq.largeur / 2
    : sorte === 'emballage' ? reglages.emballage.cote / 2
    : reglages.nuage.largeur / 2;
  return { gauche: p.x - demi, droite: p.x + demi };
}

/** Temps au bout duquel il n'en reste rien, compté depuis le départ. */
export function dureeDeVie(p: Projectile, reglages: Reglages): number {
  const chute = dureeDeChute(p, reglages);
  if (p.sorte === 'caca') return chute + (p.coule ? 0 : reglages.caca.marche);
  return p.sorte === 'pipi' ? chute + dureeDuJet(p, reglages) + (p.coule ? 0 : reglages.pipi.flaque) : chute;
}

const onde = (age: number, periode: number): number => Math.sin((age / periode) * Math.PI * 2);
/** Zigzag : des lignes droites, pas des courbes. */
const zigzag = (age: number, periode: number): number => {
  const t = (((age / periode) % 1) + 1) % 1;
  return t < 0.25 ? 4 * t : t < 0.75 ? 2 - 4 * t : 4 * t - 4;
};
/** Parti de côté, il rejoint l'axe de son ombre dans la première moitié de sa chute. */
const REJOINT = 0.5;
function ecartDe(p: Projectile, age: number, chute: number): number {
  if (p.origine === undefined || chute <= 0) return 0;
  const reste = Math.max(0, 1 - age / (chute * REJOINT));
  return (p.origine - p.x) * reste * reste;
}

export function etatDe(p: Projectile, temps: number, reglages: Reglages): Etat {
  const age = temps - p.depart;
  if (age < -1e-6) return { phase: 'attend', x: p.x, y: p.haut, debut: p.haut };
  const { pq, emballage } = reglages;
  const { vitesse } = reglages[p.sorte];
  const chute = dureeDeChute(p, reglages);
  const y = Math.min(p.sol, p.haut + age * vitesse);
  const phase = age >= dureeDeVie(p, reglages) - 1e-6 ? 'fini' : age >= chute - 1e-6 ? 'au sol' : 'tombe';
  if (p.sorte === 'pipi') {
    const jet = dureeDuJet(p, reglages);
    // Un jet qui balaye : son pied avance pendant qu'il touche le sol.
    const part = Math.min(1, Math.max(0, age - chute) / jet) - 0.5;
    return { phase, x: p.x + (p.balaye ?? 0) * part, y, debut: Math.min(p.sol, p.haut + Math.max(0, age - jet) * vitesse) };
  }
  // Une feuille se balance autour de son axe, et finit pile sur son ombre, quand elle en a une.
  const temps0 = p.annonce === undefined ? age : age - chute;
  const cote = p.sorte === 'pq' ? pq.ecart * onde(temps0, pq.balancement) : p.sorte === 'emballage' ? emballage.ecart * zigzag(temps0, emballage.zigzag) : 0;
  return { phase, x: p.x + cote + ecartDe(p, age, chute), y, debut: y };
}

const boite = (x: number, bas: number, largeur: number, hauteur: number): Boite => ({ gauche: x - largeur / 2, droite: x + largeur / 2, haut: bas - hauteur, bas });

/** Ce qui touche Kaka en tombant. Un jet touche sur toute sa longueur. Hors de son ombre, un caca ne blesse jamais. */
export function boiteQuiTombe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  const { phase, x, y, debut } = etatDe(p, temps, reglages);
  const { pipi, caca, pq, emballage } = reglages;
  if (p.sorte === 'pipi') return phase !== 'attend' && y > debut ? { ...boite(x, y, pipi.largeur, 0), haut: debut } : undefined;
  if (phase !== 'tombe') return undefined;
  switch (p.sorte) {
    case 'caca': return Math.abs(x - p.x) > 2 ? undefined : boite(p.x, y, p.largeur ?? caca.largeur, caca.hauteur - 4);
    case 'pq': return boite(x, y, pq.largeur, pq.hauteur);
    case 'emballage': return boite(x, y, emballage.cote, emballage.cote);
    case 'paillettes': return undefined;
  }
}

/** La flaque qu'un jet laisse au sol, en px. */
export function flaqueDe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  if (p.sorte !== 'pipi' || p.coule || etatDe(p, temps, reglages).phase !== 'au sol') return undefined;
  return boite(p.x, p.sol, Math.max(reglages.pipi.largeurFlaque, Math.abs(p.balaye ?? 0)), reglages.profondeurFlaque);
}

/** Un caca au sol sert de marche. */
export function marcheDe(p: Projectile, temps: number, reglages: Reglages): Boite | undefined {
  if (p.sorte !== 'caca' || p.inoffensif || p.coule || etatDe(p, temps, reglages).phase !== 'au sol') return undefined;
  return boite(p.x, p.sol, p.largeur ? reglages.fesses.constipe.largeurMarche : reglages.caca.largeurMarche, reglages.caca.hauteur);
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

/** Son ombre est-elle au sol, à cet instant ? Elle y reste jusqu'à ce que ça touche. */
export function ombreEn(p: Projectile, temps: number, reglages: Reglages): boolean {
  return p.annonce !== undefined && temps >= p.annonce - 1e-6 && temps < p.depart + dureeDeChute(p, reglages);
}
