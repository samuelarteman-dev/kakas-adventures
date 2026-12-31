// Les plans de l'ouverture des égouts : le pavé et sa plaque, la fenêtre dépolie, la porte, le fond de la cuvette, l'immeuble en coupe.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, degrade, eteindre, hasard, reduire } from './calque';
import { dessinerPersonne } from './gens';
import { dessinerBete } from './petites-betes';
import { ecrire, largeurTexte } from './police';
import { dessinerRatDebout } from './rats';

export const trame = (x: number, y: number): number => ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
export const ton = (rampe: readonly string[], v: number, x: number, y: number): string => {
  const p = Math.max(0, Math.min(rampe.length - 1, v * (rampe.length - 1)));
  return rampe[Math.min(rampe.length - 1, Math.floor(p) + (p % 1 > trame(x, y) ? 1 : 0))]!;
};

// 1. La rue.
/** Le premier plan de la rue : le pavé commence en `sol`, la plaque est au milieu, le lampadaire à droite. */
export const PAVE = { h: 304, sol: 232, plaque: { x: 172, y: 268, rx: 124, ry: 31 }, lampe: { x: 338, y: 24 } } as const;
export function paveEtPlaque(titre: string, phrase: string): Calque {
  const c = new Calque(VUE_LARGEUR, PAVE.h);
  const { x: px, y: py, rx, ry } = PAVE.plaque;
  const sec = ['#0A0E1E', '#141A30', '#222A44', '#38405C', '#5A5E70', '#8E8474', '#C8AE80'];
  for (let y = PAVE.sol; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const z = 60 / (y - PAVE.sol + 26);
    const rang = Math.floor(9 / z);
    const [fy, fx] = [(9 / z) % 1, (((x - 190) * z) / 17 + (rang & 1) * 0.5 + 100) % 1];
    const pave = Math.floor(((x - 190) * z) / 17 + (rang & 1) * 0.5 + 100);
    const lampe = Math.max(0, 1 - Math.hypot((x - px - 40) / 190, (y - py - 4) / 62));
    const joint = fx < 0.1 || fy < 0.16;
    c.point(x, y, ton(sec, 0.16 + lampe * 0.62 + (hasard(pave, rang, 1401) - 0.5) * 0.16 + (joint ? -0.2 : fy < 0.34 ? 0.1 : 0), x, y));
  }
  // La seule fenêtre allumée se reflète dans les flaques.
  for (let y = PAVE.sol + 2; y < py - ry - 1; y++) for (let x = 176; x < 206; x++) if (hasard(x >> 2, y, 1402) > 0.35 + Math.abs(x - 191) / 30) c.point(x, y, hasard(x >> 2, y, 1403) > 0.5 ? '#FFD878' : '#C89A58');
  // La plaque : de la fonte, un anneau de picots, et le nom du niveau gravé en grand.
  c.ovale(px, py + 3, rx + 5, ry + 4, '#060810').ovale(px, py, rx + 4, ry + 3, '#0C1220');
  const fonte = ['#1A2432', '#2C3A4C', '#44566C', '#607890', '#86A0B4', '#B8CCD8'];
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const d = Math.hypot(x / rx, y / ry);
    if (d > 1) continue;
    const lampe = Math.max(0, 1 - Math.hypot((x - 60) / 200, (y + 6) / 60));
    let v = 0.2 + lampe * 0.5;
    if (d > 0.95) v += y < 0 ? 0.3 : -0.16;
    else if (d > 0.9) v -= 0.26;
    else if (d > 0.76) {
      const picot = Math.abs(((Math.atan2(y / ry, x / rx) * 44) / Math.PI) % 2) < 1;
      v += picot && d > 0.79 && d < 0.87 ? 0.24 : -0.08;
    } else if (d > 0.73) v -= 0.24;
    // Le cœur de la plaque est uni : ce qui est gravé se lit.
    c.point(px + x, py + y, d < 0.73 ? (y < -14 + x * 0.05 ? '#8CA6B8' : y < 8 + x * 0.1 ? '#7C96AA' : '#6C869C') : ton(fonte, v, x + 500, y + 500));
  }
  for (const cote of [-1, 1]) c.rect(px + cote * 104 - 5, py - 3, 10, 6, '#0C1220').rect(px + cote * 104 - 5, py + 2, 10, 1, '#B8CCD8');
  const petit = new Calque(largeurTexte(titre) + 1, 12);
  ecrire(petit, titre, 0, 1, '#0A101C');
  const [tx, ty] = [Math.round(px - petit.l), py - 21];
  for (const [d, teinte] of [[1, '#D8E8F0'], [0, '#060A12']] as const) for (let y = 0; y < petit.h; y++) for (let x = 0; x < petit.l; x++) if (petit.lire(x, y) !== 0) c.rect(tx + x * 2, ty + y * 2 + d, 2, 2, teinte);
  const bx = Math.round(px - largeurTexte(phrase) / 2);
  ecrire(c, phrase, bx, py + 8, '#B8D0DE');
  ecrire(c, phrase, bx, py + 7, '#060A12');
  // Le lampadaire du premier plan, tout noir, un bord éclairé.
  const { x: lx, y: ly } = PAVE.lampe;
  c.rect(lx - 3, ly + 20, 7, PAVE.sol + 14 - ly, '#080C1A').rect(lx - 3, ly + 20, 1, PAVE.sol + 12 - ly, '#5A6888');
  c.rect(lx - 9, PAVE.sol + 2, 19, 14, '#080C1A').rect(lx - 9, PAVE.sol + 2, 19, 1, '#5A6888').rect(lx - 6, PAVE.sol - 8, 13, 10, '#080C1A').rect(lx - 5, ly + 70, 11, 4, '#080C1A').rect(lx - 5, ly + 70, 11, 1, '#5A6888');
  c.forme([[lx - 13, ly - 14], [lx + 13, ly - 14], [lx + 8, ly + 18], [lx - 8, ly + 18]], '#FFE0A0').forme([[lx - 7, ly - 12], [lx + 7, ly - 12], [lx + 4, ly + 16], [lx - 4, ly + 16]], '#FFF8DC');
  c.rect(lx - 9, ly + 18, 18, 4, '#080C1A').forme([[lx - 17, ly - 14], [lx - 6, ly - 25], [lx + 6, ly - 25], [lx + 17, ly - 14]], '#080C1A').rect(lx - 2, ly - 31, 4, 7, '#080C1A').rect(lx - 17, ly - 15, 34, 2, '#5A6888');
  for (const dx of [-13, 0, 12]) c.trait(lx + dx, ly - 13, lx + dx * 0.6, ly + 18, '#080C1A');
  return c;
}

// 2. La fenêtre.
/** La vitre dépolie, dans le mur. */
export const VITRE = { x: 112, y: 14, l: 160, h: 176 } as const;
export function fenetreDepolie(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const { x, y, l, h } = VITRE;
  for (let yy = 0; yy < c.h; yy++) for (let xx = 0; xx < c.l; xx++) {
    const rang = Math.floor(yy / 30);
    const bord = (yy % 30 < 2 || (xx + (rang & 1) * 32) % 64 < 2 ? -0.16 : yy % 30 < 4 ? 0.1 : 0);
    const lueur = Math.max(0, 1 - Math.hypot((xx - x - l / 2) / 210, (yy - y - h / 2) / 170));
    c.point(xx, yy, ton(['#12162C', '#20243E', '#343852', '#4E4C64', '#746A74', '#A08C80'], 0.18 + lueur * 0.6 + bord + (hasard(xx >> 2, yy >> 2, 1411) - 0.5) * 0.1, xx, yy));
  }
  c.rect(x - 16, y - 14, l + 32, h + 28, '#1A1628').rect(x - 14, y - 12, l + 28, h + 24, '#8A7A8A').rect(x - 14, y - 12, l + 28, 2, '#C8B8B4').rect(x - 7, y - 6, l + 14, h + 12, '#2A2030').rect(x - 5, y - 5, l + 10, h + 10, '#B08A60').rect(x - 5, y - 5, l + 10, 2, '#E8C48C').rect(x - 5, y + h + 3, l + 10, 2, '#7A5638');
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + l; xx++) {
    const lampe = Math.max(0, 1 - Math.hypot((xx - x - l * 0.52) / 130, (yy - y - 24) / 190));
    const grain = hasard(xx >> 1, yy >> 1, 1412);
    c.point(xx, yy, ton(['#C88A3E', '#E8B050', '#FFD070', '#FFE498', '#FFF4CC', '#FFFCEC'], 0.1 + lampe * 0.86 + (grain - 0.5) * 0.2, xx, yy));
  }
  // Le rebord : un géranium qui a soif, et un pigeon qui dort.
  c.rect(x - 24, y + h + 12, l + 48, 12, '#8A7A8A').rect(x - 24, y + h + 12, l + 48, 2, '#D0C0BC').rect(x - 24, y + h + 23, l + 48, 2, '#1A1628');
  return c;
}
/** Kévin, derrière la vitre. Il court. `vue` : 0 ou 1. Les pieds en (60, 158). */
export function kevinQuiCourt(vue: number): Calque {
  const corps = new Calque(130, 164);
  const n = '#5A3418';
  const membre = (points: readonly (readonly [number, number])[], e: number): void => {
    for (let i = 1; i < points.length; i++) {
      const [[x1, y1], [x2, y2]] = [points[i - 1]!, points[i]!];
      for (let k = 0; k <= 24; k++) corps.ovale(x1 + ((x2 - x1) * k) / 24, y1 + ((y2 - y1) * k) / 24, e, e, n);
    }
  };
  // Les jambes, en ciseaux, puis repliées.
  if (vue % 2 === 0) membre([[60, 96], [88, 106], [84, 140]], 8), membre([[84, 142], [96, 143]], 5), membre([[56, 96], [36, 118], [10, 122]], 8), membre([[8, 124], [6, 134]], 5);
  else membre([[60, 98], [64, 122], [56, 150]], 8), membre([[56, 153], [68, 154]], 5), membre([[58, 98], [74, 114], [48, 128]], 8), membre([[46, 128], [42, 138]], 5);
  // Le buste penché, le ventre, la tête et son bonnet de nuit.
  corps.forme([[46, 48], [78, 46], [82, 92], [46, 100]], n).ovale(66, 82, 21, 20, n).ovale(76, 26, 14, 16, n).rect(68, 38, 12, 12, n).ovale(91, 29, 4, 3, n);
  corps.forme([[60, 20], [90, 12], [70, 2], [34, 16 + (vue % 2) * 5]], n).ovale(32, 18 + (vue % 2) * 5, 5, 5, n);
  // Une main sur le ventre, l'autre serre le journal.
  membre([[74, 54], [102, 66], [110, 52 + (vue % 2) * 4]], 5.5);
  corps.forme([[102, 34 + (vue % 2) * 4], [114, 30 + (vue % 2) * 4], [122, 58 + (vue % 2) * 4], [110, 62 + (vue % 2) * 4]], n);
  // Le verre dépoli mange les bords : la silhouette bave d'un point sur deux.
  const flou = new Calque(corps.l, corps.h);
  for (let y = 0; y < corps.h; y++) for (let x = 0; x < corps.l; x++) {
    let voisins = 0;
    for (const [dx, dy] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]] as const) if (corps.lire(x + dx, y + dy) !== 0) voisins++;
    if (voisins > 7) flou.point(x, y, hasard(x >> 1, y >> 1, 1413) > 0.8 ? '#7A4A24' : n);
    else if (voisins > 4) flou.point(x, y, hasard(x >> 1, y >> 1, 1414) > 0.5 ? '#8E5A2C' : '#6E4220');
    else if (voisins > 0 && ((x >> 1) ^ (y >> 1)) & 1) flou.point(x, y, voisins > 2 ? '#A8702E' : '#D09A48');
  }
  // La main sur le ventre se devine, un ton plus clair.
  for (const [x1, y1, x2, y2] of [[56, 54, 46, 74], [46, 74, 76, 84]] as const) for (let k = 0; k <= 20; k++) {
    const [ax, ay] = [x1 + ((x2 - x1) * k) / 20, y1 + ((y2 - y1) * k) / 20];
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, y);
      if (d < 6.4 && (d < 4.4 || (Math.round(ax + x) + Math.round(ay + y)) & 1)) flou.point(ax + x, ay + y, hasard((ax + x) >> 1, (ay + y) >> 1, 1415) > 0.7 ? '#A8703A' : '#8E5A2C');
    }
  }
  flou.ovale(78, 84, 7, 6, '#A8703A');
  return flou;
}
/** Les croisillons, devant lui, et ce qui dort sur le rebord. */
export function croisillons(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const { x, y, l, h } = VITRE;
  c.rect(x + l / 2 - 4, y, 8, h, '#B08A60').rect(x + l / 2 - 4, y, 2, h, '#E8C48C').rect(x + l / 2 + 3, y, 1, h, '#7A5638').rect(x, y + 74, l, 8, '#B08A60').rect(x, y + 74, l, 2, '#E8C48C').rect(x, y + 81, l, 1, '#7A5638');
  c.rect(x + l / 2 + 7, y + 92, 4, 14, '#4A3828').rect(x + l / 2 + 7, y + 92, 1, 14, '#E8C48C');
  c.forme([[96, 172], [124, 172], [120, 202], [100, 202]], '#8E4A34').rect(94, 168, 32, 7, '#B46A48').rect(94, 168, 32, 2, '#E09A6C');
  for (const [dx, dy, r] of [[0, 0, 8], [-10, -6, 6], [10, -8, 6], [2, -14, 6]] as const) c.ovale(110 + dx, 160 + dy, r, r * 0.8, '#2E4A3A').ovale(109 + dx, 158 + dy, r - 3, r * 0.5, '#4E7A54');
  c.ovale(102, 144, 4, 4, '#C84A5A').ovale(118, 142, 4, 4, '#C84A5A').ovale(101, 143, 1.5, 1.5, '#F08A90').ovale(117, 141, 1.5, 1.5, '#F08A90');
  return c;
}

// 3. La porte.
/** La porte des toilettes, vue au ras du sol. `jour` : le vide dessous. */
export const PORTE_WC = { x: 86, l: 212, bas: 116, sol: 172 } as const;
export function couloirDeNuit(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const { x, l, sol } = PORTE_WC;
  for (let y = 0; y < sol; y++) for (let xx = 0; xx < c.l; xx++) {
    const raie = Math.floor(xx / 12) & 1;
    const lueur = Math.max(0, 1 - Math.hypot((xx - 192) / 230, (y - sol) / 130)) * 0.4;
    c.point(xx, y, ton(['#141830', '#1E2444', '#2C3258', '#40446A', '#5C587A'], 0.2 + raie * 0.14 + lueur, xx, y));
  }
  c.rect(0, sol - 16, c.l, 16, '#3A3450').rect(0, sol - 16, c.l, 2, '#6A6284');
  // Le parquet, et la lumière qui déborde.
  for (let y = sol; y < c.h; y++) for (let xx = 0; xx < c.l; xx++) {
    const z = 40 / (y - sol + 18);
    const u = (xx - 192) * z;
    const lame = Math.floor(u / 22 + 50);
    const lueur = Math.max(0, 1 - (y - sol) / 52) * Math.max(0, 1 - Math.abs(xx - 192) / (112 + (y - sol) * 1.6));
    c.point(xx, y, ton(['#1C1426', '#30202E', '#4A3036', '#744A3C', '#B07A48', '#F0C070', '#FFE8A8'], 0.16 + lueur * 0.8 + (hasard(lame, 1421) - 0.5) * 0.1 + ((u / 22 + 50) % 1 < 0.05 ? -0.12 : 0), xx, y));
  }
  // L'encadrement, et derrière, la petite pièce toute jaune.
  c.rect(x - 14, 0, l + 28, sol, '#241C34').rect(x - 12, 0, 10, sol, '#6A6080').rect(x - 12, 0, 2, sol, '#9A90AC').rect(x + l + 2, 0, 10, sol, '#6A6080').rect(x + l + 2, 0, 2, sol, '#9A90AC');
  for (let y = 0; y < sol; y++) for (let xx = x; xx < x + l; xx++) c.point(xx, y, y > sol - 22 ? ton(['#C89A50', '#F0CC7C', '#FFE8A8'], 0.5 + ((Math.floor(xx / 16) + (y > sol - 10 ? 1 : 0)) & 1) * 0.4, xx, y) : ton(['#E8B860', '#FFDC8C', '#FFF0C0'], 0.5 + (xx % 20 < 1 || y % 18 < 1 ? -0.5 : 0.2), xx, y));
  // Le pied de la cuvette.
  c.forme([[166, 60], [218, 60], [208, sol - 12], [222, sol - 3], [162, sol - 3], [176, sol - 12]], '#B8CCD8').forme([[170, 60], [206, 60], [200, sol - 12], [208, sol - 5], [168, sol - 5], [180, sol - 12]], '#F4FAFF');
  return c;
}
/** Le battant, de face. */
export function battantDeNuit(): Calque {
  const { l, bas } = PORTE_WC;
  const c = new Calque(l, bas);
  for (let y = 0; y < bas; y++) for (let x = 0; x < l; x++) c.point(x, y, ton(['#1E3044', '#2C465E', '#3E6078', '#5A8094'], 0.5 + Math.sin(y * 0.06 + hasard(x >> 3, 1431) * 6) * 0.16 + (hasard(x >> 1, y >> 4, 1432) - 0.5) * 0.12, x, y));
  for (const px of [18, 116]) c.rect(px, 34, 78, 66, '#1E3044').rect(px + 2, 36, 74, 62, '#365468').rect(px + 2, 36, 74, 2, '#1A2A3C').rect(px + 2, 96, 74, 2, '#7AA0B0').rect(px + 8, 42, 62, 50, '#46687E').rect(px + 8, 42, 62, 1, '#7AA0B0');
  // Une lune découpée, comme sur les cabanes d'autrefois.
  c.ovale(l / 2, 14, 10, 10, '#FFE498').ovale(l / 2 + 5, 12, 8, 8, '#3E6078');
  c.rect(l - 14, 58, 8, 20, '#8A6A3A').rect(l - 13, 59, 2, 18, '#F0D080').ovale(l - 10, 64, 4, 4, '#F0D080').ovale(l - 11, 63, 1.5, 1.5, '#FFF8DC');
  return c.rect(0, 0, 2, bas, '#7AA0B0').rect(l - 2, 0, 2, bas, '#14202E').rect(0, bas - 3, l, 3, '#14202E');
}
/** Les pieds de Kévin, et son pyjama : `tombe` vaut 0 quand il le porte encore, 1 quand il est sur ses chevilles. Le sol est en y = 172. */
export function piedsDeKevin(tombe: number): Calque {
  const c = new Calque(100, 178);
  for (const cote of [-1, 1]) {
    const x = 50 + cote * 19;
    c.rect(x - 6, 60, 12, 108, '#D89A74').rect(x - 6, 60, 3, 108, '#F4C49C').rect(x + 4, 60, 2, 108, '#A8684A');
    for (let i = 0; i < 9; i++) c.rect(x - 4 + hasard(i, cote + 2, 1441) * 9, 118 + i * 5, 1, 3, '#7A4A38');
    // Des charentaises.
    c.ovale(x + cote * 3, 171, 13, 6, '#7A2E3E').ovale(x + cote * 3, 169, 11, 5, '#B0485A').rect(x - 8 + cote * 2, 164, 14, 4, '#E8D8B0');
    for (let i = 0; i < 4; i++) c.rect(x - 7 + cote * 3 + i * 4, 168 + (i & 1) * 2, 2, 2, '#D87A88');
    // Le pantalon rayé : son bas reste sur les pantoufles, son haut descend, et il se tasse.
    const haut = tombe > 0 ? 100 + tombe * 49 : 0;
    for (let y = Math.round(haut); y < 164; y++) {
      const j = y - haut;
      const large = 10 + tombe * 4 + Math.sin(j * 0.9) * tombe * 2.4;
      for (let i = -large; i <= large; i++) {
        const raie = (((i + Math.sin(j * 0.5) * tombe * 2) % 6) + 6) % 6 < 2.4;
        c.point(x + i, y, raie ? '#3E68B0' : j % 6 === 5 && tombe > 0.5 ? '#8A98B8' : i > large - 4 ? '#A8B4CC' : '#E0E8F8');
      }
    }
  }
  // La veste, tant que la porte n'est pas fermée.
  if (tombe === 0) for (let y = 0; y < 62; y++) for (let x = 16; x < 84; x++) c.point(x, y, y > 58 ? '#8A98B8' : x % 6 < 2 ? '#3E68B0' : x > 76 ? '#A8B4CC' : '#E0E8F8');
  return c;
}
/** Le bas du journal, plus ou moins ouvert. */
export function basDuJournal(ouvert: number): Calque {
  const demi = Math.round(6 + ouvert * 56);
  const c = new Calque(128, 26);
  c.forme([[64 - demi, 0], [64, 0], [64, 24], [64 - demi, 20]], '#F4F0E4').forme([[64, 0], [64 + demi, 0], [64 + demi, 20], [64, 24]], '#DCD6C8').rect(63, 0, 2, 24, '#A8A296');
  for (const cote of [-1, 1]) for (let col = 0; col < 3; col++) for (let j = 0; j < 7; j++) {
    const [a, b] = [(col + 0.14) / 3, (col + 0.86) / 3];
    if (col === 1 && j < 5) c.rect(64 + (cote < 0 ? -b : a) * demi, j * 2, (b - a) * demi, 2, j % 2 ? '#8A8AA0' : '#6A6A84');
    else c.rect(64 + (cote < 0 ? -b : a) * demi, 1 + j * 3, (b - a) * demi * (j === 6 ? 0.5 : 1), 1, '#8A8490');
  }
  return c.contour('#3A3040');
}

// 4. Au fond de la cuvette.
/** Le rond de lumière, tout en haut. */
export const ROND = { x: VUE_LARGEUR / 2, y: 82, r: 78 } as const;
export function fondDePorcelaine(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const { x: cx, y: cy, r } = ROND;
  const murs = ['#F0F8FC', '#CFE4EE', '#A4CADC', '#78A8C4', '#5284A8', '#386488', '#264A6C', '#183454', '#0E2038'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [dx, dy] = [x - cx, (y - cy) * 1.06];
    const d = Math.hypot(dx, dy);
    if (d <= r) continue;
    // La lunette en bois, vue de dessous, puis la porcelaine qui descend vers nous.
    if (d <= r + 13) {
      const veine = Math.sin(d * 1.7 + Math.atan2(dy, dx) * 5) * 0.12;
      c.point(x, y, d < r + 1.6 ? '#FFF0C8' : d > r + 11.4 ? '#2A1610' : ton(['#4A2A1C', '#7A4A2A', '#A86E3E', '#D09A5C'], 0.72 - (d - r) / 22 + veine, x, y));
      continue;
    }
    const p = (d - r - 13) / 146;
    const reflet = Math.max(0, 1 - Math.hypot((x - 70) / 40, (y - 60) / 70)) * 0.3 + (Math.abs(((Math.atan2(dy, dx) * 9) / Math.PI) % 1) < 0.03 ? 0.05 : 0);
    c.point(x, y, ton(murs, 0.06 + p * 0.94 - reflet, x, y));
  }
  // Les trous par où l'eau arrive, sous le bord.
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2 + 0.1;
    c.ovale(cx + Math.cos(a) * (r + 21), cy + (Math.sin(a) * (r + 21)) / 1.06, 2.6, 2, '#264A6C').rect(cx + Math.cos(a) * (r + 21) - 1, cy + (Math.sin(a) * (r + 21)) / 1.06 + 2, 3, 1, '#F0F8FC');
  }
  return c;
}

// 5 et 6. Dans l'eau.
/** La ligne d'eau, au milieu de la cuvette. */
export const EAU_CALME = 128;
export function dansLaCuvette(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const haut = ['#28486A', '#3E6A8E', '#6296B4', '#94C0D4', '#C8E2EC', '#F0F8FC'];
  const bas = ['#0A2038', '#10304E', '#184466', '#225C82', '#2E769E'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const d = Math.hypot((x - 192) / 230, (y - 20) / 190);
    // Tout en haut, le rebord de la lunette, et les trous d'où vient l'eau.
    const bord = Math.hypot((x - 192) / 236, (y + 46) / 74);
    if (bord < 1 && y < 40) c.point(x, y, bord < 0.8 ? '#FFF4D0' : bord < 0.815 ? '#FFFFFF' : bord > 0.985 ? '#2A1610' : ton(['#4A2A1C', '#7A4A2A', '#A86E3E', '#D09A5C'], 1.1 - (bord - 0.8) * 5 + Math.sin(x * 0.2 + y) * 0.1, x, y));
    else if (y < EAU_CALME) c.point(x, y, ton(haut, 1.02 - d * 0.9 + Math.max(0, 1 - Math.abs(x - 74 - y * 0.12) / 12) * 0.2, x, y));
    else c.point(x, y, ton(bas, 0.94 - (y - EAU_CALME) / 100 - Math.abs(x - 192) / 520, x, y));
  }
  for (let i = -5; i <= 5; i++) {
    const x = 192 + i * 38;
    const y = 36 - 22 * (1 - Math.sqrt(1 - (i / 6.2) ** 2));
    c.ovale(x, y, 4, 2.4, '#28486A').rect(x - 2, y + 3, 5, 1, '#F0F8FC');
  }
  return c;
}
/** Le mur des toilettes, le réservoir, et la chaîne qui en pend. */
export function murDuReservoir(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [fx, fy] = [(x + (Math.floor(y / 26) & 1) * 26) % 52, y % 26];
    const lampe = Math.max(0, 1 - Math.hypot((x - 250) / 260, (y - 20) / 220));
    c.point(x, y, ton(['#2A4A50', '#3E6A6C', '#5E9088', '#8CB8A4', '#C4DCC0', '#F4F0D0'], 0.12 + lampe * 0.76 + (fx < 2 || fy < 2 ? -0.18 : fy < 4 ? 0.1 : 0), x, y));
  }
  c.forme([[60, 0], [324, 0], [316, 46], [68, 46]], '#6E8A98').forme([[64, 0], [320, 0], [312, 40], [72, 40]], '#E4EEF2').rect(76, 34, 232, 5, '#B0C6D0').rect(60, 0, 264, 3, '#FFFFFF');
  return c.rect(180, 40, 24, 12, '#6E8A98').rect(183, 40, 18, 9, '#C8B060').rect(183, 40, 18, 2, '#F0E0A0');
}

// 7. L'immeuble en coupe.
/** Où passent les tuyaux, de la cuvette de Kévin à l'embranchement. Puis elle part à droite, et lui tout droit. */
export const COUPE = {
  h: 336, sol: 226,
  commun: [[188, 121], [188, 127], [252, 127], [252, 161], [128, 161], [128, 195], [212, 195], [212, 262]],
  elle: [[212, 262], [262, 268], [330, 270], [470, 272]],
  lui: [[212, 262], [212, 352]],
} as const;
const ETAGE = 34;
export function immeubleEnCoupe(): Calque {
  const c = new Calque(VUE_LARGEUR, COUPE.h);
  degrade(c, ['#0A0E24', '#141A3A', '#222A52'], 0, COUPE.sol);
  for (let i = 0; i < 40; i++) c.point(hasard(i, 1451) * c.l, hasard(i, 1452) * 150, i % 3 ? '#5A66A0' : '#DDE4FF');
  for (let i = 0; i < 6; i++) c.rect(i * 70 - 20, 90 + hasard(i, 1453) * 60, 60, 160, i % 2 ? '#0E1430' : '#121A3A');
  const [x0, x1, y0] = [54, 332, 22];
  // La terre, ses cailloux, et tout ce que la ville a oublié dessous.
  for (let y = COUPE.sol; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, ton(['#120E18', '#1E1822', '#2E242C', '#40323A'], 0.86 - (y - COUPE.sol) / 130 + (hasard(x >> 2, y >> 1, 1454) - 0.5) * 0.5 + Math.sin(x * 0.03 + y * 0.2) * 0.12, x, y));
  c.rect(0, COUPE.sol - 3, c.l, 4, '#5A5C74').rect(0, COUPE.sol - 3, c.l, 1, '#8A8CA4');
  for (let i = 0; i < 26; i++) c.ovale(hasard(i, 1455) * c.l, COUPE.sol + 12 + hasard(i, 1456) * 90, 3 + hasard(i, 1457) * 6, 2 + hasard(i, 1458) * 3, '#4A3E4A').ovale(hasard(i, 1455) * c.l - 1, COUPE.sol + 11 + hasard(i, 1456) * 90, 2, 1, '#6E5E6A');
  // Un terrier : la famille rat dîne.
  c.ovale(82, 288, 44, 24, '#0C0A12').ovale(82, 289, 41, 21, '#5A4030').ovale(82, 284, 30, 14, '#7A5A3A').rect(62, 296, 40, 3, '#3A2A24').rect(68, 299, 3, 7, '#3A2A24').rect(94, 299, 3, 7, '#3A2A24').rect(79, 289, 3, 7, '#F4E8D0').rect(80, 286, 1, 3, '#FFC060');
  for (const [qui, x, r] of [['dame', 38, 1], ['enfant', 58, 0], ['monsieur', 90, -1]] as const) c.coller(reduire(dessinerRatDebout(qui, 0, r), 2), x, 278);
  for (const [x, y] of [[300, 300], [328, 318]] as const) c.rect(x, y, 16, 3, '#D8D0C0').ovale(x, y + 1, 2.4, 2.6, '#D8D0C0').ovale(x + 16, y + 1, 2.4, 2.6, '#D8D0C0');
  // Le toit, puis cinq étages. Tout le monde dort, sauf un.
  c.forme([[x0 - 6, y0], [x0 + 12, y0 - 16], [x1 - 12, y0 - 16], [x1 + 6, y0]], '#34405E').rect(x0 + 12, y0 - 16, x1 - x0 - 24, 1, '#7C8CB0').rect(x0 + 24, y0 - 24, 10, 12, '#5A3A38').rect(x1 - 50, y0 - 22, 10, 10, '#5A3A38');
  c.rect(x0 - 5, y0, x1 - x0 + 10, COUPE.sol - y0, '#0C101E').rect(x0 - 4, y0, x1 - x0 + 8, COUPE.sol - y0, '#4A4A62').rect(x0 - 4, y0, 1, COUPE.sol - y0, '#8A8CA4');
  const PAPIERS = ['#2A3050', '#30304E', '#2C3A4E', '#342E4E', '#28344A'];
  for (let k = 0; k < 5; k++) {
    const y = y0 + 3 + k * ETAGE;
    for (const [i, [a, b]] of ([[x0, 160], [164, 214], [218, x1]] as const).entries()) {
      const chezKevin = k === 2 && i === 1;
      c.rect(a, y, b - a, ETAGE - 5, chezKevin ? '#FFDC8C' : PAPIERS[(k + i) % 5]!);
      for (let x = a; x < b; x += 6) c.rect(x, y, 2, ETAGE - 5, chezKevin ? '#FFE8A8' : PAPIERS[(k + i + 1) % 5]!);
      c.rect(a, y + ETAGE - 7, b - a, 2, chezKevin ? '#C89A50' : '#1A1E34');
      if (i === 1 && !chezKevin) cuvetteEnCoupe(c, 182, y + ETAGE - 7, true);
    }
  }
  const sol = (k: number): number => y0 + 3 + k * ETAGE + ETAGE - 7;
  const nuit = (d: Calque): Calque => eteindre(d, '#2A3252', 0.42);
  // Des lits, un aquarium, un piano, un chat, une télé restée allumée.
  for (const [x, k, teinte] of [[70, 0, '#5A6A9A'], [262, 1, '#7A5A8A'], [66, 3, '#4A7A7A'], [268, 4, '#8A5A6A']] as const) lit(c, x, sol(k), teinte);
  c.coller(nuit(reduire(dessinerPersonne('voisine', 0, -1), 2)), 236, sol(0) - 31).rect(278, sol(0) - 16, 30, 16, '#1E1A30').rect(278, sol(0) - 17, 30, 2, '#6A6488').rect(276, sol(0) - 10, 34, 2, '#C8C8D8');
  c.rect(74, sol(1) - 14, 34, 14, '#1E2A44').rect(76, sol(1) - 12, 30, 11, '#2E8AA0').rect(76, sol(1) - 12, 30, 1, '#A8F0F0').ovale(88, sol(1) - 7, 3, 2, '#FF9A4A').ovale(100, sol(1) - 5, 2, 1.4, '#FFD84A');
  c.coller(nuit(reduire(dessinerPersonne('gourmand', 0, 1), 2)), 116, sol(1) - 31);
  c.rect(238, sol(2) - 20, 22, 20, '#1E2438').rect(238, sol(2) - 20, 22, 1, '#6A7898').rect(290, sol(2) - 14, 24, 14, '#3A2E4A').rect(288, sol(2) - 18, 6, 18, '#4A3A5E').coller(nuit(reduire(dessinerBete('chat', 0, -1), 2)), 262, sol(2) - 16);
  c.rect(74, sol(2) - 16, 30, 3, '#5A4A4A').rect(76, sol(2) - 13, 2, 13, '#5A4A4A').rect(100, sol(2) - 13, 2, 13, '#5A4A4A').ovale(88, sol(2) - 19, 6, 3, '#8A98A8').rect(116, sol(2) - 24, 20, 24, '#2A3A4A').rect(118, sol(2) - 22, 16, 9, '#46607A').rect(118, sol(2) - 11, 16, 9, '#46607A');
  c.coller(nuit(reduire(dessinerPersonne('régime', 1, 1), 2)), 236, sol(3) - 31).rect(284, sol(3) - 26, 26, 26, '#8AA8B8').rect(286, sol(3) - 24, 22, 12, '#F4FAD0').rect(286, sol(3) - 10, 22, 8, '#A8C0C8').rect(290, sol(3) - 18, 6, 6, '#D87A5A').rect(300, sol(3) - 17, 5, 5, '#6AA86A');
  c.rect(70, sol(4) - 18, 26, 16, '#1A1E30').rect(72, sol(4) - 16, 22, 12, '#7AB0D8').rect(76, sol(4) - 13, 9, 5, '#D8F0FF').coller(nuit(reduire(dessinerPersonne('cuisinière', 0, -1), 2)), 112, sol(4) - 31);
  // La cave, et un peu de charbon.
  c.rect(x0, sol(4) + 5, x1 - x0, COUPE.sol - sol(4) - 8, '#1A1A2A').rect(66, COUPE.sol - 14, 40, 11, '#0E0C16').rect(270, COUPE.sol - 17, 12, 14, '#5A3A4A').rect(286, COUPE.sol - 17, 12, 14, '#5A3A4A').rect(278, COUPE.sol - 26, 12, 10, '#6A4656');
  // Kévin lit. Le monde peut attendre.
  cuvetteEnCoupe(c, 182, sol(2), false);
  c.rect(184, sol(2) - 15, 9, 8, '#8AA8D8').rect(184, sol(2) - 15, 2, 8, '#3E68B0').rect(188, sol(2) - 15, 2, 8, '#3E68B0').rect(192, sol(2) - 8, 9, 4, '#E8B88C').rect(198, sol(2) - 5, 3, 3, '#E8B88C').rect(196, sol(2) - 3, 6, 3, '#3E68B0').ovale(188, sol(2) - 19, 4, 4, '#E8B88C').rect(184, sol(2) - 24, 8, 3, '#3E68B0').rect(195, sol(2) - 20, 11, 11, '#F4F0E4').rect(197, sol(2) - 18, 7, 1, '#8A8490').rect(197, sol(2) - 15, 7, 1, '#8A8490').rect(197, sol(2) - 12, 5, 1, '#8A8490').rect(200, sol(2) - 20, 1, 11, '#A8A296');
  // Les tuyaux, ouverts comme le reste.
  for (const e of [9, 7, 4]) for (const chemin of [COUPE.commun, COUPE.elle, COUPE.lui]) for (let i = 1; i < chemin.length; i++) {
    const [[ax, ay], [bx, by]] = [chemin[i - 1]!, chemin[i]!];
    c.trait(ax - e / 2, ay - e / 2, bx - e / 2, by - e / 2, e === 9 ? '#080C18' : e === 7 ? '#A8BCCC' : '#1C4E78', e);
  }
  for (const [x, y] of [[252, 144], [128, 178], [212, 226], [212, 246]] as const) c.rect(x - 6, y - 2, 11, 4, '#7A4A44').rect(x - 6, y - 2, 11, 1, '#C08468');
  return c;
}
function lit(c: Calque, x: number, y: number, teinte: string): void {
  c.rect(x, y - 16, 3, 16, '#4A3A44').rect(x + 44, y - 11, 3, 11, '#4A3A44').rect(x + 3, y - 8, 41, 5, '#C8C8D8').ovale(x + 28, y - 9, 15, 5, teinte).rect(x + 13, y - 9, 31, 5, teinte).ovale(x + 9, y - 11, 5, 4, '#C8A898').rect(x + 4, y - 9, 9, 3, '#E8E8F0').forme([[x + 5, y - 13], [x + 12, y - 15], [x + 2, y - 20]], '#8A5A8E');
}
function cuvetteEnCoupe(c: Calque, x: number, y: number, nuit: boolean): void {
  const [blanc, gris] = nuit ? ['#6A7A98', '#48566E'] : ['#FFFFFF', '#B8CCD8'];
  c.rect(x - 8, y - 24, 9, 9, blanc!).rect(x - 8, y - 16, 9, 1, gris!).rect(x - 4, y - 15, 2, 8, gris!).forme([[x - 4, y - 7], [x + 14, y - 7], [x + 10, y - 2], [x + 2, y - 2]], blanc!).rect(x + 2, y - 2, 8, 2, gris!).rect(x - 5, y - 8, 20, 1, gris!);
}
