// Le battement : l'horloge du jeu bat la mesure, son coupé ou pas. La musique se cale dessus, jamais l'inverse.
import { PAS, type Reglages } from '../reglages';

/** Marge contre les erreurs d'arrondi : bien moins qu'un pas de calcul. */
const EPS = PAS / 10;

/** Numéro du battement en cours : 0 au départ, 1 après le premier, et ainsi de suite. */
export function numeroDuBattement(temps: number, { battement }: Pick<Reglages, 'battement'>): number {
  return Math.floor((temps + EPS) / battement.duree);
}

/** L'instant du premier battement qui tombe à cet instant ou après, en s. */
export function prochainBattement(temps: number, { battement }: Pick<Reglages, 'battement'>): number {
  return Math.max(0, Math.ceil((temps - EPS) / battement.duree)) * battement.duree;
}

/** Une mesure commence-t-elle à ce pas de calcul ? */
export function debutDeMesure(temps: number, reglages: Pick<Reglages, 'battement'>): boolean {
  const numero = numeroDuBattement(temps, reglages);
  return numero !== numeroDuBattement(temps - PAS, reglages) && numero % reglages.battement.mesure === 0;
}
