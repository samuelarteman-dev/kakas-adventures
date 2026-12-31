// Derrière la grille, tout au début : une paire en petit montre tout le cycle, chasse comprise. Rien ne sort de là, rien ne blesse.
import { TUILE, type Reglages } from '../reglages';
import type { Monde } from './monde';
import { solSous, type NomProjectile, type Projectile } from './projectiles';

/** Ce qu'on voit derrière la grille à cet instant. Tout se calcule avec l'heure. */
export interface Demonstration {
  /** Le milieu de la cage, ses bords intérieurs, son sol, et le haut de l'image, en px. */
  x: number;
  gauche: number;
  droite: number;
  sol: number;
  haut: number;
  /** De 0 à 1 : elle est montée, ou bien installée. */
  descente: number;
  ecart: number;
  contracte: boolean;
  chasse: boolean;
  /** Le milieu de la petite vague, si elle passe. */
  vague: number | undefined;
  projectiles: Projectile[];
}

/** Un tour complet, en s : seize battements. Deux tours, et les quatre projectiles sont passés. */
const TOUR = 8;
const DEPARTS = [2, 3] as const;
const TOURS: readonly (readonly [NomProjectile, NomProjectile])[] = [['caca', 'pipi'], ['pq', 'emballage']];
const [CLONK, VAGUE] = [4.6, 6];
/** Tout est deux fois plus petit, et la petite vague va deux fois moins vite. */
export const ECHELLE = 0.5;

const cages = new WeakMap<Monde, Pick<Demonstration, 'x' | 'gauche' | 'droite' | 'sol' | 'haut'> | null>();

export function demonstrationEn(modele: Monde, temps: number, reglages: Reglages): Demonstration | undefined {
  let cage = cages.get(modele);
  if (cage === undefined) {
    const o = modele.objets.find((a) => a.type === 'demonstration');
    cages.set(modele, (cage = o ? { x: o.x, gauche: o.x - 2.5 * TUILE, droite: o.x + 2.5 * TUILE, sol: solSous(modele, o.x, o.y).sol, haut: (o.lig - 2) * TUILE + 8 } : null));
  }
  if (!cage) return undefined;
  const tour = Math.floor(temps / TOUR);
  const t = temps - tour * TOUR;
  const doux = (v: number): number => { const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u); };
  const { descente, remonte, avertissement } = reglages.fesses;
  const [a, b] = TOURS[tour % TOURS.length]!;
  const bas = cage.haut + reglages.fesses.hauteur * ECHELLE - 4;
  const projectiles = ([[a, DEPARTS[0], -16], [b, DEPARTS[1], 14]] as const).map(([sorte, depart, dx]): Projectile => (
    { sorte, de: 0, x: cage.x + dx, haut: bas, sol: cage.sol, depart: tour * TOUR + depart, annonce: tour * TOUR + depart - avertissement[0], inoffensif: true }));
  const v = t >= VAGUE ? cage.gauche - 12 + (t - VAGUE) * reglages.chasse.vitesse * ECHELLE : undefined;
  return {
    ...cage,
    descente: t < VAGUE ? doux(t / descente) : 1 - doux((t - VAGUE) / remonte),
    ecart: t < 1.2 ? 0 : t < 2.2 ? -10 : t < 3.6 ? 10 : 0,
    contracte: DEPARTS.some((d) => t > d - avertissement[0] && t < d),
    chasse: t >= CLONK && t < VAGUE,
    vague: v !== undefined && v < cage.droite + 12 ? v : undefined,
    // La petite vague nettoie aussi.
    projectiles: t < VAGUE + 0.4 ? projectiles.filter((p) => p.annonce! <= temps) : [],
  };
}
