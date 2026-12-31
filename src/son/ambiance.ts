// La foule du festival : ce qu'elle crie, et quand. Ne connaît que l'horloge de la partie. Sans navigateur, donc testable.
import type { Reglages } from '../reglages';
import { dropEn, numeroDuBattement } from '../regles/battement';
import type { NomBruit } from './bruitages';

/** Un bruit lointain, et sa force. */
export type Clameur = readonly [bruit: NomBruit, force: number];
/** En moyenne, un sifflet ou un micro raté toutes les huit secondes. */
const RARETE = 1 / 8;

/**
 * Ce qui s'entend entre deux instants. `scande` : il reste moins de 30 secondes, tout le monde pousse Kaka vers la sortie.
 * `de` : un nombre au hasard entre 0 et 1. Il ne sert qu'au son, jamais aux règles.
 */
export function clameurs(avant: number, apres: number, reglages: Pick<Reglages, 'battement'>, { scande, drop, de }: { scande: boolean; drop: number | undefined; de: number }): Clameur[] {
  const cris: Clameur[] = [];
  // Au drop, la foule hurle.
  if (dropEn(apres, drop).depuis < dropEn(avant, drop).depuis) cris.push(['acclame', 0.75]);
  const [b, b0] = [numeroDuBattement(apres, reglages), numeroDuBattement(avant, reglages)];
  // Trois temps, puis elle respire.
  if (scande && b !== b0 && b % 4 !== 3) cris.push(['scande', b % 4 === 2 ? 1 : 0.75]);
  const chance = (apres - avant) * RARETE;
  if (de < chance) cris.push(de < chance * 0.62 ? ['sifflets', 0.9] : ['micro', 0.8]);
  return cris;
}
