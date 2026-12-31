// Ceux qui habitent la station sans être sur la liste d'équipage : les microbes en bocal, les fleurs, l'œil d'ODILE, celui qui est dehors.
import { Calque, hasard } from './calque';
import type { Humeur, Regard } from './rats';

const E = '#0E0C16';

// ——— Les microbes. Ils applaudissent : ils n'ont pas souvent de visite.
export type Microbe = 'vert' | 'violet' | 'rose' | 'bleu';
export const MICROBES: readonly Microbe[] = ['vert', 'violet', 'rose', 'bleu'];
const TEINTES: Record<Microbe, readonly [ombre: string, corps: string, clair: string]> = {
  vert: ['#2E7A5E', '#4EB48A', '#A4ECC8'], violet: ['#5E3A8E', '#8E66C4', '#CCB0F0'], rose: ['#8E3A66', '#C8668E', '#F4B4CC'], bleu: ['#2E5A8E', '#4E8AC0', '#A8D4F4'],
};
/** Tout seul, sans bocal. (x, y) : son milieu. `r` : sa taille. `colle` : écrasé contre la vitre. */
export function dessinerMicrobe(c: Calque, qui: Microbe, x: number, y: number, r: number, vue: number, regard: Regard, humeur: Humeur, colle = false): Calque {
  const [ombre, corps, clair] = TEINTES[qui];
  const v = vue % 2;
  const [rx, ry] = colle ? [r * 1.16, r * 0.98] : [r, r];
  if (qui === 'vert') {
    // Tout en pattes.
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + v * 0.16; c.trait(x + Math.cos(a) * rx * 0.8, y + Math.sin(a) * ry * 0.8, x + Math.cos(a) * rx * 1.36, y + Math.sin(a) * ry * 1.36, ombre, 2).ovale(x + Math.cos(a) * rx * 1.4, y + Math.sin(a) * ry * 1.4, 1.6, 1.6, clair); }
  } else if (qui === 'violet') {
    // Des ventouses, comme un petit poulpe.
    for (let i = -2; i <= 2; i++) c.trait(x + i * rx * 0.36, y + ry * 0.6, x + i * rx * 0.5 + (v ? 1 : -1), y + ry * 1.4, corps, 3);
  } else if (qui === 'rose') {
    for (let i = 0; i < 8; i++) c.ovale(x + Math.cos(i * 0.785 + v * 0.2) * rx * 0.92, y + Math.sin(i * 0.785 + v * 0.2) * ry * 0.92, r * 0.32, r * 0.32, ombre);
  } else {
    // Un bâton, avec un fouet : il se croit élancé.
    for (let i = 0; i < 9; i++) c.rect(x - rx - i, y + Math.sin(i * 0.9 + v * 2) * 3, 1, 2, ombre);
  }
  c.ovale(x, y, rx, ry, ombre).ovale(x, y - 0.6, rx - 1.2, ry - 1.4, corps).ovale(x - rx * 0.3, y - ry * 0.42, rx * 0.44, ry * 0.3, clair);
  for (let i = 0; i < 3; i++) c.ovale(x + (hasard(i, r, 901) - 0.5) * rx * 1.3, y + ry * (0.3 + hasard(i, r, 902) * 0.4), 1.3, 1.1, ombre);
  const o = Math.max(2, r * 0.26);
  for (const p of [-1, 1]) {
    const ex = x + p * r * 0.36 + regard * r * 0.18;
    if (humeur === 'bravo') c.trait(ex - o, y + 1, ex, y - o + 1, E, 1).trait(ex, y - o + 1, ex + o, y + 1, E, 1);
    else c.ovale(ex, y - 1, o + (humeur === 'peur' ? 0.7 : 0), o + (humeur === 'peur' ? 0.7 : 0), '#F4F4F0').ovale(ex + regard * o * 0.45, y - 1, Math.max(0.7, o * 0.5), Math.max(0.7, o * 0.5), E);
  }
  if (humeur === 'bravo') c.ovale(x + regard * r * 0.18, y + r * 0.46, r * 0.3, r * 0.22, '#4A1630').rect(x + regard * r * 0.18 - 1, y + r * 0.5, 3, 1, '#E88AA4');
  else if (humeur === 'peur') c.ovale(x + regard * r * 0.18, y + r * 0.5, r * 0.13, r * 0.16, E);
  else c.rect(x + regard * r * 0.18 - 1, y + r * 0.44, 4, 1, E);
  // Deux petites mains sur la vitre.
  if (colle) for (const p of [-1, 1]) c.ovale(x + p * r * 1.12, y - r * 0.5 + (v ? p : 0), 2.8, 3, clair).ovale(x + p * r * 1.12, y - r * 0.5 + (v ? p : 0), 1.4, 1.6, corps);
  return c;
}

export const BOCAL = { l: 60, h: 72 } as const;
/** Son bocal, plus grand que Kaka : le verre, le liquide, l'étiquette qu'on n'a pas remplie. */
export function dessinerBocal(qui: Microbe, vue: number, regard: Regard, humeur: Humeur): Calque {
  const c = new Calque(BOCAL.l, BOCAL.h);
  const [ombre, corps] = TEINTES[qui];
  c.rect(8, 0, 44, 8, E).rect(9, 1, 42, 6, '#6E8A8A').rect(9, 1, 42, 2, '#C8DCD8').rect(2, 7, 56, 65, E).rect(3, 8, 54, 63, '#16302E').rect(4, 14, 52, 54, '#0F2628');
  for (let y = 14; y < 68; y++) for (let x = 4; x < 56; x++) if (Math.hypot(x - 30, (y - 40) * 0.9) < 27 && ((x + y) & 1) === 0) c.point(x, y, ombre);
  c.rect(4, 14, 52, 1, corps);
  const colle = humeur === 'bravo';
  dessinerMicrobe(c, qui, 29.5 + regard * 4, 40 + (vue % 2 ? 1 : 0), colle ? 17 : 14, vue, regard, humeur, colle);
  for (let i = 0; i < 6; i++) c.ovale(8 + hasard(i, 911) * 44, 64 - ((vue * 9 + hasard(i, 912) * 48) % 48), 1.2, 1.2, '#8AC8B8');
  // Le reflet passe devant : il y a bien une vitre.
  c.rect(6, 11, 2, 54, '#A8D8D0').rect(9, 11, 1, 40, '#5E8E88').trait(44, 16, 52, 30, '#5E8E88', 1).rect(3, 68, 54, 3, '#6E8A8A').rect(3, 68, 54, 1, '#C8DCD8');
  return c;
}

// ——— Les fleurs de la serre. Elles chantent, elles se penchent, elles ont faim.
export type Fleur = 'rose' | 'mauve' | 'blanche' | 'pourpre';
export const FLEURS: readonly Fleur[] = ['rose', 'mauve', 'blanche', 'pourpre'];
const PETALES: Record<Fleur, readonly [fond: string, petale: string, clair: string, coeur: string]> = {
  rose: ['#A83A7A', '#F07AC0', '#FFC8EC', '#FFE4F4'], mauve: ['#5A3AA8', '#9E7AF0', '#DCCCFF', '#F0E8FF'], blanche: ['#8A7AB4', '#DCD0F4', '#FFFFFF', '#FFD8F0'], pourpre: ['#6A1A5A', '#B83A98', '#F08AD4', '#FFD0F0'],
};
export const PLANTE = { l: 56, h: 64, x: 28 } as const;
/** `penche` : de -8 à 8 px. `bouche` : fermée, ouverte, ou qui se lèche les babines. `epanouie` : au lever du soleil. */
export function dessinerFleur(qui: Fleur, haut: number, penche: number, bouche: 'close' | 'chante' | 'miam', cligne: boolean, epanouie: boolean): Calque {
  const c = new Calque(PLANTE.l, PLANTE.h);
  const [fond, petale, clair, coeur] = PETALES[qui];
  const [px, bas] = [PLANTE.x, PLANTE.h - 1];
  let x = px;
  for (let i = 0; i < haut; i++) {
    const p = i / haut;
    x = px + penche * p * p * 1.6;
    c.rect(x - 1, bas - i, 3, 1, '#1C5A44').point(x - 1, bas - i, '#4EA07A');
    if (i % 9 === 5) c.ovale(x - 6, bas - i - 1, 5, 2, '#1C5A44').ovale(x - 6, bas - i - 2, 4, 1, '#4EA07A').ovale(x + 7, bas - i - 4, 5, 2, '#236A50').ovale(x + 7, bas - i - 5, 4, 1, '#5EB48A');
  }
  const y = bas - haut;
  const r = epanouie ? 9.4 : 7.4;
  for (let i = 0; i < 8; i++) c.ovale(x + 0.5 + Math.cos(i * 0.785) * r, y + Math.sin(i * 0.785) * r, epanouie ? 4.8 : 4, epanouie ? 4.8 : 4, i % 2 ? petale : fond);
  for (let i = 0; i < 8; i++) c.ovale(x + 0.5 + Math.cos(i * 0.785 + 0.3) * r * 0.86, y + Math.sin(i * 0.785 + 0.3) * r * 0.86, 2.4, 2.4, i % 2 ? clair : petale);
  c.ovale(x + 0.5, y, 6.4, 6.2, fond).ovale(x + 0.5, y, 5.6, 5.4, coeur);
  const g = Math.sign(Math.round(penche / 3));
  for (const s of [-1, 1]) {
    const ex = x + s * 2.4 + g * 1.2;
    if (cligne || bouche === 'chante') c.rect(ex - 1, y - 2, 3, 1, E);
    else c.rect(ex - 0.5, y - 3, 2, 3, E).point(ex - 0.5, y - 3, '#FFFFFF');
  }
  const bx = x + g * 1.4;
  if (bouche === 'chante') c.ovale(bx + 0.5, y + 2.6, 2, 2.2, '#5A123E').rect(bx, y + 3, 2, 1, '#F08AA8');
  else if (bouche === 'miam') c.rect(bx - 2, y + 1, 5, 2, '#5A123E').rect(bx + 1, y + 2, 3, 4, '#F0688E').rect(bx + 1, y + 2, 1, 4, '#FFB0C8');
  else c.rect(bx - 1, y + 2, 3, 1, '#A83A6A');
  return c;
}

// ——— Dehors.
/** L'astronaute en sortie, 56 × 62. Il salue, puis il comprend. */
export function dessinerSortie(etat: 'salue' | 'comprend', vue: number): Calque {
  const c = new Calque(56, 62);
  const v = vue % 2;
  const [ombre, blanc, clair] = ['#7A88B4', '#B8C4E0', '#F0F4FF'];
  // Les jambes flottent, le sac à dos aussi.
  c.rect(16, 22, 24, 24, ombre).trait(23, 44, 19 - v, 57, blanc, 7).trait(33, 44, 37 + v, 55, blanc, 7).rect(14 - v, 55, 10, 5, ombre).rect(33 + v, 53, 10, 5, ombre);
  c.rect(18, 22, 20, 24, blanc).rect(20, 23, 8, 22, clair).rect(22, 30, 12, 8, '#4A5A8E').rect(24, 32, 3, 2, '#4EC0A0').rect(29, 32, 3, 2, '#C86A74').rect(24, 35, 8, 1, '#8FA6E0');
  if (etat === 'salue') c.trait(18, 26, 8, 38, blanc, 6).ovale(7, 40, 3.4, 3.4, ombre).trait(37, 26, 47 + v * 3, 12, blanc, 6).ovale(48 + v * 4, 8, 4, 4, clair).rect(46 + v * 4, 2, 2, 5, clair).rect(49 + v * 4, 2, 2, 5, clair);
  // Les deux mains devant la bouche, ou là où elle doit être.
  else c.trait(18, 27, 11, 32, blanc, 6).trait(11, 32, 21, 21, blanc, 6).ovale(23, 20, 3.6, 3.4, clair).trait(37, 27, 45, 32, blanc, 6).trait(45, 32, 35, 21, blanc, 6).ovale(33, 20, 3.6, 3.4, clair);
  c.ovale(27.5, 12, 11.5, 11, ombre).ovale(27.5, 11.6, 10.5, 10, clair).ovale(27.5, 12, 8, 7.4, '#0E1638').ovale(24, 9, 3, 2, '#5A70B4');
  if (etat === 'salue') c.rect(23, 11, 3, 3, '#F4ECE4').rect(30, 11, 3, 3, '#F4ECE4').point(24, 12, E).point(31, 12, E).rect(25, 16, 6, 1, '#E8A0A0').rect(24, 15, 1, 1, '#E8A0A0').rect(31, 15, 1, 1, '#E8A0A0');
  else c.ovale(24, 12, 2.6, 3, '#F4ECE4').ovale(31, 12, 2.6, 3, '#F4ECE4').rect(24, 12, 1, 1, E).rect(31, 12, 1, 1, E);
  if (etat === 'comprend') c.ovale(23, 20, 3.6, 3.4, clair).ovale(33, 20, 3.6, 3.4, clair).trait(23, 18, 23, 22, ombre).trait(33, 18, 33, 22, ombre);
  return c;
}
/** Sa clé, qui s'en va. `cran` : de 0 à 7, un huitième de tour. */
export function dessinerCle(cran: number): Calque {
  const c = new Calque(26, 26);
  const a = cran * 0.785;
  const [dx, dy] = [Math.cos(a), Math.sin(a)];
  return c.trait(13 - dx * 8, 13 - dy * 8, 13 + dx * 7, 13 + dy * 7, '#C0A8B4', 3).ovale(13 + dx * 8, 13 + dy * 8, 4, 4, '#E0D0D8').ovale(13 + dx * 10, 13 + dy * 10, 2, 2, 0).ovale(13 - dx * 9, 13 - dy * 9, 2.6, 2.6, '#E0D0D8');
}

// ——— L'œil d'ODILE, dans un écran. Il suit Kaka, il ne cligne presque pas.
export function dessinerOeil(r: number, regard: number, ouvert: number, teinte: 'vert' | 'rouge' = 'vert'): Calque {
  const c = new Calque(r * 4 + 2, r * 2 + 4);
  const [x, y] = [r * 2, r + 1.5];
  const [sombre, iris, clair] = teinte === 'vert' ? ['#0E5A3E', '#2EC88A', '#C4FFE4'] : ['#6A0E18', '#F0384A', '#FFD0C8'];
  const h = r * ouvert;
  if (h < 1) return c.rect(x - r * 1.7, y, r * 3.4, 1, iris);
  // Une amande, un iris, une fente.
  for (let i = -r * 1.9; i <= r * 1.9; i++) { const q = h * Math.sqrt(Math.max(0, 1 - (i / (r * 1.9)) ** 2)); c.rect(x + i, y - q, 1, q * 2, sombre); if (q > 1.4) c.rect(x + i, y - q + 1, 1, q * 2 - 2, '#061410'); }
  const ix = x + regard * r * 0.8;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < r * 0.82 && Math.abs(j) < h - 1) c.point(ix + i, y + j, Math.hypot(i, j) < r * 0.3 ? '#04100C' : Math.hypot(i, j) < r * 0.62 ? iris : sombre);
  return c.rect(ix - r * 0.4, y - Math.min(h - 1, r * 0.42), Math.max(1, r * 0.22), Math.max(1, r * 0.22), clair);
}

/** Une chaussette, orpheline. Vingt-deux px, dans quatre positions. */
export function dessinerChaussette(cran: number, [corps, clair]: readonly [string, string]): Calque {
  const k = new Calque(22, 22);
  const base = new Calque(22, 22).rect(7, 2, 7, 12, corps).rect(7, 2, 7, 3, '#E8E0D8').rect(7, 7, 7, 2, clair).rect(7, 11, 7, 2, clair).ovale(13, 16, 6, 4, corps).ovale(16, 16, 3, 3, clair).contour(E);
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const v = [base.lire(x, y), base.lire(y, 21 - x), base.lire(21 - x, 21 - y), base.lire(21 - y, x)][cran % 4]!; if (v) k.point(x, y, v); }
  return k;
}
