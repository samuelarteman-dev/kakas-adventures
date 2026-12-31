// L'immeuble au-dessus des égouts, la nuit. Cinq étages, une seule fenêtre qui compte : les toilettes du troisième. Kévin habite là.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, degrade, hasard } from './calque';

/** Le mur, l'étage, et la petite fenêtre en verre dépoli du troisième. */
export const IMMEUBLE = { x: 98, l: 188, toit: 30, etage: 27, bas: 165, trottoir: 196 } as const;
export const FENETRE_DE_KEVIN = { x: 184, y: 90, l: 13, h: 17 } as const;

/** Une fenêtre à deux battants, son balcon de fer, éteinte ou allumée. */
function fenetre(c: Calque, x: number, y: number, allumee: string | undefined, volets: boolean): void {
  c.rect(x - 2, y - 2, 17, 22, '#5A5870').rect(x - 2, y - 2, 17, 1, '#8684A0').rect(x, y, 13, 19, allumee ?? '#141830');
  if (allumee) c.rect(x, y, 13, 6, '#FFE9B0');
  else c.forme([[x + 1, y + 18], [x + 9, y + 1], [x + 12, y + 1], [x + 4, y + 18]], '#20284A');
  c.rect(x + 6, y, 1, 19, '#6C6A84').rect(x, y + 6, 13, 1, '#6C6A84');
  if (volets) for (const vx of [x - 8, x + 16]) {
    c.rect(vx, y - 1, 5, 20, '#2C3A54');
    for (let k = 1; k < 19; k += 2) c.rect(vx, y + k, 5, 1, '#40506E');
  }
  c.rect(x - 4, y + 12, 21, 1, '#0C0C18');
  for (let k = 0; k < 11; k++) c.rect(x - 4 + k * 2, y + 13, 1, 6, '#0C0C18');
  c.rect(x - 4, y + 19, 21, 2, '#6A6882');
}

/** La rue, l'immeuble et ses voisins. La fenêtre de Kévin est éteinte : la scène l'allume. */
export function facadeDeNuit(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#060818', '#0A0E26', '#111838', '#1A2248', '#262C56']);
  for (let i = 0; i < 60; i++) c.point(hasard(i, 1201) * c.l, hasard(i, 1202) * 70, i % 4 ? '#5A66A0' : '#DDE4FF');
  // Les toits d'en face, loin derrière.
  for (let i = 0; i < 9; i++) {
    const [x, h] = [i * 46 - 12, 40 + hasard(i, 1203) * 46];
    c.rect(x, 196 - h - 70, 48, h + 70, i % 2 ? '#0E1430' : '#121A3A');
    c.rect(x + 8 + hasard(i, 1204) * 20, 196 - h - 80, 6, 12, '#0E1430');
    for (let k = 0; k < 7; k++) if (hasard(i, k, 1205) > 0.7) c.rect(x + 6 + (k % 3) * 14, 140 - h + (k >> 1) * 15, 3, 4, '#3A3C5C');
  }
  const { x, l, toit, etage, bas, trottoir } = IMMEUBLE;
  // Le toit en zinc, ses chiens-assis et ses cheminées.
  for (const [cx, h] of [[x + 14, 20], [x + 26, 15], [x + l - 34, 22], [x + l - 20, 16]] as const) c.rect(cx, toit - h - 6, 8, h + 8, '#5A3A38').rect(cx, toit - h - 6, 2, h + 8, '#7E5650').rect(cx + 1, toit - h - 10, 2, 5, '#8A4A38').rect(cx + 5, toit - h - 10, 2, 5, '#8A4A38');
  c.forme([[x - 4, toit], [x + 10, toit - 21], [x + l - 10, toit - 21], [x + l + 4, toit]], '#34405E').rect(x + 10, toit - 21, l - 20, 1, '#7C8CB0');
  for (let k = 0; k < 24; k++) c.trait(x - 2 + k * 8, toit - 1, x + 11 + k * 7, toit - 20, '#2A344E');
  for (const fx of [x + 38, x + 88, x + 138]) c.rect(fx - 1, toit - 16, 14, 16, '#1C2438').rect(fx, toit - 15, 12, 3, '#6A7898').rect(fx + 2, toit - 11, 8, 10, '#141A30').rect(fx + 5, toit - 11, 1, 10, '#4A5878');
  // Le mur : de la vieille pierre, plus claire là où tape le lampadaire.
  for (let yy = toit; yy < trottoir; yy++) for (let xx = x; xx < x + l; xx++) {
    const lampe = Math.max(0, 1 - Math.hypot(xx - x - l + 6, (yy - 158) * 0.9) / 92);
    const ton = 0.34 + lampe * 1.5 + (hasard(xx >> 2, yy >> 1, 1206) - 0.5) * 0.18 + (((xx & 1) * 2 + ((xx ^ yy) & 1)) / 4 - 0.4) * 0.5;
    c.point(xx, yy, ['#383A54', '#444660', '#54546C', '#6E6A76', '#948874'][Math.max(0, Math.min(4, Math.floor(ton * 2.4)))]!);
  }
  for (let k = 0; k <= 5; k++) c.rect(x - 3, toit + k * etage - 2, l + 6, 3, '#747488').rect(x - 3, toit + k * etage - 2, l + 6, 1, '#9A9AAC').rect(x - 3, toit + k * etage + 1, l + 6, 1, '#262A42');
  for (const cote of [x, x + l - 7]) for (let yy = toit + 3; yy < bas; yy += 8) c.rect(cote, yy, 7, 7, '#5C5C72').rect(cote, yy, 7, 1, '#80809A');
  // Cinq étages de quatre fenêtres. Au milieu, la colonne des toilettes : une petite fenêtre par étage.
  const eclairees: Record<string, string> = {};
  for (let k = 0; k < 5; k++) {
    const y = toit + k * etage + 4;
    for (const [i, dx] of [20, 56, 118, 154].entries()) fenetre(c, x + dx, y, eclairees[`${k} ${i}`], (i + k) % 3 !== 0);
    const { x: fx, l: fl, h } = FENETRE_DE_KEVIN;
    c.rect(fx - 2, y + 1, fl + 4, h + 4, '#5A5870').rect(fx - 2, y + 1, fl + 4, 1, '#8684A0').rect(fx, y + 3, fl, h, '#181D36').rect(fx + 6, y + 3, 1, h, '#4A4A64').rect(fx, y + 11, fl, 1, '#4A4A64').rect(fx - 3, y + 21, fl + 6, 2, '#6A6882');
    for (let q = 0; q < 14; q++) c.point(fx + 1 + hasard(q, k, 1207) * 11, y + 4 + hasard(q, k, 1208) * 15, '#262E50');
  }
  // La gouttière et la descente des eaux.
  c.rect(x + l - 14, toit, 4, bas - toit + 30, '#2A3248').rect(x + l - 14, toit, 1, bas - toit + 30, '#5E6C8C');
  for (let yy = toit + 14; yy < bas; yy += 27) c.rect(x + l - 15, yy, 6, 2, '#8290AC');
  // Le rez-de-chaussée : une porte cochère, deux rideaux de fer.
  c.rect(x, bas, l, trottoir - bas, '#3A3A52').rect(x, bas - 3, l, 4, '#80809A').rect(x, bas + 1, l, 1, '#1E2036');
  for (const [gx, gl] of [[x + 10, 56], [x + 122, 48]] as const) {
    c.rect(gx, bas + 4, gl, trottoir - bas - 4, '#22263C');
    for (let yy = bas + 9; yy < trottoir; yy += 3) c.rect(gx + 1, yy, gl - 2, 2, '#343A54');
    c.rect(gx, bas + 4, gl, 4, '#5A3A4A');
  }
  c.rect(x + 78, bas + 3, 30, 30, '#1E1A28').rect(x + 80, bas + 5, 26, 28, '#2E4A44').rect(x + 92, bas + 5, 2, 28, '#1A2A28').rect(x + 82, bas + 8, 8, 10, '#22362E').rect(x + 96, bas + 8, 8, 10, '#22362E').rect(x + 90, bas + 19, 1, 3, '#E0C070').rect(x + 95, bas + 19, 1, 3, '#E0C070');
  // Le trottoir et la chaussée mouillée.
  c.rect(0, trottoir, c.l, 5, '#4A4C62').rect(0, trottoir, c.l, 1, '#7A7C96').rect(0, trottoir + 5, c.l, c.h, '#1A1E34');
  for (let i = 0; i < 90; i++) c.rect(hasard(i, 1209) * c.l, trottoir + 6 + hasard(i, 1210) * 14, 4 + hasard(i, 1211) * 9, 1, i % 3 ? '#232944' : '#2E3654');
  // Le lampadaire, au coin.
  const px = x + l + 16;
  c.rect(px, 124, 3, trottoir - 122, '#10142A').rect(px, 124, 1, trottoir - 122, '#4A5676').rect(px - 2, trottoir - 8, 7, 9, '#10142A').forme([[px - 5, 124], [px - 3, 112], [px + 5, 112], [px + 7, 124]], '#FFE9A8').rect(px - 6, 109, 15, 3, '#10142A').rect(px - 2, 106, 7, 3, '#10142A').rect(px - 6, 124, 15, 2, '#10142A');
  return c;
}
/** Le milieu de la lampe du lampadaire. */
export const LAMPADAIRE = { x: IMMEUBLE.x + IMMEUBLE.l + 17, y: 118 } as const;

/** Une main qui tient une fourchette, et la manche d'un pyjama rayé. La pointe est en (8, 118). */
export function mainALaFourchette(): Calque {
  const c = new Calque(120, 124);
  manche(c, [[120, 0], [120, 44], [82, 60], [66, 34]]);
  // Le manche, puis les dents.
  c.trait(60, 52, 18, 96, '#8A94AC', 5).trait(60, 51, 18, 95, '#E8EEF8', 2);
  c.forme([[22, 88], [28, 96], [18, 108], [8, 98]], '#C8D0E0').forme([[21, 90], [24, 93], [14, 103], [10, 99]], '#F4F8FF');
  for (const [dx, dy] of [[0, 0], [3.4, 3.2], [6.8, 6.4]] as const) c.trait(10 + dx, 100 + dy, 2 + dx, 109 + dy, '#A8B2C8', 2);
  // Le poing : quatre doigts repliés, et le pouce dessus.
  c.ovale(66, 48, 15, 13, '#CC9468').ovale(65, 46, 13, 11, '#E8B88C');
  for (let i = 0; i < 4; i++) c.ovale(54 + i * 5, 55 + i * 2.4 - (i === 3 ? 2 : 0), 4, 6, '#A87048').ovale(53.5 + i * 5, 54 + i * 2.4 - (i === 3 ? 2 : 0), 3.2, 5, '#E8B88C').point(52 + i * 5, 51 + i * 2.4, '#FFDCB8');
  c.ovale(58, 42, 9, 4, '#A87048').ovale(57, 41, 8, 3, '#F4C89C').ovale(51, 41, 2, 2, '#FFE8D0');
  return c.contour('#2A1420');
}

/** La même main, ouverte, qui descend cueillir. Les doigts sont en bas, le bras sort par le haut. */
export function mainQuiCueille(fermee: boolean): Calque {
  const c = new Calque(70, 120);
  manche(c, [[14, 0], [56, 0], [50, 58], [22, 58]]);
  c.ovale(36, 72, 15, 16, '#CC9468').ovale(35, 70, 13, 14, '#E8B88C');
  for (let i = 0; i < 4; i++) {
    const [x, plie] = [25 + i * 7.5, fermee ? 0.5 : 1];
    c.ovale(x, 86 + 6 * plie, 4, 13 * plie + 3, '#A87048').ovale(x - 0.6, 85 + 6 * plie, 3, 12 * plie + 3, '#E8B88C').ovale(x - 1, 95 * plie + 44 * (1 - plie), 1.6, 2, '#FFE8D0');
  }
  c.ovale(fermee ? 22 : 17, 80, 4, 10, '#A87048').ovale(fermee ? 21.5 : 16.5, 79, 3, 9, '#F4C89C');
  return c.contour('#2A1420');
}

/** Du coton rayé : le pyjama de Kévin. */
function manche(c: Calque, coins: readonly (readonly [number, number])[]): void {
  const tissu = new Calque(c.l, c.h).forme(coins, '#C8D4EC');
  tissu.teinter('#3E68B0', (x, y, avant) => avant !== 0 && (((x - y * 0.12) % 8) + 8) % 8 < 3);
  tissu.teinter('#8A98B8', (x, y, avant) => avant === couleur('#C8D4EC') && Math.sin(x * 0.3 + y * 0.16) > 0.72);
  c.coller(tissu);
}

/** La table de Kévin, vue du dessus : la nappe, l'assiette, le verre. */
export function table(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  // Une nappe à carreaux, sous une suspension.
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [u, v] = [Math.floor((x + (y - 108) * 0.2) / 22), Math.floor((y - x * 0.06) / 20)];
    const lumiere = 1 - Math.hypot(x - 192, (y - 108) * 1.4) / 260 + (((x & 1) * 2 + ((x ^ y) & 1)) / 4 - 0.4) * 0.12;
    const motif = (((u % 2) + 2) % 2) + (((v % 2) + 2) % 2);
    const tons = [['#8C7C80', '#C4B4A8', '#E8DCC8', '#FAF2E0'], ['#7A4A54', '#B47070', '#D8908A', '#EEB0A4'], ['#5A2430', '#8E3038', '#B83A40', '#D85450']][motif]!;
    c.point(x, y, tons[Math.max(0, Math.min(3, Math.floor(lumiere * 4)))]!);
  }
  // L'assiette, son ombre, un verre et une salière.
  c.ovale(198, 122, 108, 66, '#3A1820').ovale(192, 112, 106, 66, '#8E9AB4').ovale(192, 110, 105, 65, '#F4F6FC').ovale(192, 110, 76, 46, '#C4CCDE').ovale(192, 111, 74, 44, '#E8ECF6').ovale(182, 104, 52, 28, '#F6F8FE');
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    c.ovale(192 + Math.cos(a) * 91, 110 + Math.sin(a) * 55.5, 1.6, 1.4, '#4A78C0');
  }
  c.rect(26, 26, 26, 38, '#6A7C98').rect(28, 26, 22, 36, '#A8BCD4').rect(30, 28, 4, 30, '#F0F8FF').rect(28, 40, 22, 22, '#5A90C8').ovale(39, 27, 12, 4, '#D8E8F4');
  return c;
}
