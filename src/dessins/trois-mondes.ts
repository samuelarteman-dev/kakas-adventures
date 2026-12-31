// L'affiche de tout le jeu : l'espace en haut, la prairie au milieu, les égouts en dessous. Comme une maison de poupée ouverte.
// Ce qui bouge est dans scenes/accueil.ts.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, degrade, hasard, reduire } from './calque';
import { stationDehors } from './espace';
import { boule } from './volume';

/** L'horizon, le ras de l'herbe devant, et le plafond de la galerie. */
export const MONDES = { horizon: 146, terre: 180, voute: 186, quai: 204, eau: 208 } as const;
/** La cuvette : le milieu, le bord où ils sont assis, et son pied. */
export const CUVETTE = { x: 98, bord: 133, rx: 51, ry: 8, pied: 183 } as const;
/** La petite scène du festival, posée sur l'horizon. */
export const PETITE_SCENE = { x: 205, l: 52, h: 30 } as const;
/** D'où ressort le cœur de bulles : un tuyau, dans l'herbe à droite. */
export const SORTIE = { x: 364, y: 172 } as const;
/** L'arche noire où Raoul attend. */
export const TANIERE = { x: 316, y: 196 } as const;

/** Le ciel : du noir étoilé au rose du soir. */
export function cielDesTroisMondes(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#04050F', '#070A1E', '#0C1130', '#151846', '#26205C', '#40286E', '#6A3278', '#9C4278', '#D05E74', '#F4886A', '#FFB878'], 0, MONDES.horizon + 4);
  for (let y = 0; y < 100; y++) for (let x = 0; x < c.l; x++) {
    const h = hasard(x, y, 1001);
    const lait = Math.abs(y - 34 + (x - 190) * 0.16) / 20;
    if (h > 0.9975 - (lait < 1 ? 0.003 : 0)) c.point(x, y, h > 0.999 ? '#FFF8E0' : y > 66 ? '#8A6AA8' : '#8C96CC');
    else if (lait < 1 && (x + y) % 2 === 0 && hasard(x >> 1, y >> 1, 1002) > 0.6 + lait * 0.4) c.point(x, y, y > 40 ? '#2C2A66' : '#141A44');
  }
  // Des nuages couchés, roses par en dessous.
  for (const [x, y, l] of [[-10, 116, 90], [22, 122, 52], [168, 108, 74], [190, 113, 40], [300, 121, 100], [336, 127, 60], [232, 130, 60]] as const) {
    c.rect(x, y, l, 3, '#8A3E7E').rect(x + 8, y - 2, l * 0.55, 2, '#6E3278').rect(x + 5, y + 3, l - 14, 1, '#FF9A7A');
  }
  return c;
}

/** Les collines du soir, le village de tentes et la petite scène. Le coin est en (0, horizon - 40). */
export function collinesDesTroisMondes(): Calque {
  const c = new Calque(VUE_LARGEUR, 80);
  const sol = 40;
  for (let x = 0; x < c.l; x++) {
    const loin = 28 + Math.sin(x * 0.021 + 1) * 6 + Math.sin(x * 0.07) * 1.6;
    c.rect(x, loin, 1, 60, '#8C3E72').rect(x, loin, 1, 1, '#E07878');
    const pres = 37 + Math.sin(x * 0.017 + 4) * 3;
    c.rect(x, pres, 1, 60, '#5C2C5E');
  }
  // Un petit monde de tentes, chacune avec sa lampe.
  const teintes = ['#A84A78', '#3E6A92', '#B4605E', '#3E8488', '#7A56A4'];
  for (let i = 0; i < 74; i++) {
    const x = hasard(i, 1011) * c.l;
    if (Math.abs(x - PETITE_SCENE.x) < 34) continue;
    const [y, l] = [sol + 1 + hasard(i, 1012) * 6, 5 + hasard(i, 1013) * 4];
    c.forme([[x - l / 2, y], [x, y - l * 0.7], [x + l / 2, y]], teintes[i % 5]!).point(x, y - 1, '#FFE08A').point(x + 1, y, '#FFC46A');
  }
  // La scène : une arche, deux tours de son, un écran.
  const { x: sx, l, h } = PETITE_SCENE;
  const [g, haut] = [sx - l / 2, sol + 4 - h];
  c.rect(g, haut + 8, 7, h - 8, '#140C2C').rect(g + l - 7, haut + 8, 7, h - 8, '#140C2C');
  for (let y = haut + 10; y < sol; y += 5) c.rect(g + 2, y, 3, 3, '#5A4A92').rect(g + l - 5, y, 3, 3, '#5A4A92');
  for (let x = 0; x < l; x++) {
    const p = (x - l / 2) / (l / 2);
    c.rect(g + x, haut + p * p * 8, 1, 5, '#1E1240').rect(g + x, haut + p * p * 8, 1, 1, '#FF7AB4');
  }
  c.rect(g + 8, haut + 7, l - 16, h - 14, '#0C0720').rect(g + 7, sol - 3, l - 14, 2, '#FFD8F0').rect(g + 7, sol - 1, l - 14, 6, '#1A0E38');
  return c;
}

/** Le pré devant, jusqu'à la coupe dans la terre. Le coin est en (0, horizon). */
export function preDesTroisMondes(): Calque {
  const { horizon, terre } = MONDES;
  const c = new Calque(VUE_LARGEUR, terre - horizon + 6);
  for (let x = 0; x < c.l; x++) {
    const haut = 5 + Math.sin(x * 0.02 + 0.6) * 2.4 + Math.sin(x * 0.06) * 0.8;
    for (let y = Math.round(haut); y < c.h; y++) {
      const p = (y - haut) / (c.h - haut);
      const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4;
      c.point(x, y, ['#7A5A5A', '#54563E', '#3E5238', '#2E4632', '#24392C'][Math.min(4, Math.floor(p * 4 + trame * 0.9))]!);
    }
    c.point(x, haut, '#F0A070');
  }
  // Des brins, plus grands devant, et quelques fleurs du soir.
  for (let i = 0; i < 620; i++) {
    const [x, p] = [hasard(i, 1021) * c.l, hasard(i, 1022)];
    const y = 9 + p * (c.h - 9);
    c.rect(x, y - 1 - p * 3, 1, 2 + p * 3, ['#6A7A4A', '#4E6E44', '#86905A', '#34523A'][i % 4]!);
  }
  for (let i = 0; i < 34; i++) {
    const [x, p] = [hasard(i, 1023) * c.l, hasard(i, 1024)];
    const y = 12 + p * (c.h - 16);
    c.rect(x, y, p > 0.5 ? 2 : 1, p > 0.5 ? 2 : 1, ['#FFD8E8', '#F4B8D8', '#FFF0D8'][i % 3]!);
  }
  return c;
}

/** Un tuyau de jardin qui sort de terre, coudé, pour souffler des bulles. Le coin est en (SORTIE.x - 9, SORTIE.y - 2). */
export function tuyauDeSortie(): Calque {
  const c = new Calque(20, 24);
  c.rect(5, 4, 10, 20, '#6C8494').rect(6, 4, 3, 20, '#B8CCD8').rect(12, 4, 2, 20, '#42586A');
  return c.rect(3, 1, 14, 5, '#8AA2B2').rect(3, 1, 14, 1, '#E8F4FA').rect(4, 1, 12, 2, '#1C2A38').contour('#1A2430');
}

/** L'énorme cuvette plantée dans l'herbe : le réservoir derrière, la lunette, le ventre et le pied. 124 × 96, le coin en (28, 90). */
export const PLACE_DE_LA_CUVETTE = { x: 28, y: 90 } as const;
export function cuvetteGeante(): Calque {
  const c = new Calque(126, 98);
  const { x: cx, bord: cb, rx, ry } = CUVETTE;
  const [m, bord] = [cx - PLACE_DE_LA_CUVETTE.x, cb - PLACE_DE_LA_CUVETTE.y];
  const porcelaine = ['#56668E', '#8090B8', '#B0BEDA', '#DCE6F4', '#FFFFFF'];
  const ton = (lumiere: number, x: number, y: number): string => porcelaine[Math.max(0, Math.min(4, Math.floor((lumiere + (((x & 1) * 2 + ((x ^ y) & 1)) / 4 - 0.4) * 0.14) * 5)))]!;
  // Le réservoir, un peu bombé, son couvercle, et son gros bouton.
  for (let y = 14; y < bord + 14; y++) for (let x = 4; x < 32; x++) c.point(x, y, ton(0.86 - (x - 4) / 60 - (y - 14) / 90, x, y));
  c.rect(2, 9, 32, 6, '#DCE6F4').rect(2, 9, 32, 2, '#FFFFFF').rect(2, 14, 32, 1, '#8090B8').rect(13, 6, 9, 3, '#8A6A2A').rect(14, 5, 7, 2, '#F0D080');
  c.rect(7, 18, 3, 18, '#FFFFFF').rect(4, 30, 28, 1, '#B0BEDA');
  // L'équerre qui le tient à la cuvette.
  for (let y = bord + 14; y < bord + 32; y++) for (let x = 10 + (y - bord - 14) * 0.9; x < 44; x++) c.point(x, y, ton(0.5 - (y - bord - 14) / 60, Math.round(x), y));
  // Le ventre : bombé devant, creusé derrière, et un pied solide.
  const points = [[0, -40, rx - 1], [0.14, -39, rx - 1.5], [0.34, -35, rx - 9], [0.52, -30, rx - 23], [0.68, -28, rx - 31], [0.84, -29, rx - 31], [1, -34, rx - 25]] as const;
  const bords = (p: number): readonly [number, number] => {
    const i = Math.max(1, points.findIndex(([q]) => q >= p));
    const [[p1, g1, d1], [p2, g2, d2]] = [points[i - 1]!, points[i]!];
    const e = (p - p1) / (p2 - p1);
    return [g1 + (g2 - g1) * e, d1 + (d2 - d1) * e];
  };
  const bas = CUVETTE.pied - PLACE_DE_LA_CUVETTE.y;
  for (let y = bord; y < bas; y++) {
    const p = (y - bord) / (bas - bord - 1);
    const [g, d] = bords(p);
    for (let x = Math.round(g); x <= d; x++) {
      const n = ((x - g) / (d - g)) * 2 - 1;
      c.point(m + x, y, ton(0.72 - n * 0.36 - Math.abs(n) ** 4 * 0.45 - (p > 0.4 && p < 0.72 ? 0.12 : 0) + (p > 0.9 ? 0.12 : 0), m + x, y));
    }
    // Le couchant se pose sur son flanc.
    if (p < 0.9) c.rect(m + d - 3, y, 1, 1, '#FFC0B0');
  }
  c.ovale(m - 24, bord + 17, 4, 8, '#FFFFFF').rect(m - 34, bas - 4, d2(points) + 34, 1, '#B0BEDA');
  // La lunette en bois, posée dessus, et l'eau qui dort au milieu.
  c.ovale(m, bord + 1, rx, ry + 1, '#5A2E1E').ovale(m, bord - 1, rx, ry, '#C4803E').ovale(m, bord - 2, rx - 2, ry - 1.4, '#E8AC62').ovale(m, bord - 1, rx - 9, ry - 3.6, '#7A4426').ovale(m, bord, rx - 11, ry - 4, '#3A5684');
  c.rect(m - 34, bord - 7, 30, 1, '#FFE0A8').rect(m + 6, bord + 6, 30, 1, '#FFC890');
  c.contour('#26284A');
  // L'herbe lui monte aux chevilles.
  for (let x = 0; x < c.l; x++) if (x > m - 42 && x < m + rx - 14) c.rect(x, bas - hasard(x, 1031) * 8, 1, 9, ['#34523A', '#4E6E44', '#2E4632'][x % 3]!);
  return c;
}
/** Le bord droit du pied. */
const d2 = (points: readonly (readonly [number, number, number])[]): number => points.at(-1)![2];

/** La station, à la moitié de sa taille. */
export const petiteStation = (): Calque => reduire(stationDehors(), 2).contour('#060A1C');

/** La terre coupée en deux, et la galerie sur toute la largeur. Le coin est en (0, terre). */
export function coupeDeLaTerre(): Calque {
  const { terre, voute, quai, eau } = MONDES;
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR - terre);
  const [v, q, e] = [voute - terre, quai - terre, eau - terre];
  // L'humus, ses racines et ses cailloux.
  c.rect(0, 0, c.l, c.h, '#2C1D1E');
  for (let x = 0; x < c.l; x++) {
    c.rect(x, 0, 1, 1 + hasard(x, 1041) * 2.4, '#4A6A42').point(x, 0, '#7A9458');
    if (hasard(x, 1042) > 0.93) c.rect(x, 2, 1, 2 + hasard(x, 1043) * 3, '#6A4A36');
    if (hasard(x, 1044) > 0.9) c.rect(x, 3 + hasard(x, 1045) * 2, 2, 1, '#54403C');
  }
  // La galerie : un mur de briques vertes sous une voûte de pierre.
  c.rect(0, v, c.l, c.h - v, '#1C2A26');
  for (let y = v + 2; y < q; y += 4) for (let x = -8 + ((y >> 2) % 2) * 5; x < c.l; x += 10) {
    const h = hasard(x + 20, y, 1046);
    c.rect(x, y, 9, 3, h > 0.8 ? '#38524A' : h > 0.35 ? '#2C443C' : '#263A36').rect(x, y, 9, 1, h > 0.55 ? '#48685C' : '#34504A');
  }
  c.rect(0, v - 1, c.l, 2, '#6E7C6A').rect(0, v + 1, c.l, 1, '#16201E');
  for (let x = 0; x < c.l; x += 12) c.rect(x, v - 1, 1, 2, '#465048');
  // Des piliers, tous les 64 px.
  for (let x = 28; x < c.l; x += 64) c.rect(x, v + 1, 9, q - v, '#46584E').rect(x, v + 1, 2, q - v, '#728672').rect(x + 7, v + 1, 2, q - v, '#22302C').rect(x - 2, v + 1, 13, 2, '#728672').rect(x - 2, q - 2, 13, 2, '#5A6C5E');
  // Le quai, puis l'eau.
  c.rect(0, q, c.l, 2, '#8A967E').rect(0, q + 2, c.l, e - q - 2, '#4A584E').rect(0, e, c.l, c.h, '#1E4A40');
  // De la mousse qui pend.
  for (let i = 0; i < 40; i++) c.rect(hasard(i, 1047) * c.l, v + 1, 1 + (i % 2), 2 + hasard(i, 1048) * 4, i % 3 ? '#4E8250' : '#6AA05A');
  // La descente de la cuvette : un gros tuyau, son collier, et un hublot pour voir passer ce qui passe.
  const x = CUVETTE.x;
  c.rect(x - 8, 0, 17, v + 6, '#4A5E70').rect(x - 6, 0, 4, v + 6, '#A8BECC').rect(x + 5, 0, 3, v + 6, '#2C3E4E').rect(x - 10, v + 3, 21, 4, '#6E8698').rect(x - 10, v + 3, 21, 1, '#C8DCE6').rect(x - 7, v + 7, 15, 1, '#10181C');
  // La remontée, à droite.
  c.rect(SORTIE.x - 4, 0, 10, q + 2, '#4A5E70').rect(SORTIE.x - 3, 0, 3, q + 2, '#A8BECC').rect(SORTIE.x + 3, 0, 2, q + 2, '#2C3E4E').rect(SORTIE.x - 6, q - 3, 14, 4, '#6E8698').rect(SORTIE.x - 6, q - 3, 14, 1, '#C8DCE6');
  // La tanière : une arche toute noire.
  for (let y = v + 1; y < q; y++) for (let dx = -18; dx <= 18; dx++) {
    const d = Math.hypot(dx, Math.min(0, y - v - 15) * 1.1);
    if (d < 18) c.point(TANIERE.x + dx, y, d < 15.5 ? '#080B0E' : (Math.round(Math.atan2(y - v - 15, dx) * 5) & 1) ? '#5A6C5E' : '#6E806E');
  }
  return c;
}

/** Raoul dans l'ombre : une carrure, deux oreilles, deux verres. `eclat` : où passe le reflet, de 0 à 1. */
export function raoulDansLOmbre(eclat: number): Calque {
  const c = new Calque(30, 20);
  c.ovale(15, 16, 13, 8, '#161C1E').ovale(15, 10, 8, 7, '#1E2628').ovale(8, 4, 3.4, 3.4, '#1E2628').ovale(22, 4, 3.4, 3.4, '#1E2628').ovale(8, 4, 1.6, 1.6, '#2E2226').ovale(22, 4, 1.6, 1.6, '#2E2226');
  c.rect(7, 8, 7, 4, '#05070A').rect(16, 8, 7, 4, '#05070A').rect(7, 8, 16, 1, '#05070A');
  c.rect(8, 9, 5, 2, '#6A3A2C').rect(17, 9, 5, 2, '#6A3A2C');
  const passe = 4 + eclat * 24;
  c.teinter('#FFB46A', (x, y, avant) => avant === couleur('#6A3A2C') && Math.abs(x + y * 0.6 - passe - 5) < 2.4);
  // Deux grandes dents, à peine.
  return c.rect(13, 15, 2, 3, '#8C8468').rect(16, 15, 2, 3, '#8C8468');
}

/** Un petit soleil de scène, pour les boules à facettes et les lampes. */
export const lanterne = (): Calque => boule(new Calque(9, 9), 4, 4, 3.4, 3.4, ['#5A3A10', '#C87A20', '#FFC04A', '#FFE08A', '#FFFBE0'], { bord: false });
