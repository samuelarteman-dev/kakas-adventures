// Petits outils partagés par les scènes : mouvements doux, bras, eau, rideau.
import { PALETTE_CACA } from '../dessins/caca';
import { hasard } from '../dessins/calque';
import { rect, type Ctx } from '../affichage/images';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';

/** Avancement de 0 à 1 entre deux moments. */
export const part = (t: number, debut: number, fin: number): number => Math.min(1, Math.max(0, (t - debut) / (fin - debut)));
export const doux = (p: number): number => p * p * (3 - 2 * p);
export const entre = (a: number, b: number, p: number): number => a + (b - a) * p;

/** Un bras : trait de 2 px d'épaisseur, couleur du contour. Le même pour Kaka et Kakette. */
export function bras(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, creux = 0, teinte: string = PALETTE_CACA.K): void {
  const pas = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  for (let i = 0; i <= pas; i++) {
    const p = i / pas;
    rect(ctx, x1 + Math.round((x2 - x1) * p), y1 + Math.round((y2 - y1) * p + Math.sin(p * Math.PI) * creux), 2, 2, teinte);
  }
}

/** Une nappe d'eau vue de côté, avec ses vagues et ses reflets. */
export function nappe(ctx: Ctx, haut: number, t: number, eau: { fond: string; clair: string; surface: string }, gauche = 0, droite = VUE_LARGEUR): void {
  rect(ctx, gauche, haut, droite - gauche, VUE_HAUTEUR - haut, eau.fond);
  for (let x = gauche; x < droite; x += 2) {
    const vague = Math.round(Math.sin(x * 0.14 + t * 2.4) * 0.8 + Math.sin(x * 0.05 - t * 1.3) * 0.7);
    rect(ctx, x, haut + vague - 1, 2, 2, eau.surface);
    rect(ctx, x, haut + vague + 1, 2, 2, eau.clair);
  }
  for (let i = 0; i < 34; i++) {
    const y = haut + 7 + hasard(i, 61) * (VUE_HAUTEUR - haut - 8);
    const l = 6 + hasard(i, 62) * 20;
    const x = gauche + ((hasard(i, 63) * (droite - gauche + 60) + t * (4 + hasard(i, 64) * 6)) % (droite - gauche + 60)) - 30;
    const [g, d] = [Math.max(gauche, x), Math.min(droite, x + l * (0.7 + 0.3 * Math.sin(t * 2 + i)))];
    if (d > g) rect(ctx, g, y, d - g, 1, eau.clair);
  }
}

/** Des gouttes projetées, calculées depuis l'instant du choc : même image à chaque passage. */
export function gerbe(ctx: Ctx, x: number, y: number, age: number, nombre: number, couleurs: readonly string[], force = 1): void {
  if (age < 0 || age > 1.6) return;
  for (let i = 0; i < nombre; i++) {
    const vx = (hasard(i, 71) - 0.5) * 190 * force;
    const vy = -(60 + hasard(i, 72) * 150) * force;
    const py = y + vy * age + 210 * age * age;
    if (py > y + 4) continue;
    const taille = 1 + Math.floor(hasard(i, 73) * 3);
    rect(ctx, x + vx * age, py, taille, taille, couleurs[i % couleurs.length]!);
  }
}

/** Gros plan : la moitié de l'image, deux fois plus grande. Les pixels restent carrés et nets. */
export function grosPlan(ctx: Ctx, cx: number, cy: number): void {
  const [l, h] = [VUE_LARGEUR / 2, VUE_HAUTEUR / 2];
  const x = Math.round(Math.min(Math.max(cx - l / 2, 0), l));
  const y = Math.round(Math.min(Math.max(cy - h / 2, 0), h));
  ctx.imageSmoothingEnabled = false;
  // La toile est plus fine que l'image du jeu : on y découpe la même moitié.
  const f = ctx.canvas.width / VUE_LARGEUR;
  ctx.drawImage(ctx.canvas, x * f, y * f, l * f, h * f, 0, 0, VUE_LARGEUR, VUE_HAUTEUR);
}

/** Le bas d'un personnage sous l'eau : une ligne sur deux laisse voir l'eau, à l'ancienne. */
export function trempe(ctx: Ctx, x: number, y: number, l: number, h: number, couleur: string): void {
  for (let j = 0; j < h; j += 2) rect(ctx, x, y + j, l, 1, couleur);
}

/** Le rideau rond des vieux films. `ouverture` : 0 = noir, 1 = image entière. */
export function rideau(ctx: Ctx, cx: number, cy: number, ouverture: number): void {
  if (ouverture >= 1) return;
  const rayon = ouverture * 420;
  ctx.fillStyle = '#000000';
  for (let y = 0; y < VUE_HAUTEUR; y += 2) {
    const d2 = rayon * rayon - (y - cy) ** 2;
    if (d2 <= 0) {
      ctx.fillRect(0, y, VUE_LARGEUR, 2);
      continue;
    }
    const demi = Math.round(Math.sqrt(d2));
    ctx.fillRect(0, y, Math.max(0, Math.round(cx) - demi), 2);
    ctx.fillRect(Math.round(cx) + demi, y, VUE_LARGEUR, 2);
  }
}

/** Fait tourner tout ce que peint `dessin` autour d'un point. `echelle` : 1 pour la taille normale. */
export function tourne(ctx: Ctx, x: number, y: number, angle: number, dessin: () => void, echelle = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (echelle !== 1) ctx.scale(echelle, echelle);
  ctx.translate(-x, -y);
  dessin();
  ctx.restore();
}

/** Un voile de couleur sur toute l'image. En « lumiere », il éclaire sans délaver. */
export function voile(ctx: Ctx, couleur: string, force: number, comment: 'voile' | 'lumiere' = 'voile'): void {
  if (force <= 0) return;
  if (comment === 'lumiere') ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = Math.min(1, force);
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, couleur);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
