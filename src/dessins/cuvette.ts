// Le fond de la cuvette, vu par ceux qui y vivent. Ce qui bouge est dans scenes/accueil.ts.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, hasard } from './calque';
import { TAILLE_LOGO } from './logo';
import { ecrire, largeurTexte } from './police';

/** Les mesures de l'écran titre, en px du jeu. */
export const FOND = {
  logo: { x: 79, y: 11 },
  flammes: { x: 40, l: 304, h: 97 },
  phrase: 97,
  /** La surface de l'eau. */
  eau: 163,
  radeau: { x: 84, y: 157, l: 216 },
  /** Là où l'eau tourne quand on tire la chasse. */
  siphon: { x: 192, y: 170 },
} as const;

const TRAME = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Choisit un ton entre deux, avec un tramage régulier : un dégradé doux sans couleur en plus. `v` de 0 à 1. */
function ton(tons: readonly string[], v: number, x: number, y: number): string {
  const p = Math.min(1, Math.max(0, v)) * (tons.length - 1);
  return tons[Math.min(tons.length - 1, Math.floor(p) + (p % 1 > (TRAME[(y & 3) * 4 + (x & 3)]! + 0.5) / 16 ? 1 : 0))]!;
}

const PORCELAINE = ['#4E6494', '#6279A9', '#7B92BF', '#96ADD2', '#B1C6E2', '#CBDCEF', '#E1EDF8', '#F4FAFF'];
const BOIS = ['#4A2410', '#6E3A18', '#96541F', '#B86E2A', '#D68C3C', '#EDB05C', '#FFD68E'];
const PLAFOND = ['#E8C88C', '#F6DEA8', '#FFEFC8', '#FFF9E4', '#FFFFFF'];

/** De combien on s'écarte du milieu : -1 à gauche, 1 à droite. */
const ecart = (x: number): number => (x - VUE_LARGEUR / 2) / (VUE_LARGEUR / 2);
/** Le bord de la lunette, côté lumière puis côté eau. Tout est rond, donc tout remonte sur les côtés. */
const lunetteHaut = (x: number): number => 21 - 14 * ecart(x) ** 2;
const lunetteBas = (x: number): number => 37 - 15 * ecart(x) ** 2;
const rebord = (x: number): number => lunetteBas(x) + 9 - 2 * ecart(x) ** 2;
/** Les trous d'où l'eau sort, sous le rebord. */
export const TROUS = [9, 26, 43, 341, 358, 375].map((x) => ({ x, y: Math.round(rebord(x)) }));

/** Toute la porcelaine, la lunette et un bout de salle de bains. */
export function porcelaine(): Calque {
  const c = new Calque(VUE_LARGEUR, FOND.eau + 6);
  for (let x = 0; x < c.l; x++) {
    const u = ecart(x);
    const [haut, bas, fin] = [lunetteHaut(x), lunetteBas(x), rebord(x)];
    for (let y = 0; y < c.h; y++) {
      if (y < haut) {
        // Le plafond : une lumière ronde, et du carrelage en perspective.
        const lueur = 1 - Math.hypot(u * 1.5, (y + 4) / 40);
        const joint = Math.abs(((x - 192) / (1 + y * 0.03)) % 22) < 0.7 || y === 3 || y === 11;
        c.point(x, y, joint ? '#F0D8A4' : ton(PLAFOND, 0.25 + lueur * 0.9, x, y));
      } else if (y < bas) {
        // Le bois : le dessus brille, le dessous est dans l'ombre, et les veines suivent le rond.
        const v = (y - haut) / (bas - haut);
        const veine = Math.sin(v * 21 + Math.sin(x * 0.035) * 2.2 + hasard(Math.floor(x / 34), 801) * 5);
        c.point(x, y, v < 0.08 ? BOIS[6]! : v > 0.93 ? BOIS[0]! : ton(BOIS, 0.84 - v * 0.66 - u * 0.05 + (veine > 0.72 ? -0.13 : veine < -0.86 ? 0.08 : 0), x, y));
      } else if (y < fin) {
        // Le rebord de porcelaine, rond, à l'ombre de la lunette.
        const v = (y - bas) / (fin - bas);
        c.point(x, y, v > 0.9 ? PORCELAINE[0]! : ton(PORCELAINE, 0.16 + Math.sin(v * Math.PI) * 0.5 - u * 0.06, x, y));
      } else {
        // La paroi : creuse. Claire au milieu, sombre sur les côtés et sous le rebord.
        const sous = Math.min(1, (y - fin) / 26);
        const creux = 1 - Math.abs(u) ** 1.7;
        const bombe = 0.05 * Math.sin((y - fin) * 0.045 + 0.4);
        c.point(x, y, ton(PORCELAINE, 0.22 + creux * 0.68 * (0.55 + 0.45 * sous) + sous * 0.12 + bombe - Math.max(0, u) * 0.06, x, y));
      }
    }
  }
  // Les veines d'un vrai bois : deux nœuds.
  for (const [x, y] of [[24, 15], [63, 24]] as const) c.ovale(x, y, 4, 2, BOIS[2]!).ovale(x, y, 2, 1, BOIS[1]!);
  // Les lignes de la faïence, rondes elles aussi.
  for (const y0 of [78, 112, 143]) for (let x = 0; x < c.l; x++) {
    const y = y0 - 24 * ecart(x) ** 2;
    if ((x * 7 + y0) % 5 !== 0) c.point(x, y, PORCELAINE[Math.abs(ecart(x)) > 0.72 ? 2 : 5]!).point(x, y + 1, PORCELAINE[Math.abs(ecart(x)) > 0.72 ? 4 : 7]!);
  }
  // Les grands reflets de la lampe, de chaque côté.
  const reflet = (x0: number, l: number, y1: number, y2: number, cote: 1 | -1): void => {
    for (let y = y1; y <= y2; y++) {
      const p = (y - y1) / (y2 - y1);
      const large = l * Math.min(1, Math.sin(p * Math.PI) * 2.2);
      c.rect(x0 + cote * (p * 11 + p * p * 7), y, Math.round(large), 1, p > 0.86 || p < 0.05 ? PORCELAINE[6]! : '#FFFFFF');
    }
  };
  reflet(38, 7, 62, 143, 1), reflet(49, 2, 66, 143, 1), reflet(343, 4, 64, 141, -1), reflet(338, 1, 72, 132, -1);
  // Les trous du rebord, et le tartre que chacun a laissé couler.
  for (const [i, { x, y }] of TROUS.entries()) {
    c.ovale(x, y - 2, 3, 1.6, '#3A4A74').ovale(x, y - 2.4, 2, 0.8, '#232E50').rect(x - 2, y, 5, 1, PORCELAINE[6]!);
    for (let k = 0; k < 20 + hasard(i, 811) * 22; k++) if (hasard(i, k, 812) > 0.34) c.point(x + Math.round(Math.sin(k * 0.3 + i) * 0.8), y + 3 + k, k % 3 ? '#A9B3C4' : '#C6BFAE');
  }
  // La ligne de tartre, à l'ancienne hauteur de l'eau.
  for (let x = 0; x < c.l; x++) {
    const y = FOND.eau - 9 - 3 * ecart(x) ** 2 + Math.sin(x * 0.21) * 0.8;
    if (hasard(x, 821) > 0.22) c.point(x, y, '#C9C3AE');
    if (hasard(x, 822) > 0.6) c.point(x, y + 1, '#DAD6C6');
    if (hasard(x, 823) > 0.86) c.rect(x, y + 1, 1, 2 + hasard(x, 824) * 4, '#D2CDBB');
  }
  // L'ombre de l'eau sur la paroi.
  for (let x = 0; x < c.l; x++) for (let y = FOND.eau - 5; y < c.h; y++) if (((x + y) & 1) === 0 || y > FOND.eau - 2) c.point(x, y, '#9CC4DE');
  graver(c);
  return c;
}

/** Ils vivent là : un cœur gravé, des jours comptés, une fêlure soignée au sparadrap. */
function graver(c: Calque): void {
  const [trait, clair] = ['#5A72A4', '#D6E4F4'];
  const double = (agir: (dx: number, dy: number, t: string) => void): void => (agir(1, 1, clair), agir(0, 0, trait));
  double((dx, dy, t) => {
    const [x, y] = [31 + dx, 116 + dy];
    c.trait(x, y + 16, x - 15, y + 2, t).trait(x - 15, y + 2, x - 9, y - 5, t).trait(x - 9, y - 5, x - 4, y - 4, t).trait(x - 4, y - 4, x, y, t);
    c.trait(x, y + 16, x + 15, y + 2, t).trait(x + 15, y + 2, x + 9, y - 5, t).trait(x + 9, y - 5, x + 4, y - 4, t).trait(x + 4, y - 4, x, y, t);
  });
  ecrire(c, 'K+K', 31 - Math.round(largeurTexte('K+K') / 2), 116, trait);
  double((dx, dy, t) => {
    for (let i = 0; i < 4; i++) c.trait(13 + i * 3 + dx, 92 + (i % 2) + dy, 12 + i * 3 + dx, 100 + dy, t);
    c.trait(10 + dx, 99 + dy, 25 + dx, 93 + dy, t);
    for (let i = 0; i < 2; i++) c.trait(30 + i * 3 + dx, 91 + dy, 29 + i * 3 + dx, 99 + dy, t);
  });
  // La fêlure.
  const pas: [number, number][] = [[357, 86], [353, 92], [356, 97], [351, 104], [354, 109], [350, 115]];
  pas.forEach(([x, y], i) => i && c.trait(pas[i - 1]![0] + 1, pas[i - 1]![1], x + 1, y, clair).trait(pas[i - 1]![0], pas[i - 1]![1], x, y, '#5B719F'));
  c.forme([[345, 96], [363, 101], [361, 107], [343, 102]], '#B87A54').forme([[345, 95], [363, 100], [361, 106], [343, 101]], '#F0B888');
  c.forme([[351, 97], [357, 98], [355, 104], [349, 103]], '#FFDDBC');
  for (const [x, y] of [[346, 98], [347, 100], [359, 101], [358, 103]] as const) c.point(x, y, '#B87A54');
}

const EAU = ['#173F72', '#1B548C', '#2170A8', '#2C8EC2', '#45ACD6', '#6CC8E4', '#98E0F0'];
/** L'eau, coupée par la vitre de l'écran : de plus en plus sombre, et le trou du siphon tout au fond. */
export function eau(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR - FOND.eau);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const u = ecart(x);
    c.point(x, y, ton(EAU, 0.94 - (y / c.h) * 0.86 - u * u * 0.14, x, y));
  }
  // Le siphon : un trou rond, qu'on devine.
  for (let y = 30; y < c.h; y++) for (let x = 130; x < 254; x++) {
    const d = Math.hypot((x - 192) / 60, (y - c.h - 4) / 24);
    if (d < 1) c.point(x, y, ton(['#0A1E3E', '#102C54', '#173F72'], d * 1.1, x, y));
  }
  return c;
}

/** Un radeau de papier toilette : trois feuilles d'épaisseur, molletonnées, avec leurs pointillés. 216 sur 17. */
export const RADEAU = { l: FOND.radeau.l, h: 17, feuille: 36 } as const;
export function radeau(): Calque {
  const { l, h, feuille } = RADEAU;
  const c = new Calque(l, h);
  for (let x = 0; x < l; x++) {
    // Les bouts sont déchirés, chaque épaisseur à sa façon.
    const bord = Math.min(x, l - 1 - x);
    for (let y = 0; y < h; y++) {
      const couche = y < 5 ? 0 : y < 9 ? 1 : y < 13 ? 2 : 3;
      const dechire = 1 + couche * 1.4 + hasard(x < l / 2 ? 0 : 1, y >> 1, 831) * 3.4;
      if (bord < dechire) continue;
      const mou = Math.sin(x * 0.19 + couche) * 0.5;
      const v = y < 5 ? 1 - (y < 1 ? 0 : 0.06) : 0.84 - (y - 5 + mou) * 0.055;
      c.point(x, y, ton(['#7F93BE', '#A4B5D6', '#C6D2E8', '#E2E9F5', '#F6F9FF', '#FFFFFF'], v, x, y));
    }
  }
  // L'épaisseur des feuilles, et le fond mouillé.
  for (let x = 4; x < l - 4; x++) {
    if (c.lire(x, 5)) c.point(x, 5, '#C3CEE6');
    for (const y of [9, 13]) if (c.lire(x, y) && x % 9 > 0) c.point(x, y, '#A9B8D8');
    if (c.lire(x, h - 1)) c.point(x, h - 1, '#6F86B4');
  }
  // Le molleton : des petits cœurs en creux.
  for (let i = 0; i < 24; i++) {
    const x = 11 + i * 8.6;
    c.rect(x - 1, 2, 1, 1, '#D5DDED').rect(x + 1, 2, 1, 1, '#D5DDED').rect(x - 1, 3, 3, 1, '#D5DDED');
  }
  for (let x = feuille; x < l; x += feuille) for (let y = 0; y < 13; y += 2) c.point(x, y, '#8C9CC2').point(x + 1, y, '#F6F9FF');
  return c;
}

/** Le papier qui pend du rouleau, resté là-haut. 15 sur 62 : il ondule, une tranche après l'autre. */
export function papierQuiPend(): Calque {
  const c = new Calque(17, 62);
  for (let y = 0; y < 62; y++) for (let x = 0; x < 15; x++) {
    if (y > 54 + hasard(x >> 1, 841) * 7) continue;
    c.point(x + 1, y, x === 0 ? '#FFFFFF' : x === 14 ? '#A9B8D8' : ton(['#C6D2E8', '#E2E9F5', '#F6F9FF', '#FFFFFF'], 0.95 - (x / 15) * 0.55 - (y % 27 < 2 ? 0.25 : 0), x, y));
  }
  for (let x = 1; x < 15; x += 2) c.point(x + 1, 27, '#8C9CC2');
  for (const [x, y] of [[4, 8], [10, 14], [4, 20], [10, 34], [4, 40], [10, 46]] as const) c.rect(x, y, 1, 1, '#C3CEE6').rect(x + 2, y, 1, 1, '#C3CEE6').rect(x, y + 1, 3, 1, '#C3CEE6').point(x + 1, y + 2, '#C3CEE6');
  return c;
}

/** Le bloc qui sent la montagne, accroché au rebord. 20 sur 31. */
export function blocParfume(): Calque {
  const c = new Calque(20, 31);
  c.rect(9, 0, 2, 9, '#F4FAFF').rect(10, 0, 1, 9, '#96ADD2');
  c.forme([[2, 9], [17, 9], [15, 28], [4, 28]], '#F4FAFF').forme([[3, 10], [16, 10], [14, 27], [5, 27]], '#1C8C8C');
  for (let y = 11; y < 27; y++) for (let x = 4; x < 16; x++) if (c.lire(x, y) === couleur('#1C8C8C')) c.point(x, y, ton(['#14707C', '#22A49C', '#4CD0B8', '#A8F4DC'], 0.85 - (x - 4) / 15 - (y - 11) / 40, x, y));
  for (const x of [6, 9, 12]) c.rect(x, 10, 1, 18, '#E1EDF8').rect(x + 1, 11, 1, 16, '#14707C');
  for (const y of [15, 21]) c.rect(3, y, 13, 1, '#F4FAFF');
  return c.contour('#3E5284');
}

/** Un canard de bain, et un bateau en papier. L'un tourné vers la droite, l'autre vers la gauche. */
export function canard(): Calque {
  const c = new Calque(28, 24);
  c.ovale(12, 17, 10, 6, '#F2B21E').ovale(11, 15, 8, 4, '#FFD23A').forme([[1, 10], [6, 13], [4, 17], [1, 15]], '#F2B21E');
  c.ovale(18, 8, 6, 6, '#FFD23A').ovale(17, 6, 3.4, 2.6, '#FFE98A').ovale(11, 16, 4, 2, '#FFE98A').trait(8, 18, 15, 18, '#C8860E');
  c.forme([[22, 8], [27, 9], [26, 11], [22, 11]], '#FF7A2A').rect(22, 10, 4, 1, '#C24A12').rect(19, 6, 2, 3, '#1A1210').point(19, 6, '#FFFFFF');
  return c.contour('#6A3A08');
}
export function bateau(): Calque {
  const c = new Calque(38, 28);
  c.forme([[19, 2], [30, 17], [19, 17]], '#DCE4F2').forme([[19, 2], [19, 17], [9, 17]], '#FFFFFF').forme([[1, 13], [13, 17], [25, 17], [37, 13], [29, 25], [9, 25]], '#F4F8FF').forme([[19, 17], [37, 13], [29, 25], [17, 25]], '#C6D2E8');
  for (let i = 0; i < 4; i++) c.rect(8 + i, 17 + i * 2, 9 - i, 1, '#A9B8D8');
  c.rect(21, 20, 8, 1, '#8C9CC2').rect(20, 22, 7, 1, '#8C9CC2');
  return c.contour('#4E6494');
}
/** Un poisson rouge. Personne ne sait comment il est arrivé là. `queue` : 0 ou 1. */
export function poisson(queue: number): Calque {
  const c = new Calque(20, 12);
  c.forme([[6, 6], [1, 1 + queue], [2, 6], [1, 11 - queue]], '#E85A1E').ovale(11, 6, 6, 3.6, '#FF8A2A').ovale(11, 5, 4, 1.8, '#FFB45A').forme([[9, 3], [13, 3], [10, 0]], '#E85A1E').rect(15, 4, 2, 2, '#FFFFFF').point(16, 5, '#1A1210');
  return c;
}

// Les flammes.

/** Du bord au cœur : contour sombre, rouge, orange, jaune, et un fond presque blanc. */
const FEU = { bord: '#6A0A0E', rouge: '#D9261C', vif: '#F2501E', orange: '#FF8A1E', clair: '#FFB224', jaune: '#FFD83A', coeur: '#FFEF8A' } as const;
/** Nombre d'images de la danse, et leur rythme. */
export const DANSE = { images: 8, parSeconde: 10 } as const;

interface Langue { x: number; l: number; h: number; phase: number; penche: number; fond: boolean }
/** Les langues de feu : grandes au milieu, courtes sur les côtés. Toujours les mêmes, elles ne font que danser. */
const LANGUES: readonly Langue[] = Array.from({ length: 33 }, (_, i) => {
  const fond = i % 2 === 0;
  const x = 15 + (i / 32) * 274 + (hasard(i, 851) - 0.5) * 6;
  const milieu = 1 - Math.abs(x - 152) / 152;
  const haut = milieu > 0.3 ? 97 : 40 + milieu * 120;
  return { x, l: 7 + hasard(i, 852) * 4 + milieu * 4, h: (fond ? haut : haut * 0.74) * (0.84 + hasard(i, 853) * 0.2), phase: hasard(i, 854), penche: (x - 152) / 152, fond };
});

/** Une image de la danse. `n` : son numéro, de 0 à 7. Le logo est plaqué devant : autour de ses lettres, le feu est toujours jaune. */
export function flammes(n: number, logo: Calque): Calque {
  const { l, h } = FOND.flammes;
  const c = new Calque(l, h);
  const tour = (n / DANSE.images) * Math.PI * 2;
  const chaleur = new Float32Array(l * h);
  const BAS = h - 6;
  for (const { x, l: large, h: haut, phase, penche, fond } of LANGUES) {
    const a = tour + phase * Math.PI * 2;
    const hauteur = Math.min(BAS - 1, haut * (1 + 0.07 * Math.sin(a)));
    for (let y = Math.max(1, Math.floor(BAS - hauteur)); y < BAS; y++) {
      const v = (BAS - y) / hauteur;
      // Le corps ondule du bas vers le haut, la pointe fouette.
      const cx = x + penche * v * 9 + Math.sin(v * 5.4 - a) * (0.6 + v * 4.2) + Math.sin(v * 11 - a * 2) * v * 1.2;
      const demi = large * (v < 0.3 ? 0.9 + v * 0.33 : ((1 - v) / 0.7) ** 0.95);
      for (let px = Math.max(1, Math.ceil(cx - demi)); px <= Math.min(l - 2, cx + demi); px++) {
        const force = (1 - Math.abs(px - cx) / demi) * (fond ? 0.74 : 0.95) * (1 - v * 0.72) + 0.001;
        const i = y * l + px;
        chaleur[i] = Math.max(chaleur[i]!, force);
      }
    }
  }
  // La chaleur du logo : une lueur jaune épouse les lettres, et palpite avec la danse.
  const loin = distances(logo);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < l - 1; x++) {
    const i = y * l + x;
    const d = loin[i]!;
    const palpite = 0.8 * Math.sin(tour + x * 0.11 + y * 0.07) + 0.6 * Math.sin(tour * 2 - x * 0.05);
    if (d <= 2.1) chaleur[i] = Math.max(chaleur[i]!, 0.7);
    else if (d <= 3.4 + palpite) chaleur[i] = Math.max(chaleur[i]!, 0.42);
    else if (d <= 5.2 + palpite) chaleur[i] = Math.max(chaleur[i]!, 0.1);
  }
  // Le dessous : des petites langues qui lèchent, rouges au bord.
  for (let x = 1; x < l - 1; x++) {
    const ourlet = 3 + 1.6 * Math.sin(x * 0.33 + tour) + 1.4 * Math.sin(x * 0.17 - tour * 2) + Math.max(0, Math.abs(x - 152) - 134) * 0.35;
    const fin = Math.round(BAS + 3.4 - ourlet * 0.8);
    for (let y = fin - 5; y < h; y++) {
      const i = y * l + x;
      if (loin[i]! <= 2.1) continue;
      if (y > fin) chaleur[i] = 0;
      else if (chaleur[i]! > 0 || y >= BAS) chaleur[i] = chaleur[Math.min(i, (BAS - 1) * l + x)]! > 0 ? Math.min(Math.max(chaleur[i]!, 0.1), [0.1, 0.1, 0.3, 0.42, 0.55, 0.7][fin - y]!) : 0;
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const v = chaleur[y * l + x]!;
    if (v <= 0) continue;
    const t = v + ((x + y) & 1 ? 0.02 : -0.02);
    c.point(x, y, t > 0.82 ? FEU.coeur : t > 0.58 ? FEU.jaune : t > 0.48 ? FEU.clair : t > 0.34 ? FEU.orange : t > 0.26 ? FEU.vif : FEU.rouge);
  }
  return c.contour(FEU.bord);
}

let memoire: Float32Array | undefined;
/** À quelle distance du logo est chaque point du feu, jusqu'à 9 px. */
function distances(logo: Calque): Float32Array {
  if (memoire) return memoire;
  const { x: x0, l, h } = FOND.flammes;
  const loin = new Float32Array(l * h).fill(99);
  const R = 9;
  for (let y = 0; y < TAILLE_LOGO.h; y++) for (let x = 0; x < TAILLE_LOGO.l; x++) {
    if (logo.lire(x, y) === 0) continue;
    const seul = logo.lire(x - 1, y) && logo.lire(x + 1, y) && logo.lire(x, y - 1) && logo.lire(x, y + 1);
    const [cx, cy] = [x + FOND.logo.x - x0, y + FOND.logo.y];
    if (seul) { loin[cy * l + cx] = 0; continue; }
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const [px, py] = [cx + i, cy + j];
      if (px >= 0 && py >= 0 && px < l && py < h) loin[py * l + px] = Math.min(loin[py * l + px]!, Math.hypot(i, j));
    }
  }
  return (memoire = loin);
}
