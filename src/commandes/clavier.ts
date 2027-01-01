// Clavier : on lit la lettre écrite sur la touche, pas sa place. Pensé pour l'AZERTY.
import type { Action, Manette } from './commandes';

const TOUCHES: Record<string, Action | 'pause'> = {
  arrowleft: 'gauche',
  q: 'gauche',
  arrowright: 'droite',
  d: 'droite',
  ' ': 'saut',
  arrowup: 'saut',
  z: 'saut',
  arrowdown: 'lest',
  s: 'lest',
  escape: 'pause',
  p: 'pause',
};

/** `arreter` : P ou Échap. Les deux ouvrent et ferment la pause, et seule Échap revient un écran en arrière. */
export function brancherClavier(manette: Manette, arreter: (echap: boolean) => void): void {
  /** Touches tenues, repérées par leur place : Maj ou Verr. Maj ne les bloque pas. */
  const tenues = new Map<string, Action>();

  window.addEventListener('keydown', (e) => {
    const action = TOUCHES[e.key.toLowerCase()];
    if (!action || e.ctrlKey || e.metaKey || e.altKey) return;
    // Un curseur du panneau garde ses flèches, un bouton choisi garde la barre d'espace.
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.target instanceof HTMLButtonElement && e.key === ' ') return;
    e.preventDefault();
    if (e.repeat) return;
    if (action === 'pause') return arreter(e.key === 'Escape');
    tenues.set(e.code, action);
    manette.appuyer(action, e.code);
  });

  window.addEventListener('keyup', (e) => {
    const action = tenues.get(e.code);
    if (!action) return;
    tenues.delete(e.code);
    manette.relacher(action, e.code);
  });
}
