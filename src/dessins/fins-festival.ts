// Les images des trois fins du festival : la vallée au couchant, la tenue de festivalier, la fosse, le centre de recyclage et la ferme.
import { VUE_HAUTEUR, VUE_LARGEUR, type Categorie } from '../reglages';
import { dessinerCaca, NOEUD, PALETTE_CACA } from './caca';
import { Calque, couleur, degrade, hasard } from './calque';
import { smileyCaca } from './graffitis';
import { ecrire, largeurTexte } from './police';
import { boule, type Rampe } from './volume';

/** La tenue des fins : bob, lunettes de soleil. La même pour les deux, et le nœud rouge posé sur le bob de Kakette. Les pieds sont en bas. `dos` : vus de derrière. */
export function enTenue(categorie: Categorie, noeud: boolean, dos = false): Calque {
  const [marge, haut] = [3, 5];
  const corps = new Calque(TENUES[categorie].l + marge * 2, TENUES[categorie].h + haut).coller(dos ? deDos(categorie) : dessinerCaca({ categorie }), marge, haut);
  const { tete: [tx, ty], bob: [large, h], verres, oeil: [oy, ol, oh] } = TENUES[categorie];
  const [bx, by] = [marge + tx, haut + 1 + ty];
  if (!dos) {
    // Une barre, deux verres, et le couchant dedans.
    for (const vx of verres) corps.rect(marge + vx, haut + 1 + oy, ol, oh, '#14101E').rect(marge + vx + 1, haut + 2 + oy, Math.max(1, ol - 2), 1, '#FF9A5A').point(marge + vx + 1, haut + 2 + oy, '#FFF3D8');
    corps.rect(marge + verres[0], haut + 1 + oy, verres[1] + ol - verres[0], 1, '#14101E');
  }
  // Le bob : une calotte évasée, un ruban rose, et un bord mou qui retombe.
  const [m, d] = [large / 2, categorie === 'petit' ? 2 : 3];
  const bob = new Calque(corps.l, corps.h)
    .forme([[bx - m * 0.72, by - h], [bx + m * 0.72, by - h], [bx + m, by], [bx - m, by]], '#2FC4C0')
    .forme([[bx - m * 0.72, by - h], [bx - m * 0.3, by - h], [bx - m * 0.5, by], [bx - m, by]], '#8AF0E4')
    .rect(bx - m, by - 2, large, categorie === 'petit' ? 1 : 2, '#FF5AA8')
    .forme([[bx - m - 1, by], [bx + m + 1, by], [bx + m + d + 1, by + d], [bx - m - d - 1, by + d]], '#1F9EA0')
    .rect(bx - m - 1, by, large + 2, 1, '#8AF0E4');
  corps.coller(bob.contour('#0C2A3C'));
  if (noeud) {
    const noeudDuBob = categorie === 'petit' ? ['R...R', 'RRrRR', 'R...R'] : NOEUD;
    const demi = Math.floor(noeudDuBob[0]!.length / 2);
    noeudDuBob.forEach((ligne, j) => [...ligne].forEach((trait, i) => trait !== '.' && corps.point(Math.round(bx) - demi + i, Math.round(by - h) - (categorie === 'petit' ? 1 : 2) + j, trait === 'R' ? PALETTE_CACA.R : PALETTE_CACA.r)));
  }
  return corps;
}
const TENUES = {
  gros: { l: 24, h: 25, tete: [13, 6], bob: [13, 7], verres: [7, 13], oeil: [11, 5, 5] },
  moyen: { l: 18, h: 19, tete: [8.5, 2], bob: [9, 5], verres: [5, 9], oeil: [7, 4, 4] },
  petit: { l: 12, h: 13, tete: [6, 1], bob: [6, 3], verres: [3, 6], oeil: [5, 3, 2] },
} as const satisfies Record<Categorie, { l: number; h: number; tete: readonly [number, number]; bob: readonly [number, number]; verres: readonly [number, number]; oeil: readonly [number, number, number] }>;

/** Les mêmes, de dos : ni yeux ni sourire. */
function deDos(categorie: Categorie): Calque {
  const c = dessinerCaca({ categorie });
  const { K, B, W, P } = PALETTE_CACA;
  const visage = new Set([couleur(W), couleur(P)]);
  for (let y = 1; y < c.h; y++) for (let x = 1; x < c.l - 1; x++) {
    // Un trait foncé entouré de corps, c'est la bouche.
    const bouche = c.lire(x, y) === couleur(K) && y > c.h * 0.6 && y < c.h * 0.8 && x > c.l * 0.25 && x < c.l * 0.75;
    if (visage.has(c.lire(x, y)) || bouche) c.point(x, y, B);
  }
  return c;
}

/** La vallée du festival, vue d'en haut, les lampes encore éteintes. 384 × 120. */
export function vallee(): Calque {
  const c = new Calque(VUE_LARGEUR, 130);
  for (let x = 0; x < c.l; x++) {
    c.rect(x, 12 + Math.sin(x * 0.014 + 2) * 9 + Math.sin(x * 0.05) * 2, 1, 130, '#7C3468').rect(x, 30 + Math.sin(x * 0.02) * 4, 1, 130, '#542656').rect(x, 58 + Math.sin(x * 0.017 + 1) * 5, 1, 130, '#3E1C48').rect(x, 92, 1, 40, '#2C1438');
  }
  // Les chemins, puis les tentes, en rangs.
  c.trait(0, 84, 170, 52, '#6A3A60', 2).trait(384, 96, 210, 54, '#6A3A60', 2).trait(120, 130, 186, 56, '#6A3A60', 3);
  for (const { x, y, l } of TENTES_DE_LA_VALLEE) {
    const teinte = ['#A84A78', '#3E6A98', '#B0605A', '#3E8A88', '#7A56AC'][Math.floor(hasard(x, y, 803) * 5)]!;
    c.forme([[x - l / 2, y], [x, y - l * 0.6], [x + l / 2, y]], '#1E0E2C').forme([[x - l / 2 + 1, y], [x, y - l * 0.6 + 1], [x + l * 0.15, y]], teinte);
  }
  return c;
}
/** Chaque tente a sa lampe : elles s'allument une à une. */
export const TENTES_DE_LA_VALLEE: readonly { x: number; y: number; l: number }[] = Array.from({ length: 9 }, (_, rang) => {
  const l = 5 + rang * 1.3;
  return Array.from({ length: Math.floor(400 / (l * 1.7)) }, (_, i) => ({ x: Math.round((i + (rang % 2) / 2 + (hasard(i, rang, 801) - 0.5) * 0.6) * l * 1.7), y: Math.round(42 + rang * 9 + (hasard(i, rang, 802) - 0.5) * 5), l }))
    // On laisse la place de la scène et de sa foule.
    .filter(({ x, y }) => !(x > 214 && x < 352 && y < 84));
}).flat();

/** La colline, au premier plan : de l'herbe haute, des fleurs, du soleil dans le dos. 384 × 90. */
export const crete = (x: number): number => 34 - 22 * Math.exp(-(((x - 150) / 130) ** 2));
export function colline(): Calque {
  const c = new Calque(VUE_LARGEUR, 96);
  for (let x = 0; x < c.l; x++) {
    const y = crete(x);
    c.rect(x, y, 1, 96, '#2A3A2E').rect(x, y, 1, 2, '#D8A050').rect(x, y + 16, 1, 96, '#1E2C28').rect(x, y + 36, 1, 96, '#16201F');
    for (let k = 0; k < 4; k++) if (hasard(x, k, 811) > 0.55) {
      const [h, yy] = [2 + hasard(x, k, 812) * (3 + k * 2), y + k * 13];
      c.rect(x, yy - h, 1, h + 3, ['#C08A44', '#5A7A3C', '#3E5C38', '#2A4030'][k]!);
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = hasard(i, 821) * c.l;
    const y = crete(x) + 8 + hasard(i, 822) * 46;
    c.rect(x, y, 1, 5, '#5A7A3C').rect(x - 1, y - 2, 3, 3, ['#FF9ABC', '#FFE27A', '#E8E0FF'][i % 3]!).point(x, y - 1, '#C8703A');
  }
  return c;
}

/** Le bout du tuyau de la benne, 90 × 260, avec une paroi transparente au milieu. */
export const TUYAU = { l: 92, h: 260, dedans: [18, 56] } as const;
export function tuyau(): Calque {
  const c = new Calque(TUYAU.l, TUYAU.h);
  for (let y = 0; y < TUYAU.h - 26; y++) {
    const anneau = y % 16 < 5;
    for (let x = 10; x < 82; x++) {
      const p = (x - 46) / 36;
      const dedans = x >= 18 && x < 74 && !anneau;
      if (dedans) continue;
      c.point(x, y, p < -0.7 ? '#2E7A44' : p < -0.3 ? '#7CD88C' : p < 0.4 ? '#3FAE5A' : '#1E6A34');
    }
  }
  const y = TUYAU.h - 28;
  c.rect(2, y, 88, 14, '#F0B020').rect(2, y, 88, 2, '#FFF0A0').rect(2, y + 11, 88, 3, '#8A5A08');
  for (let x = 4; x < 90; x += 16) c.forme([[x, y + 2], [x + 8, y + 2], [x + 2, y + 11], [x - 6, y + 11]], '#1C1420');
  return c.rect(6, y + 14, 80, 12, '#1E6A34').rect(6, y + 14, 80, 1, '#7CD88C').contour('#0A1814');
}

/** Le centre de recyclage : des murs de brique, des cuves, des tuyaux. */
export function usine(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#1E2A3E', '#2C3C54', '#3A4E68'], 0, 170);
  for (let y = 0; y < 170; y += 10) for (let x = (y / 10) % 2 ? -10 : 0; x < c.l; x += 20) c.rect(x, y, 20, 1, '#26344A').rect(x, y, 1, 10, '#26344A');
  // Des fenêtres d'atelier, le jour se lève derrière.
  for (const x of [22, 150, 278]) {
    c.rect(x, 18, 76, 44, '#141C2C').rect(x + 3, 21, 70, 38, '#E8A878').rect(x + 3, 21, 70, 14, '#C88AA0');
    for (let i = 1; i < 4; i++) c.rect(x + 2 + i * 18, 20, 2, 40, '#141C2C');
    c.rect(x, 39, 76, 2, '#141C2C');
  }
  for (const [x, l] of [[104, 38], [236, 34]] as const) c.rect(x, 30, l, 110, '#4A6480').rect(x, 30, 4, 110, '#8AA8C4').rect(x + l - 6, 30, 6, 110, '#2E4258').ovale(x + l / 2, 30, l / 2, 6, '#6A88A4').rect(x - 2, 70, l + 4, 3, '#2E4258').rect(x - 2, 104, l + 4, 3, '#2E4258');
  c.trait(0, 12, 384, 12, '#5A7490', 5).trait(0, 12, 384, 12, '#A8C4DC');
  // Le sol, et les pieds du tapis.
  c.rect(0, 170, c.l, 16, '#141C2C').rect(0, 186, c.l, 30, '#1A2434').rect(0, 186, c.l, 1, '#4A5E78');
  for (let x = 20; x < c.l; x += 62) c.rect(x, 164, 8, 24, '#2E3E54').rect(x, 164, 2, 24, '#5A7490');
  // Une affiche au mur : le patron est partout.
  return c.rect(196, 70, 30, 34, '#F4ECD8').coller(smileyCaca(20, '#FFD23A', '#5A3208'), 201, 74).rect(200, 97, 22, 1, '#8A7A60').rect(203, 100, 16, 1, '#8A7A60');
}

/** La machine qui secoue, 110 × 120 : une entrée à gauche, une sortie à droite. */
export function machine(): Calque {
  const c = new Calque(114, 126);
  c.rect(8, 28, 98, 92, '#E08A28').rect(8, 28, 98, 3, '#FFD08A').rect(8, 28, 4, 92, '#FFB85A').rect(98, 28, 8, 92, '#9A5410');
  c.forme([[30, 4], [84, 4], [72, 28], [42, 28]], '#B0BCC8').rect(30, 4, 54, 3, '#F0F6FC').rect(40, 27, 34, 3, '#5A6878');
  // Un hublot, des voyants, un manomètre.
  c.ovale(57, 62, 21, 21, '#5A3208').ovale(57, 62, 18, 18, '#2A3A4C').ovale(50, 54, 5, 4, '#6A8AA8');
  for (const [i, teinte] of ['#5AF08A', '#FFD23A', '#FF5A5A'].entries()) c.ovale(24 + i * 10, 96, 3.4, 3.4, '#5A3208').ovale(24 + i * 10, 96, 2.4, 2.4, teinte);
  c.ovale(82, 96, 8, 8, '#5A3208').ovale(82, 96, 6.5, 6.5, '#FFF8E8').trait(82, 96, 86, 91, '#D02030');
  for (const x of [4, 98]) c.rect(x, 84, 12, 36, '#141C2C').rect(x + 1, 85, 10, 3, '#4A5E78');
  for (let x = 14; x < 100; x += 14) c.forme([[x, 112], [x + 7, 112], [x + 2, 119], [x - 5, 119]], '#3A2008');
  return c.contour('#140C10');
}

/** Le tampon, 60 × 70, au bout de son piston. */
export function tampon(): Calque {
  return new Calque(62, 150).rect(25, 0, 12, 122, '#8A9CB0').rect(25, 0, 3, 122, '#E0ECF8').rect(33, 0, 4, 122, '#5A6A80').rect(17, 116, 28, 8, '#C8303C').rect(17, 116, 28, 2, '#FF8A8A').rect(5, 124, 52, 14, '#8A1C28').rect(5, 124, 52, 2, '#E05060').rect(8, 138, 46, 5, '#2A1430').contour('#140C10');
}

/** Le sac d'engrais, 76 × 92. L'étiquette dit ce qu'il y a dedans. `yeux` : les deux paires, ouvertes ou non. */
export const SAC = { l: 78, h: 96 } as const;
export function sac(etiquette: string | undefined, yeux: 'cachés' | 'ouverts' | 'fermés'): Calque {
  const c = new Calque(SAC.l, SAC.h);
  const toile: Rampe = ['#5A4A2C', '#B0945C', '#D8BC80', '#EED8A4', '#FFF4D0'];
  boule(c, 39, 58, 34, 35, toile, { bord: false });
  c.rect(8, 36, 62, 52, toile[2]).rect(8, 36, 6, 52, toile[3]).rect(62, 36, 8, 52, toile[1]).forme([[8, 88], [70, 88], [64, 93], [14, 93]], toile[1]);
  // Le haut est noué d'une ficelle.
  c.forme([[14, 38], [64, 38], [50, 20], [28, 20]], toile[2]).forme([[28, 20], [50, 20], [58, 6], [20, 6]], toile[3]).rect(26, 18, 26, 4, '#A8402C').rect(26, 18, 26, 1, '#E8805A');
  for (let i = 0; i < 60; i++) c.point(10 + hasard(i, 831) * 58, 30 + hasard(i, 832) * 60, i % 2 ? toile[1] : toile[3]);
  if (etiquette) {
    c.rect(9, 58, 60, 24, '#FFFFFF').rect(9, 58, 60, 1, '#C8B890').rect(9, 81, 60, 1, '#C8B890').rect(11, 60, 56, 20, '#3FAE5A').rect(12, 61, 54, 18, '#FFFFFF');
    ecrire(c, etiquette, Math.round(39 - largeurTexte(etiquette) / 2), 66, '#1E6A34');
    c.rect(14, 76, 50, 1, '#A8F0B4');
  }
  if (yeux !== 'cachés') {
    for (const [x, noeud] of [[24, false], [50, true]] as const) {
      // Deux trous dans la toile, et quelqu'un derrière.
      c.ovale(x, 46, 10, 6, PALETTE_CACA.K).ovale(x, 46, 9, 5, PALETTE_CACA.B);
      for (const dx of [-5, 2]) yeux === 'ouverts' ? c.rect(x + dx, 43, 4, 5, '#FFFFFF').rect(x + dx + 1, 45, 3, 3, '#141414') : c.rect(x + dx, 47, 4, 1, PALETTE_CACA.K);
      if (noeud) NOEUD.forEach((ligne, j) => [...ligne].forEach((t, i) => t !== '.' && c.point(x - 4 + i, 36 + j, t === 'R' ? PALETTE_CACA.R : PALETTE_CACA.r)));
    }
  }
  return c.contour('#3A2C14');
}

/** La ferme, un matin : le ciel lavé, les collines, la grange, la barrière. */
export function ferme(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#8CCBF0', '#AEDCF4', '#D4ECF0', '#FFF0D0', '#FFE0B0'], 0, 120);
  for (const [x, y, l] of [[40, 30, 60], [190, 20, 80], [300, 44, 54]] as const) c.ovale(x, y, l * 0.4, 7, '#FFFFFF').ovale(x + l * 0.3, y - 4, l * 0.26, 8, '#FFFFFF').ovale(x + l * 0.5, y + 1, l * 0.3, 6, '#FFFFFF').rect(x - l * 0.36, y + 4, l * 1.1, 2, '#D8E8F4');
  c.ovale(332, 84, 15, 15, '#FFF8D8').ovale(332, 84, 12, 12, '#FFFFF0');
  for (let x = 0; x < c.l; x++) c.rect(x, 104 + Math.sin(x * 0.018) * 10 + Math.sin(x * 0.05) * 2, 1, 130, '#9CC878').rect(x, 122 + Math.sin(x * 0.022 + 2) * 6, 1, 110, '#78B45C').rect(x, 152 + Math.sin(x * 0.03) * 2, 1, 80, '#5C9C48').rect(x, 178, 1, 40, '#4A8640');
  // Des sillons bien tenus.
  for (let i = 0; i < 12; i++) c.trait(20 + i * 34, 128, i * 46 - 60, 152, '#6AA452');
  // La grange rouge.
  c.rect(26, 84, 62, 50, '#C04838').rect(26, 84, 62, 1, '#F08A6A').forme([[18, 86], [57, 58], [96, 86]], '#6A3A3A').forme([[24, 85], [57, 62], [90, 85]], '#8A4A48').rect(46, 104, 22, 30, '#F4E8D8').rect(48, 106, 18, 28, '#A03A30').trait(48, 106, 65, 133, '#F4E8D8', 2).trait(65, 106, 48, 133, '#F4E8D8', 2).rect(52, 74, 10, 9, '#F4E8D8').rect(54, 76, 6, 5, '#3A2430');
  for (let x = 32; x < 88; x += 8) if (x < 44 || x > 68) c.rect(x, 88, 1, 45, '#A03A30');
  // La barrière.
  for (const y of [138, 156]) c.rect(0, y, c.l, 6, '#E8DCC4').rect(0, y, c.l, 1, '#FFFFFF').rect(0, y + 5, c.l, 1, '#A89878');
  for (let x = 14; x < c.l; x += 58) c.rect(x, 126, 9, 60, '#F4EAD4').rect(x, 126, 2, 60, '#FFFFFF').rect(x + 7, 126, 2, 60, '#A89878').forme([[x, 127], [x + 4, 121], [x + 8, 127]], '#F4EAD4');
  for (let x = 0; x < c.l; x++) for (let k = 0; k < 3; k++) if (hasard(x, k, 841) > 0.6) c.rect(x, 180 + k * 13 - hasard(x, k, 842) * 4, 1, 5, ['#8CCC68', '#6AAE50', '#3E7638'][k]!);
  return c;
}

const TOMATE: Rampe = ['#6A0A14', '#B41C1C', '#E8342A', '#FF6A4A', '#FFC0A0'];
/** Un plant de tomates magnifiques, 90 × 110. */
export function plantDeTomates(): Calque {
  const c = new Calque(94, 116);
  c.rect(45, 4, 4, 112, '#B08A50').rect(45, 4, 1, 112, '#E0C080');
  for (let i = 0; i < 26; i++) {
    const [x, y] = [47 + (hasard(i, 851) - 0.5) * 62, 12 + hasard(i, 852) * 82];
    c.forme([[x - 9, y], [x, y - 6], [x + 9, y], [x, y + 6]], i % 3 ? '#3E8F3A' : '#57A84A').trait(x - 7, y, x + 7, y, '#2A6A2C');
  }
  for (const [x, y, r] of [[26, 34, 12], [64, 28, 11], [46, 52, 13], [20, 66, 12], [72, 60, 13], [40, 84, 14], [68, 90, 12]] as const) {
    boule(c, x, y, r, r * 0.92, TOMATE, { reflet: '#FFF0E0' });
    for (let k = 0; k < 5; k++) c.trait(x, y - r * 0.8, x + Math.cos(k * 1.256 - 1.57) * r * 0.55, y - r * 0.8 + Math.sin(k * 1.256 - 1.57) * r * 0.36, '#3E8F3A', 2);
  }
  return c.contour('#1E3A1C');
}
