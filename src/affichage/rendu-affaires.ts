// Les affaires de Kévin dans le niveau : elles flottent, et un éclat les signale de loin. Déjà trouvées, il n'en reste qu'un fantôme.
import { COTE_AFFAIRE, dessinerAffaire, type NomAffaire } from '../dessins/affaires';
import { coller, image, rect, type Ctx } from './images';

/** Un éclat toutes les 4 s, et ce qu'il dure, en s. */
export const ECLAT = { chaque: 4, duree: 0.6 } as const;
const FANTOME = 0.45;

/** (x, y) : le bas de sa case, au milieu. */
export function dessinerLAffaire(ctx: Ctx, nom: NomAffaire, x: number, y: number, horloge: number, trouvee: boolean): void {
  const haut = y - 9 - COTE_AFFAIRE / 2 + Math.sin(horloge * 2.2) * (trouvee ? 1.5 : 1);
  if (trouvee) ctx.globalAlpha = FANTOME;
  coller(ctx, image(`affaire ${nom}`, () => dessinerAffaire(nom)), x - COTE_AFFAIRE / 2, haut);
  ctx.globalAlpha = 1;
  const t = horloge % ECLAT.chaque;
  if (trouvee || t > ECLAT.duree) return;
  // Une étoile à quatre branches, qui s'ouvre et se referme sur son coin.
  const r = Math.round(9 * Math.sin((t / ECLAT.duree) * Math.PI));
  const [cx, cy] = [x + 5, haut + 3];
  for (let k = 0; k <= r; k++) {
    ctx.globalAlpha = 1 - (k / (r + 1)) * 0.8;
    const gros = k < r / 3 ? 2 : 1;
    for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]] as const) rect(ctx, cx + dx, cy + dy, gros, gros, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
}
