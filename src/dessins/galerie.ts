// L'affiche des égouts : une grande galerie voûtée, en vraie perspective. Au bout, un petit rond de soleil couchant.
// Chaque pixel de brique est calculé : à quelle distance il est, et où il tombe sur la voûte.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, hasard } from './calque';

/** Le point de fuite : la sortie, la rivière. */
export const FUITE = { x: 190, y: 136 } as const;
/** Le rayon de la sortie, en px. */
const SORTIE = 15;
/** Une unité de distance : là où la voûte fait 200 px de rayon. Puis la hauteur du quai, celle de l'eau, et la demi-largeur du canal, en rayons de voûte. */
const [LOIN, QUAI, EAU, CANAL] = [200, 0.36, 0.45, 0.62];
/** L'arche de Raoul, dans le mur de droite : entre quelles distances, et jusqu'à quelle hauteur. */
const ARCHE = { de: 1.12, a: 1.62, haut: 0.17 } as const;

const BRIQUES = ['#071512', '#0C2420', '#13362E', '#1E4C3E', '#2E6650', '#458464', '#68A67C'];
const PIERRES = ['#0C1C1A', '#162E2A', '#25463E', '#3A6256', '#578474', '#7CA894', '#A8CCB4'];
const TIEDES = ['#1A2420', '#33382A', '#5C4A30', '#946238', '#D08A48', '#F4B868', '#FFD890'];
const EAUX = ['#04120F', '#071E1A', '#0C2C26', '#134036', '#1F5848', '#34785E', '#5A9C78'];

/** La bouche d'égout ouverte, dans la voûte : la rue est juste là. */
export const BOUCHE = { x: 86, y: 11 } as const;

/** Les lanternes de la galerie : la distance, et le côté. */
export const LANTERNES = [[1.9, -1], [2.9, 1], [4.4, -1], [6.4, 1]] as const;
/** Où tombe une lanterne à l'écran. */
export const lanterneEn = ([z, cote]: (typeof LANTERNES)[number]): { x: number; y: number; r: number } => ({ x: FUITE.x + cote * (LOIN / z) * 0.93, y: FUITE.y - (LOIN / z) * 0.2, r: 26 / z });

export function galerie(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, matiere(x, y));
  // Le soleil, tout petit, posé sur l'eau de la rivière.
  for (let y = -SORTIE; y <= 4; y++) for (let x = -SORTIE; x <= SORTIE; x++) {
    if (Math.hypot(x, y) > SORTIE) continue;
    const d = Math.hypot(x, y + 3);
    c.point(FUITE.x + x, FUITE.y + y, y > 2 ? '#E8844A' : d < 6.5 ? '#FFFBE0' : d < 8 ? '#FFE9A0' : y < -9 ? '#F08A5A' : y < -5 ? '#F8A864' : '#FFC878');
  }
  bouche(c);
  tuyauteries(c);
  echelle(c);
  mousses(c);
  return c;
}

const trame = (x: number, y: number): number => ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
const dansLaRampe = (rampe: readonly string[], ton: number, x: number, y: number): string => {
  const p = Math.max(0, Math.min(rampe.length - 1, ton * (rampe.length - 1)));
  return rampe[Math.min(rampe.length - 1, Math.floor(p) + (p % 1 > trame(x, y) ? 1 : 0))]!;
};

/** La couleur d'un point : voûte, mur, quai, bord du canal ou eau. */
function matiere(x: number, y: number): string {
  const [dx, dy] = [x + 0.5 - FUITE.x, y + 0.5 - FUITE.y];
  const rayon = Math.hypot(dx, dy);
  // La distance à laquelle on touche la voûte ou le mur, puis le quai, puis l'eau.
  const zMur = LOIN / (dy < 0 ? rayon : Math.abs(dx) || 0.01);
  const zQuai = dy > 0 ? (LOIN * QUAI) / dy : Infinity;
  const zEau = dy > 0 ? (LOIN * EAU) / dy : Infinity;
  const enX = (z: number): number => (dx * z) / LOIN;
  const lumiere = (z: number, px: number, py: number): number => {
    let l = 0.36 / (0.55 + z * 0.36) + 0.1;
    for (const lampe of LANTERNES) {
      const { x: lx, y: ly, r } = lanterneEn(lampe);
      l += 0.62 * Math.max(0, 1 - Math.hypot(px - lx, (py - ly) * 1.1) / (r * 3.6)) ** 1.5;
    }
    // Le rayon de lune qui tombe de la bouche ouverte.
    l += 0.42 * Math.max(0, 1 - Math.hypot(px - BOUCHE.x, (py - 14) * 1.1) / 84) ** 1.2;
    return l;
  };
  const tiede = (z: number): boolean => z > 4.2 + trame(x, y) * 5;

  if (zEau < zMur && Math.abs(enX(zEau)) < CANAL) {
    // L'eau : des rides serrées au loin, larges devant. Elle prend la couleur du ciel d'en face.
    const ride = Math.sin(zEau * 34 + Math.sin(dx * 0.05 * zEau) * 2.2) * 0.5 + 0.5;
    const milieu = Math.max(0, 1 - Math.abs(dx) / (7 + dy * 0.34));
    const ton = 0.14 + 0.16 / zEau + ride * 0.12 + (hasard(x >> 3, y, 1301) - 0.5) * 0.1;
    return milieu > 0.15 && hasard(x >> 2, y, 1302) < milieu * (0.95 - dy * 0.007) ? dansLaRampe(TIEDES, 0.98 - dy * 0.0095 - (1 - milieu) * 0.3, x, y) : dansLaRampe(EAUX, ton, x, y);
  }
  if (zQuai < zMur) {
    if (Math.abs(enX(zQuai)) < CANAL) {
      // Le bord du quai, vu de face : la pierre mouillée.
      const z = (LOIN * CANAL) / Math.abs(dx);
      return dansLaRampe(tiede(z) ? TIEDES : PIERRES, lumiere(z, x, y) * 0.55 + ((z * 3.2) % 1 < 0.07 * z ? -0.16 : 0), x, y);
    }
    const [dalle, rang] = [zQuai * 2.6, (Math.abs(enX(zQuai)) - CANAL) * 7];
    const joint = dalle % 1 < 0.06 * zQuai || (rang % 1 < 0.05 * zQuai && zQuai < 3);
    const bord = Math.abs(enX(zQuai)) < CANAL + 0.035;
    return dansLaRampe(tiede(zQuai) ? TIEDES : PIERRES, lumiere(zQuai, x, y) * 0.86 + (bord ? 0.22 : 0) + (joint ? -0.2 : 0) + (hasard(Math.floor(dalle), Math.floor(rang), 1303) - 0.5) * 0.12, x, y);
  }
  if (rayon < SORTIE && dy < 3) return '#FFC878';
  const z = zMur;
  // Le long de la voûte : l'angle au-dessus, la hauteur en dessous.
  const arc = dy < 0 ? Math.atan2(-dy, Math.abs(dx)) : -(dy * z) / LOIN;
  if (dx > 0 && z > ARCHE.de && z < ARCHE.a) {
    const milieu = (ARCHE.de + ARCHE.a) / 2;
    const cintre = ARCHE.haut + 0.14 * Math.sqrt(Math.max(0, 1 - ((z - milieu) / ((ARCHE.a - ARCHE.de) / 2)) ** 2));
    if (arc < cintre - 0.045) return '#030607';
    if (arc < cintre + 0.02) return dansLaRampe(PIERRES, lumiere(z, x, y) + 0.12 + ((arc * 14) % 1 < 0.12 ? -0.3 : 0), x, y);
  }
  // Un anneau de pierre à intervalles réguliers : c'est lui qui creuse la galerie.
  const anneau = (z + 0.18) % 0.78;
  if (anneau < 0.13) {
    const claveau = (arc * 7.5) % 1;
    return dansLaRampe(tiede(z) ? TIEDES : PIERRES, lumiere(z, x, y) * 1.02 + (anneau < 0.025 ? 0.24 : anneau > 0.11 ? -0.2 : 0.05) + (Math.abs(claveau) < 0.06 && z < 3.4 ? -0.24 : 0), x, y);
  }
  const rang = Math.floor(arc / 0.075);
  const long = z / 0.165 + (rang & 1) * 0.5;
  const [fz, fa] = [long - Math.floor(long), arc / 0.075 - rang];
  const joint = z < 4 && (fa < 0.13 * Math.min(2, z) || fz < 0.055 * z);
  const ombre = anneau < 0.2 ? -0.13 : 0;
  return dansLaRampe(tiede(z) ? TIEDES : BRIQUES, lumiere(z, x, y) + ombre + (joint ? -0.19 : fa > 0.8 ? 0.07 : 0) + (hasard(Math.floor(long), rang, 1304) - 0.5) * 0.2, x, y);
}

/** La bouche d'égout ouverte, en haut à gauche : la nuit, la pluie, et son couvercle poussé de côté. */
function bouche(c: Calque): void {
  const { x, y } = BOUCHE;
  c.ovale(x, y, 26, 11, '#0A1614').ovale(x, y - 1, 24, 10, '#7CA894').ovale(x, y - 2, 22, 8.6, '#1C3060').ovale(x + 2, y - 3, 17, 6, '#2E4C8A').ovale(x + 5, y - 4, 10, 3.4, '#5078B8');
  for (const [dx, dy] of [[-12, -4], [-4, -6], [12, -2], [2, 1], [-8, 2]] as const) c.point(x + dx, y + dy, '#E8F0FF');
  // Le couvercle, qui dépasse.
  c.forme([[x - 34, 0], [x - 8, 0], [x - 13, 7], [x - 30, 6]], '#0A1014').forme([[x - 32, 0], [x - 10, 0], [x - 14, 5], [x - 29, 4]], '#46586A').rect(x - 28, 1, 13, 1, '#8298A8').rect(x - 24, 3, 2, 1, '#22303E').rect(x - 18, 3, 2, 1, '#22303E');
}
/** De la fonte sous la voûte, un coude, et une fuite qu'on ne réparera jamais. */
function tuyauteries(c: Calque): void {
  const tuyau = (points: readonly (readonly [number, number])[], e: number, [nuit, base, clair]: readonly [string, string, string]): void => {
    for (let i = 1; i < points.length; i++) {
      const [[x1, y1], [x2, y2]] = [points[i - 1]!, points[i]!];
      const n = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
      for (let k = 0; k <= n; k += 0.5) {
        const [x, y] = [x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n];
        c.ovale(x, y, e, e, nuit);
      }
    }
    for (let i = 1; i < points.length; i++) {
      const [[x1, y1], [x2, y2]] = [points[i - 1]!, points[i]!];
      const n = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
      for (let k = 0; k <= n; k += 0.5) c.ovale(x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n, e - 1.4, e - 1.4, base);
      for (let k = 0; k <= n; k += 0.5) c.point(x1 + ((x2 - x1) * k) / n - 1, y1 + ((y2 - y1) * k) / n - e * 0.45, clair);
    }
  };
  tuyau([[388, 18], [344, 26], [322, 48], [318, 78]], 6, ['#0A1816', '#4A6A6E', '#9CBEBC']);
  tuyau([[388, 4], [330, 6], [296, 20]], 4, ['#0A1816', '#6A5048', '#B08A74']);
  for (const [x, y] of [[346, 25], [320, 62]] as const) c.ovale(x, y, 8, 5, '#0A1816').ovale(x, y, 7, 4, '#7A4A3E').rect(x - 5, y - 3, 9, 1, '#C08468');
  c.ovale(318, 80, 8, 4, '#0A1816').ovale(318, 80, 7, 3, '#5E8084').ovale(318, 81, 5, 2, '#081210');
}
/** Une échelle scellée dans le mur : par là, on remonte. Personne ne remonte. */
function echelle(c: Calque): void {
  for (const x of [12, 30]) c.trait(x + 1, 24, x - 5, 196, '#04100E', 4).trait(x, 24, x - 6, 196, '#5E7670', 3).trait(x, 24, x - 6, 196, '#A8C4B4');
  for (let i = 0; i < 13; i++) {
    const y = 32 + i * 13;
    const x = 12 - ((y - 24) / 172) * 6;
    c.rect(x, y + 2, 19, 1, '#04100E').rect(x, y, 19, 2, '#7E9A8E').rect(x, y, 19, 1, '#B8D0C0');
  }
}
/** De la mousse qui pend des anneaux et des bords du quai. */
function mousses(c: Calque): void {
  const [sombre, claire] = [couleur('#2C6A34'), couleur('#5A9A44')];
  for (let i = 0; i < 90; i++) {
    const a = 0.12 + hasard(i, 1311) * 2.9;
    const r = LOIN / (0.6 + Math.floor(hasard(i, 1312) * 4) * 0.78);
    const [x, y] = [Math.round(FUITE.x + Math.cos(a) * r), Math.round(FUITE.y - Math.sin(a) * r)];
    const long = Math.round((2 + hasard(i, 1313) * 9) * Math.min(1, r / 90));
    for (let k = -2; k <= 2; k++) for (let j = 0; j < long - Math.abs(k) * 2 + hasard(i, k, 1314) * 3; j++) if (c.lire(x + k, y + j) !== 0) c.point(x + k, y + j, j < 2 ? claire : sombre);
  }
}

/** Une demi-gondole dans un rouleau vide : le carton d'un côté, le carton de l'autre, et eux au milieu. 190 × 58, le plancher est en (95, 40). */
export const GONDOLE = { l: 190, h: 60, plancher: 38 } as const;
/** Le fond, derrière eux. */
export function gondoleFond(): Calque {
  const c = new Calque(GONDOLE.l, GONDOLE.h);
  c.forme([[14, 34], [22, 12], [40, 8], [150, 8], [168, 12], [176, 34]], '#E2C79C').forme([[18, 34], [26, 15], [42, 11], [148, 11], [164, 15], [172, 34]], '#F0DCB8');
  for (let i = 0; i < 7; i++) c.trait(34 + i * 20, 12, 24 + i * 20, 34, '#E2C79C');
  c.rect(40, 8, 110, 2, '#FFF8E4').trait(22, 12, 40, 8, '#FFF8E4', 2).trait(150, 8, 167, 12, '#FFF8E4', 2);
  return c.contour('#5A3E2C');
}
/** Le flanc, devant eux : la colle en spirale du rouleau, une proue qui rebique, une guirlande de papier. */
export function gondoleFlanc(): Calque {
  const c = new Calque(GONDOLE.l, GONDOLE.h);
  c.forme([[6, 22], [14, 33], [176, 33], [184, 22], [180, 40], [160, 56], [30, 56], [10, 40]], '#EBD5AC');
  c.forme([[12, 34], [178, 34], [174, 41], [156, 48], [34, 48], [16, 41]], '#FAECCF');
  for (let i = 0; i < 8; i++) c.trait(24 + i * 17, 34, 38 + i * 17, 55, '#D8BC8C').trait(25 + i * 17, 34, 39 + i * 17, 55, '#FFF6E0');
  c.rect(14, 33, 162, 2, '#FFFBEE');
  // La proue et la poupe : le carton s'enroule.
  for (const [x, s] of [[8, -1], [182, 1]] as const) {
    c.forme([[x - s * 2, 38], [x + s * 5, 14], [x + s * 1, 4], [x - s * 8, 8], [x - s * 6, 26]], '#F2DEB8').ovale(x - s * 3, 7, 5, 5, '#FAECCF').ovale(x - s * 3, 7, 2.4, 2.4, '#C8A878');
  }
  c.teinter('#C8A878', (_x, y, avant) => avant !== 0 && y > 51);
  // Une feuille de papier rose en guise de drapé, et son nœud.
  for (let x = 40; x < 152; x++) {
    const pend = 36 + Math.abs(Math.sin((x - 40) * Math.PI / 28)) * 7;
    c.rect(x, 35, 1, pend - 35, x % 28 < 3 ? '#C87890' : (x * 7) % 11 < 2 ? '#F8C8D0' : '#E8A0B0');
  }
  return c.contour('#5A3E2C');
}
/** Une capsule de bouteille, et sa bougie. La flamme est peinte à part. */
export function capsule(): Calque {
  const c = new Calque(18, 20).rect(7, 2, 5, 12, '#F8F0E0').rect(7, 2, 1, 12, '#FFFFFF').rect(11, 3, 1, 11, '#D0C0B0').rect(6, 5, 1, 4, '#F8F0E0').forme([[1, 13], [17, 13], [15, 19], [3, 19]], '#8A98A8');
  for (let x = 2; x < 17; x += 3) c.rect(x, 13, 1, 6, '#C8D4DC');
  return c.rect(1, 12, 16, 2, '#E0E8EC').contour('#2A2430');
}
/** Les barreaux de Raoul, en perspective, devant ses yeux. */
export function barreaux(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let i = 0; i < 5; i++) {
    const z = ARCHE.de + 0.045 + (i / 4) * (ARCHE.a - ARCHE.de - 0.09);
    const x = Math.round(FUITE.x + LOIN / z);
    const milieu = (ARCHE.de + ARCHE.a) / 2;
    const haut = ARCHE.haut + 0.14 * Math.sqrt(Math.max(0, 1 - ((z - milieu) / ((ARCHE.a - ARCHE.de) / 2)) ** 2)) - 0.05;
    const e = z < 1.3 ? 3 : 2;
    const [y1, y2] = [FUITE.y - Math.tan(haut) * (LOIN / z), FUITE.y + (LOIN / z) * QUAI];
    c.rect(x, y1, e, y2 - y1, '#5A7A74').rect(x, y1, 1, y2 - y1, '#A0BEB0').rect(x + e - 1, y1, 1, y2 - y1, '#26403C');
  }
  return c;
}
/** Le milieu de l'arche de Raoul, à l'écran. */
export const CHEZ_LUI = { x: Math.round(FUITE.x + LOIN / ((ARCHE.de + ARCHE.a) / 2)) + 2, y: 134 } as const;
