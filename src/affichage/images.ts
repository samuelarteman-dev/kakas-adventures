// Transforme les calques en images prêtes à coller, et les garde en mémoire.
import type { Calque } from '../dessins/calque';

export type Ctx = CanvasRenderingContext2D;

export function versToile(calque: Calque): HTMLCanvasElement {
  const toile = document.createElement('canvas');
  toile.width = calque.l;
  toile.height = calque.h;
  const donnees = new ImageData(new Uint8ClampedArray(calque.pixels.buffer), calque.l, calque.h);
  toile.getContext('2d')!.putImageData(donnees, 0, 0);
  return toile;
}

const memoire = new Map<string, HTMLCanvasElement>();

/** Dessine l'image au premier appel, la ressort de la mémoire ensuite. */
export function image(cle: string, creer: () => Calque): HTMLCanvasElement {
  let toile = memoire.get(cle);
  if (!toile) memoire.set(cle, (toile = versToile(creer())));
  return toile;
}

/** Colle une image, au pixel près, retournée vers la gauche si on le demande. */
export function coller(ctx: Ctx, toile: HTMLCanvasElement, x: number, y: number, miroir = false): void {
  [x, y] = [Math.round(x), Math.round(y)];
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
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(h));
}
