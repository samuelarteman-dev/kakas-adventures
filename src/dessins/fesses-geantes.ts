// Les fesses de l'écran titre : les huit paires du festival, en immense. Deux ronds, une ligne, un vêtement baissé. Rien de plus.
import { Calque, couleur, hasard, type Couleur } from './calque';
import { ANCRE, COEUR, PEAUX, ROUGE, type NomPaire } from './fesses';
import { smileyCaca } from './graffitis';
import { ecrire } from './police';
import type { Rampe } from './volume';

/** L'image déborde de 12 px de chaque côté : elles se dandinent sans laisser voir le bord. Le bas des ronds est en `bas`. */
export const GEANTES = { l: 408, h: 140, milieu: 204, bas: 132 } as const;

const TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => n / 16 - 0.47);
const trame = (x: number, y: number): number => TRAME[(y & 3) * 4 + (x & 3)]!;

/** Une rondeur : claire en haut, sombre dessous, et la lueur des flammes au ras du bord. De 1 à 5 : le ton de la peau. 6 : la lueur. */
function rondeur(tons: Uint8Array, cx: number, cy: number, rx: number, ry: number, lueur: boolean): void {
  const { l, h } = GEANTES;
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(h - 1, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(l - 1, cx + rx); x++) {
    const [nx, ny] = [(x - cx) / (rx + 0.3), (y - cy) / (ry + 0.3)];
    const d = nx * nx + ny * ny;
    if (d > 1) continue;
    const jour = Math.sqrt(1 - d) * 3.9 - Math.max(0, ny) * 0.35 - Math.abs(nx) * 0.35 + trame(x, y) * 0.75 + 0.62;
    const feu = lueur && ny > 0.55 && d > 0.9 && d < 0.965 && ((x + y) & 1 || d < 0.945);
    tons[y * l + x] = d > 0.975 ? 1 : feu ? 6 : 1 + Math.max(1, Math.min(4, Math.round(jour)));
  }
}
/** Toutes les paires ont la même forme : on la calcule une fois. */
let forme: Uint8Array | undefined;
function laForme(): Uint8Array {
  if (forme) return forme;
  const { l, h, milieu: m, bas } = GEANTES;
  const tons = new Uint8Array(l * h);
  // Les cuisses, derrière, puis les deux ronds, et la ligne du milieu.
  for (const cote of [-1, 1] as const) rondeur(tons, m + cote * 158, bas - 114, 50, 108, false);
  for (const cote of [-1, 1] as const) rondeur(tons, m + cote * 80, bas - 90, 82, 90, true);
  for (let y = 0; y < bas - 62; y++) [2, 1, 1, 2].forEach((ton, i) => (tons[y * l + m - 2 + i] = ton));
  return (forme = tons);
}

/** Quatre tons d'un tissu, du creux d'un pli à sa crête. */
type Tissu = readonly Couleur[];
const tissu = (...tons: string[]): Tissu => tons.map((t) => couleur(t));
/** Le vêtement baissé, des deux côtés : de grands plis, et un gros bourrelet en bas. */
function habiller(c: Calque, motif: (x: number, y: number) => Tissu, encre: string, { de = 152, fond = 26 } = {}): void {
  const { milieu: m, bas, l } = GEANTES;
  const trait = couleur(encre);
  for (const cote of [-1, 1] as const) for (let i = de; i < l / 2; i++) {
    const x = cote < 0 ? m - 1 - i : m + i;
    const p = (i - de) / 50;
    const ourlet = bas - fond - 12 * p + Math.sin(i * 0.33) * 2.4 - (p < 0.14 ? (0.14 - p) * 50 : 0);
    for (let y = 0; y <= ourlet; y++) {
      const bourrelet = y > ourlet - 18;
      const creux = bourrelet ? Math.sin(((ourlet - y) / 18) * Math.PI) * 1.9 - 0.3 + Math.sin(i * 0.5) * 0.3 : Math.sin(i * 0.31 + y * 0.02) * 1.1 + Math.sin(y * 0.09 + i * 0.22) * 0.5 + 0.9;
      const ton = motif(i, y)[Math.max(0, Math.min(3, Math.round(creux + trame(x, y) * 0.8 + 0.4)))]!;
      c.point(x, y, i === de || y >= ourlet - 1 || Math.abs(y - (ourlet - 18)) < 0.6 ? trait : ton);
    }
  }
}

/** Un avant-bras qui pend au bord de l'image, et sa main. (x, y) : le poignet. */
function avantBras(c: Calque, x: number, y: number, cote: -1 | 1, peau: Rampe): void {
  c.forme([[x - 11, 0], [x + 11, 0], [x + 8, y], [x - 8, y]], peau[0]).forme([[x - 10, 0], [x + 10, 0], [x + 7, y], [x - 7, y]], peau[3]);
  for (let j = 0; j < y; j++) for (let i = 0; i < 5; i++) if (i + trame(x + i, j) * 3 > 1.6) c.point(x + 9 - (j / y) * 3 - 4 + i, j, peau[2]);
  c.ovale(x, y + 12, 13, 13, peau[0]).ovale(x, y + 12, 12, 12, peau[3]).ovale(x - 3, y + 9, 7, 7, peau[4]).ovale(x - 2, y + 10, 7, 6, peau[3]);
  for (let i = 0; i < 4; i++) c.ovale(x - 9 + i * 6, y + 25 - (i % 3 ? 0 : 3), 3.6, 8.6, peau[0]).ovale(x - 9 + i * 6, y + 24 - (i % 3 ? 0 : 3), 2.8, 8, peau[3]).rect(x - 10 + i * 6, y + 30 - (i % 3 ? 0 : 3), 2, 2, peau[4]);
  c.ovale(x - cote * 12, y + 10, 4, 8.4, peau[0]).ovale(x - cote * 12, y + 10, 3, 7.4, peau[3]);
}

/** Un tatouage, deux fois plus gros qu'au festival. */
function tatouer(c: Calque, x: number, y: number, dessin: readonly string[], teinte: string, clair: string): void {
  dessin.forEach((ligne, j) => [...ligne].forEach((l, i) => l === 'a' && c.rect(x + i * 2, y + j * 2, 2, 2, teinte)));
  dessin.forEach((ligne, j) => [...ligne].forEach((l, i) => l === 'a' && dessin[j - 1]?.[i] !== 'a' && c.point(x + i * 2, y + j * 2, clair)));
}

export function fessesGeantes(nom: NomPaire, rouge: boolean): Calque {
  const { l, h, milieu: m, bas } = GEANTES;
  const c = new Calque(l, h);
  const peau = rouge ? ROUGE : PEAUX[nom];
  const blancs = PEAUX.punk.map((p) => couleur(p));
  const surPeau = (x: number, y: number): boolean => c.lire(x, y) !== 0 && c.lire(x, y) !== couleur(peau[0]);
  const tons = [0, ...peau.map((p) => couleur(p)), couleur('#FFB45A')];
  laForme().forEach((ton, i) => (c.pixels[i] = tons[ton]!));
  // Elles ont rougi : le feu a laissé sa marque.
  if (rouge) for (const cote of [-1, 1] as const) for (let i = 0; i < 5; i++) { const x = m + cote * (48 + i * 15); c.trait(x, bas - 14 - (i % 2) * 4, x + 3, bas - 18 - (i % 2) * 4, peau[4]); }

  switch (nom) {
    case 'presse': {
      const [toile, raie] = [tissu('#14244C', '#1E3468', '#34549C', '#5E84CC'), tissu('#8A5020', '#C07830', '#F0A040', '#FFC878')] as const;
      habiller(c, (x) => (x % 13 === 0 ? raie : toile), '#0C1630');
      // La ceinture défaite pend d'un côté. De l'autre, sa montre lui rappelle qu'il est en retard.
      c.rect(0, 62, 46, 11, '#2A1408').rect(0, 63, 46, 9, '#5A3018').rect(0, 63, 46, 2, '#8A5230').rect(36, 58, 17, 19, '#7A5A18').rect(37, 59, 15, 17, '#E0C060').rect(41, 63, 7, 9, '#2A1408').rect(37, 59, 15, 2, '#FFF0A8').rect(44, 66, 13, 3, '#C8A040');
      for (const x of [8, 18, 28]) c.rect(x, 67, 2, 2, '#1A0C04');
      avantBras(c, l - 36, 66, 1, peau);
      c.rect(l - 50, 50, 29, 19, '#0A080E').rect(l - 49, 51, 27, 17, '#2A2838').rect(l - 47, 53, 23, 13, '#FF4A4A').rect(l - 47, 53, 23, 2, '#FF8A7A');
      ecrire(c, '8:59', l - 45, 56, '#FFF3E0');
      break;
    }
    case 'fontaine': {
      // Là où était le maillot, la peau est restée toute blanche. Le reste a cuit.
      if (!rouge) for (let y = 0; y < bas - 26; y++) for (let x = 0; x < l; x++) {
        const ton = laForme()[y * l + x]!;
        if (ton > 1 && ton < 6 && y < 74 + Math.abs(x - m) * 0.2) c.pixels[y * l + x] = blancs[ton - 1]!;
      }
      // Ça pèle.
      for (let i = 0; i < 16; i++) { const [x, y] = [Math.round(m + (hasard(i, 4) - 0.5) * 290), Math.round(98 + hasard(i, 5) * 26)]; if (surPeau(x, y) && surPeau(x + 7, y + 4)) c.rect(x, y, 7, 3, '#FFD8CC').rect(x + 1, y + 3, 5, 1, peau[1]).rect(x + 7, y + 1, 1, 2, peau[1]); }
      const [toile, fleur, coeur] = [tissu('#0A4C58', '#0E6A78', '#1C98A0', '#48C8C4'), tissu('#B83C68', '#E0588A', '#FF7AA0', '#FFB4CC'), tissu('#C09020', '#E8B830', '#FFE05A', '#FFF4A8')] as const;
      habiller(c, (x, y) => {
        const [fx, fy] = [(x % 24) - 12, ((y + Math.floor(x / 24) * 12) % 26) - 13];
        const d = Math.hypot(fx, fy);
        return d < 2.6 ? coeur : d < 9 && Math.cos(Math.atan2(fy, fx) * 5) > -0.25 ? fleur : toile;
      }, '#062C34');
      break;
    }
    case 'constipe': {
      const [toile, bande] = [tissu('#6A9000', '#98C400', '#C8F020', '#F4FF98'), tissu('#9A1858', '#C8287C', '#FF5AB0', '#FF98D0')] as const;
      habiller(c, (x) => (x > 180 && x < 189 ? bande : toile), '#3E5600');
      // Un pansement : il a vécu. Et il serre le poing.
      const p = new Calque(26, 20).forme([[1, 9], [18, 1], [24, 8], [7, 17]], '#E0A878').forme([[8, 6], [14, 3], [18, 10], [12, 13]], '#FFE8D0');
      for (const [x, y] of [[4, 9], [7, 13], [18, 4], [20, 8]] as const) p.point(x, y, '#B07848');
      c.coller(p.contour(peau[1]), m + 94, bas - 31);
      const x = 34;
      c.forme([[x - 11, 0], [x + 11, 0], [x + 8, 68], [x - 8, 68]], peau[0]).forme([[x - 10, 0], [x + 10, 0], [x + 7, 68], [x - 7, 68]], peau[3]).rect(x + 2, 0, 5, 66, peau[2]);
      c.ovale(x, 82, 16, 15, peau[0]).ovale(x, 82, 15, 14, peau[3]);
      for (let i = 0; i < 4; i++) c.ovale(x - 10 + i * 7, 92, 4, 6, peau[0]).ovale(x - 10 + i * 7, 91, 3.2, 5.2, peau[4]).rect(x - 11 + i * 7, 94, 3, 1, peau[2]);
      c.forme([[x - 12, 78], [x + 10, 84], [x + 8, 90], [x - 12, 85]], peau[0]).forme([[x - 11, 79], [x + 9, 85], [x + 7, 88], [x - 11, 84]], peau[3]);
      break;
    }
    case 'raveuse': {
      // La résille est descendue avec le reste, et des bracelets lumineux tiennent le tout.
      const [toile, fil] = [tissu('#120A22', '#1A1030', '#34205C', '#5A3A90'), tissu('#7A60A8', '#A890D0', '#E8D8FF', '#FFFFFF')] as const;
      habiller(c, (x, y) => ((x + y) % 15 < 2 || (x - y + 600) % 15 < 2 ? fil : toile), '#0A0618');
      ['#5AFFE8', '#FF5AC8', '#C8FF3A'].forEach((vif, i) => {
        for (const x of [0, l - 52]) c.rect(x, 50 + i * 15, 52, 9, couleur(vif, 0.4)).rect(x, 51 + i * 15, 52, 7, vif).rect(x, 52 + i * 15, 52, 2, '#FFFFFF').rect(x, 57 + i * 15, 52, 1, '#3A2A58');
      });
      // Des étoiles qui brillent dans le noir.
      for (const [x, y, v] of [[m - 118, bas - 27, '#5AFFE8'], [m - 104, bas - 18, '#FF5AC8'], [m + 112, bas - 26, '#C8FF3A']] as const) c.forme([[x, y - 5], [x + 2, y - 1], [x + 6, y], [x + 2, y + 2], [x + 3, y + 6], [x, y + 3], [x - 3, y + 6], [x - 2, y + 2], [x - 6, y], [x - 2, y - 1]], v);
      break;
    }
    case 'punk': {
      const [toile, noir, sombre, jaune] = [tissu('#6A0E1C', '#8E1424', '#C8283A', '#E85A60'), tissu('#0E0A16', '#1A1424', '#2A2238', '#4A4060'), tissu('#4A0812', '#6A0E1C', '#8E1828', '#A83040'), tissu('#C09020', '#E0B040', '#FFE070', '#FFF4B0')] as const;
      habiller(c, (x, y) => { const [a, b] = [x % 26, y % 26]; return a < 3 && b < 3 ? jaune : a < 3 || b < 3 ? noir : (a > 12 && a < 17) || (b > 12 && b < 17) ? sombre : toile; }, '#200810');
      // La ceinture à clous a glissé.
      for (const x0 of [0, l - 52]) {
        c.rect(x0, 66, 52, 17, '#08060C').rect(x0, 67, 52, 15, '#1E1A2A').rect(x0, 67, 52, 2, '#4A4460');
        for (let i = 0; i < 4; i++) c.ovale(x0 + 7 + i * 13, 74.5, 4.6, 4.6, '#08060C').forme([[x0 + 7 + i * 13, 70], [x0 + 11 + i * 13, 74], [x0 + 7 + i * 13, 79], [x0 + 3 + i * 13, 74]], '#D8DCEC').forme([[x0 + 7 + i * 13, 70], [x0 + 7 + i * 13, 75], [x0 + 3 + i * 13, 74]], '#FFFFFF');
      }
      tatouer(c, m + 94, bas - 29, ANCRE, rouge ? '#6A3A5C' : '#4A5A8C', '#8090B8');
      break;
    }
    case 'licorne': {
      const [toile, rayure] = [tissu('#B890CC', '#D8B8E8', '#F4E8FC', '#FFFFFF'), tissu('#C878B0', '#E090C8', '#F0A8D8', '#FFD0EC')] as const;
      habiller(c, (x, y) => ((x + y * 2) % 17 < 2 ? rayure : toile), '#7A4A8C');
      // La queue arc-en-ciel du costume pend sur le côté.
      ['#FF6A8C', '#FFB04A', '#FFE85A', '#6AE07A', '#5AB8FF', '#B07AFF'].forEach((v, i) => {
        for (let j = 0; j < 122 - i * 5; j++) { const x = 8 + i * 7 + Math.sin(j * 0.045 + i * 0.3) * (2 + j * 0.05); c.rect(x, j, 7, 1, v).point(x, j, '#FFFFFF').point(x + 6, j, couleur('#5A2A6A', 0.5)); }
      });
      for (let i = 0; i < 46; i++) {
        const [x, y] = [Math.round(m + (hasard(i, 21) - 0.5) * 310), Math.round(60 + hasard(i, 22) * 70)];
        if (!surPeau(x, y)) continue;
        const v = ['#FFF0A8', '#FFC8F0', '#B8F0FF', '#FFFFFF'][i % 4]!;
        if (i % 3) c.point(x, y, v); else c.rect(x - 1, y, 3, 1, v).rect(x, y - 1, 1, 3, v);
      }
      break;
    }
    case 'regulier': {
      // Pyjama rayé, journal plié : il vient tous les jours à la même heure.
      const [toile, raie] = [tissu('#6A789A', '#8A98B8', '#C8D4EC', '#F0F6FF'), tissu('#22407A', '#2E5090', '#3E68B0', '#6A90D0')] as const;
      habiller(c, (x) => (x % 12 < 5 ? raie : toile), '#2A3654');
      c.forme([[l - 54, 52], [l, 40], [l, 104], [l - 46, 116]], '#4A4650').forme([[l - 52, 54], [l, 42], [l, 102], [l - 45, 113]], '#E8E4DC').forme([[l - 52, 54], [l - 47, 53], [l - 40, 112], [l - 45, 113]], '#B8B4AC');
      c.trait(l - 44, 61, l, 51, '#2A2630', 4).rect(l - 42, 70, 20, 17, '#9A96A0').ovale(l - 32, 77, 5, 5, '#5A5660');
      for (let i = 0; i < 8; i++) c.trait(l - (i < 4 ? 18 : 41), 69 + i * 5 + (i < 4 ? 0 : 1), l - 2, 66 + i * 5, '#8A8690');
      tatouer(c, m - 112, bas - 27, COEUR, '#C8384C', '#FF8A98');
      break;
    }
    case 'siffleuse': {
      // Un grand tee-shirt du festival, et des grains de beauté.
      const [toile, encre] = [tissu('#B87C14', '#D89C20', '#F0B830', '#FFE890'), couleur('#4A2A08')] as const;
      for (let y = 0; y < 62; y++) for (let x = 0; x < l; x++) {
        const ourlet = 58 + Math.sin(x * 0.11) * 2.4;
        if (y > ourlet) continue;
        const pli = Math.sin(x * 0.17 + y * 0.03) * 1.2 + Math.sin(y * 0.13 + x * 0.08) * 0.5 + 1.5;
        c.point(x, y, y > ourlet - 1.5 || Math.abs(y - ourlet + 7) < 0.6 ? encre : toile[Math.max(0, Math.min(3, Math.round(pli + trame(x, y) * 0.8)))]!);
      }
      for (const x of [28, l - 28]) c.coller(smileyCaca(26, '#FFFFFF', '#6A3A08'), x - 14, 20);
      for (const [x, y] of [[m - 112, bas - 30], [m - 106, bas - 23], [m + 118, bas - 27], [m - 52, bas - 13]] as const) c.rect(x, y, 2, 2, peau[1]);
    }
  }
  return c;
}
