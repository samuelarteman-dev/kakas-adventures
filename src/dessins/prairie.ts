// Le festival vu du dehors : le ciel du soir, les collines pleines de tentes, la grande scène, et une seule cabine.
// Sert à l'écran titre, à la réincarnation, à l'ouverture et aux fins. Ce qui bouge est dans scenes/prairie.ts.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, degrade, hasard } from './calque';
import { corps, type Danseur } from './foule';
import { guirlande, treillis } from './fonds-festival';
import { ecrireAuMur, pencher, smileyCaca } from './graffitis';
import { blocDeTexte, ecrire, largeurTexte } from './police';

const LUEURS = ['#FFB04A', '#FF7A9A', '#5AD8D0', '#FFD86A', '#B08AFF'] as const;

/** Le ciel dépasse en haut : la caméra a de quoi se lever vers le feu d'artifice. L'horizon est à `horizon` px du haut de l'image. */
export const CIEL = { l: VUE_LARGEUR, h: 400, horizon: 300 } as const;
export function cielDuSoir(): Calque {
  const c = new Calque(CIEL.l, CIEL.h);
  degrade(c, ['#080620', '#0D092C', '#150E3C', '#23144E', '#3C1C62', '#66286F', '#9A3A72', '#D4586A', '#F58A5C', '#FFBE72'], 0, CIEL.horizon);
  c.rect(0, CIEL.horizon, c.l, c.h, '#FFBE72');
  for (let i = 0; i < 150; i++) {
    const y = hasard(i, 1, 601) ** 1.4 * 210;
    c.point(hasard(i, 2, 601) * c.l, y, hasard(i, 3, 601) > 0.75 ? '#FFF3D8' : y > 140 ? '#8A6AA8' : '#8A86C8');
  }
  // Des nuages couchés, encore roses par en dessous.
  for (const [x, y, l] of [[20, 236, 120], [70, 243, 60], [240, 226, 130], [300, 233, 70], [150, 262, 90], [330, 268, 60], [-10, 274, 70]] as const) {
    c.rect(x, y, l, 3, '#7C2E70').rect(x + 6, y - 2, l * 0.6, 2, '#5C2668').rect(x + 4, y + 3, l - 12, 1, '#F0806A').rect(x + l * 0.3, y + 5, l * 0.5, 2, '#C24E70');
  }
  return c;
}

/** Une petite tente éclairée du dedans. */
function campement(c: Calque, x: number, sol: number, l: number, teinte: string, lueur: string, nuit: string): void {
  const h = l * 0.62;
  c.forme([[x - l / 2, sol], [x, sol - h], [x + l / 2, sol]], nuit).forme([[x - l / 2 + 1, sol], [x, sol - h + 1], [x + l * 0.18, sol]], teinte);
  if (l >= 6) c.forme([[x - l * 0.2, sol], [x, sol - h * 0.62], [x + l * 0.08, sol]], lueur);
  else c.point(x - 1, sol - 1, lueur);
}

/** Les collines, et des centaines de tentes. 640 × 150, une vallée au milieu pour la foule. */
export const COLLINES = { l: 640, h: 150 } as const;
export const crete = (x: number): number => 26 + Math.sin(x * 0.0131 + 0.7) * 12 + Math.sin(x * 0.037) * 5 + Math.sin(x * 0.11) * 1.2;
export function collines(): Calque {
  const { l, h } = COLLINES;
  const c = new Calque(l, h);
  for (let x = 0; x < l; x++) {
    c.rect(x, crete(x + 210) - 11, 1, h, '#8E3A74');
    c.rect(x, crete(x), 1, h, '#5A2664').rect(x, crete(x), 1, 1, '#D0607C');
    c.rect(x, crete(x) + 22 + Math.sin(x * 0.02) * 4, 1, h, '#42205A').rect(x, crete(x) + 48, 1, h, '#301A4C');
  }
  // Des arbres sur la crête.
  for (let i = 0; i < 34; i++) {
    const x = hasard(i, 1, 611) * l;
    const r = 2 + hasard(i, 2, 611) * 3;
    c.ovale(x, crete(x) - r + 1, r, r + 1, '#4A2060');
  }
  const teintes = ['#8A3A78', '#3A5A8A', '#9A4A5E', '#3E7A80', '#6A4A9A', '#A06A4A'];
  for (let rang = 0; rang < 13; rang++) {
    const taille = 4 + rang * 0.95;
    const pas = taille * 1.45;
    for (let i = 0; i < l / pas; i++) {
      const x = (i + (rang % 2) / 2 + (hasard(i, rang, 612) - 0.5) * 0.7) * pas;
      if (hasard(i, rang, 613) < 0.16) continue;
      campement(c, x, crete(x) + 7 + rang * 7 + (hasard(i, rang, 614) - 0.5) * 4, taille, teintes[Math.floor(hasard(i, rang, 615) * 6)]!, LUEURS[Math.floor(hasard(i, rang, 616) * 5)]!, '#241240');
    }
  }
  return c;
}

/** La grande roue, sans ses nacelles. Le moyeu est au milieu de l'image. */
export const GRANDE_ROUE = { r: 36, nacelles: 12 } as const;
export function grandeRoue(): Calque {
  const { r } = GRANDE_ROUE;
  const m = r + 2;
  const c = new Calque(m * 2 + 1, m * 2 + 26);
  c.trait(m, m, m - 20, m * 2 + 24, '#2C1646', 3).trait(m, m, m + 18, m * 2 + 24, '#2C1646', 3).trait(m - 1, m, m - 21, m * 2 + 24, '#E0708C');
  for (let a = 0; a < 6.283; a += 0.012) c.point(m + Math.cos(a) * r, m + Math.sin(a) * r, '#FFD0A0').point(m + Math.cos(a) * (r - 4), m + Math.sin(a) * (r - 4), '#8A3A7C');
  return c.ovale(m, m, 4, 4, '#FFD0A0').ovale(m, m, 2, 2, '#8A3A7C');
}

/** La grande scène, 224 × 132. L'écran géant est vide : son image vient par-dessus. */
export const SCENE = { l: 224, h: 132, ecran: { x: 44, y: 34, l: 136, h: 54 }, plancher: 106 } as const;
export function grandeScene(): Calque {
  const { l, h, ecran: e, plancher } = SCENE;
  const [nuit, corpsNoir, bord, rose] = ['#0C0724', '#1B1040', '#6A4AA8', '#FF6AA8'];
  const c = new Calque(l, h);
  const m = l / 2;
  // Le toit : une coque en arche, et ses poutres.
  for (let x = 14; x < l - 14; x++) {
    const p = (x - m) / (m - 14);
    const y = 8 + p * p * 22;
    c.rect(x, y, 1, 30 - (y - 8) * 0.2, corpsNoir).rect(x, y, 1, 2, rose).rect(x, y + 2, 1, 1, '#A83A84');
    if (x % 12 < 2) c.rect(x, y + 3, 1, 22, bord);
  }
  // Le fond de scène et ses rideaux.
  c.rect(34, 30, l - 68, plancher - 30, nuit);
  // Deux tours de son.
  for (const x of [6, l - 34]) {
    c.rect(x, 22, 28, h - 22, nuit).rect(x, 22, 28, 1, bord).rect(x, 22, 1, h - 22, bord);
    for (let y = 26; y < plancher + 14; y += 15) c.rect(x + 3, y, 22, 13, corpsNoir).rect(x + 3, y, 22, 1, bord).ovale(x + 9, y + 7, 4, 4, '#3A2A72').ovale(x + 9, y + 7, 1.5, 1.5, '#8A72D0').ovale(x + 19, y + 7, 4, 4, '#3A2A72').ovale(x + 19, y + 7, 1.5, 1.5, '#8A72D0');
  }
  treillis(c, 36, 30, plancher, 7, corpsNoir, bord);
  treillis(c, l - 43, 30, plancher, 7, corpsNoir, bord);
  // Le cadre de l'écran.
  c.rect(e.x - 2, e.y - 2, e.l + 4, e.h + 4, bord).rect(e.x - 1, e.y - 1, e.l + 2, e.h + 2, nuit);
  // Le plancher, et sa rampe de lumières.
  c.rect(30, plancher, l - 60, 4, bord).rect(30, plancher, l - 60, 1, '#FFD8F0').rect(30, plancher + 4, l - 60, h, '#150B34');
  for (let x = 36; x < l - 36; x += 10) c.rect(x, plancher + 1, 4, 2, '#FFE9A8');
  c.rect(44, plancher - 14, l - 88, 14, '#4A2A7C').rect(44, plancher - 7, l - 88, 7, '#7A3A8C');
  // Le groupe, tout petit : quatre silhouettes, jamais un visage.
  for (const [x, quoi] of [[74, 'basse'], [100, 'voix'], [124, 'batterie'], [150, 'guitare']] as const) {
    const y = plancher;
    if (quoi === 'batterie') {
      c.rect(x - 12, y - 4, 24, 4, bord).ovale(x, y - 8, 6, 5, corpsNoir).rect(x - 11, y - 12, 7, 5, corpsNoir).rect(x + 5, y - 12, 7, 5, corpsNoir).rect(x - 13, y - 17, 8, 1, '#FFD86A').rect(x + 6, y - 17, 8, 1, '#FFD86A');
      c.ovale(x, y - 18, 2.5, 3, corpsNoir).rect(x - 3, y - 15, 6, 5, corpsNoir);
      continue;
    }
    c.rect(x - 3, y - 7, 2, 7, corpsNoir).rect(x + 1, y - 7, 2, 7, corpsNoir).rect(x - 3, y - 14, 6, 8, corpsNoir).ovale(x, y - 17, 2.5, 3, corpsNoir);
    if (quoi === 'voix') c.rect(x + 5, y - 15, 1, 15, bord).rect(x + 4, y - 17, 2, 2, '#FFD8F0').trait(x + 2, y - 13, x + 5, y - 15, corpsNoir, 2).trait(x - 3, y - 13, x - 7, y - 21, corpsNoir, 2);
    else c.trait(x - 6, y - 8, x + 9, y - 13, '#D8604A', 2).ovale(x - 5, y - 8, 3, 2.4, '#D8604A');
  }
  // Tout en haut, le patron.
  return c.coller(smileyCaca(24, '#FFD23A', '#5A3208', nuit), m - 13, -2);
}

/** L'image de l'écran géant. « titre » : le nom du niveau, « phrase » : sa phrase en dessous, « danse » : les caca-smileys, « fond » : juste la lumière. */
export type VueDEcran = 'titre' | 'phrase' | 'danse' | 'fond';
export function ecranGeant(quoi: VueDEcran, vue: number, nom: string, phrase: string): Calque {
  const { l, h } = SCENE.ecran;
  const c = new Calque(l, h);
  const couple = ([[['#3A1470', '#B02E7C'], ['#4A2080', '#C2468C']], [['#14406E', '#2C9AA0'], ['#1E5080', '#44B4B8']], [['#6A1E5E', '#E0703C'], ['#7C2E6C', '#F08850']]] as const)[vue % 3]!;
  const [fond, rayons] = couple.map(([haut, bas]) => {
    const image = new Calque(l, h);
    degrade(image, [haut, haut, bas]);
    return image;
  }) as [Calque, Calque];
  // Des rayons tout doux derrière les mots.
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) c.point(x, y, (Math.floor(((Math.atan2(y - h / 2, x - l / 2) + 4) * 14) / 6.283) % 2 ? rayons : fond).lire(x, y));
  if (quoi === 'danse') {
    const n = vue % 4;
    for (const [i, x] of [16, 53, 90].entries()) c.coller(smileyCaca(28, '#FFD23A', '#5A3208', '#3A1408'), x + ((n + i) % 2 ? 3 : -3), 12 - ((n + i) % 2) * 5, n > 1);
  } else if (quoi !== 'fond') {
    const mot = new Calque(largeurTexte(nom) + 2, 10);
    ecrire(mot, nom, 1, 1, '#FFE97A');
    const grand = new Calque(mot.l * 2 + 2, 22);
    for (let y = 0; y < mot.h; y++) for (let x = 0; x < mot.l; x++) if (mot.lire(x, y) !== 0) grand.rect(1 + x * 2, 1 + y * 2, 2, 2, '#FFE97A');
    grand.contour('#3A0C3C');
    c.coller(grand, Math.round((l - grand.l) / 2), quoi === 'titre' ? 16 : 5);
    if (quoi === 'phrase') {
      const bloc = blocDeTexte(phrase, 128, '#FFFFFF', '#3A0C3C');
      c.coller(bloc, Math.round((l - bloc.l) / 2), 27);
    }
  }
  return c;
}

/** Le premier plan : une butte, de grosses tentes, des fanions. 760 × 120. Sans fond, à partir de la butte. */
export const BUTTE = { l: 760, h: 124, sol: 64 } as const;
/** Les mâts du premier plan. Aucun devant l'écran géant. */
const MATS = [92, 436, 640] as const;
export const buttes = (x: number): number => BUTTE.sol - 6 + Math.sin(x * 0.0165 + 1) * 6 + Math.sin(x * 0.05) * 1.5;
export function premierPlan(): Calque {
  const { l, h } = BUTTE;
  const c = new Calque(l, h);
  for (let x = 0; x < l; x++) {
    const y = buttes(x);
    c.rect(x, y, 1, h, '#170D30').rect(x, y, 1, 1, '#7A3A78').rect(x, y + 16, 1, h, '#0F0924');
    if (hasard(x, 621) > 0.6) c.rect(x, y - 1 - hasard(x, 622) * 3, 1, 4, '#26143E');
  }
  const grosse = (x: number, taille: number, teinte: string, clair: string, lueur: string): void => {
    const pied = buttes(x) + 7;
    const hh = taille * 0.6;
    const place = x;
    x = taille;
    const sol = Math.ceil(hh) + 3;
    const t = new Calque(taille * 2, sol + 3);
    c.trait(place - taille * 0.68, pied + 1, place, pied - hh, '#4A3068').trait(place + taille * 0.68, pied + 1, place, pied - hh, '#4A3068');
    t.forme([[x - taille / 2, sol], [x - taille * 0.06, sol - hh], [x + taille * 0.1, sol - hh], [x + taille / 2, sol]], teinte);
    t.forme([[x - taille / 2, sol], [x - taille * 0.06, sol - hh], [x - taille * 0.02, sol - hh], [x - taille * 0.3, sol]], clair);
    // La porte est ouverte, une lampe dedans.
    t.forme([[x - taille * 0.14, sol], [x + taille * 0.03, sol - hh * 0.78], [x + taille * 0.2, sol]], lueur).forme([[x - taille * 0.02, sol], [x + taille * 0.04, sol - hh * 0.5], [x + taille * 0.1, sol]], '#FFF3C8');
    c.coller(t.contour('#0A0618'), place - taille, pied - sol);
  };
  grosse(46, 58, '#8A3A6E', '#D86A92', '#FFB04A');
  grosse(128, 46, '#2A6A80', '#5AB8C0', '#FFD86A');
  grosse(232, 40, '#6A4A9A', '#A88AE0', '#FF9A5A');
  grosse(330, 52, '#9A4A3A', '#F0905A', '#FFE08A');
  grosse(430, 44, '#2E7A6A', '#6AC8A8', '#FFB04A');
  grosse(560, 60, '#7A3A80', '#C878C0', '#FFD86A');
  grosse(690, 48, '#2A5A8A', '#6AA0E0', '#FFB04A');
  // Des mâts, et le drapeau de la fête.
  for (const x of MATS) {
    const sol = buttes(x);
    c.rect(x, sol - 54, 2, 58, '#0A0618').forme([[x + 2, sol - 54], [x + 30, sol - 50], [x + 22, sol - 43], [x + 30, sol - 34], [x + 2, sol - 34]], '#C8407C').coller(smileyCaca(13, '#FFD23A', '#5A3208'), x + 5, sol - 52);
  }
  for (const [i, a] of [0, ...MATS].entries()) for (const [x, y] of guirlande(c, a, [...MATS, l][i]!, BUTTE.sol - 52, 7, '#1A0E34', 13)) c.rect(x - 1, y + 1, 3, 3, LUEURS[(x * 7) % 5]!).point(x, y + 1, '#FFF8DC');
  return c;
}

/** Un peu de pré au bord du monde, là où l'on a mis la cabine. 520 × 90, l'herbe à y = 14. */
export const PRE = { l: 560, h: 96, sol: 14 } as const;
export function bordDuPre(): Calque {
  const { l, h, sol } = PRE;
  const c = new Calque(l, h);
  degrade(c, ['#2E3A4C', '#22283C', '#181A2C', '#10101E'], sol, h);
  for (let x = 0; x < l; x++) {
    c.rect(x, sol, 1, 1, '#7A8A6A');
    for (let k = 0; k < 3; k++) if (hasard(x, k, 631) > 0.72) c.rect(x, sol + 1 + k * 16 - 2 - hasard(x, k, 632) * 3 * (k + 1), 1, 3 + k * 2, ['#5A7A5C', '#3E5A50', '#2C3E44'][k]!);
  }
  // Un chemin de boue : trois jours de file, ça use.
  for (let x = 0; x < l; x++) c.rect(x, sol + 20 + Math.sin(x * 0.05) * 1.5, 1, 11 + Math.sin(x * 0.09) * 2, hasard(x >> 1, 633) > 0.8 ? '#5C4A5A' : '#443848');
  return c;
}

/** La cabine, 96 × 150, les pieds en bas. Une seule pour tout le monde. */
export const CABINE = { l: 96, h: 150, porte: [22, 42, 54, 100], panneau: [29, 74, 40, 13], toit: 14 } as const;
export function dessinerCabine(occupe: boolean, mot: string, porte: 'fermée' | 'ouverte' = 'fermée'): Calque {
  const { l, h, porte: [px, py, pl, ph], panneau: [ax, ay, al, ah] } = CABINE;
  const [encre, ombre, corpsBleu, clair, blanc] = ['#0A1428', '#14586C', '#2496A4', '#5AD2D0', '#D8FFF4'];
  const c = new Calque(l, h);
  // Le tuyau d'aération, puis le toit blanc, bombé.
  c.rect(74, 0, 8, 26, '#8AA0B8').rect(74, 0, 2, 26, '#D0E0F0').rect(72, 0, 12, 3, '#B8CCE0');
  c.ovale(l / 2, 26, 42, 13, '#C8DCE8').ovale(l / 2 - 4, 23, 34, 8, '#F4FBFF').rect(4, 26, l - 8, 8, '#9CB4C8').rect(4, 26, l - 8, 2, '#FFFFFF').rect(4, 32, l - 8, 2, '#6A82A0');
  // Le corps en plastique nervuré.
  c.rect(8, 34, l - 16, h - 42, corpsBleu).rect(8, 34, 4, h - 42, clair).rect(l - 16, 34, 8, h - 42, ombre);
  for (const x of [14, 17, 80, 84]) c.rect(x, 38, 1, h - 52, x < 40 ? clair : '#0E4254');
  // La porte.
  if (porte === 'fermée') {
    c.rect(px - 2, py - 2, pl + 4, ph + 4, ombre).rect(px, py, pl, ph, '#2EA8B4').rect(px, py, pl, 2, clair).rect(px, py, 2, ph, clair).rect(px + pl - 2, py, 2, ph, '#1A6A7C');
    // Des fentes éclairées du dedans, un panneau en relief.
    for (let i = 0; i < 4; i++) c.rect(px + 9, py + 7 + i * 5, pl - 18, 3, '#0E4254').rect(px + 9, py + 7 + i * 5, pl - 18, 1, '#FFE08A');
    c.rect(px + 7, py + 56, pl - 14, 34, '#2496A4').rect(px + 7, py + 56, pl - 14, 1, ombre).rect(px + 7, py + 56, 1, 34, ombre).rect(px + 7, py + 89, pl - 14, 1, clair);
    // La poignée, le verrou, et le panneau : vert, ou rouge.
    c.rect(px + pl - 9, py + 48, 5, 11, '#D0DCE8').rect(px + pl - 9, py + 48, 5, 2, '#FFFFFF').rect(px + pl - 8, py + 57, 3, 2, '#6A7C94');
    c.rect(ax - 1, ay - 1, al + 2, ah + 2, encre).rect(ax, ay, al, ah, occupe ? '#E02434' : '#2FB85A').rect(ax, ay, al, 1, occupe ? '#FF8A8A' : '#A8F0B4');
    if (occupe) ecrire(c, mot, ax + Math.round((al - largeurTexte(mot)) / 2), ay + 4, '#FFFFFF');
    else c.coller(smileyCaca(9, '#FFFFFF', '#1A7A3A'), ax + al / 2 - 5, ay + 1);
    // Trois jours de souvenirs.
    c.coller(pencher(ecrireAuMur('Team after', 'feutre', 1, 40, couleur('#0A3A4C'), 0), 0.1), px + 8, py + 65).coller(smileyCaca(12, '#FFD23A', '#5A3208', '#FFFFFF'), px + 33, py + 57);
  } else {
    c.rect(px - 2, py - 2, pl + 4, ph + 4, ombre).rect(px, py, pl, ph, '#081020').rect(px, py, pl, 1, blanc);
  }
  c.rect(4, h - 10, l - 8, 6, '#3A4A5E').rect(4, h - 10, l - 8, 1, '#8AA0B8').rect(8, h - 4, 14, 4, encre).rect(l - 22, h - 4, 14, 4, encre);
  // La boue a commencé à monter.
  for (let x = 6; x < l - 6; x++) if (hasard(x >> 1, 641) > 0.35) c.rect(x, h - 11 - hasard(x >> 1, 642) * 9, 1, 12, '#4A3C4C');
  return c.contour(encre);
}

/** Ceux qui attendent. Des silhouettes, toujours. */
export type Attente = 'licorne' | 'punk' | 'peignoir' | 'danseur' | 'tambour';
export const ATTENTE = { l: 84, h: 124 } as const;
export function dessinerAttente(qui: Attente, vue: 0 | 1, teinte: string, lueur: string): Calque {
  const c = new Calque(ATTENTE.l, ATTENTE.h);
  const [x, sol, v] = [ATTENTE.l / 2, ATTENTE.h - 1, vue ? 1 : -1];
  switch (qui) {
    case 'licorne': {
      // Elle se tortille, les genoux serrés, les mains au milieu.
      const { tete: [tx, ty] } = corps(c, x, sol, 96, { penche: v * 8, jambes: -3, mains: [[12, 42], [-12, 42]], coudes: [[-14, 24], [14, 24]] }, teinte, 1.35);
      c.ovale(tx, ty, 12, 12, teinte).trait(tx + 3, ty - 9, tx + 11 + v, ty - 29, teinte, 4).trait(tx + 5, ty - 14, tx + 11 + v, ty - 27, lueur, 1);
      for (const e of [-1, 1]) c.forme([[tx + e * 9 - 4, ty - 6], [tx + e * 9 + 4, ty - 6], [tx + e * 13, ty - 19]], teinte);
      for (let i = 0; i < 5; i++) c.ovale(tx - 11 - i * 0.6, ty - 6 + i * 7, 5, 5, teinte);
      // Une queue en arc-en-ciel de nuit.
      for (let i = 0; i < 24; i++) c.ovale(x - 15 - i * 0.7 - v * Math.sin(i * 0.2) * 5, sol - 44 + i, 3.4, 3, teinte);
      break;
    }
    case 'punk': {
      const { tete: [tx, ty] } = corps(c, x, sol, 98, { penche: 1, jambes: vue ? 9 : 7, mains: [[-2, 32], [3, 32]], coudes: [[-15, 17], [16, 17]] }, teinte, 1.05);
      for (let i = -5; i <= 5; i++) c.trait(tx + i, ty - 7, tx + i * 2.2, ty - 25 + Math.abs(i) * 1.6, teinte, 2);
      for (const e of [-1, 1]) for (let i = 0; i < 3; i++) c.forme([[x + e * (8 + i * 4) - 2, sol - 76], [x + e * (8 + i * 4) + 2, sol - 76], [x + e * (9 + i * 4), sol - 82]], teinte);
      // Il tape du pied.
      c.rect(x + 5, sol - (vue ? 5 : 1), 13, 3, teinte);
      break;
    }
    case 'peignoir': {
      const { tete: [tx, ty] } = corps(c, x, sol, 94, { penche: v * 2, jambes: 6, mains: [[-3, 30], [14, 6]], coudes: [[-13, 16], [12, 18]] }, teinte, 1.1);
      c.forme([[x - 14, sol - 72], [x + 14, sol - 72], [x + 21, sol - 19], [x - 21, sol - 19]], teinte);
      // La serviette sur la tête, la ceinture qui pend, le rouleau de PQ sous le bras.
      c.ovale(tx + 1, ty - 10, 10, 8, teinte).ovale(tx + 7, ty - 17, 6, 5, teinte).trait(x - 4, sol - 46, x - 8 + v, sol - 24, lueur).rect(x - 14, sol - 47, 27, 2, lueur);
      c.rect(x + 20, sol - 72, 11, 10, lueur).rect(x + 24, sol - 69, 3, 4, teinte).rect(x + 20, sol - 62, 3, 8 + v * 2, lueur);
      break;
    }
    case 'danseur': {
      // D'un pied sur l'autre, les bras serrés contre lui.
      const { tete: [tx, ty] } = corps(c, x, sol, 92, { penche: v * 9, jambes: 5, mains: [[14, 20], [-14, 20]], coudes: [[-10, 18], [10, 18]] }, teinte, 0.95);
      c.rect(tx - 8, ty - 11, 16, 6, teinte).rect(tx - 12, ty - 5, 24, 3, teinte);
      // Le pied levé.
      const cote = -v;
      c.rect(x + cote * 5 - 6, sol - 14, 13, 16, 0).trait(x + cote * 4, sol - 26, x + cote * 14, sol - 14, teinte, 8);
      break;
    }
    case 'tambour': {
      const { tete: [tx, ty] } = corps(c, x, sol, 98, { penche: 7, jambes: 9, mains: vue ? [[26, -18], [30, -2]] : [[30, -4], [24, -22]], coudes: [[14, -4], [16, 6]] }, teinte, 1.05);
      c.ovale(tx - 6, ty + 4, 7, 9, teinte).ovale(tx - 10, ty + 14, 4, 8, teinte);
    }
  }
  return c;
}

/** Le reste de la file : des danseurs qui ne dansent plus. */
export const SUITE_DE_LA_FILE: readonly Danseur[] = ['blasé', 'sac', 'blasée', 'bob', 'lapin', 'chignon', 'coupe', 'parapluie'];

/** La cuvette vue d'en haut, juste avant d'y tomber. Le trou est au milieu. */
export const LUNETTE = { x: VUE_LARGEUR / 2, y: 112, rx: 58, ry: 44 } as const;
export function cuvetteDeHaut(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR).rect(0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#12566A');
  for (let x = 0; x < VUE_LARGEUR; x += 24) c.rect(x, 0, 2, VUE_HAUTEUR, '#0E4254').rect(x + 2, 0, 1, VUE_HAUTEUR, '#2A8C9C');
  const { x, y, rx, ry } = LUNETTE;
  c.rect(0, 40, VUE_LARGEUR, 150, '#1E7C8C').rect(0, 40, VUE_LARGEUR, 3, '#5AD2D0').rect(0, 188, VUE_LARGEUR, 4, '#0A3A4A');
  c.ovale(x + 4, y + 7, rx + 26, ry + 22, '#0E4254').ovale(x, y, rx + 24, ry + 20, '#5C7488').ovale(x, y - 1, rx + 23, ry + 19, '#E4EEF6').ovale(x + 1, y + 2, rx + 17, ry + 14, '#B4C6D6').ovale(x + 1, y + 1, rx + 6, ry + 5, '#DCE8F2').ovale(x, y, rx + 1, ry + 1, '#3A4C62');
  return c.ovale(x, y, rx, ry, '#0E1424').ovale(x, y + 4, rx - 6, ry - 6, '#080B18').ovale(x, y + 8, rx - 16, ry - 14, '#04060E').ovale(x - 40, y - 48, 16, 3, '#FFFFFF');
}

/** Du fond de la fosse, les yeux vers le haut : des parois rondes, et un rond de lumière. */
export const PUITS = { x: VUE_LARGEUR / 2, y: 80, r: 78 } as const;
export function puits(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const { x: cx, y: cy, r } = PUITS;
  const murs = ['#2A6478', '#1F4E66', '#183C56', '#132E48', '#0F223A', '#0B182C', '#080F1F', '#060A16'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [dx, dy] = [x - cx, (y - cy) * 1.06];
    const d = Math.hypot(dx, dy);
    if (d <= r) continue;
    // Le dessous de la lunette, puis les étages de plastique, de plus en plus sombres.
    if (d <= r + 9) {
      c.point(x, y, d < r + 1.6 ? '#F4FBFF' : d < r + 7 ? '#8CA4B8' : '#40566C');
      continue;
    }
    const p = ((d - r - 9) / 150) * (murs.length - 1);
    const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
    const angle = Math.atan2(dy, dx);
    const cote = Math.abs(((angle * 12) / Math.PI) % 1) < 0.05;
    const joint = Math.abs(p % 1.4) < 0.09;
    c.point(x, y, joint ? murs[Math.min(7, Math.floor(p) + 2)]! : murs[Math.min(murs.length - 1, Math.floor(p) + (p % 1 > trame ? 1 : 0) + (cote ? 1 : 0))]!);
  }
  return c;
}

/** La fosse, vue de côté, très profonde : des rais de lumière sous d'autres lunettes, de plus en plus loin. */
export const FUITE = { x: 340, y: 92 } as const;
export function fosseProfonde(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#0A1024', '#101A34', '#16264A', '#1C3258', '#223C62'], 0, 100);
  // Le sol de boue, qui fuit vers le fond.
  for (let y = 96; y < c.h; y++) {
    const p = (y - 96) / (c.h - 96);
    const teinte = ['#2A3A5C', '#2C3454', '#2C2C4A', '#282440', '#221C36', '#1C162C'][Math.min(5, Math.floor(p * 6))]!;
    c.rect(0, y, c.l, 1, teinte);
    if (hasard(y, 651) > 0.55) for (let i = 0; i < 5; i++) c.rect(hasard(y, i, 652) * c.l, y, 6 + p * 40 * hasard(y, i, 653), 1, hasard(i, y, 654) > 0.5 ? '#3E4C70' : '#1A1630');
  }
  // Le plafond de plastique, qui descend vers le point de fuite.
  c.forme([[0, 0], [c.l, 0], [c.l, 70], [FUITE.x, FUITE.y - 16], [0, 26]], '#0C142A').trait(0, 26, FUITE.x, FUITE.y - 16, '#4A9AA8').trait(0, 27, FUITE.x, FUITE.y - 15, '#1E4A62');
  for (let i = 0; i < 7; i++) {
    const p = 1 - 0.62 ** (i + 0.8);
    const [x, haut, bas, l] = [40 + (FUITE.x - 40) * p, 26 + (FUITE.y - 44) * p, 186 + (FUITE.y + 6 - 186) * p, 46 * (1 - p)];
    c.rect(x - l * 0.6, haut - 2, l * 1.2, Math.max(1, 5 * (1 - p)), '#C8F0F0');
    for (let y = Math.round(haut + 2); y < bas; y++) {
      const large = l * (0.5 + ((y - haut) / (bas - haut)) * 0.5);
      for (let xx = Math.round(x - large); xx < x + large; xx++) {
        const bord = Math.abs(xx - x) / large;
        if ((xx + y) % 2 && bord > 0.6) continue;
        c.point(xx, y, y > 96 ? '#4A6A8C' : bord > 0.75 ? '#24446A' : '#335C80');
      }
    }
  }
  return c;
}

/** Un énorme rouleau de PQ couché, le ressort de la soirée. 74 × 58. */
export function grosRouleau(ecrase: number): Calque {
  const c = new Calque(76, 60);
  const h = 54 - ecrase * 10;
  const y = 58 - h;
  c.rect(18, y, 46, h, '#E8E4F4').ovale(62, y + h / 2, 11, h / 2, '#F8F6FF').rect(18, y, 46, 3, '#FFFFFF').rect(18, y + h - 6, 46, 6, '#B4AECC');
  for (let i = 0; i < 5; i++) c.rect(24 + i * 9, y + 4, 1, h - 8, '#CFCAE0');
  c.ovale(16, y + h / 2, 13, h / 2, '#CFCAE0').ovale(16, y + h / 2, 11.5, h / 2 - 2, '#FFFFFF').ovale(16, y + h / 2, 8.6, h / 2 - 7, '#DCD6EA').ovale(16, y + h / 2, 5, h / 2 - 14, '#B08A5C').ovale(16, y + h / 2, 3, h / 2 - 17, '#3A2430');
  return c.contour('#17122A');
}

/** Une paire de lunettes de soleil, énorme, dans le noir. `eclat` : où passe le reflet, de 0 à 1. */
export function lunettesDansLeNoir(eclat: number): Calque {
  const c = new Calque(136, 50);
  for (const x of [8, 74]) {
    c.forme([[x, 10], [x + 54, 10], [x + 50, 32], [x + 40, 40], [x + 14, 40], [x + 4, 32]], '#0A0818').forme([[x + 3, 13], [x + 51, 13], [x + 47, 31], [x + 38, 37], [x + 16, 37], [x + 7, 31]], '#2A2048');
    c.forme([[x + 3, 13], [x + 51, 13], [x + 49, 20], [x + 5, 20]], '#FF9A5A').rect(x + 6, 21, 42, 3, '#8A4A6A');
    c.teinter('#FFF8E8', (px, py, avant) => avant !== couleur('#0A0818') && px >= x && px < x + 54 && Math.abs(px + py * 0.6 - x - eclat * 96) < 5);
  }
  return c.rect(0, 8, 136, 5, '#0A0818').rect(0, 8, 136, 1, '#6A5AA8').rect(58, 12, 20, 4, '#0A0818').contour('#3A2E6A');
}

/** Un sourire en coin, et une dent en or. */
export const sourireEnOr = (): Calque => new Calque(60, 22).forme([[2, 6], [56, 0], [50, 13], [30, 20], [12, 17]], '#1A0A18').forme([[7, 7], [52, 2], [49, 8], [10, 12]], '#F4ECDC').rect(36, 3, 7, 7, '#FFC61A').rect(36, 3, 7, 2, '#FFF3C0').contour('#4A2A3C');
