// La prairie du festival, animée : le ciel, la grande roue, la scène, la mer de bras levés. Le décor de l'affiche, de la réincarnation, de l'ouverture et d'une fin.
import { feteA, type Fete } from '../affichage/fete';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { bouquet, fumee, laser, maree, VIFS } from '../affichage/vie-festival';
import { hasard } from '../dessins/calque';
import { CIEL, cielDuSoir, collines, ecranGeant, GRANDE_ROUE, grandeRoue, grandeScene, premierPlan, SCENE, type VueDEcran } from '../dessins/prairie';
import { REGLAGES_FESTIVAL, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES, TEXTES_FESTIVAL } from '../textes';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;
/** L'horizon, à l'écran, quand la caméra est droite. */
export const HORIZON = 112;
/** Le coin de la scène, à l'écran, au départ. */
export const PLACE_SCENE = { x: 152, y: 34 } as const;

/** La fête des scènes : calée sur la musique, et déchaînée depuis `refrain`, s'il est passé. */
export function feteDeScene(t: number, refrain = Infinity): Fete {
  return { ...feteA(t, REGLAGES_FESTIVAL), montee: Math.min(1, Math.max(0, (t - refrain + 2) / 2)) * (t < refrain ? 1 : 0), silence: false, drop: t < refrain ? Infinity : t - refrain };
}

export interface Vue {
  /** De combien la caméra a glissé vers la droite, en px du premier plan. */
  dx: number;
  /** De combien elle lève la tête, en px. */
  leve: number;
  fete: Fete;
  ecran: VueDEcran;
  /** De 0 à 1 : la nuit tombe, et les feux d'artifice se lisent mieux. */
  nuit?: number;
  /** De combien le premier plan est déjà sorti par le bas, en px. */
  tombe?: number;
}

export function dessinerCielDuSoir(ctx: Ctx, leve: number, temps: number, nuit = 0): void {
  coller(ctx, image('ciel du soir', cielDuSoir), 0, HORIZON - CIEL.horizon + leve);
  for (let i = 0; i < 22; i++) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(temps * 1.7 + i * 1.9);
    rect(ctx, hasard(i, 701) * VUE_LARGEUR, HORIZON - CIEL.horizon + leve + 6 + hasard(i, 702) * 190, 1, 1, '#FFF8DC');
  }
  for (let i = 0; i < 6 && nuit > 0; i++) {
    // Plus sombre en haut, encore un peu de rose à l'horizon.
    ctx.globalAlpha = nuit * (0.72 - i * 0.075);
    const [haut, bas] = [i ? HORIZON + leve - 140 + i * 26 : 0, HORIZON + leve - 140 + (i + 1) * 26];
    if (bas > 0) rect(ctx, 0, Math.max(0, haut), VUE_LARGEUR, bas - Math.max(0, haut), '#0A0624');
  }
  ctx.globalAlpha = 1;
}

export function dessinerCollines(ctx: Ctx, x: number, y: number, fete: Fete): void {
  coller(ctx, image('collines du festival', collines), x, y);
  // Quelques lampes s'allument et s'éteignent dans le camping.
  for (let i = 0; i < 30; i++) if (Math.sin(fete.temps * 0.9 + i * 2.3) > 0.5) rect(ctx, x + hasard(i, 711) * 640, y + 40 + hasard(i, 712) * 60, 2, 2, '#FFF3C0');
}

export function tournerLaRoue(ctx: Ctx, x: number, y: number, temps: number): void {
  const toile = image('grande roue', grandeRoue);
  const m = GRANDE_ROUE.r + 2;
  coller(ctx, toile, x - m, y - m);
  for (let i = 0; i < GRANDE_ROUE.nacelles; i++) {
    const a = (i / GRANDE_ROUE.nacelles) * 6.283 + temps * 0.35;
    const [ax, ay] = [x + Math.cos(a) * GRANDE_ROUE.r, y + Math.sin(a) * GRANDE_ROUE.r];
    // Les rayons tournent avec elle, chaque nacelle pend.
    for (let k = 1; k < 9; k++) rect(ctx, x + Math.cos(a) * (GRANDE_ROUE.r / 9) * k, y + Math.sin(a) * (GRANDE_ROUE.r / 9) * k, 1, 1, '#C8608A');
    rect(ctx, ax - 3, ay, 7, 5, '#241240');
    rect(ctx, ax - 2, ay + 1, 5, 3, VIFS[i % 5]!);
    rect(ctx, ax - 2, ay + 1, 5, 1, '#FFF8DC');
  }
}

/** La grande scène : lasers, fumée, écran géant, et les projecteurs du toit. (x, y) est son coin. */
export function animerLaScene(ctx: Ctx, x: number, y: number, fete: Fete, ecran: Vue['ecran']): void {
  const fort = fete.drop < 5 ? 1 : 0.6;
  // Les lasers partent de derrière le toit, et balayent le ciel.
  for (let i = 0; i < 8; i++) {
    const cote = i < 4 ? 0 : 1;
    const angle = -Math.PI / 2 + (i % 4 - 1.5) * (fete.drop < 5 ? 0.34 : 0.2) + Math.sin(fete.temps * 0.8 + i * 1.3) * 0.28;
    // Chaque rayon s'éteint doucement dans le ciel.
    const [px, py, teinte] = [x + (cote ? SCENE.l - 20 : 20), y + 24, VIFS[modulo(i + fete.mesure, 5)]!];
    for (let k = 0; k < 8; k++) laser(ctx, px + Math.cos(angle) * k * 34, py + Math.sin(angle) * k * 34, angle, 34, teinte, 0.8 * fort * (1 - k / 8));
  }
  coller(ctx, image('grande scène', grandeScene), x, y);
  const e = SCENE.ecran;
  const vue = ecran === 'danse' ? modulo(fete.battement, 12) : ecran === 'fond' ? modulo(fete.mesure, 3) : 0;
  coller(ctx, image(`écran géant ${ecran} ${vue}`, () => ecranGeant(ecran, vue, TEXTES.festival, TEXTES_FESTIVAL.phrase)), x + e.x, y + e.y);
  // Des cônes de lumière tombent sur la foule.
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const [px, py] = [x + 48 + i * 25.5, y + 30];
    const but = px + Math.sin(fete.temps * 0.9 + i * 1.1) * 46;
    ctx.globalAlpha = 0.09 + 0.05 * (1 - fete.phase);
    ctx.fillStyle = VIFS[modulo(i + fete.mesure, 5)]!;
    ctx.beginPath();
    ctx.moveTo(px - 1, py);
    ctx.lineTo(px + 1, py);
    ctx.lineTo(but + 20, y + SCENE.h + 14);
    ctx.lineTo(but - 20, y + SCENE.h + 14);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

/** La mer de bras levés, sur quatre rangs, et ses petites lumières. */
export function merDeBras(ctx: Ctx, dx: number, y: number, fete: Fete): void {
  for (const [i, [h, dy, teinte]] of ([[40, 0, '#5A2468'], [44, 6, '#431C58'], [52, 12, '#2E1446'], [60, 20, '#1E0E36']] as const).entries()) {
    maree(ctx, dx * (0.45 + i * 0.12) + i * 31, y + dy, h, teinte, fete, i + 11);
    for (let k = 0; k < 9; k++) {
      const x = ((hasard(k, i, 721) * 480 - dx * (0.45 + i * 0.12)) % 480 + 480) % 480 - 40;
      if (Math.sin(fete.temps * 1.3 + k * 2 + i) > 0) rect(ctx, x + Math.sin(fete.temps * 2 + k) * 2, y + dy + h * 0.36 + hasard(k, i, 722) * 6, 1, 2, '#D8F4FF');
    }
  }
}

/** Le premier plan de l'ouverture. */
export function dessinerPrairie(ctx: Ctx, { dx, leve, fete, ecran, nuit = 0, tombe = 0 }: Vue): void {
  dessinerCielDuSoir(ctx, leve, fete.temps, nuit);
  dessinerCollines(ctx, -40 - dx * 0.2, 84 + leve, fete);
  tournerLaRoue(ctx, 66 - dx * 0.22, 82 + leve, fete.temps);
  const [sx, sy] = [PLACE_SCENE.x - dx * 0.4, PLACE_SCENE.y + leve];
  animerLaScene(ctx, sx, sy, fete, ecran);
  fumee(ctx, dx * 0.5, fete.temps, '#C8A8F0', sy + 118);
  rect(ctx, 0, 158 + leve, VUE_LARGEUR, VUE_HAUTEUR, '#1E0E36');
  merDeBras(ctx, dx, 122 + leve, fete);
  coller(ctx, image('premier plan du festival', premierPlan), -20 - dx, 106 + leve * 1.2 + tombe);
}

/** Le feu d'artifice : chaque fusée a son heure, et une seule dessine un caca-smiley. */
export type Fusee = readonly [heure: number, x: number, y: number, rayon: number, teinte: number, smiley?: true];
export function feuDArtifice(ctx: Ctx, t: number, fusees: readonly Fusee[]): void {
  for (const [i, [heure, x, y, r, teinte, smiley]] of fusees.entries()) {
    const monte = t - heure + 0.5;
    if (monte > 0 && monte < 0.5) {
      const p = 1 - (1 - monte / 0.5) ** 2;
      const [px, py] = [x + (1 - p) * 14, 128 + (y - 128) * p];
      for (let k = 0; k < 7; k++) rect(ctx, px + k * 0.5, py + k * 4, k ? 1 : 2, k ? 2 : 3, k < 2 ? '#FFFFFF' : k < 5 ? '#FFD86A' : '#C8703A');
    }
    bouquet(ctx, x, y, t - heure, r, smiley ? '#FFE05A' : VIFS[teinte]!, i + 3, smiley);
  }
}
