// Les trois portes : une vieille porte en bois avec un cœur, un sas rond, et la cabine turquoise du festival.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, degrade, hasard } from './calque';
import { smileyCaca } from './graffitis';

/** Le coin gauche de chaque cabine, leur largeur, et la ligne du sol. */
export const PORTES = { x: [15, 138, 261], l: 108, sol: 163 } as const;
/** Le trou de la porte, depuis le coin de sa cabine. Celui du sas est rond. */
export const TROUS = [
  { x: 20, y: 40, l: 68, h: 123 },
  { x: 5, y: 48, l: 98, h: 98 },
  { x: 24, y: 54, l: 60, h: 105 },
] as const;
export const SAS = { x: 54, y: 97, r: 48 } as const;

/** Le mur, le sol, et tout ce qui ne bouge pas. Les trous des portes restent transparents. */
export function couloirDesPortes(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const [b1, b2, sol] = [130, 253, PORTES.sol];
  // 1. Les égouts : de la brique verte, de la mousse, un tuyau qui fuit.
  c.rect(0, 0, b1, sol, '#18241F');
  for (let y = 0; y < sol; y += 7) for (let x = -14 + ((y / 7) % 2) * 9; x < b1; x += 18) {
    const h = hasard(x + 40, y, 1101);
    c.rect(x, y, 17, 6, h > 0.82 ? '#3E5C50' : h > 0.35 ? '#30493F' : '#293F37').rect(x, y, 17, 1, h > 0.5 ? '#56796A' : '#3E5C50').rect(x, y + 5, 17, 1, '#1F302A');
  }
  c.rect(0, 14, b1, 11, '#3A4A50').rect(0, 15, b1, 3, '#7C929A').rect(0, 22, b1, 2, '#1E2A2E');
  for (const x of [6, 58, 110]) c.rect(x, 11, 9, 17, '#4E626A').rect(x, 11, 9, 2, '#9CB2BA').rect(x + 2, 14, 2, 2, '#C8DCE2');
  for (let i = 0; i < 46; i++) {
    const x = hasard(i, 1102) * b1;
    c.rect(x, 25 + hasard(i, 1103) * 3, 1 + (i % 2), 3 + hasard(i, 1104) * 12, ['#4E8250', '#6AA05A', '#3C6A48'][i % 3]!);
  }
  // 2. La station : des panneaux blancs, rivetés, un peu trop propres.
  c.rect(b1, 0, b2 - b1, sol, '#5A6E86');
  for (let y = -4; y < sol; y += 34) for (let x = b1 + 2; x < b2; x += 40) {
    const clair = (x + y) % 3 === 0;
    for (let j = 0; j < 32; j++) c.rect(x, y + j, 38, 1, j < 1 ? '#C8D8E8' : j > 29 ? '#6C829C' : clair ? '#94A8C0' : '#8A9EB8');
    for (const [dx, dy] of [[3, 3], [33, 3], [3, 27], [33, 27]] as const) c.rect(x + dx, y + dy, 2, 2, '#5A6E86').point(x + dx, y + dy, '#D8E6F4');
  }
  c.rect(b1, 8, b2 - b1, 14, '#26344A').rect(b1, 8, b2 - b1, 1, '#7C92B0').rect(b1, 21, b2 - b1, 1, '#0E1828');
  for (let x = b1 + 4; x < b2 - 4; x += 9) c.rect(x, 12, 6, 6, '#1A2638').rect(x, 12, 6, 1, '#3E526E');
  // 3. Le festival : la nuit tombe sur le pré, avec des guirlandes.
  const nuit = new Calque(VUE_LARGEUR - b2, sol);
  degrade(nuit, ['#120B34', '#1E1248', '#3A1C62', '#6A2C74', '#A8466E', '#E07A62']);
  for (let i = 0; i < 46; i++) nuit.point(hasard(i, 1105) * nuit.l, hasard(i, 1106) * 84, i % 3 ? '#8A86C8' : '#FFF3D8');
  for (let x = 0; x < nuit.l; x++) nuit.rect(x, 132 + Math.sin(x * 0.05) * 4, 1, 40, '#4A2060').rect(x, 146 + Math.sin(x * 0.09 + 2) * 3, 1, 40, '#2C1440');
  c.coller(nuit, b2, 0);
  for (let i = 0; i < 2; i++) for (let x = b2; x < VUE_LARGEUR; x++) {
    const y = 8 + i * 9 + Math.sin(((x - b2) / 66 + i * 0.5) * Math.PI) ** 2 * 11;
    c.point(x, y, '#0C0620');
    if ((x + i * 7) % 13 === 0) c.forme([[x - 3, y + 1], [x + 3, y + 1], [x, y + 8]], ['#FF6AA8', '#5AD8D0', '#FFD86A', '#B08AFF'][Math.floor(x / 13) % 4]!);
  }
  // Un pilier entre deux mondes : moitié pierre, moitié métal, puis moitié métal, moitié bois.
  for (const [x, g, d] of [[b1 - 5, ['#6E8272', '#46584E'], ['#B8C8DA', '#5A6E86']], [b2 - 5, ['#B8C8DA', '#5A6E86'], ['#8A5A7C', '#3A1A44']]] as const) {
    c.rect(x, 0, 5, sol, g[1]).rect(x, 0, 2, sol, g[0]).rect(x + 5, 0, 5, sol, d[1]).rect(x + 5, 0, 2, sol, d[0]);
    for (const y of [0, sol - 8]) c.rect(x - 2, y, 7, 8, g[0]).rect(x + 5, y, 7, 8, d[0]).rect(x - 2, y + 7, 14, 1, '#1A1826');
  }
  // Le carrelage, le même pour tout le monde. Il fuit vers le fond.
  for (let y = sol; y < c.h; y++) {
    const p = (y - sol + 3) / 14;
    const rang = Math.floor(Math.log2(p * 4) * 1.6);
    for (let x = 0; x < c.l; x++) c.point(x, y, (Math.floor((x - 192) / (9 + (y - sol) * 0.55) + 100) + rang) % 2 ? '#26222E' : '#1D1A25');
  }
  c.rect(0, sol, c.l, 1, '#4A4458').rect(0, sol + 1, c.l, 1, '#13111A');
  cadres(c);
  return c;
}

/** Les encadrements, puis les trous. */
function cadres(c: Calque): void {
  const [x1, x2, x3] = PORTES.x;
  const { sol } = PORTES;
  // De la pierre taillée autour du bois.
  const t1 = TROUS[0];
  for (let y = t1.y - 12; y < sol; y += 12) for (const x of [x1 + t1.x - 11, x1 + t1.x + t1.l]) c.rect(x, y, 11, 11, '#7C8E7C').rect(x, y, 11, 1, '#A4B49C').rect(x, y + 11, 11, 1, '#2A3630').rect(x + 9, y, 2, 11, '#5C6E60');
  c.forme([[x1 + t1.x - 13, t1.y], [x1 + t1.x - 8, t1.y - 13], [x1 + t1.x + t1.l + 8, t1.y - 13], [x1 + t1.x + t1.l + 13, t1.y]], '#8A9C88').rect(x1 + t1.x - 8, t1.y - 13, t1.l + 16, 1, '#B4C4AA').rect(x1 + t1.x - 13, t1.y - 1, t1.l + 26, 1, '#3A4A40');
  for (let x = x1 + t1.x + 2; x < x1 + t1.x + t1.l; x += 13) c.rect(x, t1.y - 12, 1, 11, '#5C6E60');
  // Le sas : deux anneaux boulonnés, et sa plaque.
  const [sx, sy, r] = [x2 + SAS.x, SAS.y, SAS.r];
  c.ovale(sx, sy, r + 12, r + 12, '#2A3A50').ovale(sx, sy, r + 11, r + 11, '#A8BACE').ovale(sx + 1, sy + 1, r + 9, r + 9, '#7086A0').ovale(sx, sy, r + 4, r + 4, '#D8E4F0').ovale(sx, sy, r + 2, r + 2, '#33465E');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    c.ovale(sx + Math.cos(a) * (r + 7.5), sy + Math.sin(a) * (r + 7.5), 1.6, 1.6, '#4A5E78').point(sx + Math.cos(a) * (r + 7.5) - 1, sy + Math.sin(a) * (r + 7.5) - 1, '#F0F6FC');
  }
  c.forme([[sx - 34, sol], [sx - 28, sy + r + 4], [sx + 28, sy + r + 4], [sx + 34, sol]], '#4A5E78').rect(sx - 28, sy + r + 6, 56, 1, '#A8BACE');
  for (let i = 0; i < 7; i++) c.forme([[sx - 30 + i * 9, sol - 1], [sx - 27 + i * 9, sol - 6], [sx - 23 + i * 9, sol - 6], [sx - 26 + i * 9, sol - 1]], i % 2 ? '#1A2438' : '#F0C040');
  // La cabine : le même plastique turquoise qu'au festival, en plus grand.
  const [k, encre, ombre, corps, clair, t3] = [x3, '#0A1428', '#14586C', '#2496A4', '#5AD2D0', TROUS[2]];
  c.rect(k + 84, 14, 10, 24, encre).rect(k + 85, 15, 8, 24, '#8AA0B8').rect(k + 85, 15, 2, 24, '#D0E0F0').rect(k + 83, 13, 12, 3, '#B8CCE0');
  c.ovale(k + 54, 42, 55, 16, encre).ovale(k + 54, 42, 54, 15, '#C8DCE8').ovale(k + 48, 38, 44, 9, '#F4FBFF').rect(k - 1, 42, 110, 9, encre).rect(k, 42, 108, 8, '#9CB4C8').rect(k, 42, 108, 2, '#FFFFFF').rect(k, 48, 108, 2, '#6A82A0');
  c.rect(k + 3, 50, 102, sol - 53, encre).rect(k + 4, 50, 100, sol - 54, corps).rect(k + 4, 50, 5, sol - 54, clair).rect(k + 95, 50, 9, sol - 54, ombre);
  for (const x of [11, 15, 91, 95]) c.rect(k + x, 54, 1, sol - 64, x < 40 ? clair : '#0E4254');
  c.rect(k + t3.x - 3, t3.y - 3, t3.l + 6, t3.h + 5, ombre).rect(k + t3.x - 2, t3.y - 2, t3.l + 4, 1, clair);
  c.rect(k, sol - 6, 108, 6, '#3A4A5E').rect(k, sol - 6, 108, 1, '#8AA0B8');
  c.coller(smileyCaca(11, '#FFD23A', '#5A3208', '#FFFFFF'), k + 12, 70).coller(smileyCaca(9, '#FF7AB4', '#4A0C3C', '#FFFFFF'), k + 91, 104);
  // Et les trous.
  c.rect(x1 + t1.x, t1.y, t1.l, t1.h, couleur('#000000', 0)).ovale(sx, sy, r, r, couleur('#000000', 0)).rect(k + t3.x, t3.y, t3.l, t3.h, couleur('#000000', 0));
}

/** La vieille porte en bois. Un cœur découpé dedans, et on voit au travers. */
export function porteEnBois(): Calque {
  const { l, h } = TROUS[0];
  const c = new Calque(l, h);
  const bois = ['#6E4A34', '#7C543A', '#664430', '#78503A', '#6A4632'];
  for (let i = 0; i < 5; i++) {
    const [g, d] = [Math.round((i * l) / 5), Math.round(((i + 1) * l) / 5)];
    c.rect(g, 0, d - g, h, bois[i]!).rect(g, 0, 1, h, '#A07450').rect(d - 1, 0, 1, h, '#38241C');
    for (let y = 0; y < h; y++) if (hasard(i, y >> 2, 1111) > 0.72) c.rect(g + 3 + Math.sin(y * 0.09 + i) * 2, y, 1, 1, '#553626');
    const [nx, ny] = [g + 6, 20 + hasard(i, 1112) * 84];
    c.ovale(nx, ny, 2, 3, '#4A2E20').point(nx, ny, '#2E1C14');
  }
  // Deux traverses, une écharpe, des pentures rouillées.
  for (const y of [12, h - 24]) c.rect(0, y, l, 11, '#5A3A2A').rect(0, y, l, 1, '#A07450').rect(0, y + 10, l, 1, '#2E1C14');
  c.forme([[4, h - 24], [14, h - 24], [l - 4, 24], [l - 14, 24]], '#5A3A2A').trait(4, h - 25, l - 14, 24, '#A07450');
  for (const y of [15, h - 21]) {
    c.rect(0, y, 30, 5, '#3A2A28').rect(0, y, 30, 1, '#A8644A').ovale(31, y + 2, 4, 4, '#3A2A28');
    for (let x = 4; x < 28; x += 8) c.rect(x, y + 2, 2, 2, '#D89070');
  }
  // La poignée : un anneau.
  c.ovale(l - 10, 70, 5, 6, '#2A2020').ovale(l - 10, 70, 3.4, 4.4, '#5A3A2A').ovale(l - 10, 64, 2.6, 2.6, '#C8906A').rect(l - 14, 69, 1, 3, '#E0B090');
  const coeur = (e: number, teinte: ReturnType<typeof couleur> | string): void => {
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) {
      const [u, v] = [Math.abs(x) / (9 * e), -y / (9 * e) + 0.15];
      if (u * u + (v * 1.15 - Math.sqrt(u) * 0.75) ** 2 < 1) c.point(l / 2 + x, 42 + y, teinte);
    }
  };
  coeur(1.24, '#3A241A');
  coeur(1.1, '#B88460');
  coeur(0.98, couleur('#000000', 0));
  return c;
}

/** Le disque du sas : épais, avec son volant et son petit hublot. */
export function disqueDuSas(): Calque {
  const { r } = SAS;
  const c = new Calque(2 * r + 1, 2 * r + 1);
  c.ovale(r, r, r, r, '#41566E').ovale(r, r, r - 2, r - 2, '#C4D2E2').ovale(r + 1, r + 1, r - 4, r - 4, '#9CB0C6').ovale(r, r, r - 10, r - 10, '#B4C4D6');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    c.trait(r + Math.cos(a) * 17, r + Math.sin(a) * 17, r + Math.cos(a) * (r - 6), r + Math.sin(a) * (r - 6), '#6A8098', 4).trait(r + Math.cos(a) * 17, r - 1 + Math.sin(a) * 17, r + Math.cos(a) * (r - 6), r - 1 + Math.sin(a) * (r - 6), '#E4EEF8');
  }
  c.ovale(r, r, 18, 18, '#33465E').ovale(r, r, 16, 16, '#E8B830').ovale(r + 1, r + 1, 13, 13, '#B0801C').ovale(r, r, 11, 11, '#33465E');
  for (let i = 0; i < 3; i++) c.trait(r, r, r + Math.cos(i * 2.094 + 0.5) * 14, r + Math.sin(i * 2.094 + 0.5) * 14, '#E8B830', 3);
  c.ovale(r, r, 4, 4, '#FFE9A0');
  for (let i = 0; i < 12; i++) c.rect(r - 1 + Math.cos(i * 0.5236) * (r - 6), r - 1 + Math.sin(i * 0.5236) * (r - 6), 2, 2, '#5A7088');
  return c;
}

/** La porte turquoise. Verte et libre : on t'attend. */
export function porteTurquoise(): Calque {
  const { l, h } = TROUS[2];
  const c = new Calque(l, h).rect(0, 0, l, h, '#2EA8B4').rect(0, 0, l, 2, '#5AD2D0').rect(0, 0, 2, h, '#5AD2D0').rect(l - 2, 0, 2, h, '#1A6A7C').rect(0, h - 2, l, 2, '#1A6A7C');
  for (let i = 0; i < 4; i++) c.rect(10, 8 + i * 5, l - 20, 3, '#0E4254').rect(10, 8 + i * 5, l - 20, 1, '#FFE08A');
  c.rect(8, 58, l - 16, 38, '#2496A4').rect(8, 58, l - 16, 1, '#14586C').rect(8, 58, 1, 38, '#14586C').rect(8, 95, l - 16, 1, '#5AD2D0');
  c.rect(l - 10, 48, 6, 12, '#D0DCE8').rect(l - 10, 48, 6, 2, '#FFFFFF').rect(l - 8, 57, 3, 3, '#6A7C94');
  c.rect(9, 33, 32, 14, '#0A1428').rect(10, 34, 30, 12, '#2FB85A').rect(10, 34, 30, 1, '#A8F0B4').coller(smileyCaca(10, '#FFFFFF', '#1A7A3A'), 19, 34);
  return c.coller(smileyCaca(17, '#FFD23A', '#5A3208', '#FFFFFF'), 21, 69);
}

/** Une porte vue de biais : les gonds à gauche, le bord libre vient vers nous. `angle` en radians. Dépasse de 12 px en haut et en bas. */
export function battant(porte: Calque, angle: number, tranche: string): Calque {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const l = Math.max(1, Math.round(porte.l * cos));
  const c = new Calque(l + 6, porte.h + 24);
  for (let x = 0; x < l; x++) {
    const u = (x + 0.5) / l;
    const e = 1 + 0.16 * sin * u;
    const sx = Math.min(porte.l - 1, Math.floor(u * porte.l));
    const demi = (porte.h * e) / 2;
    for (let y = 0; y < c.h; y++) {
      const v = (y - c.h / 2 + demi) / (demi * 2);
      if (v < 0 || v >= 1) continue;
      const p = porte.lire(sx, Math.floor(v * porte.h));
      if (p !== 0) c.point(x, y, p);
    }
  }
  // Son épaisseur, côté poignée, et l'ombre qui tombe quand elle s'écarte.
  const demi = (porte.h * (1 + 0.16 * sin)) / 2;
  if (sin > 0.05) c.rect(l, c.h / 2 - demi, 1 + 4 * sin, demi * 2, tranche);
  return c;
}
