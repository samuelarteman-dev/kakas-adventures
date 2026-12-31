// Les décors de chaque zone, par leur nom : textures des murs, et trois plans de fond par zone.
import { quartierEn } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type NomDecor, type Zone } from '../regles/monde';
import { Calque, couleur, degrade, hasard } from './calque';
import { detaillerFonds, detaillerTerrain } from './details';
import { estFestival, peindreFestival } from './fonds-festival';
import { estStation, peindreStation } from './fonds-station';
import { blocEn, border, enfouir } from './matieres';
import { dessinerPoutre } from './objets-perdus';
import { habillerTerre, peindreTerre } from './sol-festival';

export interface Theme {
  /** Fait varier le tirage des briques d'un décor à l'autre. */
  graine: number;
  /** Du plus sombre (cœur du mur) au plus clair (bord éclairé). */
  mur: readonly [string, string, string, string, string];
  /** Dessus des sols : trait clair, puis matière. */
  dessus: readonly [string, string];
  contour: string;
  /** Briques : largeur, hauteur, et décalage une rangée sur deux. */
  brique: readonly [number, number, number];
  eau: { fond: string; clair: string; surface: string };
  pluie: string;
  metal: readonly [string, string, string];
}

/** Au festival, le liquide n'est pas de l'eau. Jaune citron, avec des bulles : rien de réaliste. */
const PIPI = { fond: '#F2DE2A', clair: '#FFF06A', surface: '#FFFFDC' };

export const THEMES: Record<NomDecor, Theme> = {
  siphon: {
    graine: 1,
    mur: ['#7FA3B8', '#9BBBCD', '#BCD5E1', '#DCEBF2', '#FFFFFF'],
    dessus: ['#FFFFFF', '#C6DEEA'],
    contour: '#46677D',
    brique: [16, 16, 0],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#9CC4DA',
    metal: ['#4B6676', '#8FB0C2', '#E4F3FA'],
  },
  colonne: {
    graine: 2,
    mur: ['#28354A', '#354560', '#4C6080', '#6A80A0', '#93A8C4'],
    dessus: ['#D3E0EE', '#8297B4'],
    contour: '#1A2333',
    brique: [16, 8, 8],
    eau: { fond: '#2F86C8', clair: '#6DB8EA', surface: '#DDF4FF' },
    pluie: '#8FA9C8',
    metal: ['#2A3546', '#7488A4', '#C6D4E6'],
  },
  grandEgout: {
    graine: 3,
    mur: ['#0C3338', '#13474B', '#1F6263', '#368380', '#62AAA0'],
    dessus: ['#C4E86A', '#6FA83C'],
    contour: '#06191D',
    brique: [16, 8, 8],
    eau: { fond: '#2C9FC6', clair: '#6FD3E6', surface: '#E2FFFA' },
    pluie: '#6FB8B4',
    metal: ['#17383C', '#5E8B8A', '#BFE4DA'],
  },
  vieuxReseau: {
    graine: 4,
    mur: ['#251A3E', '#352755', '#4F3B78', '#705699', '#9A80C2'],
    dessus: ['#D9C6F4', '#8F73B8'],
    contour: '#120B22',
    brique: [8, 5, 4],
    eau: { fond: '#4B79DC', clair: '#86A9F4', surface: '#E4ECFF' },
    pluie: '#7F6CB0',
    metal: ['#1F1735', '#7C6D9E', '#D0C6E6'],
  },
  antre: {
    graine: 5,
    mur: ['#2C0B11', '#451219', '#661D24', '#8C3234', '#B75B4E'],
    dessus: ['#FFCB7A', '#B8702F'],
    contour: '#14040A',
    brique: [16, 8, 8],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#8C3A40',
    metal: ['#2B2A33', '#77757F', '#D9D2C8'],
  },
  riviere: {
    graine: 6,
    mur: ['#3C1D3E', '#532A4C', '#733C58', '#985468', '#C07A78'],
    dessus: ['#FFD27A', '#C46A4E'],
    contour: '#280F2B',
    brique: [11, 7, 5],
    eau: { fond: '#D8688C', clair: '#FFA978', surface: '#FFF0B8' },
    pluie: '#FFE0C0',
    metal: ['#3C1D3E', '#985468', '#FFD27A'],
  },
  // La station : une couleur dominante par zone.
  cabine: {
    graine: 7,
    mur: ['#B9B3A2', '#CFC9B8', '#E6E1D2', '#F3EFE3', '#FFFFFF'],
    dessus: ['#FFFFFF', '#9CCBE6'],
    contour: '#4E6E86',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#9CCBE6',
    metal: ['#5B7C94', '#9CCBE6', '#E6F5FC'],
  },
  conduit: {
    graine: 8,
    mur: ['#0C1230', '#141C44', '#1E2A5A', '#32427C', '#5668A8'],
    dessus: ['#8FA6E0', '#3C4E8C'],
    contour: '#060A1C',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#5668A8',
    metal: ['#141C44', '#5668A8', '#B4C4F0'],
  },
  labo: {
    graine: 9,
    mur: ['#76988A', '#8FB1A3', '#A9C9BC', '#C6DED4', '#F0F7F3'],
    dessus: ['#FFFFFF', '#5FC8A0'],
    contour: '#35554A',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#5FC8A0',
    metal: ['#4E7264', '#8FB8A8', '#E4F4EC'],
  },
  serre: {
    graine: 10,
    mur: ['#3F6B34', '#558544', '#7FB069', '#9CCB84', '#C8E8AC'],
    dessus: ['#E4F7C4', '#4E9A3A'],
    contour: '#1E3A18',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#F2A0C8',
    metal: ['#3E5A34', '#8FB07A', '#E0F0D0'],
  },
  salleOdile: {
    graine: 11,
    mur: ['#5A8CA8', '#74A8C4', '#8FC4DE', '#B4DCEE', '#E8F8FF'],
    dessus: ['#FFFFFF', '#5A9CC0'],
    contour: '#274C60',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#D8323A',
    metal: ['#3A5A6C', '#8FB4C8', '#E8F8FF'],
  },
  cargo: {
    graine: 12,
    mur: ['#0E0C08', '#1A1610', '#2A2620', '#40382A', '#665636'],
    dessus: ['#FFD84A', '#A87C1E'],
    contour: '#050402',
    brique: [32, 16, 16],
    eau: { fond: '#3E9BDC', clair: '#7CC6F2', surface: '#E8FAFF' },
    pluie: '#FFD84A',
    metal: ['#2A2620', '#A87C1E', '#FFE9A0'],
  },
  // Le festival : une couleur dominante par zone, et du pipi jaune citron partout.
  cuvette: {
    graine: 13,
    mur: ['#131A30', '#1E2A44', '#34485E', '#4C6C80', '#86B4BC'],
    dessus: ['#A8F0E4', '#3E9A96'],
    contour: '#080C1C',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#F47FB4',
    metal: ['#A83A72', '#F47FB4', '#FFE4F0'],
  },
  rangee: {
    graine: 14,
    mur: ['#101E1C', '#1E3428', '#345A40', '#4C7C54', '#8ABA84'],
    dessus: ['#D0F4A8', '#5E9A50'],
    contour: '#070F14',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#30B8BE',
    metal: ['#1A6A78', '#30B8BE', '#C4FBF6'],
  },
  paroi: {
    graine: 15,
    mur: ['#0C0E18', '#1A1C2A', '#2E3040', '#3C3E56', '#7C84B0'],
    dessus: ['#D0DCFF', '#6A78B8'],
    contour: '#04050C',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#5FC2C2',
    metal: ['#2C7C84', '#F47FB4', '#FFFFFF'],
  },
  sousLeToit: {
    graine: 16,
    mur: ['#030705', '#06140D', '#0A3C26', '#0F4A30', '#1C7A4E'],
    dessus: ['#8CFFB8', '#1FC46C'],
    contour: '#010302',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#1FC46C',
    metal: ['#0F5A36', '#2BE07E', '#C8FFDC'],
  },
  ruee: {
    graine: 17,
    mur: ['#1C0C24', '#341638', '#4E2250', '#74386E', '#B06AA0'],
    dessus: ['#FFB8D0', '#B84A80'],
    contour: '#0C0514',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#E8384A',
    metal: ['#7A1428', '#E8384A', '#FFC4C4'],
  },
  carreVip: {
    graine: 18,
    mur: ['#2C0A40', '#43115E', '#641A88', '#8A3AB0', '#C48AE4'],
    dessus: ['#FFF0A8', '#E0AC2C'],
    contour: '#16041F',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#E0AC2C',
    metal: ['#8A6A1C', '#E0AC2C', '#FFF0A8'],
  },
  porte: {
    graine: 19,
    mur: ['#F0A060', '#F5B070', '#F9C188', '#FCD4A8', '#FFEFD8'],
    dessus: ['#FFFFFF', '#8CC46A'],
    contour: '#7A3560',
    brique: [32, 16, 16],
    eau: PIPI,
    pluie: '#FFEACB',
    metal: ['#B8683A', '#F5B173', '#FFF3DC'],
  },
};

const solide = (monde: Monde, col: number, lig: number): boolean => {
  const t = tuileEn(monde, Math.max(0, Math.min(monde.colonnes - 1, col)), Math.max(0, lig));
  return t === TUILES.MUR;
};

/** Les murs et les tuyaux d'une zone, peints une fois pour toutes. */
export function peindreTerrain(monde: Monde, zone: Zone): Calque {
  const theme = THEMES[zone.decor];
  const [l, h] = [zone.colonnes * TUILE, zone.lignes * TUILE];
  const c = new Calque(l, h);
  // Distance de chaque pixel de mur à l'air libre, en px : plus c'est loin, plus c'est sombre.
  const M = 4 * TUILE;
  const L = l + 2 * M;
  const H = h + 2 * M;
  const d = new Uint8Array(L * H);
  const plein: boolean[][] = [];
  for (let lig = -4; lig < zone.lignes + 4; lig++) {
    plein.push(Array.from({ length: zone.colonnes + 8 }, (_, i) => solide(monde, zone.col + i - 4, zone.lig + lig)));
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) d[y * L + x] = plein[y >> 4]![x >> 4] ? 255 : 0;
  const passer = (x: number, y: number, dx: number, dy: number, cout: number): void => {
    const [i, j] = [x + dx, y + dy];
    if (i < 0 || j < 0 || i >= L || j >= H) return;
    const v = d[j * L + i]! + cout;
    if (v < d[y * L + x]!) d[y * L + x] = v;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (d[y * L + x]) (passer(x, y, -1, 0, 2), passer(x, y, 0, -1, 2), passer(x, y, -1, -1, 3), passer(x, y, 1, -1, 3));
  for (let y = H - 1; y >= 0; y--) for (let x = L - 1; x >= 0; x--) if (d[y * L + x]) (passer(x, y, 1, 0, 2), passer(x, y, 0, 1, 2), passer(x, y, 1, 1, 3), passer(x, y, -1, 1, 3));

  if (estFestival(zone.decor)) {
    peindreTerre(c, zone, theme.mur, theme.contour, (x, y) => d[(y + M) * L + x + M]!);
    dessusDesSols(c, monde, zone, theme);
    habillerTerre(c, monde, zone, theme.dessus, theme.mur);
    return c;
  }
  if (blocEn(zone, zone.col * TUILE)) {
    peindreBlocs(c, monde, zone, (x, y) => d[(y + M) * L + x + M]!);
    dessusDesSols(c, monde, zone, theme);
    // La mousse et les touffes : là où il y a de la pierre et de la terre, pas sur du velours ni sur des caisses.
    detaillerTerrain(c, monde, zone, (x) => blocEn(zone, x)?.moussu ?? false);
    enfouir(c, monde, zone);
    return c;
  }
  const [bl, bh, decale] = theme.brique;
  const tole = estStation(zone.decor);
  const rampe = theme.mur.map((m) => couleur(m));
  // Au changement de zone, les briques des deux couleurs se mélangent sur deux tuiles.
  const voisine = monde.zones.find((z) => z.col + z.colonnes === zone.col && z.lig + z.lignes === zone.lig + zone.lignes);
  const rampeVoisine = (voisine && THEMES[voisine.decor])?.mur.map((m) => couleur(m));
  const contour = couleur(theme.contour);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < l; x++) {
      const v = d[(y + M) * L + x + M]!;
      if (v === 0) continue;
      if (v <= 2) {
        c.pixels[y * l + x] = contour;
        continue;
      }
      const [mx, my] = [x + zone.col * TUILE, y + zone.lig * TUILE];
      const rangee = Math.floor(my / bh);
      const bx = mx + (rangee % 2) * decale;
      const [ix, iy] = [((bx % bl) + bl) % bl, ((my % bh) + bh) % bh];
      const brique = hasard(Math.floor(bx / bl), rangee, theme.graine);
      // La pierre s'assombrit au hasard. La tôle, plaque par plaque : la teinte se lit au milieu de chacune.
      const milieu = tole ? (d[Math.min(H - 1, y - iy + (bh >> 1) + M) * L + Math.min(L - 1, x - ix + (bl >> 1) + M)] || v) : v;
      const prof = milieu / 2 + (tole ? 0 : (hasard(mx >> 1, my >> 1, 7) - 0.5) * 7);
      let ton = prof < 13 ? 3 : prof < 27 ? 2 : prof < 42 ? 1 : 0;
      if (ton > 0) {
        if (ix === bl - 1 || iy === bh - 1) ton--;
        else if ((ix === 0 || iy === 0) && ton > 1) ton = Math.min(4, ton + (zone.decor === 'siphon' || brique > 0.5 ? 1 : 0));
        else if (brique < 0.16) ton--;
      }
      // La station est en tôle : un rivet à chaque coin de plaque.
      if (tole && (ix === 3 || ix === bl - 4) && (iy === 3 || iy === bh - 4)) ton = prof < 27 ? 1 : ton;
      const melange = !tole && rampeVoisine && x < 36 && hasard(ton > 1 ? Math.floor(bx / bl) : mx >> 1, ton > 1 ? rangee : my >> 1, 17) > x / 36;
      c.pixels[y * l + x] = (melange ? rampeVoisine : rampe)[ton]!;
    }
  }

  dessusDesSols(c, monde, zone, theme);
  detaillerTerrain(c, monde, zone);
  return c;
}

/** Les blocs prennent la matière de leur quartier. Entre deux quartiers, la limite est dentelée, comme un vieux mur. */
function peindreBlocs(c: Calque, monde: Monde, zone: Zone, lire: (x: number, y: number) => number): void {
  const [ox, oy] = [zone.col * TUILE, zone.lig * TUILE];
  const avant = monde.zones.find((z) => z.col + z.colonnes === zone.col && z.lig + z.lignes === zone.lig + zone.lignes);
  for (let y = 0; y < c.h; y++) {
    const dent = Math.round((hasard(y >> 3, zone.numero, 17) - 0.5) * 22);
    for (let x = 0; x < c.l; x++) {
      const v = lire(x, y);
      if (v === 0) continue;
      const chez = avant && x < 11 + dent ? avant : zone;
      const bloc = (chez === avant ? blocEn(avant!, ox - 1) : undefined) ?? blocEn(zone, x + ox + dent)!;
      c.pixels[y * c.l + x] = v <= 2 ? couleur(bloc.contour) : bloc.matiere(x + ox, y + oy, v / 2);
    }
  }
}

/** Le dessus des sols et les tuyaux. */
function dessusDesSols(c: Calque, monde: Monde, zone: Zone, theme: Theme): void {
  for (let lig = 0; lig < zone.lignes; lig++) {
    for (let col = 0; col < zone.colonnes; col++) {
      const [a, b] = [zone.col + col, zone.lig + lig];
      const [x, y] = [col * TUILE, lig * TUILE];
      const t = tuileEn(monde, a, b);
      const bloc = blocEn(zone, a * TUILE);
      if (t === TUILES.MUR && !solide(monde, a, b - 1) && tuileEn(monde, a, b - 1) !== TUILES.PORTE_OUVERTE) bloc ? border(c, bloc, x, y, a) : dessusDeSol(c, zone.decor, theme, x, y, a);
      if (t === TUILES.TUYAU && bloc) {
        if (tuileEn(monde, a - 1, b) === TUILES.TUYAU) continue;
        let n = 1;
        while (tuileEn(monde, a + n, b) === TUILES.TUYAU) n++;
        c.coller(dessinerPoutre(quartierEn(zone, { x: a * TUILE })!.cle, n * TUILE), x, y);
      } else if (t === TUILES.TUYAU) {
        const bout = tuileEn(monde, a - 1, b) !== TUILES.TUYAU ? 'g' : tuileEn(monde, a + 1, b) !== TUILES.TUYAU ? 'd' : '';
        tuyau(c, theme, x, y, bout);
      }
    }
  }
}

function dessusDeSol(c: Calque, decor: NomDecor, theme: Theme, x: number, y: number, graine: number): void {
  const [clair, matiere] = theme.dessus;
  c.rect(x, y, TUILE, 1, theme.contour).rect(x, y + 1, TUILE, 1, clair).rect(x, y + 2, TUILE, decor === 'siphon' ? 1 : 2, matiere);
  if (decor === 'grandEgout' || decor === 'riviere') {
    // Mousse ou herbe : le bord coule de façon irrégulière.
    for (let i = 0; i < TUILE; i++) {
      const long = Math.floor(hasard(graine * 16 + i, 5) * 4);
      c.rect(x + i, y + 4, 1, long, matiere);
      if (decor === 'riviere' && hasard(graine * 16 + i, 9) > 0.55) c.point(x + i, y, clair);
    }
  } else if (decor === 'vieuxReseau' && hasard(graine, 3) > 0.8) {
    c.rect(x + 3, y + 1, 7, 2, '#A9A35A').rect(x + 5, y + 3, 1, 4, '#7D7A48').rect(x + 8, y + 3, 1, 2, '#7D7A48');
  }
}

/** Un tronçon de tuyau, éclairé par le haut. */
export function tuyau(c: Calque, theme: Theme, x: number, y: number, bout: 'g' | 'd' | ''): void {
  const [sombre, moyen, clair] = theme.metal;
  const teintes = [sombre, moyen, clair, clair, moyen, moyen, moyen, moyen, moyen, moyen, moyen, sombre, sombre, sombre, sombre, sombre];
  teintes.forEach((t, i) => c.rect(x, y + i, TUILE, 1, t));
  c.rect(x, y, TUILE, 1, theme.contour).rect(x, y + 15, TUILE, 1, theme.contour);
  if (bout) {
    const bx = bout === 'g' ? x : x + 11;
    teintes.forEach((_, i) => c.rect(bx, y + i, 5, 1, i < 4 ? clair : i < 11 ? moyen : sombre));
    c.rect(bx, y, 5, 1, theme.contour).rect(bx, y + 15, 5, 1, theme.contour).rect(bout === 'g' ? bx + 5 : bx - 1, y, 1, 16, theme.contour).rect(bout === 'g' ? bx : bx + 4, y, 1, 16, theme.contour);
  }
}

// Les fonds.

/** Largeur d'un plan de fond : il se répète ensuite. Hauteur : l'écran, un peu plus dans la colonne. */
export const FOND_L = 512;
export const FOND_H = 256;
/** Vitesse de chaque plan par rapport à Kaka, du plus loin au plus près. */
export const VITESSES = [0.12, 0.3, 0.55] as const;


function brique(c: Calque, joint: string, l: number, h: number, densite: number, graine: number): void {
  for (let y = 0; y < c.h; y += h) {
    for (let x = 0; x < c.l; x += l) {
      if (hasard(x / l, y / h, graine) > densite) continue;
      const dx = x + ((y / h) % 2) * (l / 2);
      c.rect(dx, y, l - 1, 1, joint).rect(dx, y, 1, h - 1, joint);
    }
  }
}

/** Une arche : deux piliers et un arrondi, évidés au milieu. */
function arche(c: Calque, x: number, l: number, haut: number, teintes: readonly [string, string, string], pilier = 14): void {
  const [ombre, base, clair] = teintes;
  const r = l / 2 - pilier / 2;
  const cx = x + l / 2;
  const cy = haut + r + 10;
  for (let y = 0; y < c.h; y++) {
    for (let i = 0; i < l; i++) {
      const px = x + i;
      const dx = px + 0.5 - cx;
      const dedans = y > cy ? Math.abs(dx) < r : dx * dx + (y - cy) ** 2 < r * r;
      if (dedans) continue;
      const bord = y > cy ? Math.abs(dx) - r : Math.sqrt(dx * dx + (y - cy) ** 2) - r;
      c.point(((px % c.l) + c.l) % c.l, y, bord < 2 ? clair : bord < 6 ? ombre : base);
    }
  }
}

function tuyauVertical(c: Calque, x: number, l: number, [sombre, moyen, clair]: readonly [string, string, string], pas: number, graine = 0): void {
  c.rect(x, 0, l, c.h, moyen).rect(x, 0, Math.ceil(l * 0.2), c.h, sombre).rect(x + l * 0.3, 0, Math.ceil(l * 0.18), c.h, clair).rect(x + l * 0.75, 0, Math.ceil(l * 0.25), c.h, sombre);
  for (let y = graine % pas; y < c.h; y += pas) {
    c.rect(x - 2, y, l + 4, 7, moyen).rect(x - 2, y, l + 4, 1, clair).rect(x - 2, y + 6, l + 4, 1, sombre).rect(x + l * 0.3, y + 1, 2, 4, clair);
  }
}

function tuyauCouche(c: Calque, y: number, h: number, [sombre, moyen, clair]: readonly [string, string, string], pas: number): void {
  c.rect(0, y, c.l, h, moyen).rect(0, y + 1, c.l, Math.ceil(h * 0.2), clair).rect(0, y + h * 0.7, c.l, Math.ceil(h * 0.3), sombre);
  for (let x = pas / 3; x < c.l; x += pas) {
    c.rect(x, y - 2, 6, h + 4, moyen).rect(x, y - 2, 6, 2, clair).rect(x, y + h, 6, 2, sombre).rect(x + 5, y - 2, 1, h + 4, sombre);
  }
}

type Fonds = readonly [Calque, Calque, Calque];
const neuf = (): Calque => new Calque(FOND_L, FOND_H);

/** Les trois plans d'une zone, du plus loin au plus près. */
export function peindreFonds(decor: NomDecor, soleil = true): Fonds {
  const [loin, milieu, pres] = [neuf(), neuf(), neuf()];
  switch (decor) {
    case 'cabine':
    case 'conduit':
    case 'labo':
    case 'serre':
    case 'salleOdile':
    case 'cargo':
      peindreStation(decor, loin, milieu, pres);
      break;
    case 'cuvette':
    case 'rangee':
    case 'paroi':
    case 'sousLeToit':
    case 'ruee':
    case 'carreVip':
    case 'porte':
      peindreFestival(decor, [loin, milieu, pres]);
      break;
    case 'colonne': {
      degrade(loin, ['#2B3850', '#31405B', '#374865', '#31405B', '#2B3850']);
      brique(loin, '#26324A', 24, 12, 0.7, 2);
      for (const [x, l] of [[20, 16], [92, 10], [178, 22], [262, 12], [330, 18], [430, 14]] as const) tuyauVertical(milieu, x, l, ['#33425C', '#455877', '#5F759A'], 64, x);
      for (const y of [40, 168]) milieu.rect(0, y, FOND_L, 5, '#3A4B67').rect(0, y, FOND_L, 1, '#5F759A').rect(0, y + 4, FOND_L, 1, '#26324A');
      for (const [x, l] of [[60, 26], [300, 30]] as const) tuyauVertical(pres, x, l, ['#3B4B66', '#566B8C', '#7D93B4'], 85, x * 3);
      break;
    }
    case 'grandEgout': {
      degrade(loin, ['#0A2B31', '#0E3A40', '#12494E', '#165A5C']);
      for (let i = 0; i < 4; i++) arche(loin, i * 128, 128, 30, ['#0A2C31', '#0F3D42', '#1C6A6A'], 26);
      for (let i = 0; i < 2; i++) arche(milieu, i * 256, 256, 16, ['#0C3338', '#144B4F', '#2A7F7B'], 44);
      milieu.teinter('#103F44', (x, y, avant) => avant === couleur('#144B4F') && (y % 14 === 0 || (x + (Math.floor(y / 14) % 2) * 14) % 28 === 0));
      tuyauCouche(pres, 34, 13, ['#12474A', '#22696A', '#4C9A92'], 128);
      for (let i = 0; i < 9; i++) {
        // Des algues qui pendent.
        const x = 20 + i * 57;
        const long = 14 + Math.floor(hasard(i, 8) * 40);
        for (let y = 0; y < long; y++) pres.rect(x + Math.sin(y * 0.3 + i) * 2, 47 + y, y > long - 6 ? 1 : 2, 1, y % 5 ? '#2F7A4C' : '#4FA05A');
      }
      break;
    }
    case 'vieuxReseau': {
      degrade(loin, ['#150D28', '#1C1235', '#251944', '#2E2052']);
      brique(loin, '#191030', 16, 8, 0.6, 4);
      for (let i = 0; i < 3; i++) arche(milieu, i * 171, 170, 26, ['#1D1336', '#2B1E4B', '#4B3877'], 50);
      milieu.teinter('#241941', (x, y, avant) => avant === couleur('#2B1E4B') && (y % 10 === 0 || (x + (Math.floor(y / 10) % 2) * 10) % 20 === 0));
      tuyauCouche(pres, 28, 10, ['#2A1D47', '#463469', '#7961A6'], 102);
      for (let i = 0; i < 6; i++) {
        // La javel a laissé des traînées. Ternes : le jaune vif est réservé au danger.
        const x = 36 + i * 102 - (i > 4 ? 40 : 0);
        const long = 18 + Math.floor(hasard(i, 6) * 60);
        pres.rect(x, 38, 3, long, '#4E4C2E').rect(x + 1, 38, 1, long, '#6F6E38').rect(x - 1, 36, 5, 3, '#6F6E38');
      }
      break;
    }
    case 'antre': {
      degrade(loin, ['#170509', '#22080E', '#300C14', '#3E111A']);
      for (let i = 0; i < 2; i++) arche(loin, i * 256, 256, 6, ['#16050A', '#220910', '#4C1820'], 30);
      // Les projecteurs d'une boîte de nuit que personne ne trouve chic.
      for (const [x, sens] of [[70, 1], [205, -1], [330, 1], [470, -1]] as const) {
        for (let y = 30; y < FOND_H; y++) {
          const demi = 5 + (y - 30) * 0.22;
          const cx = x + sens * (y - 30) * 0.28;
          for (let i = -demi; i < demi; i++) if ((Math.floor(cx + i) + y) % 2 === 0) milieu.point(cx + i, y, '#5A1C22');
        }
        milieu.rect(x - 6, 18, 12, 10, '#2B2A33').rect(x - 5, 27, 10, 3, '#FFCB7A').rect(x - 1, 0, 2, 18, '#2B2A33');
      }
      // Le cordon du videur.
      for (let i = 0; i < 6; i++) {
        const x = 12 + i * 85;
        for (let k = 0; k < 85; k++) {
          const y = 118 + 16 * (1 - ((k - 42) / 42) ** 2);
          pres.rect(x + 3 + k - (x + 3 + k >= FOND_L ? FOND_L : 0), y, 1, 4, '#7A1824').rect(x + 3 + k - (x + 3 + k >= FOND_L ? FOND_L : 0), y, 1, 1, '#B03640');
        }
      }
      for (let i = 0; i < 6; i++) {
        const x = 12 + i * 85;
        pres.rect(x, 114, 5, 44, '#5E3818').rect(x + 1, 114, 2, 44, '#A8712C').ovale(x + 2, 112, 4, 4, '#8A5A24').rect(x, 110, 2, 2, '#D9A95A').rect(x - 5, 155, 15, 4, '#5E3818').rect(x - 5, 155, 15, 1, '#A8712C');
      }
      break;
    }
    case 'riviere': {
      degrade(loin, ['#7A3B7C', '#B24E86', '#E06A7E', '#F98E68', '#FFB861', '#FFD98A'], 0, 178);
      loin.rect(0, 178, FOND_L, FOND_H - 178, '#FFB861');
      // Le soleil se couche.
      if (soleil) loin.ovale(300, 134, 27, 27, '#FFE9A0').ovale(300, 134, 23, 23, '#FFF8DC');
      for (let i = 0; i < 7; i++) {
        const [x, y] = [hasard(i, 21) * 460, 22 + hasard(i, 22) * 74];
        const l = 34 + hasard(i, 23) * 60;
        loin.rect(x, y, l, 3, '#FFC49A').rect(x + 8, y - 2, l * 0.5, 2, '#FFD9B0').rect(x + 5, y + 3, l * 0.7, 1, '#E88A8E');
      }
      for (let x = 0; x < FOND_L; x++) {
        const y1 = 138 + Math.sin((x / FOND_L) * Math.PI * 4) * 10 + Math.sin((x / FOND_L) * Math.PI * 14) * 3;
        const y2 = 152 + Math.sin((x / FOND_L) * Math.PI * 6 + 2) * 7;
        milieu.rect(x, y1, 1, FOND_H, '#C2597C').rect(x, y1, 1, 2, '#F08E80').rect(x, y2, 1, FOND_H, '#96446F').rect(x, y2, 1, 1, '#D06C7C');
        if (hasard(x >> 2, 31) > 0.72) milieu.rect(x, y2 - 7 - hasard(x >> 2, 32) * 9, 1, 14, '#96446F');
      }
      for (let i = 0; i < 26; i++) {
        // Des roseaux.
        const x = Math.floor(hasard(i, 41) * FOND_L);
        const h = 26 + hasard(i, 42) * 34;
        const pente = (hasard(i, 43) - 0.5) * 10;
        pres.trait(x, 168, x + pente, 168 - h, '#6B2F5A', 1);
        if (i % 2) pres.rect(x + pente - 1, 160 - h, 3, 10, '#4C1F45').rect(x + pente, 157 - h, 1, 4, '#6B2F5A');
      }
      break;
    }
    case 'siphon': {
      degrade(loin, ['#D6E7F0', '#C9DEEA', '#BBD4E3', '#ACC9DB', '#9DBED2']);
      // Les courbes de la porcelaine, très loin.
      for (const [x, r] of [[110, 120], [390, 150]] as const) {
        for (let a = 0; a < Math.PI * 2; a += 0.002) {
          for (const [dr, t] of [[0, '#E3F0F6'], [3, '#E3F0F6'], [8, '#A3C2D4'], [11, '#B4CFDE']] as const) loin.point(x + Math.cos(a) * (r - dr), 210 + Math.sin(a) * (r - dr) * 0.9, t);
        }
      }
      for (const [x, l] of [[40, 34], [200, 26], [350, 38]] as const) tuyauVertical(milieu, x, l, ['#8FB2C6', '#AECADA', '#DCECF4'], 96, x);
      tuyauCouche(milieu, 26, 16, ['#8FB2C6', '#AECADA', '#DCECF4'], 170);
      for (let i = 0; i < 40; i++) {
        // Des bulles de savon.
        const [x, y, r] = [hasard(i, 51) * FOND_L, hasard(i, 52) * 190, 1 + hasard(i, 53) * 4];
        for (let a = 0; a < 6.3; a += 0.15) pres.point(x + Math.cos(a) * r, y + Math.sin(a) * r, '#EAF5FA');
        pres.point(x - r * 0.4, y - r * 0.4, '#FFFFFF');
      }
    }
  }
  if (soleil) detaillerFonds(decor, [loin, milieu, pres]);
  return [loin, milieu, pres];
}

