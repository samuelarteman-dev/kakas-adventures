// Boutons tactiles : chaque doigt est suivi à part, donc courir et sauter ensemble marche.
import type { Action, Manette } from './commandes';

/** Le pouce doit dépasser le milieu d'autant pour changer de flèche : pas de tremblement entre les deux. En px. */
const HESITATION = 8;

export function brancherTactile(racine: HTMLElement, manette: Manette): void {
  const boutons = new Map<Action, HTMLElement>();
  for (const el of racine.querySelectorAll<HTMLElement>('[data-action]')) {
    boutons.set(el.dataset.action as Action, el);
  }
  const doigts = new Map<number, Action>();

  const montrer = (): void => {
    const actives = new Set(doigts.values());
    for (const [action, el] of boutons) el.classList.toggle('appuye', actives.has(action));
  };
  const poser = (doigt: number, action: Action): void => {
    doigts.set(doigt, action);
    manette.appuyer(action, `doigt ${doigt}`);
    montrer();
  };
  const lever = (doigt: number): void => {
    const action = doigts.get(doigt);
    if (!action) return;
    doigts.delete(doigt);
    manette.relacher(action, `doigt ${doigt}`);
    montrer();
  };

  for (const [action, el] of boutons) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      poser(e.pointerId, action);
    });
  }

  // Le pouce gauche peut glisser d'une flèche à l'autre sans se lever.
  window.addEventListener('pointermove', (e) => {
    const action = doigts.get(e.pointerId);
    if (action !== 'gauche' && action !== 'droite') return;
    const gauche = boutons.get('gauche')!.getBoundingClientRect();
    const droite = boutons.get('droite')!.getBoundingClientRect();
    const milieu = (gauche.right + droite.left) / 2 + (action === 'gauche' ? HESITATION : -HESITATION);
    const voulue = e.clientX < milieu ? 'gauche' : 'droite';
    if (voulue === action) return;
    lever(e.pointerId);
    poser(e.pointerId, voulue);
  });
  window.addEventListener('pointerup', (e) => lever(e.pointerId));
  window.addEventListener('pointercancel', (e) => lever(e.pointerId));

  // Ni zoom, ni menu sur appui long, ni défilement de la page.
  for (const type of ['gesturestart', 'contextmenu', 'dblclick']) {
    document.addEventListener(type, (e) => e.preventDefault());
  }
  racine.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
}
