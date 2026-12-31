// Les plans de l'ouverture de la station : la coque peinte, les hublots de l'équipage, Kévin attaché, les boutons, la salle noire.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, hasard } from './calque';
import { graver, noteCollante, pancarte } from './enseignes';
import { hublot } from './fonds-station';
import { piedsDeKevin, ton } from './plans-egouts';
import { ecrire, largeurTexte } from './police';

type Point = readonly [number, number];
type Etoffe = readonly [sombre: string, moyen: string, clair: string];
const ENCRE = '#17131E';
const METAL = ['#0E1330', '#232C56', '#46527E', '#7C89AE', '#B4BED6', '#E6EBF6', '#FFFFFF'];
const CHAUD = ['#190F1E', '#33202C', '#5C3834', '#8E5C40', '#C08650', '#EEB870'];

/** Une bande entre deux points. `teinte` reçoit la place en travers (de -1 à 1), la place en long, en px, et la lumière. */
function bande(c: Calque, [x1, y1]: Point, [x2, y2]: Point, e: number, teinte: (travers: number, long: number, lumiere: number) => string): void {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const long = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / long, dy / long];
  for (let y = Math.floor(Math.min(y1, y2) - e); y <= Math.max(y1, y2) + e; y++) for (let x = Math.floor(Math.min(x1, x2) - e); x <= Math.max(x1, x2) + e; x++) {
    const s = Math.max(0, Math.min(long, (x - x1) * ux + (y - y1) * uy));
    const [ex, ey] = [x - x1 - ux * s, y - y1 - uy * s];
    const d = Math.hypot(ex, ey);
    if (d > e) continue;
    c.point(x, y, teinte(((x - x1) * uy - (y - y1) * ux) / e, s, (-ex * 0.5 - ey * 0.75) / e));
  }
}
const uni = ([sombre, moyen, clair]: Etoffe) => (_: number, __: number, lumiere: number): string => (lumiere > 0.34 ? clair : lumiere < -0.34 ? sombre : moyen);
/** Le pyjama de Kévin : des raies dans le sens du bras ou de la jambe. */
const raies = (e: number) => (travers: number, _: number, lumiere: number): string => {
  const raie = Math.floor((travers + 1) * e * 0.34) % 2 === 0;
  return raie ? (lumiere < -0.4 ? '#24407A' : '#3E68B0') : lumiere < -0.4 ? '#8A98B8' : '#E0E8F8';
};
/** Un bras, une jambe : des bandes bout à bout. */
function membre(c: Calque, points: readonly Point[], e: number, teinte: ReturnType<typeof uni>): void {
  for (let i = 1; i < points.length; i++) bande(c, points[i - 1]!, points[i]!, e, teinte);
}

const PEAUX: Record<'claire' | 'mate' | 'brune', Etoffe> = {
  claire: ['#A8684A', '#D89A74', '#F4C49C'],
  mate: ['#7E4A36', '#AC7252', '#D09A72'],
  brune: ['#4A2A28', '#6E4438', '#96644C'],
};

/** Une tête, de trois quarts ou de face. `regard` : 1 à droite, 0 de face. */
function tete(c: Calque, x: number, y: number, [ombre, peau, clair]: Etoffe, cheveux: string, coupe: 'afro' | 'court' | 'queue' | 'chignon', mine: 'peine' | 'faim' | 'attente' | 'panique', regard: -1 | 0 | 1): void {
  const cote = regard || 1;
  if (coupe === 'afro') c.ovale(x - cote, y - 3, 15, 14, cheveux);
  if (coupe === 'queue') c.ovale(x - cote * 14, y - 4, 5, 4, cheveux).ovale(x - cote * 19, y - 1, 4, 3, cheveux);
  if (coupe === 'chignon') c.ovale(x - cote * 6, y - 14, 5, 5, cheveux);
  c.ovale(x, y, 10.5, 12, ombre).ovale(x + cote, y - 1, 9.5, 11, peau).ovale(x + cote * 3, y - 4, 5, 5, clair).ovale(x - cote * 8, y + 1, 2.6, 3.4, ombre);
  if (coupe === 'afro') c.ovale(x, y - 11, 11, 5, cheveux);
  else c.ovale(x - cote, y - 9, 11, 5.4, cheveux).rect(x - cote * 10 - (cote > 0 ? 0 : 4), y - 8, 4, 9, cheveux);
  const [ox, dy] = [regard * 3, mine === 'peine' ? -1 : 0];
  for (const p of [-1, 1]) {
    const ex = x + ox + p * 4;
    if (mine === 'peine') c.trait(ex - 2, y - 2, ex + 2, y - 1, ENCRE).trait(ex - 2, y, ex + 2, y - 1, ENCRE);
    else c.ovale(ex, y - 1, 2.8, mine === 'panique' ? 3.4 : 2.6, '#FBF7EE').rect(ex - 1 + regard, y - 2, 2, 3, ENCRE);
    // Les sourcils font tout le travail.
    c.trait(ex - 3, y - 6 + dy + (p > 0 ? -1 : 1) * (mine === 'panique' || mine === 'attente' ? -1 : 1), ex + 3, y - 6 + dy + (p > 0 ? 1 : -1) * (mine === 'panique' || mine === 'attente' ? -1 : 1), cheveux, 2);
  }
  c.ovale(x + ox + cote * 1.5, y + 3, 2.4, 2, ombre).point(x + ox + cote, y + 2, clair);
  const bx = x + ox;
  if (mine === 'faim') c.ovale(bx + 1, y + 7.5, 4.4, 3.6, '#4A1420').rect(bx - 2, y + 4, 6, 2, '#FFFFFF').ovale(bx + 1, y + 9, 2.6, 1.6, '#E0707A');
  else if (mine === 'peine') c.rect(bx - 4, y + 6, 8, 3, '#FFFFFF').rect(bx - 4, y + 7, 8, 1, '#8A7A80').rect(bx - 1, y + 6, 1, 3, '#8A7A80');
  else c.trait(bx - 3, y + 8, bx, y + 7, '#5A1C2C').trait(bx, y + 7, bx + 3, y + 8, '#5A1C2C');
}

const retourner = (c: Calque): Calque => {
  const r = new Calque(c.l, c.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) r.pixels[(c.h - 1 - y) * c.l + x] = c.pixels[y * c.l + x]!;
  return r;
};

// 1. L'orbite.
/** Le flanc de la station, 700 px de long, avec son nom. `hublot` : celui où la caméra plonge. */
export const FLANC = { l: 700, h: 196, hublot: [556, 104, 19], nom: 356 } as const;
export function flancPeint(titre: string, phrase: string): Calque {
  const c = new Calque(FLANC.l, FLANC.h);
  // Derrière : la poutre, et les panneaux solaires qui dépassent en haut et en bas.
  for (const [x, y] of [[176, 2], [318, 2], [460, 2], [176, 158], [318, 158], [460, 158]] as const) {
    c.rect(x, y, 132, 36, '#C8A85A').rect(x + 1, y + 1, 130, 34, '#16265C');
    for (let i = 2; i < 126; i += 13) for (let j = 2; j < 30; j += 11) c.rect(x + i, y + j, 12, 10, hasard(i, j, x + y) > 0.7 ? '#3A5EB4' : '#264490').rect(x + i, y + j, 12, 1, '#5C86D8').trait(x + i + 2, y + j + 8, x + i + 6, y + j + 2, '#3A5EB4');
    c.rect(x + 63, y - 2, 5, 40, '#8E7638').rect(x + 63, y - 2, 1, 40, '#F0D890');
  }
  /** Un module couché. Le jour vient d'en haut, la Terre renvoie un peu de bleu d'en bas. */
  const module = (x: number, y: number, l: number, h: number, sombre = 0, raies = true): void => {
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
      const p = j / (h - 1);
      const plaque = hasard(Math.floor((i + x) / 47), Math.floor(p * 4), 1501) * 0.09;
      const jour = p < 0.2 ? 0.82 + p * 0.8 : 1.02 - (p - 0.2) * 1.16;
      const joint = raies && (((i + x) % 47 === 0) || j === Math.floor(h * 0.27) || j === Math.floor(h * 0.77));
      c.point(x + i, y + j, p > 0.93 ? ton(['#12204E', '#2C5CA8', '#6FA8E4'], (p - 0.93) * 14, x + i, y + j) : ton(METAL, Math.max(0.05, jour - plaque - sombre - (joint ? 0.22 : 0)), x + i, y + j));
    }
    if (raies) for (let i = 8; i < l; i += 12) for (const j of [3, Math.floor(h * 0.27) + 3, Math.floor(h * 0.77) + 3]) c.rect(x + i, y + j, 2, 2, '#5A6690').point(x + i, y + j, '#F2F6FF');
  };
  // Le nez, son collier d'amarrage, et une couverture dorée froissée.
  module(18, 78, 20, 52, 0.25, false), module(38, 66, 14, 76, 0.1, false);
  for (let x = 52; x < 96; x++) for (let y = 58; y < 150; y++) {
    const p = (y - 58) / 92;
    const pli = hasard(x >> 2, y >> 2, 1502) * 0.34 + hasard((x + y) >> 3, y >> 3, 1503) * 0.24;
    c.point(x, y, ton(['#3A2408', '#7A5212', '#B8842A', '#E8BC50', '#FFEEB0'], 1.02 - Math.abs(p - 0.22) * 1.05 - pli + 0.12, x, y));
  }
  module(96, 38, 500, 122);
  module(596, 60, 28, 78, 0.12, false), module(624, 72, 76, 56, 0.3);
  // La livrée : une bande orange, une bande bleue. Un peu passées.
  for (const [y, h, teintes] of [[56, 5, ['#8A4210', '#E88830']], [63, 2, ['#16306E', '#3E68C0']], [146, 5, ['#4A2008', '#9A5418']]] as const) for (let i = 100; i < 592; i++) for (let j = 0; j < h; j++) if (hasard(i, j, y) > 0.06) c.point(i, y + j, teintes[hasard(i >> 1, j, y + 1) > 0.18 ? 1 : 0]);
  // Le nom, en grand, à la peinture. Il a pris des petits cailloux.
  const E = 5;
  const petit = new Calque(largeurTexte(titre), 11);
  ecrire(petit, titre, 0, 0, '#FFFFFF');
  // Des lettres grasses : chaque carré déborde de deux px sur son voisin.
  const [nx, ny] = [FLANC.nom - Math.round((petit.l * E) / 2), 70];
  const gros = new Calque(petit.l * E + 3, petit.h * E + 3);
  for (let y = 0; y < petit.h; y++) for (let x = 0; x < petit.l; x++) if (petit.lire(x, y)) gros.rect(x * E, y * E, E + 2, E + 2, '#FFFFFF');
  for (const passe of [0, 1]) for (let y = 0; y < gros.h; y++) for (let x = 0; x < gros.l; x++) {
    if (!gros.lire(x, y) || (passe && hasard((nx + x) >> 1, (ny + y) >> 1, 1504) < 0.03)) continue;
    if (passe) c.point(nx + x, ny + y, ton(['#0C1438', '#1C2C66', '#34509C'], 1 - y / 46, nx + x, ny + y));
    else c.point(nx + x + 1, ny + y + 1, '#F2F6FF');
  }
  const mots = graver(phrase, 320, '#FFF3D0', '#141E4C');
  c.coller(mots, FLANC.nom - mots.l / 2, 121);
  // Deux hublots allumés, une main courante, et une rustine au ruban adhésif.
  for (const [x, y, r] of [FLANC.hublot, [140, 104, 15]] as const) {
    hublot(c, x, y, r, ['#2C365E', '#9CA8CC', '#FFFFFF']);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < (r - 0.4) ** 2) c.point(x + i, y + j, ton(['#C07A34', '#F0B860', '#FFE8AC', '#FFF8DC'], 1.05 - Math.hypot(i + r * 0.3, j + r * 0.4) / (r * 1.5), x + i, y + j));
  }
  // Quelqu'un regarde dehors : une épaule, une tête.
  c.ovale(143, 108, 5, 6, '#5C3834').rect(135, 113, 16, 5, '#5C3834');
  for (const x of [220, 440]) c.rect(x, 51, 46, 2, '#F2C230').rect(x, 53, 46, 1, '#7A5212').rect(x + 2, 53, 2, 3, '#7A5212').rect(x + 42, 53, 2, 3, '#7A5212');
  for (const [dx, dy] of [[0, 0], [9, 3]] as const) c.rect(176 + dx, 84 + dy, 17, 6, '#A8A294').rect(176 + dx, 84 + dy, 17, 1, '#D8D4C4').trait(179 + dx, 89 + dy, 190 + dx, 85 + dy, '#7E7A70');
  for (let i = 0; i < 46; i++) c.rect(100 + hasard(i, 1505) * 490, 42 + hasard(i, 1506) * 104, 1 + (i % 2), 1, '#46527E');
  return c.contour('#04060F');
}

/** Sur l'affiche : le flanc droit de l'image, un module debout, trois hublots percés, un panneau solaire à gauche. */
export const TOUR = { x: 276, y: 82, module: 44, r: 15, hublots: [[78, 34], [78, 76], [78, 118]] } as const;
export function tourDeLAffiche(): Calque {
  const c = new Calque(VUE_LARGEUR - TOUR.x, VUE_HAUTEUR - TOUR.y + 6);
  // Le panneau solaire et son mât, à l'ombre du module.
  c.rect(8, 40, 40, 4, '#46527E').rect(8, 40, 40, 1, '#B4BED6');
  for (const y of [23, 44]) {
    c.rect(2, y, 40, 17, '#C8A85A').rect(3, y + 1, 38, 15, '#16265C');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) c.rect(4 + i * 9, y + 2 + j * 7, 8, 6, hasard(i, j, y) > 0.6 ? '#3A5EB4' : '#264490').rect(4 + i * 9, y + 2 + j * 7, 8, 1, '#5C86D8');
  }
  const [x0, l] = [TOUR.module, c.l - TOUR.module + 14];
  for (let y = 10; y < c.h; y++) for (let x = x0; x < c.l; x++) {
    const p = (x - x0) / l;
    if (y < 14 && (x < x0 + (14 - y))) continue;
    const joint = (y - 13) % 42 === 0 || x === x0 + 20;
    const jour = p < 0.06 ? 0.55 : p < 0.3 ? 0.82 + p * 0.5 : 1.05 - (p - 0.3) * 1.05;
    c.point(x, y, ton(METAL, jour - (joint ? 0.24 : 0) - hasard(Math.floor((y - 13) / 42), x > x0 + 20 ? 1 : 0, 1591) * 0.1, x, y));
  }
  // La bande orange, les rivets, la rampe où l'on accroche sa sangle.
  c.rect(x0 + 4, 14, 3, c.h, '#E88830').rect(x0 + 8, 14, 1, c.h, '#3E68C0');
  for (let y = 18; y < c.h; y += 14) c.rect(x0 + 12, y, 2, 2, '#46527E').point(x0 + 12, y, '#FFFFFF');
  c.rect(x0 - 3, 96, 3, 26, '#D8A02C').rect(x0 - 3, 96, 1, 26, '#FFE498').rect(x0 - 1, 98, 3, 2, '#7A5212').rect(x0 - 1, 118, 3, 2, '#7A5212');
  // Une antenne, avec sa petite lampe.
  c.rect(x0 + 34, 0, 1, 11, '#B4BED6').rect(x0 + 30, 4, 9, 1, '#B4BED6').point(x0 + 34, 0, '#FF5A4A');
  c.contour('#04060F');
  for (const [hx, hy] of TOUR.hublots) {
    const { r } = TOUR;
    c.ovale(hx, hy, r + 5, r + 5, '#2C365E').ovale(hx, hy, r + 4, r + 4, '#9CA8CC').ovale(hx - 1, hy - 1, r + 2, r + 2, '#F2F6FF').ovale(hx, hy, r + 1, r + 1, '#2A1C24').ovale(hx, hy, r, r, 0);
  }
  return c;
}
/** Une brosse à dents, qui a pris son indépendance. */
export const brosseEnOrbite = (): Calque => {
  const c = new Calque(26, 9).rect(1, 5, 23, 3, '#3E9AD0').rect(1, 5, 23, 1, '#A8E0FF');
  for (let x = 16; x < 23; x += 2) c.rect(x, 1, 2, 4, x % 4 ? '#FFFFFF' : '#C8E4F4');
  return c.contour('#101A3A');
};

// 2. L'équipage, vu du dehors.
/** La coque collée au nez : deux hublots ronds, puis une baie. Les trous laissent voir l'intérieur, peint à part. */
export const COQUE = { l: 760, ronds: [[192, 104], [384, 104]], r: 60, baie: { x: 500, y: 34, l: 236, h: 140 } } as const;
export function coqueDeNuit(): Calque {
  const c = new Calque(COQUE.l, VUE_HAUTEUR);
  const { ronds, r, baie } = COQUE;
  const horsBaie = (x: number, y: number): number => Math.hypot(Math.max(baie.x + 14 - x, 0, x - baie.x - baie.l + 14), Math.max(baie.y + 14 - y, 0, y - baie.y - baie.h + 14)) - 14;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const loin = Math.min(...ronds.map(([rx, ry]) => Math.hypot(x - rx, y - ry) - r), horsBaie(x, y));
    if (loin <= 0) continue;
    const [px, py] = [Math.floor((x + (y > 108 ? 40 : 0)) / 96), y > 108 ? 1 : 0];
    const [jx, jy] = [(x + (y > 108 ? 40 : 0)) % 96, y % 108];
    const joint = jx < 2 || jy < 2;
    const lueur = Math.max(0, 1 - loin / 26);
    const v = 0.5 - y / 520 + (hasard(px, py, 1511) - 0.5) * 0.1 + (hasard(x >> 2, y, 1512) - 0.5) * 0.04 - (joint ? 0.24 : jx === 2 || jy === 2 ? -0.14 : 0);
    // Le bord du hublot : un anneau de métal, puis la lumière jaune qui bave sur la tôle.
    if (loin < 3) c.point(x, y, '#2A1C24');
    else if (loin < 10) c.point(x, y, ton(METAL, 0.56 - (y - 104) / 190 - Math.abs(loin - 6) * 0.05, x, y));
    else if (loin < 11.5) c.point(x, y, '#141A36');
    else c.point(x, y, lueur > 0 && ton(['0', '1'], lueur * 0.85, x, y) === '1' ? ton(['#5C4A5C', '#A07A68', '#D8AC80'], v + 0.1, x, y) : ton(METAL, v, x, y));
  }
  // Les rivets, deux mains courantes, des câbles, et l'usure du ciel.
  for (const [rx, ry] of ronds) for (let k = 0; k < 16; k++) c.rect(rx + Math.cos(k * 0.3927) * (r + 6) - 1, ry + Math.sin(k * 0.3927) * (r + 6) - 1, 2, 2, '#232C56');
  for (let x = 6; x < c.l; x += 24) for (const y of [6, 102, 114, 208]) if (c.lire(x, y) !== 0) c.rect(x, y, 2, 2, '#2E3864').point(x, y, '#C8D2EA');
  for (const [x, y, l] of [[268, 24, 46], [262, 190, 60], [20, 188, 74]] as const) c.rect(x, y + 3, l, 2, '#141A36').rect(x, y, l, 3, '#D8A02C').rect(x, y, l, 1, '#FFE498').rect(x + 2, y + 3, 3, 4, '#7A5212').rect(x + l - 5, y + 3, 3, 4, '#7A5212');
  for (let x = 0; x < c.l; x++) for (const [y0, teinte, clair] of [[198, '#141A36', '#46527E'], [202, '#7A2A1C', '#C85A3A']] as const) { const y = y0 + Math.sin(x * 0.03 + y0) * 3; c.rect(x, y, 1, 3, teinte).point(x, y, clair); }
  for (const x of [70, 180, 292, 420, 560, 690]) c.rect(x, 192, 5, 18, '#9CA8CC').rect(x, 192, 1, 18, '#F2F6FF').rect(x + 4, 192, 1, 18, '#232C56');
  // Une trappe avec sa flèche, une pastille orange, une rustine.
  c.rect(276, 64, 30, 40, '#141A36').rect(277, 65, 28, 38, '#5E6A94').rect(277, 65, 28, 1, '#C8D2EA').rect(281, 78, 20, 12, '#232C56').forme([[284, 82], [292, 82], [292, 79], [298, 84], [292, 89], [292, 86], [284, 86]], '#F2C230').rect(298, 96, 4, 4, '#F08A2A');
  for (let i = 0; i < 70; i++) { const [x, y] = [hasard(i, 1513) * c.l, hasard(i, 1514) * c.h]; if (c.lire(Math.round(x), Math.round(y)) !== 0) c.rect(x, y, 1 + (i % 3 === 0 ? 1 : 0), 1, i % 4 ? '#232C56' : '#C8D2EA'); }
  return c;
}

/** Une pièce chaude, lampe en haut. */
function piece(l: number, h: number, lampe: Point, force = 1): Calque {
  const c = new Calque(l, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const joint = x % 34 === 0 || y % 40 === 0;
    c.point(x, y, ton(CHAUD, force * (0.78 - Math.hypot((x - lampe[0]) / l, (y - lampe[1]) / h) * 0.62) + (hasard(Math.floor(x / 34), Math.floor(y / 40), 1521) - 0.5) * 0.08 - (joint ? 0.12 : 0), x, y));
  }
  return c;
}
const casier = (c: Calque, x: number, y: number, l: number, h: number, teinte: string, clair: string): Calque => c.rect(x, y, l, h, ENCRE).rect(x + 1, y + 1, l - 2, h - 2, teinte).rect(x + 1, y + 1, l - 2, 1, clair).rect(x + 1, y + 1, 1, h - 2, clair).rect(x + l / 2 - 4, y + h / 2, 8, 2, clair);

/** Le premier hublot : la salle de sport. Le tapis est au plafond, et personne ne trouve ça bizarre. */
export function salleDeSport(): Calque {
  const c = piece(124, 124, [30, 96]);
  casier(c, 4, 58, 26, 34, '#5E4A5E', '#9A7E92'), casier(c, 4, 94, 26, 30, '#4A5A72', '#8296AE'), casier(c, 94, 66, 28, 26, '#6A4A3E', '#B08468'), casier(c, 94, 94, 28, 30, '#5E4A5E', '#9A7E92');
  c.rect(38, 104, 44, 18, ENCRE).rect(39, 105, 42, 16, '#1E3A3E');
  // Son cœur, sur l'écran. Il tient, mais il se plaint.
  for (let x = 0; x < 40; x++) { const y = 113 - (x % 14 === 6 ? 6 : x % 14 === 7 ? -4 : 0); c.rect(40 + x, y, 1, x % 14 === 6 || x % 14 === 7 ? 4 : 1, '#6AE0A8'); }
  return c;
}
/** Le tapis roulant, vissé à l'envers. Le coureur est peint par-dessus. */
export function tapis(vue: number): Calque {
  const c = new Calque(110, 22).rect(2, 6, 106, 14, ENCRE).rect(3, 7, 104, 12, '#4A4458').rect(3, 7, 104, 2, '#8A809A').rect(6, 16, 98, 4, '#241E2E');
  for (let x = 6 + ((vue * 4) % 12); x < 102; x += 12) c.rect(x, 17, 5, 2, '#6A6078');
  for (const x of [8, 100]) c.ovale(x, 18, 5, 4, '#8A809A').ovale(x, 18, 2.5, 2, ENCRE);
  return c.rect(48, 0, 14, 7, '#6A6078').rect(52, 2, 6, 2, '#F08A2A');
}
/** Il court la tête en bas, sanglé par les hanches. `vue` : de 0 à 3. */
export function coureur(vue: number): Calque {
  const c = new Calque(104, 112);
  const [peau, tissu, fonce] = [PEAUX.claire, ['#8A3A2A', '#C85A3A', '#F08A5A'] as Etoffe, ['#2A2E4A', '#46507A', '#6A78A8'] as Etoffe];
  const [hanche, epaule]: [Point, Point] = [[46, 62], [54, 36]];
  const devant = vue < 2;
  const poses: readonly (readonly Point[])[] = vue % 2 === 0 ? [[[64, 74], [58, 95], [68, 97]], [[42, 82], [20, 86], [17, 95]]] : [[[56, 80], [50, 102], [61, 103]], [[55, 76], [36, 86], [31, 95]]];
  const jambe = (i: number, e: Etoffe): void => { const [genou, cheville, bout] = poses[i]!; membre(c, [hanche, genou!], 7.5, uni(e)); membre(c, [genou!, cheville!], 5, uni(peau)); membre(c, [cheville!, bout!], 4, uni(['#A8A0B4', '#E8E4F0', '#FFFFFF'])); };
  const bras = (i: number): void => { const [coude, main]: readonly Point[] = (i === 0) === (vue % 2 === 0) ? [[72, 48], [78, 34]] : [[40, 50], [46, 60]]; membre(c, [epaule, coude!], 4.6, uni(tissu)); membre(c, [coude!, main!], 3.6, uni(peau)); };
  bras(devant ? 0 : 1), jambe(devant ? 1 : 0, ['#1E2238', '#343C5E', '#46507A']);
  membre(c, [hanche, epaule], 11.5, uni(tissu));
  c.rect(35, 58, 24, 5, '#F2C230').rect(35, 58, 24, 1, '#FFE498');
  jambe(devant ? 0 : 1, fonce);
  tete(c, 61, 18, peau, '#6A3A24', 'court', 'peine', 1);
  c.rect(51, 9, 21, 4, '#F4F0E4').rect(51, 12, 21, 1, '#C8C0B0');
  bras(devant ? 1 : 0);
  return retourner(c.contour(ENCRE));
}

/** Le deuxième hublot : la cuisine. */
export function cuisineDeNuit(): Calque {
  const c = piece(124, 124, [84, 6]);
  for (const [x, t, k] of [[4, '#5C4A3A', '#A88A64'], [34, '#4A5A72', '#8296AE'], [64, '#5E4A5E', '#9A7E92'], [94, '#6A4A3E', '#B08468']] as const) casier(c, x, 4, 28, 24, t, k);
  c.rect(0, 100, 124, 24, '#2A1C24').rect(0, 100, 124, 2, '#C08650').rect(0, 102, 124, 1, '#5C3834');
  // La casserole est restée sanglée. Les pâtes, non.
  c.ovale(28, 98, 15, 5, ENCRE).rect(13, 88, 30, 10, ENCRE).rect(14, 88, 28, 9, '#7C89AE').rect(14, 88, 28, 2, '#B4BED6').ovale(28, 88, 14, 4, '#232C56').ovale(28, 88, 12, 3, '#E8C060').rect(43, 90, 12, 3, '#46527E');
  c.rect(8, 95, 40, 3, '#F08A2A').rect(8, 95, 40, 1, '#FFC46A');
  return c;
}
/** Il nage vers sa nouille, bouche ouverte. `vue` : 0 ou 1. */
export function chasseurDeNouille(vue: number): Calque {
  const c = new Calque(120, 72);
  const [peau, tissu] = [PEAUX.brune, ['#2E5A66', '#4A8A92', '#7EC0BC'] as Etoffe];
  const v = vue % 2 ? 1 : -1;
  const [hanche, epaule]: [Point, Point] = [[38, 40], [66, 36]];
  membre(c, [epaule, [84, 48], [98, 50 - v * 2]], 4.4, uni(tissu)), c.ovale(100, 50 - v * 2, 4, 3.4, peau[1]);
  membre(c, [hanche, [20, 38 + v * 6], [6, 32 + v * 12]], 6.4, uni(['#1E2238', '#343C5E', '#46507A']));
  membre(c, [hanche, epaule], 11, uni(tissu));
  membre(c, [hanche, [20, 44 - v * 6], [6, 46 - v * 12]], 6.4, uni(['#2A2E4A', '#46507A', '#6A78A8']));
  for (const y of [32 + v * 12, 46 - v * 12]) c.ovale(5, y, 4, 5, '#E8E4F0');
  c.rect(36, 31, 4, 19, '#D8B048');
  // Sa serviette vole derrière lui. Il a gardé ses manières.
  c.forme([[70, 40], [58, 52], [44, 58 + v * 2], [56, 44]], '#F4ECE0').trait(66, 44, 50, 55 + v * 2, '#D06A5A');
  tete(c, 82, 28, peau, '#1C1420', 'court', 'faim', 1);
  membre(c, [epaule, [84, 20], [98, 14 + v]], 4.4, uni(tissu)), c.ovale(100, 14 + v, 3.8, 3.4, peau[2]);
  c.trait(101, 14 + v, 112, 9 + v, '#C8D0E4', 2);
  for (const k of [-3, 0, 3]) c.trait(111, 9 + v + k, 117, 6 + v + k, '#F2F6FF');
  return c.contour(ENCRE);
}
/** Kévin en apesanteur, de dos : bonnet, pyjama, journal. Il cherche. `vue` : 0 ou 1. */
export function kevinFlotte(vue: number): Calque {
  const c = new Calque(92, 118);
  const v = vue % 2 ? 1 : -1;
  for (const [genou, pied] of [[[36, 84], [28 - v * 2, 104]], [[54, 82], [62, 102 + v * 2]]] as const) membre(c, [[45, 64], genou, pied], 7.5, raies(7.5)), c.ovale(pied[0], pied[1] + 7, 6, 5, '#7A2E3E').ovale(pied[0], pied[1] + 5, 5, 4, '#B0485A');
  membre(c, [[34, 38], [18, 50], [30, 62]], 5.4, raies(5.4)), c.ovale(33, 64, 4.4, 4, PEAUX.claire[1]);
  membre(c, [[45, 40], [45, 62]], 14, raies(14));
  c.rect(31, 70, 28, 2, '#24407A');
  // De dos, toujours : personne n'a jamais vu son visage.
  c.rect(41, 24, 9, 8, PEAUX.claire[0]).ovale(45, 18, 10, 11, '#5A3A28').ovale(36, 20, 2.6, 3.4, PEAUX.claire[1]).ovale(55, 20, 2.6, 3.4, PEAUX.claire[1]);
  c.forme([[34, 16], [56, 16], [52, 5], [40, 4]], '#3E68B0').forme([[42, 5], [54, 8], [70, 4 + v * 2], [54, 2]], '#3E68B0').rect(34, 13, 23, 4, '#E0E8F8').ovale(71, 4 + v * 2, 4, 4, '#F4F0E4');
  membre(c, [[57, 38], [70, 30], [80, 38 + v]], 5.4, raies(5.4)), c.ovale(82, 39 + v, 4.4, 4, PEAUX.claire[1]);
  c.forme([[74, 44 + v], [88, 40 + v], [91, 66 + v], [78, 70 + v]], '#F4F0E4').trait(77, 49 + v, 87, 46 + v, '#8A8490', 2);
  for (let i = 0; i < 4; i++) c.trait(78, 54 + v + i * 4, 88, 51 + v + i * 4, '#A8A296');
  return c.contour(ENCRE);
}

/** La baie : le couloir, et la porte du seul endroit qui compte. */
export const PORTE_OCCUPEE = { x: 168, y: 20, l: 54, h: 104 } as const;
export function couloirOccupe(occupe: string): Calque {
  const c = piece(236, 140, [196, 10]);
  casier(c, 6, 10, 34, 40, '#4A5A72', '#8296AE'), casier(c, 6, 52, 34, 40, '#5E4A5E', '#9A7E92'), casier(c, 44, 10, 30, 26, '#6A4A3E', '#B08468');
  // Des photos de vacances, un filet, une rampe.
  for (const [x, y, ciel, sol] of [[84, 16, '#7AB0D0', '#4E8A5A'], [108, 22, '#E8A070', '#8A5A6A'], [130, 14, '#8AA8E0', '#D8C080']] as const) c.rect(x, y, 19, 16, '#F4ECE0').rect(x + 2, y + 2, 15, 7, ciel).rect(x + 2, y + 8, 15, 3, sol).rect(x + 7, y - 2, 5, 3, '#F2C230');
  c.rect(0, 122, 236, 18, '#2A1C24').rect(0, 122, 236, 2, '#C08650').rect(44, 100, 112, 3, '#D8A02C').rect(44, 100, 112, 1, '#FFE498').rect(44, 103, 112, 1, ENCRE);
  const { x, y, l, h } = PORTE_OCCUPEE;
  c.rect(x - 6, y - 6, l + 12, h + 8, ENCRE).rect(x - 5, y - 5, l + 10, h + 6, '#8E5C40').rect(x - 5, y - 5, l + 10, 2, '#EEB870');
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) c.point(x + i, y + j, ton(METAL, 0.72 - i / 160 - j / 420 - (i < 2 || j < 2 ? -0.2 : i > l - 3 ? 0.3 : 0), x + i, y + j));
  // Le pictogramme : un rouleau. Et le voyant, rouge.
  c.ovale(x + l / 2, y + 44, 12, 12, '#232C56').ovale(x + l / 2, y + 44, 10.5, 10.5, '#F2F6FF').ovale(x + l / 2 - 1, y + 42, 6, 5, '#46527E').ovale(x + l / 2 - 1, y + 42, 4.6, 3.6, '#F2F6FF').ovale(x + l / 2 - 1, y + 42, 1.6, 1.4, '#46527E').rect(x + l / 2 + 3, y + 42, 3, 9, '#46527E');
  c.rect(x + 6, y + 64, 6, 16, '#232C56').rect(x + 7, y + 65, 3, 13, '#B4BED6');
  const mot = pancarte(occupe, l - 6, '#A01C24', '#FFF3E0', ['#5A0E14', '#E05048']);
  return c.coller(mot, x + l / 2 - mot.l / 2, y + 4);
}
/** Ils attendent. Depuis longtemps. `vue` : 0 ou 1. */
export function quiAttend(qui: 'commandante' | 'pilote', vue: number): Calque {
  const c = new Calque(64, 112);
  const v = vue % 2 ? 1 : -1;
  const tissu: Etoffe = qui === 'pilote' ? ['#5E3A5A', '#8E5E86', '#C08EB4'] : ['#2A4A7A', '#4A74AC', '#84AAD8'];
  const peau = PEAUX[qui === 'pilote' ? 'mate' : 'brune'];
  // Les genoux serrés, une jambe croisée devant l'autre.
  membre(c, [[34, 66], [26 + v, 84], [38, 102]], 6.6, uni([ENCRE, tissu[0], tissu[1]]));
  membre(c, [[28, 66], [36 + v, 84], [24, 103]], 6.6, uni(tissu));
  c.ovale(41, 106, 6, 4, '#3A2A30').ovale(22, 107, 6, 4, '#4A3840');
  membre(c, [[31, 40], [31, 64]], 12.5, uni(tissu));
  c.rect(20, 60, 23, 3, ENCRE).rect(38, 44, 5, 5, '#F2C230').rect(24, 35, 14, 3, tissu[2]);
  tete(c, 31, 20, peau, qui === 'pilote' ? '#6E3018' : '#1C1420', qui === 'pilote' ? 'queue' : 'afro', qui === 'pilote' ? 'panique' : 'attente', 1);
  if (qui === 'commandante') {
    // Elle regarde sa montre. Encore.
    membre(c, [[42, 42], [54, 52], [42, 50 + v]], 4.6, uni(tissu)), c.ovale(39, 50 + v, 3.8, 3.4, peau[1]).rect(44, 47 + v, 4, 7, '#F2F6FF').rect(45, 49 + v, 2, 3, '#1E3A3E');
    membre(c, [[20, 42], [9, 54], [20, 60]], 4.6, uni(tissu)), c.ovale(23, 61, 3.8, 3.4, peau[1]);
  } else {
    // Lui toque.
    membre(c, [[42, 42], [53, 46], [55 + v * 2, 32]], 4.6, uni(tissu)), c.ovale(56 + v * 2, 28, 4, 3.8, peau[2]);
    membre(c, [[20, 42], [10, 54], [24, 64]], 4.6, uni(tissu)), c.ovale(28, 65, 3.8, 3.4, peau[1]);
  }
  return c.contour(ENCRE);
}

// 3. Les commandes.
/** Le trône de l'espace, de face. Les places de ce qui bouge. */
export const TRONE = { x: 156, ceinture: 92, pieds: 190, leviers: [[300, 58], [326, 58], [352, 58], [300, 116], [326, 116], [352, 116]] } as const;
export function cabinetDeNuit(regle: string): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const joint = x % 64 < 2 || y % 72 < 2;
    const lampe = Math.max(0, 1 - Math.hypot((x - 150) / 240, (y - 40) / 190));
    c.point(x, y, ton(CHAUD, 0.1 + lampe * 0.62 + (hasard(x >> 6, Math.floor(y / 72), 1531) - 0.5) * 0.08 - (joint ? 0.13 : x % 64 === 2 || y % 72 === 2 ? -0.1 : 0), x, y));
  }
  for (let x = 8; x < c.l; x += 64) for (const y of [7, 66, 79, 138, 151, 210]) c.rect(x, y, 2, 2, '#190F1E').rect(x + 50, y, 2, 2, '#190F1E').point(x, y, '#EEB870').point(x + 50, y, '#EEB870');
  // Un hublot, et la règle de la maison.
  hublot(c, 40, 34, 24, ['#33202C', '#8E5C40', '#EEB870']);
  for (let j = -24; j <= 24; j++) for (let i = -24; i <= 24; i++) if (i * i + j * j < 23.6 ** 2) c.point(40 + i, 34 + j, hasard(i + 40, j + 40, 1532) > 0.985 ? '#FFFFFF' : j > 8 + i * 0.3 ? ton(['#16356E', '#3E97DA', '#A8E4FF'], (j - 8 - i * 0.3) / 22, i + 60, j + 60) : '#0C1230');
  const mot = pancarte(regle, 78, '#C8B890', '#33202C', ['#33202C', '#F2C230']);
  c.coller(mot, 4, 70);
  // Le trône : une colonne, une cuvette étroite, deux gros tuyaux annelés.
  const tuyau = (points: readonly Point[]): void => { for (let i = 1; i < points.length; i++) bande(c, points[i - 1]!, points[i]!, 9, (_, long, l) => ton(METAL, (Math.floor(long / 5) % 2 ? 0.34 : 0.5) + l * 0.3, Math.floor(long), Math.floor(l * 9))); };
  tuyau([[228, 108], [262, 118], [268, 168], [240, 212]]), tuyau([[84, 108], [58, 138], [66, 180], [92, 214]]);
  const { x: tx } = TRONE;
  for (let y = 96; y < 216; y++) {
    const demi = y < 128 ? 62 - (y - 96) * 0.5 : y < 176 ? 46 - (y - 128) * 0.2 : 36 + (y - 176) * 0.7;
    for (let x = Math.round(tx - demi); x <= tx + demi; x++) c.point(x, y, Math.abs(Math.abs(x - tx) - demi) < 1.2 ? ENCRE : ton(METAL, 0.66 - Math.abs((x - tx + demi * 0.4) / demi) * 0.4 - (y - 96) / 420, x, y));
  }
  // La lunette, blanche, et son joint d'air : ici, on ne s'assoit pas, on se colle.
  c.ovale(tx, 99, 64, 10, ENCRE).ovale(tx, 97, 63, 9, '#B4BED6').ovale(tx, 96, 62, 8, '#F2F6FF').ovale(tx, 97, 44, 5, '#0E1330');
  // La barre des cale-pieds.
  c.rect(tx - 74, 192, 148, 12, ENCRE).rect(tx - 73, 193, 146, 10, '#46527E').rect(tx - 73, 193, 146, 2, '#B4BED6');
  for (let x = tx - 70; x < tx + 70; x += 8) c.rect(x, 198, 4, 2, '#232C56');
  // Le panneau des six leviers.
  c.rect(284, 26, 86, 128, ENCRE).rect(285, 27, 84, 126, '#33405E').rect(285, 27, 84, 2, '#8FA0C8').rect(285, 27, 2, 126, '#5E70A0').rect(367, 29, 2, 124, '#1C2440');
  for (const [lx, ly] of TRONE.leviers) c.rect(lx - 5, ly - 16, 11, 34, '#0E1330').rect(lx - 4, ly - 15, 9, 32, '#1C2440').rect(lx - 1, ly - 12, 3, 26, '#060814').rect(lx - 7, ly + 22, 15, 5, '#1C2440');
  for (const [sx, sy] of [[288, 30], [364, 30], [288, 148], [364, 148]] as const) c.rect(sx, sy, 2, 2, '#B4BED6');
  return c;
}
/** Kévin, assis, des épaules aux pantoufles. Le cadre s'arrête au cou. La veste tombe sur les cuisses : on ne verra rien, et c'est très bien. */
export function kevinAssis(): Calque {
  const c = new Calque(200, VUE_HAUTEUR);
  const x0 = 100;
  const peau = PEAUX.claire;
  // Les jambes, genoux écartés, un pansement sur le gauche. Puis le bas du pyjama, tassé sur les pantoufles.
  for (const p of [-1, 1]) {
    bande(c, [x0 + p * 20, 92], [x0 + p * 35, 118], 13, uni(peau)), bande(c, [x0 + p * 35, 120], [x0 + p * 20, 170], 8.5, uni(peau));
    c.ovale(x0 + p * 35 - 2, 116, 8, 7, peau[2]).trait(x0 + p * 35 - 6, 126, x0 + p * 35 + 6, 126, peau[0]);
    for (let i = 0; i < 12; i++) { const k = hasard(i, p + 2, 1541); c.rect(x0 + p * (35 - k * 13) - 5 + hasard(i, p + 2, 1542) * 9, 130 + k * 36, 1, 3, '#7A4A38'); }
  }
  c.trait(x0 - 41, 112, x0 - 30, 118, '#F0D8B8', 5).trait(x0 - 36, 114, x0 - 34, 116, '#C89A78', 3);
  const bas = piedsDeKevin(1);
  for (let y = 144; y < bas.h; y++) for (let x = 0; x < bas.l; x++) if (bas.lire(x, y)) c.point(x0 - 50 + x, y + 20, bas.lire(x, y));
  // La veste, boutonnée de travers.
  for (let y = 0; y < 106; y++) {
    const demi = y < 14 ? 22 + y * 1.5 : 43 - (y - 14) * 0.06;
    const ourlet = 98 + Math.sin(y) * 0;
    for (let x = Math.round(x0 - demi); x <= x0 + demi; x++) {
      if (y > ourlet + Math.cos((x - x0) * 0.09) * 5) continue;
      const pli = Math.sin((x - x0) * 0.16 + y * 0.03) * 1.4;
      const raie = (((x + Math.round(pli)) % 9) + 9) % 9 < 4;
      const ombre = Math.abs(x - x0) > demi - 5 || y > 86 + Math.sin(x * 0.2) * 3;
      c.point(x, y, raie ? (ombre ? '#24407A' : '#3E68B0') : ombre ? '#8A98B8' : '#E0E8F8');
    }
  }
  c.forme([[x0 - 12, 0], [x0 + 12, 0], [x0 + 2, 20], [x0 - 2, 20]], peau[1]).forme([[x0 - 12, 0], [x0 - 3, 0], [x0 - 1, 18]], peau[2]);
  c.trait(x0 - 14, 0, x0 - 1, 22, '#F8FBFF', 4).trait(x0 + 14, 0, x0 + 1, 22, '#C8D4EA', 4);
  for (const [i, y] of [34, 52, 70].entries()) c.ovale(x0 + (i % 2) * 2, y, 2.4, 2.4, '#24407A').point(x0 - 1 + (i % 2) * 2, y - 1, '#FFFFFF');
  // Sa main gauche tient la ceinture. Il n'a confiance en rien.
  membre(c, [[x0 - 40, 20], [x0 - 60, 60]], 10, raies(10)), membre(c, [[x0 - 60, 60], [x0 - 34, 86]], 8.5, raies(8.5));
  c.ovale(x0 - 26, 91, 8, 6.5, peau[1]).ovale(x0 - 28, 89, 5, 4, peau[2]);
  for (let i = 0; i < 3; i++) c.rect(x0 - 22, 87 + i * 3, 6, 2, peau[2]).rect(x0 - 22, 89 + i * 3, 6, 1, peau[0]);
  return c.contour(ENCRE);
}
/** Son bras, du coude au levier. `vers` : la main, dans le repère du calque (l'épaule est en (8, 20)). */
export function brasDeKevin(vers: Point, l: number, h: number, poing: boolean): Calque {
  const c = new Calque(l, h);
  const coude: Point = [vers[0] * 0.42 + 6, Math.max(vers[1], 30) + 16];
  membre(c, [[8, 22], coude], 10, raies(10)), membre(c, [coude, [vers[0] - 12, vers[1] + 3]], 8.5, raies(8.5));
  c.rect(vers[0] - 15, vers[1] - 4, 5, 14, '#F8FBFF').ovale(vers[0] - 4, vers[1] + 2, 8, 7, PEAUX.claire[1]).ovale(vers[0] - 6, vers[1], 5, 4, PEAUX.claire[2]);
  for (let i = 0; i < 4; i++) c.rect(vers[0] + (poing ? 0 : 2), vers[1] - 4 + i * 3, poing ? 5 : 8, 2, PEAUX.claire[i % 2 ? 1 : 2]).rect(vers[0] + (poing ? 0 : 2), vers[1] - 2 + i * 3, poing ? 5 : 8, 1, PEAUX.claire[0]);
  return c.contour(ENCRE);
}
/** Le mode d'emploi : 312 pages pour s'asseoir. `page` : 0 à plat, 1 et 2 pour la feuille qui tourne. */
export function modeDEmploi(page: number): Calque {
  const c = new Calque(96, 62);
  c.forme([[4, 10], [47, 14], [47, 58], [4, 52]], '#B0485A').forme([[92, 10], [49, 14], [49, 58], [92, 52]], '#7A2E3E');
  c.forme([[7, 6], [47, 11], [47, 54], [7, 48]], '#F4F0E4').forme([[89, 6], [48, 11], [48, 54], [89, 48]], '#DCD6C8');
  for (let k = 0; k < 3; k++) c.trait(7, 49 + k, 47, 55 + k, k % 2 ? '#B8B09C' : '#F4F0E4').trait(89, 49 + k, 49, 55 + k, k % 2 ? '#A8A08C' : '#DCD6C8');
  // À gauche, un dessin : quelqu'un, une flèche, un trou. À droite, la même chose, barrée.
  for (const [x, faux] of [[14, false], [56, true]] as const) {
    c.ovale(x + 8, 18, 3.4, 3.4, '#33405E').rect(x + 6, 22, 5, 10, '#33405E').rect(x + 6, 31, 12, 3, '#33405E').rect(x + 15, 33, 3, 8, '#33405E').rect(x + 1, 36, 13, 7, '#8A98B8').rect(x + 5, 36, 5, 2, '#33405E');
    if (faux) c.trait(x - 2, 14, x + 26, 44, '#D0342C', 3).trait(x + 26, 14, x - 2, 44, '#D0342C', 3);
    else c.trait(x + 22, 18, x + 22, 30, '#3E9A5A', 2).forme([[x + 19, 29], [x + 27, 29], [x + 23, 34]], '#3E9A5A');
  }
  if (page > 0) { const px = page === 1 ? 70 : 44; c.forme([[47, 11], [px, 0], [px, 42], [47, 54]], '#FBF8EE'); for (let i = 0; i < 6; i++) c.trait(49, 16 + i * 6, px + (page === 1 ? -4 : 1), 8 + i * 6, '#A8A296'); }
  return c.contour(ENCRE);
}
/** Le journal, grand ouvert, qui part tout seul. `vue` : 0 à 2, le papier ondule. */
export function journalQuiFlotte(vue: number): Calque {
  const c = new Calque(104, 78);
  for (let x = 0; x < 100; x++) {
    const y = 7 + Math.sin(x * 0.07 + vue * 1.4) * 4;
    const ombre = Math.cos(x * 0.07 + vue * 1.4) > 0.3 || (x > 49 && x < 55);
    c.rect(2 + x, y, 1, 62, ombre ? '#CFC8B8' : '#F4F0E4');
    const [col, dans] = [Math.floor(x / 17), x % 17];
    if (dans < 2 || x > 47 && x < 53) continue;
    c.rect(2 + x, y + 4, 1, 3, '#4A4654');
    for (let j = 0; j < 11; j++) if (!(col === 1 || col === 4) || j > 5) { if (hasard(col, j, 1551) > 0.1 || dans < 9) c.rect(2 + x, y + 12 + j * 4, 1, 1, '#8A8490'); }
    if ((col === 1 || col === 4) && dans > 2) c.rect(2 + x, y + 12, 1, 20, dans % 5 < 2 ? '#7A7690' : '#A8A296').rect(2 + x, y + 24 - (dans % 8), 1, 8 + (dans % 8), '#5E5A72');
  }
  return c.contour(ENCRE);
}

// 5. Le mauvais bouton.
export const BOUTON = { x: 214, y: 112, r: 46 } as const;
export function deuxBoutons(note: string): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, ton(METAL, 0.44 - Math.hypot(x - 214, y - 80) / 900 + (hasard(x >> 3, y, 1561) - 0.5) * 0.05 - (y < 14 || y > 200 ? 0.2 : 0), x, y));
  c.rect(0, 14, c.l, 2, '#B4BED6').rect(0, 198, c.l, 2, '#0E1330');
  for (let x = 12; x < c.l; x += 52) for (const y of [5, 206]) c.ovale(x, y, 3, 3, '#0E1330').ovale(x, y, 2, 2, '#B4BED6').rect(x - 2, y, 4, 1, '#46527E');
  // À gauche, le bon : petit, vert, avec un rouleau. Personne ne le voit jamais.
  c.ovale(74, 134, 26, 26, '#0E1330').ovale(74, 134, 24, 24, '#7C89AE').ovale(74, 133, 23, 22, '#B4BED6').ovale(74, 136, 17, 16, '#0E4A34').ovale(74, 133, 17, 16, '#2E9A68').ovale(70, 128, 8, 6, '#6AD8A0');
  c.ovale(74, 133, 7, 6, '#0E4A34').ovale(74, 133, 5.6, 4.6, '#2E9A68').ovale(74, 133, 1.8, 1.6, '#0E4A34').rect(79, 133, 2, 9, '#0E4A34');
  // À droite, l'autre : la bague hachurée, et rien dessus.
  const { x, y, r } = BOUTON;
  for (let j = -r - 18; j <= r + 18; j++) for (let i = -r - 18; i <= r + 18; i++) {
    const d = Math.hypot(i, j);
    if (d > r + 17) continue;
    c.point(x + i, y + j, d > r + 15 || d < r + 4 ? ENCRE : ((Math.floor((Math.atan2(j, i) / Math.PI) * 14 + 28 + d * 0.02) % 2) ? '#2A2430' : i + j < 0 ? '#FFD84A' : '#D8A02C'));
  }
  const mot = noteCollante(note, 92, '#F2D870', '#4A2A10');
  return c.coller(mot, 14, 34);
}
/** Le gros rouge. `enfonce` : 0 ou 1. */
export function grosRouge(enfonce: number): Calque {
  const { r } = BOUTON;
  const c = new Calque(r * 2 + 4, r * 2 + 16);
  const [x, haut] = [r + 2, r + 2];
  c.ovale(x, haut + 11, r, r - 2, '#4A0810');
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + (j * 1.06) ** 2 < r * r) c.point(x + i, haut + j + enfonce * 8, ton(['#6A0E18', '#A81824', '#E03A34', '#FF7A5E', '#FFD0B8'], (enfonce ? 0.62 : 0.78) - Math.hypot(i + 14, j + 18) / 96, x + i, j + 90));
  return c;
}
/** L'index de Kévin, qui arrive par la droite. Un doigt d'homme décidé. */
export function doigtDeKevin(): Calque {
  const c = new Calque(190, 110);
  const peau = PEAUX.claire;
  membre(c, [[176, 88], [130, 76]], 30, uni(peau));
  for (let i = 0; i < 4; i++) bande(c, [118 + i * 3, 66 + i * 11], [92 + i * 5, 72 + i * 10], 8, uni(peau)), c.trait(88 + i * 5, 80 + i * 10, 116 + i * 3, 74 + i * 11, peau[0]);
  bande(c, [124, 56], [70, 34], 15, uni(peau)), bande(c, [70, 34], [26, 32], 13.5, uni(peau));
  c.ovale(20, 28, 8, 7, '#FFE4D0').ovale(18, 26, 5, 4, '#FFF6EC').trait(62, 24, 66, 40, peau[0]).trait(67, 24, 71, 40, peau[0]);
  for (let y = 40; y < 110; y++) for (let x = 156; x < 190; x++) if (x > 160 + Math.sin(y * 0.12) * 3 && y > 50 + (190 - x) * 0.1) c.point(x, y, (y + Math.floor(x * 0.1)) % 12 < 5 ? '#3E68B0' : '#E0E8F8');
  return c.contour(ENCRE);
}

// 6. ODILE.
/** La salle d'ODILE, toutes lumières éteintes : des flacons, des tuyaux, un bras articulé. `allumee` : l'œil les éclaire. */
export function salleNoire(allumee: boolean): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const VERT = allumee ? ['#02060A', '#06140F', '#0C2A20', '#14503A', '#2A8A60', '#7AE0AC'] : ['#020307', '#04060C', '#060A12', '#0A101A', '#101A26', '#1A2836'];
  const lueur = (x: number, y: number): number => Math.max(0, 0.62 - Math.hypot((x - 192) / 300, (y - 84) / 200));
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, ton(VERT, lueur(x, y) * 0.42 - (x % 48 < 2 || y % 54 < 2 ? 0.08 : 0) + 0.04, x, y));
  // Les étagères de flacons, de chaque côté. Tous pareils, tous alignés.
  for (const cote of [-1, 1]) for (const y of [44, 92, 140]) {
    const x0 = cote < 0 ? -2 : 304;
    c.rect(x0, y, 82, 3, VERT[2]!).rect(x0, y, 82, 1, VERT[4]!);
    for (let i = 0; i < 5; i++) {
      const [x, v] = [x0 + 5 + i * 15, 0.36 + lueur(x0 + 5 + i * 15, y) * 0.8];
      for (let j = 0; j < 22; j++) for (let k = 0; k < 11; k++) if (j > 5 || (k > 2 && k < 8)) c.point(x + k, y - 22 + j, ton(VERT, v - (j > 11 ? 0.18 : 0) + (k === (cote < 0 ? 9 : 1) ? 0.4 : 0) - (k === 0 || k === 10 ? 0.2 : 0), x + k, y - 22 + j));
    }
  }
  // Le bras plié au plafond, et la pince.
  bande(c, [192, -4], [236, 20], 5, (_, __, l) => ton(VERT, 0.4 + l * 0.4, 0, 0)), bande(c, [236, 20], [262, 6], 4, (_, __, l) => ton(VERT, 0.36 + l * 0.4, 1, 0));
  for (const x of [118, 150, 224, 250]) c.rect(x, 0, 5, 30 + (x % 7) * 3, VERT[2]!).rect(x, 0, 1, 30 + (x % 7) * 3, VERT[4]!);
  // L'écran, éteint ou presque.
  c.rect(82, 22, 220, 138, VERT[0]!).rect(84, 24, 216, 134, VERT[3]!).rect(86, 26, 212, 130, VERT[1]!);
  if (allumee) for (let y = 26; y < 156; y += 3) c.rect(86, y, 212, 1, '#0A2018');
  c.rect(60, 176, 264, 40, VERT[1]!).rect(60, 176, 264, 1, VERT[4]!).rect(60, 177, 264, 1, VERT[2]!);
  for (let i = 0; i < 20; i++) c.rect(72 + i * 12, 184 + (i % 3) * 8, 7, 4, hasard(i, 1571) > 0.6 ? VERT[4]! : VERT[2]!);
  return c;
}

/** De nuit : chaque point garde sa couleur, mais c'est la lampe qui décide. Un calque neuf, l'original ne bouge pas. */
export function deNuit(c: Calque, ambiance: readonly [number, number, number], lampes: readonly { x: number; y: number; r: number; teinte: readonly [number, number, number] }[]): Calque {
  const n = new Calque(c.l, c.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const avant = c.lire(x, y);
    if (avant === 0) continue;
    const force = [...ambiance];
    for (const l of lampes) {
      // Quatre paliers par lampe, tramés : du pixel art, pas du brouillard.
      const brut = Math.max(0, 1 - Math.hypot(x - l.x, y - l.y) / l.r) * 7;
      const cran = (Math.floor(brut) + (brut % 1 > ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125 ? 1 : 0)) / 7;
      for (let k = 0; k < 3; k++) force[k]! += l.teinte[k]! * cran;
    }
    const canal = (d: number, k: number): number => Math.min(255, Math.round(((avant >> d) & 255) * force[k]!));
    n.point(x, y, ((avant & 0xff000000) | (canal(16, 2) << 16) | (canal(8, 1) << 8) | canal(0, 0)) >>> 0);
  }
  return n;
}
/** Leurs portraits, comme une machine les voit : que du vert. */
export function portraitVert(modele: Calque): Calque {
  const n = new Calque(modele.l, modele.h);
  for (let y = 0; y < n.h; y++) for (let x = 0; x < n.l; x++) {
    const v = modele.lire(x, y);
    if (v === 0) continue;
    // Le nœud rouge devient ce qu'il y a de plus clair : c'est à lui qu'on la reconnaît.
    if ((v & 255) > 130 && ((v >> 8) & 255) < 70) n.point(x, y, '#C4FFE4');
    else n.point(x, y, ton(['#04140E', '#0E5A3E', '#1C8A5E', '#2EC88A', '#8AF0C0'], (((v & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + ((v >> 16) & 255) * 0.11) / 255) * 1.15, x, y));
  }
  return n;
}
