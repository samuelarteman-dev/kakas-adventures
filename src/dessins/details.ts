// Tout ce qui habille les décors : objets perdus, fenêtres habitées, mousse, champignons, village au loin.
// Rien ici ne touche au jeu. Couleurs proches du fond : on regarde Kaka, pas la déco. Le jaune vif reste à la javel.
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type NomDecor, type Zone } from '../regles/monde';
import { Calque, couleur, depuisTexte, hasard } from './calque';
import { estFestival } from './fonds-festival';
import { auSolDeLaStation, dansLaParoi, estStation, plafondDeLaStation } from './fonds-station';

type Trio = readonly [string, string, string];

// Petits accessoires, réutilisés d'une zone à l'autre.

/** Un volant de vanne, vu de face. */
function vanne(c: Calque, x: number, y: number, r: number, [sombre, moyen, clair]: Trio): void {
  c.ovale(x, y, r, r, sombre).ovale(x, y - 0.5, r - 1, r - 1, moyen);
  for (let a = 0; a < 6.28; a += 0.02) c.point(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), a > 3.4 && a < 5.6 ? clair : moyen);
  for (const a of [0.5, 2.07, 3.64, 5.21]) c.ovale(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.22, r * 0.22, sombre);
  c.rect(x - 1, y - 1, 3, 3, clair).point(x + 1, y + 1, sombre);
}

/** Un manomètre. L'aiguille, elle, tremble : elle est dessinée à part, dans « vie.ts ». */
function manometre(c: Calque, x: number, y: number, [sombre, moyen]: Trio, cadran: string): void {
  c.rect(x - 1, y + 7, 3, 6, moyen).ovale(x, y, 8, 8, sombre).ovale(x, y, 7, 7, moyen).ovale(x, y, 5.5, 5.5, cadran);
  for (let a = 2.6; a < 6.9; a += 0.6) c.point(x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, sombre);
}

function echelle(c: Calque, x: number, haut: number, bas: number, sombre: string, clair: string): void {
  for (const dx of [0, 11]) c.rect(x + dx, haut, 2, bas - haut, sombre).rect(x + dx, haut, 1, bas - haut, clair);
  for (let y = haut + 4; y < bas; y += 8) c.rect(x + 2, y, 9, 2, sombre).rect(x + 2, y, 9, 1, clair);
}

/** Une toile d'araignée dans un coin. `sens` : 1 si le coin est à gauche, -1 à droite. */
function toile(c: Calque, x: number, y: number, r: number, sens: 1 | -1, teinte: string): void {
  for (const a of [0, 0.4, 0.8, 1.2, 1.57]) c.trait(x, y, x + Math.cos(a) * r * sens, y + Math.sin(a) * r, teinte);
  for (const d of [0.35, 0.62, 0.88]) {
    for (let a = 0; a < 1.57; a += 0.04) {
      const creux = 1 - 0.1 * Math.abs(Math.sin(a * 7.9));
      c.point(x + Math.cos(a) * r * d * creux * sens, y + Math.sin(a) * r * d * creux, teinte);
    }
  }
}

/** Un faisceau de lumière en biais, une ligne de pixels sur deux. */
function rayon(c: Calque, x: number, haut: number, bas: number, large: number, teinte: string, pente = 0.4): void {
  for (let y = haut; y < bas; y++) {
    const gauche = x - (y - haut) * pente;
    for (let i = 0; i < large + (y - haut) * 0.14; i++) if ((Math.floor(gauche + i) + y) % 2 === 0) c.point(gauche + i, y, teinte);
  }
}

function fissure(c: Calque, x: number, y: number, long: number, graine: number, teinte: string): void {
  for (let i = 0; i < long; i++) {
    c.point(x, y + i, teinte);
    if (hasard(i, graine) > 0.55) c.point((x += hasard(i, graine, 1) > 0.5 ? 1 : -1), y + i, teinte);
    if (hasard(i, graine, 2) > 0.86) c.rect(x, y + i, 4, 1, teinte);
  }
}

/** Une canalisation coupée net, vue de face. L'eau qui en tombe est dans « vie.ts ». */
export function bouche(c: Calque, x: number, y: number, r: number, [sombre, moyen, clair]: Trio, trou: string): void {
  c.ovale(x, y, r, r, sombre).ovale(x, y, r - 1, r - 1, moyen).ovale(x, y, r - 3, r - 3, sombre).ovale(x, y + 0.5, r - 4, r - 4, trou);
  for (let a = 3.5; a < 5.4; a += 0.04) c.point(x + Math.cos(a) * (r - 1.5), y + Math.sin(a) * (r - 1.5), clair);
}

const petit = (lignes: readonly string[], palette: Record<string, string>): Calque => depuisTexte(lignes, palette);

// Les lieux animés, partagés avec « vie.ts » : place dans le plan de fond, en px.

export const MANOMETRES = [[120, 58], [292, 52], [452, 62]] as const;
/** Fenêtres de la colonne : x, y, qui est derrière. */
export const FENETRES = [
  [112, 22, 'peigne'], [150, 78, 'plante'], [212, 40, 'vide'], [236, 122, 'chat'], [360, 26, 'douche'], [398, 92, 'plante'],
  [108, 146, 'chat'], [150, 206, 'douche'], [218, 196, 'peigne'], [362, 158, 'vide'], [400, 212, 'chat'], [40, 112, 'vide'], [40, 214, 'plante'],
] as const;
export const BOUCHES = [[128, 92, 9], [384, 76, 11]] as const;
export const LAMPES = {
  grandEgout: [[64, 47], [234, 47], [410, 47]],
  vieuxReseau: [[58, 38], [262, 38], [438, 38]],
} as const;
export const CHAMPIGNONS = [[24, 150], [178, 158], [196, 146], [342, 152], [360, 160], [500, 148]] as const;
export const ENCEINTES = [[96, 74], [396, 74]] as const;
export const BOULE = { x: 256, y: 42, r: 13 } as const;
export const MOULIN = { x: 404, y: 108 } as const;
/** Fenêtres du village : elles s'allument à la tombée du jour. */
export const VILLAGE = [[66, 133], [84, 129], [101, 135], [121, 121], [140, 134]] as const;

/** Habille les trois plans d'une zone. */
export function detaillerFonds(decor: NomDecor, [loin, milieu, pres]: readonly [Calque, Calque, Calque]): void {
  switch (decor) {
    case 'siphon': {
      // Du carrelage, à travers la porcelaine. Un carreau sur neuf a sa petite fleur.
      const [joint, fleur] = ['#C2D8E5', '#B4CCDC'];
      loin.teinter(joint, (x, y) => x % 32 === 0 || (y + 8) % 32 === 0);
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 8; j++) {
          if (hasard(i, j, 12) > 0.16) continue;
          const [x, y] = [i * 32 + 16, j * 32 + 8];
          for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]] as const) loin.ovale(x + dx, y + dy, 2, 2, fleur);
          loin.rect(x - 1, y - 1, 3, 3, '#D6E7F0');
        }
      }
      const metal: Trio = ['#7FA3B8', '#A9C6D6', '#E4F3FA'];
      for (const [x, y] of MANOMETRES) milieu.rect(x - 1, 40, 3, y - 40, metal[1]).rect(x - 1, 40, 1, y - 40, metal[0]), manometre(milieu, x, y, metal, '#EFF7FA');
      for (const [x, y] of [[57, 92], [369, 118]] as const) vanne(milieu, x, y, 8, ['#A9808C', '#C9A0A8', '#E8CDD0']);
      // Ce que la maison a perdu : une chaussette, une brosse à dents, un peigne, un canard.
      milieu.coller(petit(['.aaaaaa.', '.bbbbbb.', '.aaaaaa.', '.bbbbbb.', '.aaaaaa.', '.bbbbbb.', '.aaaaaaa', '.bbbbbbbb.', '..aaaaaaaa', '...bbbbbbb', '....aaaaa.'].map((l) => l.padEnd(10, '.')), { a: '#D9A9B4', b: '#EEDFE4' }), 156, 41);
      milieu.rect(155, 40, 9, 2, '#8FB2C6');
      milieu.coller(petit(['cccc..............', 'cccc..............', 'ddddddddddddddddd.', '.ddddddddddddddddd'], { c: '#E6EEF2', d: '#9FC0B4' }), 296, 168);
      milieu.coller(petit(['eeeeeeeeeeeeee', 'eeeeeeeeeeeeee', 'e.e.e.e.e.e.ee', 'e.e.e.e.e.e.ee', 'e.e.e.e.e.e.ee'], { e: '#B0A2C6' }), 246, 96);
      const canard = petit(['.....ooo....', '....ooooo...', '....opooqq..', '....ooooqqq.', '.....ooo....', 'o...ooooo...', 'oooooooooo..', 'ooowwwooooo.', '.oowwooooo..', '..ooooooo...'], { o: '#E8C4A8', p: '#6E6470', q: '#D89A88', w: '#F6DFCC' });
      milieu.coller(canard, 100, 152).rect(94, 162, 26, 1, '#E4F3FA').rect(97, 164, 18, 1, '#BCD5E1');
      // De la mousse de savon s'accumule sur les colliers des tuyaux.
      for (const [x, y] of [[40, 42], [198, 40], [386, 42], [350, 66]] as const) {
        for (let i = 0; i < 9; i++) pres.ovale(x + hasard(i, x) * 24 - 4, y + hasard(i, x, 1) * 6, 2 + hasard(i, x, 2) * 2.4, 2 + hasard(i, x, 2) * 2, i % 3 ? '#E6F2F8' : '#F6FBFD');
      }
      break;
    }
    case 'colonne': {
      for (const [x, y, qui] of FENETRES) {
        loin.rect(x - 3, y - 3, 22, 28, '#1D2739').rect(x - 4, y + 25, 24, 3, '#4C6080').rect(x - 4, y + 25, 24, 1, '#6A80A0').rect(x, y, 16, 22, '#40526F').rect(x, y, 16, 3, '#4A5E7E');
        if (qui !== 'vide') loin.coller(silhouette(qui, '#2B3850'), x + 1, y + 5);
        loin.rect(x + 7, y, 2, 22, '#1D2739').rect(x, y + 10, 16, 1, '#1D2739');
      }
      for (let i = 0; i < 7; i++) fissure(loin, 90 + hasard(i, 81) * 320, hasard(i, 82) * 210, 18 + hasard(i, 83) * 24, i, '#1F2A3E');
      // Des grilles d'aération, et des câbles qui pendent d'un tuyau à l'autre.
      for (const [x, y] of [[178, 14], [242, 76], [378, 128], [130, 112], [40, 60], [184, 158]] as const) {
        loin.rect(x, y, 18, 14, '#1D2739');
        for (let i = 2; i < 13; i += 3) loin.rect(x + 1, y + i, 16, 1, '#5F759A');
      }
      for (const [x1, x2, y, creux] of [[102, 178, 52, 12], [200, 262, 104, 10], [348, 430, 60, 13], [36, 92, 142, 9], [102, 178, 186, 10], [348, 430, 196, 12]] as const) {
        for (let x = x1; x < x2; x++) {
          const p = (x - x1) / (x2 - x1);
          milieu.rect(x, y + creux * 4 * p * (1 - p), 1, 2, '#26324A');
        }
      }
      // Le linge du troisième sèche dans la colonne. Une très mauvaise idée.
      const [corde, linge] = ['#26324A', ['#6F6480', '#59778A', '#75705F']];
      for (let x = 200; x < 262; x++) milieu.point(x, 160 + 5 * Math.sin(((x - 200) / 62) * Math.PI), corde);
      milieu.rect(208, 163, 12, 13, linge[0]!).rect(205, 163, 18, 5, linge[0]!).rect(228, 165, 5, 14, linge[1]!).rect(235, 165, 5, 14, linge[1]!).rect(228, 165, 12, 4, linge[1]!).rect(247, 163, 5, 9, linge[2]!).rect(247, 170, 8, 3, linge[2]!);
      for (const x of [209, 218, 229, 238, 249]) milieu.rect(x, 161, 1, 4, '#93A8C4');
      for (const [x, y] of [[189, 72], [339, 138], [189, 214]] as const) vanne(milieu, x, y, 9, ['#4A3038', '#7A4A50', '#A87876']);
      echelle(milieu, 112, 176, 256, '#26324A', '#5F759A');
      echelle(milieu, 112, 0, 12, '#26324A', '#5F759A');
      toile(milieu, 200, 44, 22, 1, '#5A6E90');
      toile(milieu, 430, 172, 20, -1, '#5A6E90');
      break;
    }
    case 'grandEgout': {
      // Au fond des arches, d'autres arches, et l'eau qui luit.
      for (let i = 0; i < 4; i++) {
        const x = i * 128 + 64;
        loin.ovale(x, 108, 26, 26, '#0A2B31').rect(x - 26, 108, 53, 80, '#0A2B31').ovale(x, 110, 22, 22, '#0D343A').rect(x - 22, 110, 45, 80, '#0D343A').ovale(x, 114, 14, 14, '#08242A').rect(x - 14, 114, 29, 80, '#08242A');
      }
      for (let y = 148; y < 216; y++) {
        for (let x = 0; x < loin.l; x++) if (hasard(x >> 3, y, 33) > 0.86 && Math.abs((x % 128) - 64) < 48) loin.point(x, y, y > 160 ? '#2A8A8E' : '#1C6A6E');
      }
      for (const x of [196, 452]) rayon(loin, x, 26, 170, 16, '#1F6E6C');
      const acier: Trio = ['#0A2C30', '#2F7472', '#6AB0A4'];
      for (const [x, y, r] of BOUCHES) {
        // Une longue coulure d'algues sous chaque bouche.
        for (let i = -r + 2; i < r - 1; i++) milieu.rect(x + i, y + r - 3, 1, 26 + hasard(i + 20, x) * 44, i % 3 ? '#17564A' : '#1F6A52');
        bouche(milieu, x, y, r, acier, '#04161A');
      }
      echelle(milieu, 246, 16, 170, '#0A2C30', '#2F7472');
      milieu.rect(238, 6, 30, 10, '#0A2C30');
      for (let i = 0; i < 6; i++) milieu.rect(241 + i * 4, 8, 2, 6, '#2F7472');
      for (const [x, y] of [[8, 74], [500, 100], [140, 150]] as const) for (let i = 0; i < 7; i++) milieu.ovale(x + hasard(i, x) * 14 - 7, y + hasard(i, x, 1) * 18, 3 + hasard(i, x, 2) * 3, 2.5, i % 2 ? '#1F6A4E' : '#2B7C52');
      vanne(pres, 176, 40, 9, ['#5A3A34', '#8A5C4C', '#C08E74']);
      vanne(pres, 336, 40, 7, ['#17383C', '#5E8B8A', '#BFE4DA']);
      for (const [x, y] of LAMPES.grandEgout) pres.rect(x, 40, 1, y - 40, '#06191D').rect(x - 4, y, 9, 2, '#17383C').rect(x - 3, y + 2, 7, 7, '#E8B27A').rect(x - 1, y + 3, 3, 5, '#FFDDB0').rect(x - 4, y + 2, 1, 7, '#17383C').rect(x + 4, y + 2, 1, 7, '#17383C').rect(x - 4, y + 9, 9, 1, '#17383C');
      for (let i = 0; i < 5; i++) {
        // Des lianes d'un collier à l'autre, avec leurs feuilles.
        const x0 = 70 + i * 96;
        for (let k = 0; k < 60; k++) {
          const y = 48 + 15 * Math.sin((k / 60) * Math.PI);
          pres.point(x0 + k, y, '#2F7A4C');
          if (k % 7 === 3) pres.rect(x0 + k, y + 1, 2, 3, '#4FA05A');
        }
      }
      break;
    }
    case 'vieuxReseau': {
      // Des niches murées, des briques tombées, et les vases de ceux d'avant.
      for (const [x, y] of [[84, 92], [170, 108], [256, 88], [426, 104]] as const) {
        loin.ovale(x, y, 13, 13, '#120A24').rect(x - 13, y, 27, 30, '#120A24').rect(x - 15, y + 30, 31, 3, '#3A2A62');
        loin.coller(petit(['..aaaa..', '...ab...', '..aabb..', '.aaaabb.', 'aaaaaabb', 'caccaccb', 'aaaaaabb', '.aaaabb.', '..aaab..', '..aabb..'], { a: '#5A4378', b: '#40305E', c: '#7A5E90' }), x - 4, y + 20);
      }
      for (let i = 0; i < 22; i++) {
        const [x, y] = [Math.floor(hasard(i, 61) * 31) * 16, Math.floor(hasard(i, 62) * 26) * 8];
        loin.rect(x, y, 15, 7, i % 3 ? '#120B22' : '#38285E');
      }
      for (let i = 0; i < 6; i++) fissure(milieu, 14 + i * 85 + hasard(i, 63) * 16, 60 + hasard(i, 64) * 60, 40, i + 20, '#1A1130');
      for (const x of [26, 197, 368]) toile(milieu, x, 56, 26, 1, '#5A4888');
      for (const x of [144, 315, 486]) toile(milieu, x, 56, 20, -1, '#4E3D78');
      for (let i = 0; i < 9; i++) {
        // Des racines ont percé la voûte.
        let x = 18 + i * 56;
        const long = 16 + hasard(i, 65) * 34;
        for (let y = 0; y < long; y++) milieu.rect((x += hasard(i, y, 66) > 0.7 ? 1 : hasard(i, y, 66) < 0.25 ? -1 : 0), y, y < long * 0.5 ? 2 : 1, 1, '#574067');
      }
      for (const [x, y] of CHAMPIGNONS) {
        // Des champignons qui luisent dans le noir.
        milieu.rect(x - 1, y - 6, 3, 8, '#5C7F98').ovale(x, y - 7, 6, 3.4, '#3E9A9E').rect(x - 5, y - 7, 11, 1, '#7ED6CC').rect(x + 5, y - 2, 2, 4, '#5C7F98').ovale(x + 6, y - 2, 3, 2, '#3E9A9E').rect(x + 4, y - 3, 4, 1, '#7ED6CC').rect(x - 8, y + 2, 20, 2, '#241941');
      }
      for (const [x, y] of LAMPES.vieuxReseau) pres.rect(x, 36, 1, y - 34, '#120B22').rect(x - 4, y + 2, 9, 3, '#2A1D47').rect(x - 2, y, 5, 2, '#2A1D47').rect(x - 3, y + 5, 7, 8, '#8A5A8C').rect(x - 1, y + 6, 3, 7, '#F0A890').rect(x - 4, y + 5, 1, 8, '#2A1D47').rect(x + 4, y + 5, 1, 8, '#2A1D47').rect(x - 4, y + 13, 9, 2, '#2A1D47');
      vanne(pres, 160, 33, 8, ['#2A1D47', '#6A5296', '#B09ADA']);
      break;
    }
    case 'antre': {
      // Le bar : des bouteilles bien rangées, sans la moindre étiquette lisible.
      for (const y of [62, 92]) loin.rect(176, y, 160, 3, '#5E2A24').rect(176, y, 160, 1, '#8C4A3A').rect(176, y + 3, 160, 2, '#120307');
      const verres = ['#5A2A3E', '#3E3A52', '#6A3A2A', '#33484E', '#5E2430'];
      for (let i = 0; i < 22; i++) {
        const [x, y] = [180 + (i % 11) * 14, i < 11 ? 62 : 92];
        const h = 13 + Math.floor(hasard(i, 91) * 7);
        const t = verres[i % 5]!;
        loin.rect(x, y - h + 6, 7, h - 6, t).rect(x + 2, y - h, 3, 7, t).rect(x + 1, y - h + 8, 1, h - 11, '#9A6A60').rect(x + 2, y - h - 1, 3, 1, '#A8712C');
      }
      for (const [x, y] of ENCEINTES) {
        for (const dy of [0, 42]) milieu.rect(x - 17, y + dy, 34, 41, '#0E0407').rect(x - 16, y + dy + 1, 32, 39, '#2A1218').rect(x - 16, y + dy + 1, 32, 1, '#5A2A30').rect(x - 14, y + dy + 4, 2, 2, '#77757F').rect(x + 12, y + dy + 4, 2, 2, '#77757F').ovale(x, y + dy + 11, 5, 5, '#0E0407').ovale(x, y + dy + 11, 3, 3, '#45323A');
      }
      // Un rideau de velours, tout en haut, avec ses franges.
      for (let x = 0; x < pres.l; x++) {
        const pli = Math.sin(x * 0.42) + Math.sin(x * 0.13);
        const long = 20 + 9 * Math.abs(Math.sin((x / pres.l) * Math.PI * 6));
        pres.rect(x, 0, 1, long, pli > 0.7 ? '#8E2230' : pli > -0.5 ? '#641522' : '#430C16').rect(x, long, 1, 2, '#8A5A24');
        if (x % 3 === 0) pres.rect(x, long + 2, 1, 2, '#B9853A');
      }
      break;
    }
    case 'riviere': {
      // Le village, là-bas, et son moulin.
      const [ombre, mur, toit] = VILLAGE_TEINTES;
      for (const [x, y] of VILLAGE) maison(milieu, x, y, y === 121);
      milieu.forme([[MOULIN.x - 7, MOULIN.y + 40], [MOULIN.x - 4, MOULIN.y], [MOULIN.x + 4, MOULIN.y], [MOULIN.x + 7, MOULIN.y + 40]], mur).forme([[MOULIN.x + 1, MOULIN.y + 40], [MOULIN.x + 1, MOULIN.y], [MOULIN.x + 4, MOULIN.y], [MOULIN.x + 7, MOULIN.y + 40]], ombre).forme([[MOULIN.x - 6, MOULIN.y + 1], [MOULIN.x, MOULIN.y - 7], [MOULIN.x + 6, MOULIN.y + 1]], toit);
      for (const [x, y, r] of [[22, 140, 9], [178, 142, 8], [196, 146, 11], [292, 142, 9], [344, 146, 8], [470, 138, 12], [490, 143, 8]] as const) arbre(milieu, x, y, r);
      for (let x = 210; x < 284; x += 9) milieu.rect(x, 150, 2, 9, toit).rect(x, 152, 9, 1, toit).rect(x, 156, 9, 1, toit);
      // Deux vaches. Elles ont vu pire.
      const vache = petit(['..........k.k', 'aaaaaaaaaaaaa', 'aabbbaaaabaaa', 'abbbbaaabbaaa', 'aabbaaaaaa...', 'a.a.....a.a..', 'a.a.....a.a..'], { a: '#F0B4A0', b: '#6B2F5A', k: '#6B2F5A' });
      milieu.coller(vache, 222, 150).coller(vache, 254, 153, true);
      for (let i = 0; i < 9; i++) {
        // Des tournesols entre les roseaux : ils regardent le soleil partir.
        const [x, h] = [16 + i * 57 + hasard(i, 95) * 18, 24 + hasard(i, 96) * 14];
        pres.rect(x, 168 - h, 1, h, '#5A3A56').rect(x - 3, 168 - h * 0.5, 3, 1, '#5A3A56').rect(x + 1, 168 - h * 0.62, 3, 1, '#5A3A56');
        pres.ovale(x, 166 - h, 4, 4, '#D98A4A').ovale(x, 166 - h, 2, 2, '#5A2A3A');
      }
      break;
    }
  }
}

const VILLAGE_TEINTES = ['#7A3560', '#96446F', '#6B2F5A'] as const;

/** Une maison du village, ou son église. (x, y) : le milieu de la façade. */
export function maison(c: Calque, x: number, y: number, eglise = false): void {
  const [ombre, mur, toit] = VILLAGE_TEINTES;
  if (eglise) c.rect(x - 4, y - 8, 9, 34, mur).rect(x + 2, y - 8, 3, 34, ombre).forme([[x - 6, y - 8], [x, y - 24], [x + 6, y - 8]], toit).rect(x, y - 29, 1, 6, toit).rect(x - 1, y - 27, 3, 1, toit);
  else c.rect(x - 7, y - 4, 15, 22, mur).rect(x + 4, y - 4, 4, 22, ombre).forme([[x - 9, y - 4], [x, y - 12], [x + 9, y - 4]], toit).rect(x + 4, y - 13, 2, 6, toit);
}

export function arbre(c: Calque, x: number, y: number, r: number): void {
  c.rect(x - 1, y, 3, 20, VILLAGE_TEINTES[2]).ovale(x, y - 3, r, r * 0.8, '#8A3C68').ovale(x - 2, y - 5, r * 0.6, r * 0.45, '#AE5076');
}

function silhouette(qui: 'peigne' | 'plante' | 'chat' | 'douche', teinte: string): Calque {
  const formes = {
    peigne: ['..............', '......aaa.....', '.....aaaaa.aaa', '.....aaaaa..a.', '......aaa..a..', '....aaaaaaaa..', '...aaaaaaaa...', '...aaaaaaa....', '...aaaaaaa....'],
    plante: ['..a..a...a....', '...a.a..a..a..', '.a..aaaa..a...', '..aa.aaa.a....', '....aaaaa.....', '.....aaa......', '....aaaaa.....', '....aaaaa.....', '.....aaa......'],
    chat: ['..............', '..............', '...a..a.......', '...aaaa.......', '...aaaa.....a.', '....aaaaa...a.', '....aaaaaa..a.', '....aaaaaaa.a.', '....aaaaaaaaa.'],
    douche: ['.....aaaaa....', '....a..a..a...', '...a..aaa..a..', '......aaa.....', '.....aaaaa....', '....aaaaaaa...', '....aaaaaaa...', '....a.aaa.a...', '......aaa.....'],
  }[qui];
  return petit(['', '', '', '', '', '', '', ''].map(() => '.'.repeat(14)).concat(formes), { a: teinte });
}

/** Habille les murs d'une zone : plafonds moussus, objets pris dans la pierre, petites choses posées au sol. */
export function detaillerTerrain(c: Calque, monde: Monde, zone: Zone): void {
  if (estFestival(zone.decor)) return;
  const lire = (col: number, lig: number): string => tuileEn(monde, Math.max(0, Math.min(monde.colonnes - 1, col)), Math.max(0, lig));
  const mur = (col: number, lig: number): boolean => lire(col, lig) === TUILES.MUR;
  const vide = (col: number, lig: number): boolean => lire(col, lig) === TUILES.VIDE;
  const occupee = new Set(monde.objets.map((o) => `${o.col},${o.lig}`));
  const { decor } = zone;
  for (let lig = 0; lig < zone.lignes; lig++) {
    for (let col = 0; col < zone.colonnes; col++) {
      const [a, b] = [zone.col + col, zone.lig + lig];
      if (!mur(a, b)) continue;
      const [x, y] = [col * TUILE, lig * TUILE];
      if (estStation(decor)) {
        if (vide(a, b + 1) && lig + 1 < zone.lignes) plafondDeLaStation(c, decor, x, y + TUILE, hasard(a, b, 206));
        if (vide(a, b - 1) && lig > 0 && !occupee.has(`${a},${b - 1}`) && hasard(a, b, 201) > 0.86) auSolDeLaStation(c, decor, x + 3 + Math.floor(hasard(a, b, 202) * 7), y + 1, hasard(a, b, 203));
        // Un panneau sur quinze environ s'ouvre, souffle ou fuit : tous alignés sur la tôle.
        if (a % 2 === 0 && hasard(a, b, 204) > 0.93 && [-1, 0, 1, 2].every((dx) => mur(a + dx, b) && mur(a + dx, b - 1) && mur(a + dx, b + 1))) dansLaParoi(c, decor, x + 16, y + 8, hasard(a, b, 205));
        continue;
      }
      if (vide(a, b + 1) && lig + 1 < zone.lignes) plafond(c, decor, x, y + TUILE, a * 31 + b);
      if (vide(a, b - 1) && lig > 0 && !occupee.has(`${a},${b - 1}`) && hasard(a, b, 201) > 0.72) auSol(c, decor, x + 3 + Math.floor(hasard(a, b, 202) * 7), y + 1, hasard(a, b, 203));
      const coeur = [-1, 0, 1].every((dy) => [-1, 0, 1].every((dx) => mur(a + dx, b + dy)));
      if (coeur && hasard(a, b, 204) > 0.955) dansLaPierre(c, decor, x + 8, y + 8, hasard(a, b, 205));
    }
  }
}

const MOUSSES: Partial<Record<NomDecor, Trio>> = { siphon: ['#BCD5E1', '#E8FAFF', '#FFFFFF'], colonne: ['#354560', '#4C6080', '#6A80A0'], grandEgout: ['#2F6B34', '#4A8A3C', '#6FA83C'], vieuxReseau: ['#2B1F47', '#4F3B78', '#705699'], antre: ['#451219', '#661D24', '#8C3234'], riviere: ['#532A4C', '#733C58', '#985468'] };

/** Ce qui pend sous un plafond. Court, et de la couleur du mur : ça ne se confond avec aucun danger. */
function plafond(c: Calque, decor: NomDecor, x: number, y: number, graine: number): void {
  const [sombre, moyen, clair] = MOUSSES[decor]!;
  for (let i = 0; i < TUILE; i++) {
    const h = hasard(graine * 16 + i, 211);
    if (decor === 'grandEgout' || decor === 'riviere') {
      // Mousse et racines : des brins de longueurs inégales.
      const long = h > 0.94 ? 7 : h > 0.8 ? 4 : h > 0.5 ? 2 : 1;
      c.rect(x + i, y - 1, 1, long, i % 3 ? sombre : moyen);
      if (long > 3) c.point(x + i, y + long - 2, clair);
    } else if (decor === 'vieuxReseau') {
      if (h > 0.93) c.rect(x + i - 1, y - 1, 3, 2, moyen).rect(x + i, y, 1, 2 + Math.floor(h * 100) % 5, sombre);
    } else if (h > 0.95) {
      // Une goutte qui n'arrive pas à se décider, ou une coulure de rouille.
      c.rect(x + i, y - 1, 1, 3, moyen).point(x + i, y + 2, clair);
    }
  }
}

/** Petites choses posées par terre. (x, y) : au ras du sol. */
function auSol(c: Calque, decor: NomDecor, x: number, y: number, tirage: number): void {
  const au = (lignes: readonly string[], palette: Record<string, string>): void => void c.coller(petit(lignes, palette), x, y - lignes.length);
  switch (decor) {
    case 'siphon':
      for (let i = 0; i < 4; i++) c.ovale(x + i * 2, y - 2 - hasard(i, x) * 2, 1.5 + hasard(i, x, 1), 1.5, i % 2 ? '#F6FBFD' : '#DCEBF2');
      return;
    case 'colonne':
      if (tirage > 0.5) return au(['.aaa.', 'abbba', 'aaaaa'], { a: '#354560', b: '#93A8C4' });
      return au(['..a...', '.aab..', 'aabbba'], { a: '#4C6080', b: '#6A80A0' });
    case 'grandEgout':
      if (tirage > 0.6) return au(['a..a..b', '.a.a.b.', '.aaabb.', '..aab..'], { a: '#4A8A3C', b: '#6FA83C' });
      if (tirage > 0.25) return au(['.aaa....', 'aabaa.c.', 'ababac.c', 'aabaaccc', 'cccccccc'], { a: '#7A6A58', b: '#A08C74', c: '#8FA878' });
      return au(['.aa..', 'aaaab', 'abbbb'], { a: '#368380', b: '#1F6263' });
    case 'vieuxReseau':
      if (tirage > 0.5) return au(['.aaa..', 'abaaa.', '..c.aa', '..c.c.'], { a: '#2F8288', b: '#7ED6CC', c: '#8F9AB8' });
      return au(['.ab...', 'aabbab', 'abbbbb'], { a: '#705699', b: '#4F3B78' });
    case 'antre':
      if (tirage > 0.55) return au(['.aa.', '.aa.', 'abaa', 'abaa', 'abaa'], { a: '#33484E', b: '#6A8A8E' });
      return au(['a..b.c', '.b.a..'], { a: '#A8505A', b: '#77757F', c: '#8A5A24' });
    case 'riviere':
      if (tirage > 0.45) return au(['..a..', '.aba.', '..a..', '..c..', '.cc..'], { a: tirage > 0.72 ? '#FFC0B0' : '#F2A0C0', b: '#FFF0D8', c: '#8C4A3E' });
      return au(['a.a..a', 'a.a.a.', '.aaaa.'], { a: '#E08A5A' });
  }
}

/** Pris dans le mur depuis longtemps. (x, y) : le milieu. */
function dansLaPierre(c: Calque, decor: NomDecor, x: number, y: number, tirage: number): void {
  const pose = (lignes: readonly string[], palette: Record<string, string>): void => void c.coller(petit(lignes, palette), x - Math.floor(lignes[0]!.length / 2), y - Math.floor(lignes.length / 2));
  switch (decor) {
    case 'siphon':
      for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]] as const) c.ovale(x + dx, y + dy, 1.6, 1.6, '#8FB0C2');
      c.rect(x - 1, y - 1, 2, 2, '#BCD5E1');
      return;
    case 'grandEgout':
      // Un tuyau de drain bouché.
      c.ovale(x, y, 5, 5, '#06191D').ovale(x, y, 4, 4, '#1F6263').ovale(x, y, 2.5, 2.5, '#06191D');
      return;
    case 'vieuxReseau':
      // Un poisson fossile, ou une vieille ammonite.
      if (tirage > 0.5) return pose(['....a.a.a...a', '.aaaa.a.a..aa', 'abaaaaaaaaaa.', '.aaaa.a.a..aa', '....a.a.a...a'], { a: '#5A4488', b: '#251A3E' });
      return pose(['..aaaa..', '.a....a.', 'a..aa..a', 'a.a..a.a', 'a.a.aa.a', 'a..a...a', '.a....a.', '..aaaa..'], { a: '#5A4488' });
    case 'antre':
      c.rect(x - 6, y - 5, 12, 10, '#14040A').rect(x - 5, y - 4, 10, 8, '#33232C');
      for (const [dx, dy] of [[-4, -3], [3, -3], [-4, 2], [3, 2]] as const) c.point(x + dx, y + dy, '#77757F');
      return;
    case 'riviere':
      c.ovale(x, y, 5, 3.4, '#3C1D3E').ovale(x - 1, y - 1, 3.6, 2, '#6A3854');
      return;
    case 'colonne':
      c.rect(x - 5, y - 4, 10, 8, '#1A2333');
      for (let i = -3; i < 4; i += 2) c.rect(x - 4, y + i, 8, 1, '#4C6080');
  }
}

/** Un halo rond, tout doux, pour les lampes. */
export function halo(r: number, teinte: string): Calque {
  const c = new Calque(2 * r + 1, 2 * r + 1);
  for (const [part, opacite] of [[1, 0.05], [0.72, 0.1], [0.46, 0.17], [0.24, 0.28]] as const) c.ovale(r, r, r * part, r * part, couleur(teinte, opacite));
  return c;
}

/** Le haut-parleur, gonflé ou non par la grosse caisse. */
export function membrane(r: number): Calque {
  return new Calque(27, 27).ovale(13, 13, 11, 11, '#0E0407').ovale(13, 13, r, r, '#4A2A32').ovale(13, 13, r - 2, r - 2, '#33191F').ovale(13, 13, r * 0.4, r * 0.4, '#8A5A60').ovale(12, 12, 1, 1, '#C09A9A');
}

/** La boule à facettes, en six positions. */
export function bouleAFacettes(tour: number): Calque {
  const { r } = BOULE;
  const c = new Calque(2 * r + 1, 2 * r + 1);
  for (let y = -r; y <= r; y++) {
    const demi = Math.sqrt(r * r - y * y);
    for (let x = -Math.floor(demi); x <= demi; x++) {
      // La colonne de facettes, vue sur une sphère qui tourne.
      const angle = Math.asin(Math.max(-1, Math.min(1, x / Math.max(1, demi)))) / 0.42 + tour / 6;
      const [col, lig] = [Math.floor(angle), Math.floor((y + r) / 4)];
      const joint = angle - col < 0.14 || (y + r) % 4 === 0;
      const eclat = hasard(col - Math.floor(tour / 6), lig, 401);
      c.point(x + r, y + r, joint ? '#2B2A33' : eclat > 0.8 ? '#F0D8D8' : eclat > 0.45 ? '#A08A94' : x + y > 6 ? '#4A3E48' : '#6E5E68');
    }
  }
  return c;
}
