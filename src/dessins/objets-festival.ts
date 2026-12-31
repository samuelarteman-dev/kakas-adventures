// Ce qui peuple le festival : projectiles, mouches mélomanes, DJ ZONZON, Colombin et le carré VIP.
// Règle du niveau : ce qui blesse a un contour clair, ce qui ne blesse pas n'en a pas.
import { DANGER } from './bestiaire';
import { Calque, couleur, hasard } from './calque';
import { smileyCaca } from './graffitis';
import { boule, type Rampe } from './volume';

const ENCRE = '#17121C';
const OLIVE: Rampe = ['#1E260C', '#2E3A14', '#4A5A22', '#6A7E30', '#98AE4C'];

/** Un caca qui n'est pas Kaka : vert olive foncé. Il tombe avec un contour clair, il porte avec un contour épais. `l` : sa largeur au sol. */
export function dessinerCacaOlive(tombe: boolean, l = tombe ? 20 : 32): Calque {
  if (tombe) {
    const u = l / 20;
    const c = new Calque(Math.round(24 * u) + 4, Math.round(24 * Math.sqrt(u)) + 6);
    const [m, v] = [c.l / 2 - 0.5, Math.sqrt(u)];
    // Deux gouttes d'élan au-dessus, trois étages, et une pointe.
    boule(c, m + 2.4 * u, 4 * v + 1, 2.4 * u, 3 * v, OLIVE);
    boule(c, m, 9 * v + 1, 5.6 * u, 4.4 * v, OLIVE);
    boule(c, m, 14.5 * v + 1, 8.4 * u, 4.6 * v, OLIVE);
    boule(c, m, 20 * v + 1, 10.4 * u, 4.6 * v, OLIVE);
    return c.contour(ENCRE).contour(DANGER);
  }
  // Posé, il est plat dessus : on voit qu'on peut y monter.
  const c = new Calque(l + 4, 26);
  const [ , ombre, sombre, corps, clair] = OLIVE;
  for (const [x, y, large, h] of [[l * 0.09, 2, l * 0.82, 8], [l * 0.03, 9, l * 0.94, 8], [0, 16, l, 9]] as const) {
    for (let j = 0; j < h; j++) {
      // Des bords arrondis, et un dessus bien net.
      const creux = Math.round(((j - h / 2 + 0.5) / (h / 2)) ** 4 * 2.4);
      const haut = y === 2 && j < 2;
      const [x1, x2] = haut ? [2 + x + 1 - j, 2 + x + large - 1 + j] : [2 + x + creux, 2 + x + large - creux];
      c.rect(x1, y + j, x2 - x1, 1, j === h - 1 ? ombre : j > h - 4 ? sombre : j < 2 ? clair : corps);
    }
  }
  for (let i = 0; i < l / 8; i++) c.rect(4 + hasard(i, l) * (l - 8), 12 + hasard(i, l, 2) * 9, 3, 1, clair);
  return c.contour(ENCRE);
}

/** Une feuille de PQ, avec ses pointillés. `onde` : comment elle se plie, de -1 à 1. */
export function dessinerPQ(onde: number): Calque {
  const c = new Calque(20, 14);
  for (let x = 0; x < 16; x++) {
    const y = 4 + Math.round(Math.sin((x / 15) * Math.PI * 1.5 + onde) * 2.4 * onde);
    const pente = Math.cos((x / 15) * Math.PI * 1.5 + onde) * onde;
    c.rect(2 + x, y, 1, 6, pente > 0.35 ? '#DCE6F4' : '#FFFFFF').rect(2 + x, y + 5, 1, 1, '#A8B4CC');
    if (x === 5 || x === 10) c.rect(2 + x, y + 1, 1, 1, '#A8B4CC').rect(2 + x, y + 3, 1, 1, '#A8B4CC');
    // Le gaufrage.
    if (x % 5 === 2) c.point(2 + x, y + 2, '#C4D0E4');
  }
  return c;
}

/** Un petit carré brillant, fermé. Il ne blesse pas. */
export function dessinerEmballage(brille: boolean): Calque {
  const c = new Calque(12, 12);
  const [bord, corps, clair, rond] = brille ? ['#6A3FD0', '#D9C8FF', '#FFFFFF', '#FFFFFF'] : ['#4E2AA8', '#A07CFF', '#D0BCFF', '#CDBBFF'];
  // Les bords sont crantés.
  for (let i = 0; i < 12; i++) c.rect(i, i % 2, 1, 12 - (i % 2) * 2, bord!);
  c.rect(1, 1, 10, 10, corps!).rect(1, 1, 10, 1, clair!).rect(1, 10, 10, 1, bord!).ovale(5.5, 5.5, 3, 3, bord!).ovale(5.5, 5.5, 2.2, 2.2, rond!).ovale(5.5, 5.5, 1, 1, corps!);
  return c.trait(2, 4, 4, 2, clair!);
}

const CORPS_DE_MOUCHE: Rampe = ['#1C1830', '#2E2848', '#443C66', '#5E5488', '#8C80B8'];

/** Une mouche mélomane, 16 × 12 : casque sur les oreilles, yeux rouges, sourire béat. */
export function dessinerMouche(aile: number): Calque {
  const c = new Calque(24, 20);
  for (const cote of [-1, 1] as const) {
    c.ovale(11.5 + cote * 6, 7 - aile, 5, 2.4, couleur('#CFF2FF', 0.85)).trait(11.5 + cote * 3, 8 - aile * 0.5, 11.5 + cote * 9, 6 - aile, '#8CC8E8');
  }
  boule(c, 11.5, 12.5, 7.4, 5.2, CORPS_DE_MOUCHE);
  // Trois pattes qui battent la mesure.
  for (const x of [8, 11, 14]) c.rect(x, 17, 1, aile ? 2 : 1, '#2E2848');
  for (const cote of [-1, 1] as const) {
    const x = 11.5 + cote * 3.4;
    c.ovale(x, 11, 2.8, 2.6, '#8C1020').ovale(x, 11, 2.2, 2, '#FF3B3B').rect(x - 1.5, 9.5, 2, 1, '#FFC4C4');
    // Les paupières tombent : elle est dans son morceau.
    c.rect(x - 2, 8.4, 5, 1, '#443C66');
  }
  c.trait(8, 14, 10, 15, '#FFFFFF').trait(10, 15, 13, 15, '#FFFFFF').trait(13, 15, 15, 14, '#FFFFFF');
  // Le casque : c'est là qu'il faut sauter.
  c.rect(6, 5, 12, 2, '#FFC61A').rect(7, 4, 10, 1, '#FFF3A8').rect(5, 6, 2, 3, '#E09A00').rect(17, 6, 2, 3, '#E09A00');
  c.rect(3, 9, 3, 6, '#FFC61A').rect(18, 9, 3, 6, '#FFC61A').rect(3, 9, 3, 1, '#FFF3A8').rect(18, 9, 3, 1, '#FFF3A8').rect(5, 10, 1, 4, '#8A5A00').rect(18, 10, 1, 4, '#8A5A00');
  return c.contour(ENCRE).contour(DANGER);
}

/** Un nuage vert, un peu transparent. Il ne blesse pas : pas de contour. */
export function dessinerNuageVert(l: number, h: number): Calque {
  const c = new Calque(l, h);
  const pose = (x: number, y: number, rx: number, ry: number, teinte: string, opacite: number): void => void c.ovale(l * x, h * y, l * rx, h * ry, couleur(teinte, opacite));
  pose(0.27, 0.62, 0.25, 0.32, '#4CC068', 0.5);
  pose(0.72, 0.6, 0.26, 0.34, '#4CC068', 0.5);
  pose(0.5, 0.68, 0.3, 0.28, '#5ACC72', 0.52);
  pose(0.5, 0.42, 0.28, 0.38, '#7CE48C', 0.56);
  pose(0.26, 0.54, 0.17, 0.2, '#8CF29A', 0.56);
  pose(0.72, 0.5, 0.17, 0.2, '#8CF29A', 0.56);
  pose(0.42, 0.32, 0.14, 0.14, '#D2FFD8', 0.62);
  return c;
}

/** Un nuage de paillettes roses et dorées : le cadeau de la Licorne. */
export function dessinerPaillettes(l: number, h: number, vue: number): Calque {
  const c = new Calque(l, h);
  c.ovale(l * 0.3, h * 0.6, l * 0.27, h * 0.34, couleur('#FF9AE0', 0.3)).ovale(l * 0.7, h * 0.58, l * 0.27, h * 0.36, couleur('#B8A0FF', 0.3)).ovale(l * 0.5, h * 0.44, l * 0.3, h * 0.38, couleur('#FFD8F4', 0.34));
  for (let i = 0; i < (l * h) / 26; i++) {
    const [x, y] = [hasard(i, 1, 51) * l, hasard(i, 2, 51) * h];
    if (c.lire(Math.round(x), Math.round(y)) === 0) continue;
    const vif = ['#FFF0A8', '#FFFFFF', '#FF9AE0', '#A8F0FF', '#D8B8FF'][i % 5]!;
    if ((i + vue) % 4 === 0) c.rect(x - 1, y, 3, 1, vif).rect(x, y - 1, 1, 3, vif);
    else c.point(x, y, vif);
  }
  return c;
}

/** Un rouleau de PQ neuf sur son support, 24 × 42. Il se met à briller au passage de Kaka. */
export function dessinerRouleau(allume: boolean): Calque {
  const c = new Calque(24, 42);
  const [clair, papier, ombre, trou] = allume ? ['#FFFFFF', '#FFF6D8', '#FFD25A', '#C87A1C'] : ['#E8ECF4', '#C8CEDC', '#8C94AC', '#3A4058'];
  // Le pied, avec sa rosace.
  c.rect(10, 20, 4, 19, '#5A647C').rect(11, 20, 1, 19, '#C6D0E0').rect(5, 38, 14, 3, '#5A647C').rect(5, 38, 14, 1, '#C6D0E0').rect(8, 30, 8, 2, '#8A96B0');
  // Le rouleau : un cylindre, et ses pointillés.
  for (let y = 0; y < 16; y++) {
    const ton = y < 3 ? clair! : y < 11 ? papier! : ombre!;
    c.rect(5, 4 + y, 16, 1, ton);
  }
  for (let i = 0; i < 5; i++) c.point(14, 5 + i * 3, ombre!);
  c.ovale(5, 11.5, 3.4, 7.6, ombre!).ovale(5, 11.5, 2.8, 6.8, clair!).ovale(5, 11.5, 1.6, 3.4, trou!).ovale(5, 11, 0.8, 2, '#1C1830');
  // La feuille qui dépasse, pliée en pointe : quelqu'un a fait les choses bien.
  c.rect(14, 18, 7, 6, papier!).forme([[14, 24], [21, 24], [17.5, 28]], papier!).trait(14, 24, 17, 28, ombre!).trait(21, 24, 18, 28, ombre!);
  c.contour(ENCRE);
  return allume ? c.point(20, 2, '#FFFFFF').rect(1, 1, 1, 3, '#FFF3A8').rect(0, 2, 3, 1, '#FFF3A8').rect(22, 6, 1, 3, '#FFF3A8').rect(21, 7, 3, 1, '#FFF3A8') : c;
}

export type RegardZonzon = 'tourne' | 'vise' | 'pleure';
const CORPS_DE_DJ: Rampe = ['#120E22', '#241C40', '#3A3060', '#544884', '#8C7CC0'];
const VERNIS: Rampe = ['#062416', '#0E5A34', '#1A8E50', '#26C870', '#A8FFCC'];
/** DJ ZONZON, 72 × 48 en vol, 72 × 28 couchée au ras du sol. Une diode allumée par coup encore à porter. */
export function dessinerZonzon(couchee: boolean, diodes: number, regard: RegardZonzon, vue: number, blesse: boolean): Calque {
  const [l, h] = [72, couchee ? 28 : 48];
  const c = new Calque(l + 4, h + 4);
  const [cx, cy] = [l / 2 + 1.5, couchee ? 18 : 28];
  const bat = vue % 2 ? 3 : 0;
  // Des ailes nervurées, qui vibrent.
  for (const cote of [-1, 1] as const) {
    const [ax, ay, ry] = [cx + cote * 25, cy - (couchee ? 6 : 13) + bat, couchee ? 4 : 9];
    c.ovale(ax, ay, 11, ry, '#8CC8B0').ovale(ax, ay, 10, ry - 1, bat ? '#D4F6E4' : '#B8E4D0');
    for (let i = -1; i <= 1; i++) c.trait(ax - cote * 9, ay + i, ax + cote * 8, ay + i * (ry - 3), '#7CB8A0');
  }
  // Les pattes : deux tiennent la mesure.
  if (!couchee) for (const cote of [-1, 1] as const) for (let i = 0; i < 2; i++) c.trait(cx + cote * (9 + i * 7), cy + 15 - i * 3, cx + cote * (12 + i * 8), Math.min(h + 1, cy + 20 - i), CORPS_DE_DJ[1], 2);
  boule(c, cx, cy, 25, couchee ? 10 : 19, CORPS_DE_DJ, { reflet: '#26C870' });
  // Le tee-shirt de sa propre tournée, avec le caca-smiley.
  if (!couchee) {
    c.teinter('#E8E0F8', (x, y, avant) => y > cy + 11 && avant !== couleur(CORPS_DE_DJ[0]) && Math.abs(x - cx) < 17).teinter('#B8A8E0', (_x, y, avant) => y > cy + 16 && avant === couleur('#E8E0F8'));
  }
  // Les yeux : ils tournent, visent, ou pleurent.
  for (const cote of [-1, 1] as const) {
    const [ox, oy, r] = [cx + cote * 10, cy - (couchee ? 1 : 3), couchee ? 5 : 8];
    const [fond, iris] = regard === 'vise' ? ['#8A4A00', '#FFD84A'] : ['#7A0C1C', '#FF3B3B'];
    c.ovale(ox, oy, r + 1, r, ENCRE).ovale(ox, oy, r, r - 1, fond).ovale(ox, oy, r - 1, r - 2, iris);
    // Des facettes.
    for (let j = -r; j <= r; j += 3) for (let i = -r; i <= r; i += 3) if (c.lire(Math.round(ox + i), Math.round(oy + j)) === couleur(iris)) c.point(ox + i, oy + j, fond);
    if (regard === 'pleure') c.rect(ox - 2, oy + r - 2, 4, h - oy - r - 1, '#5AB0F0').rect(ox - 1, oy + r - 2, 1, h - oy - r - 1, '#D8F2FF').ovale(ox, oy - 1, r - 3, 1, '#FFC4C4');
    else {
      const a = (vue / 8) * Math.PI * 2;
      const [dx, dy] = regard === 'vise' ? [0, 0] : [Math.cos(a) * (r - 3.4), Math.sin(a) * (r - 3.4)];
      if (regard === 'tourne' && !couchee) for (let k = 0; k < 22; k++) c.point(ox + Math.cos(a - k * 0.34) * (r - 1.6) * (1 - k / 26), oy + Math.sin(a - k * 0.34) * (r - 2.4) * (1 - k / 26), '#FFB0A8');
      c.ovale(ox + dx, oy + dy, 2, 2, '#1C0208').point(ox + dx - 1, oy + dy - 1, '#FFFFFF');
    }
    if (regard === 'vise') c.trait(ox - cote * 7, oy - r + 4, ox + cote * 7, oy - r - 1, ENCRE, 2);
  }
  // La bouche : béate, ou grande ouverte en piqué.
  if (!couchee) {
    const [mx, my] = [cx, cy + 8];
    if (regard === 'vise') c.ovale(mx, my, 6, 3, ENCRE).ovale(mx, my + 1, 4, 1.4, '#E04A6A').rect(mx - 4, my - 2, 3, 2, '#FFFFFF').rect(mx + 2, my - 2, 3, 2, '#FFFFFF');
    else for (let i = -7; i <= 7; i++) c.rect(mx + i, my + 2 - (i * i) / 16, 1, 2, '#FFFFFF');
  }
  // Le casque, énorme. Son dessus est la cible.
  c.rect(cx - 23, 3, 46, 7, VERNIS[0]).rect(cx - 22, 3, 44, 6, VERNIS[3]).rect(cx - 22, 3, 44, 2, VERNIS[4]).rect(cx - 22, 8, 44, 1, VERNIS[1]);
  for (const cote of [-1, 1] as const) {
    c.trait(cx + cote * 22, 6, cx + cote * 26, cy - (couchee ? 6 : 10), VERNIS[2], 3);
    boule(c, cx + cote * 27, cy - 1, 7, couchee ? 8 : 12, VERNIS);
    c.ovale(cx + cote * 27, cy - 1, 3.6, couchee ? 5 : 8, VERNIS[0]).ovale(cx + cote * 27, cy - 1, 2.6, couchee ? 4 : 7, '#1C3A2C').ovale(cx + cote * 27, cy - 1, 1, 2, '#7CFFB0');
  }
  for (let i = 0; i < 3; i++) {
    const allumee = i < diodes;
    c.rect(cx - 14 + i * 10, 4, 8, 5, VERNIS[0]).rect(cx - 13 + i * 10, 5, 6, 3, allumee ? '#FF3B3B' : '#143424');
    if (allumee) c.rect(cx - 13 + i * 10, 5, 6, 1, '#FFB0A8');
  }
  c.contour(ENCRE);
  return blesse ? c.contour(DANGER) : c;
}

export type PoseColombin = 'debout' | 'bras levés' | 'allongé' | 'assis';
const BRUN: Rampe = ['#3B1F0E', '#5E2E10', '#8A4B20', '#A85E2C', '#D08A4E'];
const JOGGING: Rampe = ['#0E1C50', '#1A3490', '#2A56CC', '#4478EC', '#8CB4FF'];

function lunettes(c: Calque, x: number, y: number, large: number): void {
  const verre = Math.max(4, large * 0.42);
  c.rect(x, y, large, 2, ENCRE);
  for (const dx of [0, large - verre]) c.rect(x + dx, y, verre, 5, ENCRE).rect(x + dx + 1, y + 1, verre - 2, 3, '#2A2048').rect(x + dx + 1, y + 1, verre - 3, 1, '#FF9A5A').rect(x + dx + 1, y + 2, 2, 1, '#9AD4FF');
}
function claquette(c: Calque, x: number, y: number, l: number, h: number): void {
  c.rect(x + l * 0.08, y - h * 1.1, l * 0.72, h * 1.2, '#F4F0FF').rect(x + l * 0.08, y - h * 0.7, l * 0.72, 1, '#C8303C').rect(x, y, l, h, '#1C2C6C').rect(x + l * 0.3, y - h * 0.7, l * 0.4, h * 0.9, '#C8303C').rect(x + l * 0.3, y - h * 0.7, l * 0.4, 1, '#FF8A8A').rect(x, y + h - 1, l, 1, '#FFFFFF');
}

/** Colombin : jogging, banane en bandoulière, claquettes-chaussettes, lunettes de soleil. Tourné vers la droite. `l` et `h` : son corps, en px. */
export function dessinerColombin(l: number, h: number, pose: PoseColombin, blesse: boolean): Calque {
  const c = new Calque(l + 4, h + 4);
  if (pose === 'allongé') {
    // Il bascule vers l'avant : ses trois étages se suivent, de plus en plus petits, et sa pointe part devant. Ses bras aussi.
    const bas = h + 1;
    c.trait(l * 0.7, h * 0.78, l - 2, h * 0.88, BRUN[2], 4).trait(l * 0.74, h * 0.66, l - 2, h * 0.62, BRUN[3], 4).ovale(l - 1, h * 0.9, 2.6, 2.4, BRUN[4]).ovale(l - 1, h * 0.64, 2.6, 2.4, BRUN[4]);
    const etage = (x: number, rx: number, y1: number, y2: number, rampe: Rampe): void => void boule(c, 2 + x, (y1 + y2) / 2, rx, (y2 - y1) / 2, rampe);
    etage(l * 0.24, l * 0.24, 2, bas - 3, JOGGING);
    c.trait(2 + l * 0.06, h * 0.52, 2 + l * 0.4, h * 0.52, '#FFFFFF').trait(2 + l * 0.06, h * 0.62, 2 + l * 0.4, h * 0.62, '#FFFFFF');
    etage(l * 0.52, l * 0.21, 2, bas - 4, BRUN);
    etage(l * 0.76, l * 0.16, 2, bas - 7, BRUN);
    etage(l * 0.92, l * 0.07, h * 0.16, h * 0.46, BRUN);
    claquette(c, 2 + l * 0.02, h * 0.92, l * 0.2, h * 0.1);
    // La banane a glissé, ses lunettes tiennent bon.
    c.trait(2 + l * 0.42, 5, 2 + l * 0.56, h * 0.7, '#F4F0FF', 2);
    c.rect(2 + l * 0.44, h * 0.4, l * 0.14, h * 0.24, '#8A5A00').rect(2 + l * 0.44 + 1, h * 0.4 + 1, l * 0.14 - 2, h * 0.24 - 2, '#F0C020').rect(2 + l * 0.44 + 2, h * 0.52, l * 0.14 - 4, 1, '#8A5A00');
    lunettes(c, l * 0.69, h * 0.28, l * 0.18);
    c.ovale(l * 0.82, h * 0.6, l * 0.05, h * 0.07, ENCRE).rect(l * 0.79, h * 0.55, l * 0.06, 2, '#FFFFFF');
  } else {
    const cx = l / 2 + 1.5;
    const v = (p: number): number => 2 + h * p;
    if (pose === 'bras levés') for (const cote of [-1, 1] as const) c.trait(cx + cote * l * 0.34 - 2, v(0.44), cx + cote * l * 0.41 - 2, v(0.08), BRUN[3], 5).ovale(cx + cote * l * 0.42, v(0.06), 4, 3.6, BRUN[4]);
    boule(c, cx + l * 0.06, v(0.06), l * 0.08, h * 0.07, BRUN);
    boule(c, cx, v(0.2), l * 0.26, h * 0.17, BRUN);
    boule(c, cx, v(0.47), l * 0.4, h * 0.21, BRUN);
    boule(c, cx, v(0.76), l * 0.49, h * 0.21, JOGGING);
    // Les trois bandes du jogging, et son cordon.
    for (const cote of [-1, 1] as const) for (let i = 0; i < 3; i++) c.trait(cx + cote * (l * 0.34 + i * 2.4), v(0.63), cx + cote * (l * 0.4 + i * 2), v(0.86), i % 2 ? '#1A3490' : '#FFFFFF');
    c.trait(cx - 1, v(0.6), cx - 3, v(0.7), '#FFFFFF').trait(cx + 1, v(0.6), cx + 3, v(0.68), '#FFFFFF').rect(cx - 1, v(0.78), 2, h * 0.14, JOGGING[0]);
    for (const cote of [-1, 1] as const) claquette(c, cx + cote * l * 0.25 - l * 0.17, v(0.94), l * 0.34, h * 0.06);
    // La banane en bandoulière.
    c.trait(cx - l * 0.3, v(0.34), cx + l * 0.32, v(0.6), '#F4F0FF', 2);
    c.rect(cx + l * 0.04, v(0.48), l * 0.26, h * 0.13, '#8A5A00').rect(cx + l * 0.04 + 1, v(0.48) + 1, l * 0.26 - 2, h * 0.13 - 2, '#F0C020').rect(cx + l * 0.04 + 2, v(0.53), l * 0.26 - 4, 1, '#8A5A00').rect(cx + l * 0.04 + 1, v(0.48) + 1, l * 0.26 - 2, 1, '#FFE88A');
    // Une chaîne en or, un sourire en coin, une dent en or.
    for (let i = -5; i <= 5; i++) c.point(cx + i * l * 0.035, v(0.345) + (25 - i * i) * h * 0.002, i % 2 ? '#FFE070' : '#C08A10');
    lunettes(c, cx - l * 0.13, v(0.15), l * 0.4);
    c.trait(cx - l * 0.02, v(0.29), cx + l * 0.14, v(0.27), ENCRE, 2).rect(cx + l * 0.08, v(0.275), 2, 2, '#FFE070');
    if (pose === 'debout') {
      // Les mains sur les hanches.
      for (const cote of [-1, 1] as const) c.trait(cx + cote * l * 0.34, v(0.42), cx + cote * l * 0.46, v(0.52), BRUN[3], 3).trait(cx + cote * l * 0.46, v(0.52), cx + cote * l * 0.36, v(0.62), BRUN[2], 3);
    }
    // Assis : un bras posé sur le dossier, derrière Kakette, les pieds loin devant.
    if (pose === 'assis') c.trait(cx + l * 0.3, v(0.38), l + 2, v(0.3), BRUN[3], 4).ovale(l, v(0.3), 3, 3, BRUN[4]);
  }
  c.contour(ENCRE);
  return blesse ? c.contour(DANGER) : c;
}

/** Tout ce qu'il reste de lui : le jogging, qui flotte. */
export function dessinerJogging(): Calque {
  const c = new Calque(30, 12).rect(1, 4, 28, 6, JOGGING[2]).rect(1, 4, 28, 1, JOGGING[4]).rect(1, 9, 28, 1, JOGGING[1]).rect(1, 1, 9, 5, JOGGING[2]).rect(20, 1, 9, 5, JOGGING[2]).rect(1, 1, 9, 1, JOGGING[4]).rect(20, 1, 9, 1, JOGGING[4]);
  for (const x of [3, 5, 24, 26]) c.rect(x, 2, 1, 7, '#FFFFFF');
  // Les lunettes ont coulé en dernier.
  lunettes(c, 11, 1, 9);
  return c.contour(ENCRE);
}

/** Le tabouret VIP de Kakette, 20 × 22. */
export const dessinerTabouret = (): Calque =>
  new Calque(20, 22).rect(1, 1, 18, 5, '#C81E4A').rect(1, 1, 18, 1, '#FF9AB4').rect(1, 5, 18, 1, '#7A0C2C').rect(9, 6, 3, 13, '#E0AC2C').rect(9, 6, 1, 13, '#FFE88A').rect(4, 18, 13, 3, '#E0AC2C').rect(4, 18, 13, 1, '#FFE88A').contour(ENCRE);

const DORE: Rampe = ['#3A2006', '#7A4E10', '#B07C1C', '#E0AC2C', '#FFE88A'];
/** Le canapé doré du carré VIP, 104 × 44. Le bas est au sol. */
export function dessinerCanape(): Calque {
  const c = new Calque(108, 48);
  // Le dossier capitonné, les accoudoirs roulés, les coussins, et des pieds de lion.
  c.rect(10, 6, 88, 28, DORE[1]);
  for (let i = 0; i < 6; i++) boule(c, 17 + i * 14.8, 12, 8.4, 9, DORE);
  for (let i = 0; i < 6; i++) boule(c, 17 + i * 14.8, 23, 8.4, 9, DORE);
  for (let i = 0; i < 5; i++) c.ovale(24.4 + i * 14.8, 17, 1.4, 1.4, '#FFF8DC');
  for (let i = 0; i < 2; i++) boule(c, 33 + i * 42, 33, 22, 7, ['#4A0820', '#8A1038', '#C81E4A', '#F0487A', '#FFA0BC']);
  for (const cote of [-1, 1] as const) {
    c.rect(53.5 + cote * 47 - 6, 24, 12, 18, DORE[2]).rect(53.5 + cote * 47 - 6, 24, 3, 18, DORE[3]);
    boule(c, 53.5 + cote * 47, 22, 7, 7, DORE);
    c.ovale(53.5 + cote * 47, 22, 2.4, 2.4, DORE[1]);
  }
  c.rect(8, 38, 92, 5, DORE[2]).rect(8, 38, 92, 1, DORE[4]);
  for (const x of [8, 94]) c.rect(x, 42, 6, 4, DORE[1]);
  return c.contour(ENCRE);
}

/** Un guéridon, son seau à glace, et une bouteille sans marque. 26 × 40. */
export function dessinerSeauAGlace(): Calque {
  const c = new Calque(28, 42);
  c.rect(4, 26, 20, 3, '#E0AC2C').rect(4, 26, 20, 1, '#FFE88A').rect(12, 29, 3, 10, '#B07C1C').rect(7, 38, 13, 3, '#E0AC2C');
  c.trait(17, 14, 22, 1, '#1E5A3A', 4).rect(21, 0, 3, 5, '#E0AC2C').trait(18, 12, 20, 7, '#5AB07A');
  c.forme([[4, 11], [22, 11], [20, 25], [6, 25]], '#A8B4CC').rect(3, 10, 20, 2, '#F0F6FF').trait(7, 13, 8, 23, '#F0F6FF', 2).trait(18, 13, 17, 23, '#6A7694', 2);
  for (const [x, y] of [[6, 8], [11, 7], [14, 9]] as const) c.rect(x, y, 4, 3, '#D8F4FF').point(x, y, '#FFFFFF');
  return c.coller(smileyCaca(7, '#6A7694', '#F0F6FF'), 9, 14).contour(ENCRE);
}
