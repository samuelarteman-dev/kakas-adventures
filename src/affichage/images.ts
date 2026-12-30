// Transforme les calques en images prêtes à coller, et les garde en mémoire.
import type { Calque } from '../dessins/calque';

export type Ctx = CanvasRenderingContext2D;

export function versToile(calque: Calque): HTMLCanvasElement {
  return enTranches(calque, calque.l)[0]!;
}

/** Découpe une image très longue : beaucoup de téléphones ne savent pas garder plus de 4096 px de large. */
export function enTranches(calque: Calque, largeur: number): HTMLCanvasElement[] {
  const donnees = new ImageData(new Uint8ClampedArray(calque.pixels.buffer), calque.l, calque.h);
  const tranches: HTMLCanvasElement[] = [];
  for (let x = 0; x < calque.l; x += largeur) {
    const toile = document.createElement('canvas');
    toile.width = Math.min(largeur, calque.l - x);
    toile.height = calque.h;
    toile.getContext('2d')!.putImageData(donnees, -x, 0);
    tranches.push(toile);
  }
  return tranches;
}

/**
 * Finesse du mouvement : nombre de positions possibles dans un pixel du jeu. Les pixels restent gros et
 * nets, mais tout glisse d'un pixel d'écran à la fois au lieu de sauter d'un gros pixel à l'autre.
 */
let finesse = 1;
export const reglerFinesse = (n: number): void => void (finesse = n);
/** Cale une position sur la grille de l'écran. Sans ça, les bords bavent. */
export const caler = (v: number): number => Math.round(v * finesse) / finesse;

const memoire = new Map<string, HTMLCanvasElement>();

/** Dessine l'image au premier appel, la ressort de la mémoire ensuite. */
export function image(cle: string, creer: () => Calque): HTMLCanvasElement {
  let toile = memoire.get(cle);
  if (!toile) memoire.set(cle, (toile = versToile(creer())));
  return toile;
}

/** Colle une image, calée sur l'écran, retournée vers la gauche si on le demande. */
export function coller(ctx: Ctx, toile: HTMLCanvasElement, x: number, y: number, miroir = false): void {
  [x, y] = [caler(x), caler(y)];
  if (!miroir) {
    ctx.drawImage(toile, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x + toile.width, y);
  ctx.scale(-1, 1);
  ctx.drawImage(toile, 0, 0);
  ctx.restore();
}

export function rect(ctx: Ctx, x: number, y: number, l: number, h: number, couleur: string): void {
  ctx.fillStyle = couleur;
  ctx.fillRect(caler(x), caler(y), Math.round(l), Math.round(h));
}
