// L'horloge du jeu : transforme le temps réel en pas de calcul fixes.
import { PAS } from '../reglages';

/** Au-delà, on laisse tomber le retard : mieux vaut un arrêt qu'une avance rapide. */
const RETARD_MAX = 0.1;

export class Horloge {
  private reserve = 0;

  /** Nombre de pas de calcul à faire pour rattraper ce temps écoulé, en s. */
  ajouter(ecoule: number): number {
    this.reserve += Math.min(Math.max(ecoule, 0), RETARD_MAX);
    const pas = Math.floor(this.reserve / PAS + 1e-6);
    this.reserve = Math.max(0, this.reserve - pas * PAS);
    return pas;
  }

  /** Avancement entre deux pas, de 0 à 1, pour un affichage fluide à 120 Hz. */
  get fraction(): number {
    return Math.min(1, this.reserve / PAS);
  }

  vider(): void {
    this.reserve = 0;
  }
}
