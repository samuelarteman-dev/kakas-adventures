// L'alerte de la station : gyrophares et bips suivent la même horloge, et le temps qui file les presse.
import type { Reglages } from '../reglages';

/** L'angle des gyrophares, en radians. Leur vitesse grandit sans à-coup avec le temps passé, en s. */
export function battements(temps: number, reglages: Reglages): number {
  return temps * 2 + (temps * temps * 5) / reglages.chrono.duree;
}

/** Un bip par tour de gyrophare, puis deux dans la dernière ligne droite. `avant` et `apres` : le chrono restant. */
export function unBipEntre(avant: number, apres: number, reglages: Reglages): boolean {
  if (apres <= 0 || apres >= avant) return false;
  const tours = (reste: number): number => Math.floor(battements(reglages.chrono.duree - reste, reglages) / (apres < reglages.chrono.alerte ? Math.PI : Math.PI * 2));
  return tours(apres) > tours(avant);
}
