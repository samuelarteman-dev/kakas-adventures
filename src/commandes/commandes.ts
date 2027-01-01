// Réunit clavier et écran tactile en quatre commandes simples : gauche, droite, saut, lest.
import type { Commandes } from '../regles/kaka';

export type Action = 'gauche' | 'droite' | 'saut' | 'lest';

export class Manette {
  /** Pour chaque action, la liste de ce qui l'appuie en ce moment (touche ou doigt). */
  private readonly appuis: Record<Action, Set<string>> = {
    gauche: new Set(),
    droite: new Set(),
    saut: new Set(),
    lest: new Set(),
  };
  /** Appuis très courts : retenus jusqu'à la prochaine lecture pour ne jamais les perdre. */
  private readonly brefs = new Set<Action>();
  private dernierSens: 'gauche' | 'droite' = 'droite';

  appuyer(action: Action, source: string): void {
    this.appuis[action].add(source);
    this.brefs.add(action);
    if (action === 'gauche' || action === 'droite') this.dernierSens = action;
  }

  relacher(action: Action, source: string): void {
    this.appuis[action].delete(source);
  }

  toutRelacher(): void {
    for (const sources of Object.values(this.appuis)) sources.clear();
    this.brefs.clear();
  }

  /** Oublie les appuis déjà finis. Ce qui est encore tenu compte toujours. */
  oublierLesBrefs(): void {
    this.brefs.clear();
  }

  /** Lue une fois par pas de calcul. Gauche et droite ensemble : le dernier appui gagne. */
  lire(): Commandes {
    const actif = (action: Action): boolean => this.appuis[action].size > 0 || this.brefs.has(action);
    const [gauche, droite] = [actif('gauche'), actif('droite')];
    const deux = gauche && droite;
    const commandes = {
      gauche: gauche && (!deux || this.dernierSens === 'gauche'),
      droite: droite && (!deux || this.dernierSens === 'droite'),
      saut: actif('saut'),
      lest: actif('lest'),
    };
    this.brefs.clear();
    return commandes;
  }
}
