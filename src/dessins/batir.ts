// De quoi bâtir une paroi : arches, piliers, corniches, tuyau du plafond. Les niveaux 1 et 2 s'en servent, chacun avec ses couleurs.
import { Calque, couleur, eteindre, hasard } from './calque';
import type { Chantier, Modele } from './paroi';
import { TUILE } from '../reglages';
import type { Quartier } from '../niveau/quartiers';
import { etaler, type Matiere } from './textures';

/** Les objets d'un quartier, ternis vers sa couleur : ils restent au fond. On peut dire entre quelles hauteurs chacun a sa place. */
export const objetsDe = <N extends string>(dessins: Record<N, () => Calque>) => (fond: string, part: number, liste: readonly (N | readonly [N, number, number])[]): Modele[] =>
  liste.map((o) => {
    const [quoi, haut, bas] = typeof o === 'string' ? [o, undefined, undefined] : (o as readonly [N, number, number]);
    return { quoi, dessin: () => eteindre(dessins[quoi](), fond, part), ...(haut !== undefined && { haut, bas: bas! }) };
  });
/** Des mots à lire, chacun avec son support. */
export const textes = (liste: readonly string[], dessin: (texte: string, i: number) => Calque): Modele[] => liste.map((quoi, i) => ({ quoi, dessin: () => dessin(quoi, i), lire: true as const }));
/** Un de chaque liste, à tour de rôle. */
export const melanger = <T>(...listes: readonly (readonly T[])[]): T[] => {
  const n = Math.max(...listes.map((l) => l.length));
  return Array.from({ length: n }, (_, i) => listes.flatMap((l) => (i < l.length ? [l[i]!] : []))).flat();
};

/** Les bords d'un quartier, en px de la zone. */
export const bords = (c: Chantier, q: Quartier): readonly [number, number] => [q.debut * TUILE, Math.min(c.l, q.fin * TUILE)];

/** Le mur plein, d'un bout à l'autre du quartier. */
export function monterLeMur(c: Chantier, q: Quartier, matiere: Matiere, haut = 0, bas = c.h): void {
  const [x0, x1] = bords(c, q);
  etaler(c.calque, x0, haut, x1 - x0, bas - haut, matiere);
}

/** Une ouverture en arche : on voit au loin, à travers. Un anneau de pierre autour. `sol` : le bas de l'ouverture. */
export function percer(c: Chantier, x: number, sol: number, l: number, h: number, [joint, ombre, corps, clair]: readonly [string, string, string, string], anneau = 9): void {
  const r = l / 2;
  const cy = sol - h + r;
  const k = c.calque;
  for (let y = Math.floor(sol - h - anneau); y < sol; y++) for (let i = Math.floor(x - anneau); i < x + l + anneau; i++) {
    const dx = i + 0.5 - (x + r);
    const dy = Math.min(0, y - cy);
    const d = dy < 0 ? Math.hypot(dx, dy) : Math.abs(dx);
    if (d < r) k.point(i, y, 0);
    else if (d < r + anneau) {
      // Les claveaux, taillés en éventail.
      const a = dy < 0 ? Math.atan2(dy, dx) * (r + anneau) : y;
      const joints = Math.floor(a / 11) !== Math.floor((a + 1.2) / 11);
      k.point(i, y, d > r + anneau - 1.2 || d < r + 1 ? joint : joints ? joint : d < r + 3 ? clair : hasard(Math.floor(a / 11), Math.floor(x), 3) > 0.6 ? ombre : corps);
    }
  }
  c.reserver(x, sol - h, l, h);
}

/** Un bandeau de pierre à l'arrière : les habitants marchent dessus, on ne les confond pas avec ceux du premier plan. */
export function trottoir(c: Chantier, x0: number, x1: number, y: number, h: number, [clair, corps, ombre]: readonly [string, string, string], pas = 28): void {
  c.calque.rect(x0, y, x1 - x0, h, corps).rect(x0, y, x1 - x0, 2, clair).rect(x0, y + 2, x1 - x0, 1, ombre);
  for (let x = x0; x < x1; x += pas) c.calque.rect(x, y + 3, 1, h - 3, ombre);
}

/** Entre deux quartiers, un gros pilier : on passe derrière, et on est ailleurs. */
export function pilier(c: Chantier, x: number, [contour, ombre, corps, clair]: readonly [string, string, string, string], l = 30): void {
  const k = c.calque;
  k.rect(x - l / 2, 0, l, c.h, contour).rect(x - l / 2 + 1, 0, l - 2, c.h, corps).rect(x - l / 2 + 1, 0, 4, c.h, clair).rect(x + l / 2 - 8, 0, 7, c.h, ombre);
  for (let y = 14; y < c.h; y += 26) {
    k.rect(x - l / 2 - 2, y, l + 4, 9, contour).rect(x - l / 2 - 1, y + 1, l + 2, 7, corps).rect(x - l / 2 - 1, y + 1, l + 2, 1, clair).rect(x - l / 2 - 1, y + 6, l + 2, 2, ombre);
    for (const s of [-1, 1]) k.rect(x + s * (l / 2 - 3) - 1, y + 3, 2, 2, clair);
  }
}

export interface Tuyau { contour: string; sombre: string; corps: string; clair: string; collier: string }
/** Le tuyau du plafond : c'est par là que passe la chasse d'en haut. Douze px d'épaisseur. */
export const TUYAU = { h: 12 } as const;
export function tuyauDuPlafond(c: Chantier, x0: number, x1: number, y: number, t: Tuyau): void {
  const k = c.calque;
  k.rect(x0, y, x1 - x0, 12, t.contour).rect(x0, y + 1, x1 - x0, 10, t.corps).rect(x0, y + 2, x1 - x0, 2, t.clair).rect(x0, y + 8, x1 - x0, 3, t.sombre);
  for (let x = x0 + 40; x < x1; x += 76) {
    k.rect(x, y - 2, 7, 16, t.contour).rect(x + 1, y - 1, 5, 14, t.collier).rect(x + 1, y - 1, 5, 2, t.clair).rect(x + 2, y - 8, 1, 7, t.contour).rect(x + 4, y - 8, 1, 7, t.contour);
  }
  c.reserver(x0, y - 2, x1 - x0, 16);
}
/** Un bec sous le tuyau : au grand moment, il crache. */
export function bec(c: Chantier, x: number, y: number, t: Tuyau): void {
  c.calque.rect(x - 6, y, 12, 9, t.contour).rect(x - 5, y, 10, 8, t.corps).rect(x - 5, y, 3, 8, t.clair).rect(x - 8, y + 9, 16, 5, t.contour).rect(x - 7, y + 10, 14, 3, t.collier).rect(x - 4, y + 13, 8, 2, '#05070C');
  c.bouches.push({ x, y: y + 15 });
  c.reserver(x - 8, y, 16, 15);
}

/** Des bouts de mur plus clairs, plus sombres, une fissure : rien n'est tout neuf ici. */
export function user(c: Calque, x0: number, x1: number, y0: number, y1: number, teintes: readonly string[], graine: number): void {
  const t = teintes.map((v) => couleur(v));
  for (let n = 0; n < (x1 - x0) / 46; n++) {
    let [x, y] = [x0 + hasard(n, graine, 1) * (x1 - x0), y0 + hasard(n, graine, 2) * (y1 - y0)];
    for (let i = 0; i < 26; i++) {
      if (x > x0 && x < x1 && y > y0 && y < y1 && c.lire(Math.round(x), Math.round(y)) !== 0) c.point(x, y, t[n % t.length]!);
      x += hasard(i, n, graine + 3) > 0.5 ? 1 : -0.4;
      y += 1;
    }
  }
}

/** Mousse ou suie : des coulures qui descendent d'une ligne. */
export function couler(c: Calque, x0: number, x1: number, y: number, h: number, teinte: string, graine: number, densite = 0.5): void {
  for (let x = Math.floor(x0); x < x1; x++) {
    if (hasard(x >> 2, graine, 5) > densite) continue;
    const long = (0.3 + 0.7 * hasard(x >> 1, graine, 6)) * h * (0.5 + 0.5 * hasard(x, graine, 7));
    for (let j = 0; j < long; j++) if (c.lire(x, y + j) !== 0 && (j < long * 0.6 || (x + j) & 1)) c.point(x, y + j, teinte);
  }
}
