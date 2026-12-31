// Les matières des niveaux 1 et 2 : pierre, brique, porcelaine, caisses, velours. Une matière dit la couleur de chaque pixel.
// Elles servent au mur du fond comme aux blocs du terrain. Tout se calcule : la même place donne toujours la même couleur.
import { couleur, hasard, type Calque, type Couleur } from './calque';

/** (x, y) : en px du monde. `prof` : distance à l'air libre, en px. Au fond d'un bloc, tout s'assombrit. */
export type Matiere = (x: number, y: number, prof: number) => Couleur;

export const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** Pose une matière sur un rectangle du calque. `ox`, `oy` : ce qu'il faut ajouter pour passer en px du monde. */
export function etaler(c: Calque, x0: number, y0: number, l: number, h: number, matiere: Matiere, quand: (x: number, y: number) => boolean = () => true, prof = 0): void {
  for (let y = Math.max(0, y0); y < Math.min(c.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(c.l, x0 + l); x++) if (quand(x, y)) c.pixels[y * c.l + x] = matiere(x, y, prof);
}

interface Appareil { l: number; h: number; decale: number; graine: number; /** Du grain dans la pierre, de 0 à 1. */ grain?: number }
/** Des blocs bien rangés : `teintes` du plus sombre au plus clair, le premier sert de joint. */
export function appareil(teintes: readonly string[], { l, h, decale, graine, grain = 0.12 }: Appareil): Matiere {
  const t = teintes.map((v) => couleur(v));
  const n = t.length - 1;
  return (x, y, prof) => {
    const rang = Math.floor(y / h);
    const bx = x + mod(rang, 2) * decale;
    const [ix, iy] = [mod(bx, l), mod(y, h)];
    const b = hasard(Math.floor(bx / l), rang, graine);
    if (ix === l - 1 || iy === h - 1) return t[0]!;
    let ton = n - 1 - (b < 0.22 ? 1 : 0) - (prof > 14 ? 1 : 0) - (prof > 30 ? 1 : 0) - (prof > 46 ? 1 : 0);
    if (ix === 0 || iy === 0) ton++;
    else if (hasard(x, y, graine) < grain) ton--;
    return t[Math.max(0, Math.min(n, ton))]!;
  };
}

/** De la terre : des vagues, des cailloux, jamais de ligne droite. */
export function terre(teintes: readonly string[], graine: number): Matiere {
  const t = teintes.map((v) => couleur(v));
  return (x, y, prof) => {
    const p = prof + Math.sin(x * 0.031 + graine) * 4 + Math.sin(x * 0.083 + y * 0.05 + graine * 2) * 2.6 + Math.sin(y * 0.11 - x * 0.02) * 2 + (hasard(x >> 1, y >> 1, 7) - 0.5) * 4;
    let ton = p < 7 ? 3 : p < 19 ? 2 : p < 36 ? 1 : 0;
    const [cx, cy] = [Math.floor(x / 11), Math.floor(y / 9)];
    if (ton > 0 && hasard(cx, cy, 91 + graine) > 0.88) {
      const r = Math.hypot(mod(x, 11) - 5, (mod(y, 9) - 4) * 1.3);
      if (r < 3.2) ton = Math.min(t.length - 1, mod(y, 9) < 4 ? ton + 1 : ton);
      else if (r < 4.2) ton--;
    }
    return t[Math.max(0, ton)]!;
  };
}
