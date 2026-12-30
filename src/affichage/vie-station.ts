// Ce qui bouge dans les fonds de la station. Tout se calcule depuis l'horloge et la place de Kaka, sans mémoire.
// Aucun effet sur le jeu.
import { Calque, hasard } from '../dessins/calque';
import { halo } from '../dessins/details';
import { BACS, CENTRIFUGE, ECRANS, FLACONS, GYROPHARES, HUBLOTS, LAMPES_CARGO, VENTILATEURS, VOYANTS, type DecorStation } from '../dessins/fonds-station';
import { vueDuHublot } from '../dessins/terre';
import { coller, image, rect, type Ctx } from './images';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;

/** Ce que les fonds de la station savent de la partie. */
export interface Ambiance {
  /** Inquiétude, de 0 (quatre minutes devant soi) à 1 (le cargo part). */
  alerte: number;
  /** Angle des gyrophares : il tourne de plus en plus vite. */
  phase: number;
  /** Où est Kaka à l'écran. */
  kaka: number;
}
export const CALME: Ambiance = { alerte: 0, phase: 0, kaka: 192 };

// La Terre fait un tour en deux minutes, vue après vue.
const VUES = 160;
const TOUR = 120;
export function collerHublot(ctx: Ctx, x: number, y: number, r: number, t: number, dehors: 'Terre' | 'étoiles' = 'Terre'): void {
  const vue = Math.floor(modulo(t / TOUR, 1) * VUES);
  coller(ctx, image(`hublot ${dehors} ${r} ${vue}`, () => vueDuHublot(r, vue / VUES, 1.7, dehors)), x - r, y - r);
}

const PENCHE = 7;
const FLEURS = [
  ['#F49AC8', '#FFD0E8', '#FFE9A0'], ['#FFFFFF', '#F2F7E4', '#FFD27A'], ['#B49AEA', '#DCCDF8', '#FFE9A0'], ['#F0A070', '#FFD0AC', '#FFF0C0'],
] as const;
/** La place du pied dans l'image d'une plante. Elle se penche d'un seul côté : inutile de peindre l'autre. */
const piedDePlante = (penche: number): number => (penche < 0 ? 20 : 9);
/** Une plante amoureuse, 30 × 36. Elle se penche et regarde du même côté. */
function dessinerPlante(genre: number, penche: number, yeux: boolean): Calque {
  const c = new Calque(30, 36);
  const pied = piedDePlante(penche);
  const haut = [22, 16, 25, 19][genre]!;
  const [petale, clair, coeur] = FLEURS[genre]!;
  let tete = pied;
  for (let i = 0; i < haut; i++) {
    const p = i / haut;
    tete = pied + penche * p * p * 1.5;
    c.rect(tete, 35 - i, 2, 1, '#3E7A34').point(tete, 35 - i, '#5EA64A');
    if (i === 5 || i === 11) c.ovale(tete - 4, 34 - i, 3.4, 1.6, '#4E9440').ovale(tete + 5, 33 - i, 3.4, 1.6, '#5EA64A');
  }
  const y = 35 - haut;
  for (let i = 0; i < 7; i++) c.ovale(tete + 1 + Math.cos(i * 0.9 + 0.3) * 4.6, y + Math.sin(i * 0.9 + 0.3) * 4.6, 2.4, 2.4, i % 2 ? petale : clair);
  c.ovale(tete + 1, y, 3.6, 3.6, coeur);
  const regard = Math.sign(Math.round(penche / 2));
  if (yeux) c.rect(tete - 1 + regard, y - 1, 1, 2, '#3B2A34').rect(tete + 2 + regard, y - 1, 1, 2, '#3B2A34');
  else c.rect(tete - 2 + regard, y, 2, 1, '#3B2A34').rect(tete + 2 + regard, y, 2, 1, '#3B2A34');
  return c.point(tete + regard, y + 2, '#C05A7A').point(tete + 1 + regard, y + 2, '#C05A7A');
}

const petitCoeur = (): Calque => {
  const c = new Calque(5, 5);
  return c.rect(0, 1, 5, 1, '#F06AA0').rect(0, 0, 2, 1, '#F06AA0').rect(3, 0, 2, 1, '#F06AA0').rect(1, 2, 3, 1, '#F06AA0').point(2, 3, '#F06AA0').point(1, 1, '#FFD0E8');
};

/** Fait vivre un plan de fond de la station. (x, y) : place du coin du plan à l'écran. */
export function animerStation(ctx: Ctx, decor: DecorStation, plan: number, x: number, y: number, t: number, { alerte, phase, kaka }: Ambiance): void {
  const p = (px: number, py: number, l: number, h: number, teinte: string): void => rect(ctx, x + px, y + py, l, h, teinte);
  const lueur = (px: number, py: number, r: number, teinte: string, force = 1): void => {
    ctx.globalAlpha = force;
    coller(ctx, image(`halo ${r} ${teinte}`, () => halo(r, teinte)), x + px - r, y + py - r);
    ctx.globalAlpha = 1;
  };
  const hublots = (places: (typeof HUBLOTS)[keyof typeof HUBLOTS]): void => {
    for (const [hx, hy, r, dehors] of places) if (x + hx > -r && x + hx < 384 + r && y + hy > -r && y + hy < 216 + r) collerHublot(ctx, x + hx, y + hy, r, t, dehors);
  };
  /** Un objet qui dérive en ligne droite, sort d'un côté du plan et rentre par l'autre. */
  const derive = (graine: number, vitesse: number, haut: number, bas: number): readonly [number, number] => [
    modulo(hasard(graine, 701) * 512 + t * vitesse * (0.6 + hasard(graine, 702) * 0.8), 512),
    haut + hasard(graine, 703) * (bas - haut) + Math.sin(t * (0.4 + hasard(graine, 704) * 0.5) + graine) * 7,
  ];

  if (plan === 1) {
    // Les gyrophares : deux pinceaux orange qui balaient la pièce.
    GYROPHARES[decor].forEach(([gx, gy], i) => {
      const angle = phase + i * 1.3;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      if (x + gx < -140 || x + gx > 524) return;
      p(gx - 4, gy - 1, 9, 5, '#B85A10');
      p(gx - 3, gy - 1, 7, 4, '#F08A20');
      p(gx + Math.round(cos * 2.6) - 1, gy - 1, 3, 4, sin > 0 ? '#FFF0B0' : '#FFB850');
      for (const sens of [1, -1]) {
        const portee = 130 * cos * sens;
        if (Math.abs(portee) < 2) continue;
        const force = (0.22 + 0.26 * alerte) * (0.4 + 0.6 * Math.abs(cos));
        const voile = ctx.createLinearGradient(x + gx, 0, x + gx + portee, 0);
        voile.addColorStop(0, `rgba(255,160,48,${force})`);
        voile.addColorStop(1, 'rgba(255,160,48,0)');
        ctx.fillStyle = voile;
        ctx.beginPath();
        ctx.moveTo(x + gx, y + gy + 1);
        ctx.lineTo(x + gx + portee, y + gy + 14);
        ctx.lineTo(x + gx + portee, y + gy + 62);
        ctx.fill();
      }
      if (sin > 0) lueur(gx, gy + 1, 15, '#FF9A2A', sin * (0.35 + 0.4 * alerte));
    });
  }

  switch (`${decor} ${plan}`) {
    case 'cabine 0':
      hublots(HUBLOTS.cabine);
      break;
    case 'cabine 1':
      for (const [i, bx] of [66, 338].entries()) {
        // La feuille qui dépasse du rouleau ondule : l'aspiration n'est jamais loin.
        for (let k = 0; k < 14; k++) p(bx + 5 + Math.sin(t * 2.4 + k * 0.45 + i) * k * 0.22, 128 + k, 5, 1, k % 4 === 3 ? '#E2DBC8' : '#FFFFFF');
        // Des bulles de savon s'échappent, et ne retombent jamais.
        for (let k = 0; k < 3; k++) {
          const age = modulo(t * 0.13 + k / 3 + i * 0.2, 1);
          const [sx, sy] = [bx + 5 + Math.sin(t + k * 2) * 6 + age * 22, 96 - age * 54];
          p(sx - 1, sy - 2, 3, 1, '#A9D3EC'), p(sx - 1, sy + 2, 3, 1, '#A9D3EC'), p(sx - 2, sy - 1, 1, 3, '#A9D3EC'), p(sx + 2, sy - 1, 1, 3, '#A9D3EC'), p(sx - 1, sy - 1, 1, 1, '#FFFFFF');
        }
      }
      break;
    case 'cabine 2': {
      // Une chaussette orpheline fait le tour de la station. Personne ne la réclame.
      const [cx, cy] = derive(1, 9, 60, 96);
      p(cx, cy, 5, 7, '#8CC0DE'), p(cx, cy, 5, 2, '#FDFBF4'), p(cx + 2, cy + 7, 8, 4, '#8CC0DE'), p(cx + 8, cy + 7, 2, 4, '#5F9CC4');
      const [bx, by] = derive(2, -6, 100, 130);
      p(bx, by, 11, 2, '#E8A0AC'), p(bx + 8, by - 2, 4, 2, '#FFFFFF');
      break;
    }
    case 'conduit 0':
      hublots(HUBLOTS.conduit);
      break;
    case 'conduit 1':
      // Des lumières courent le long des câbles, toutes vers le bas de la station.
      for (let i = 0; i < 4; i++) {
        for (const [cy, vitesse] of [[46, 60], [176, 84]] as const) {
          const avance = modulo(t * vitesse + i * 128, 512);
          const dans = modulo(avance, 128);
          if (dans > 14 && dans < 126) p(avance, cy + Math.sin(((dans - 14) / 112) * Math.PI) * 7, 3, 2, '#9CDCFA');
        }
      }
      break;
    case 'conduit 2':
      for (let i = 0; i < 7; i++) {
        const [mx, my] = derive(i + 10, 14, 50, 240);
        p(mx, my, i % 3 ? 3 : 2, 2, i % 3 ? '#C9D6F4' : '#6B82C8');
      }
      break;
    case 'labo 0':
      for (let i = 0; i < 6; i++) {
        const vx = (i < 3 ? 118 : 378) + (i % 3) * 23;
        if (Math.sin(t * (1 + hasard(i, 711)) + i * 2) > 0.2) p(vx, 118, 2, 1, i % 2 ? '#5FD0B0' : '#E48AB8');
      }
      break;
    case 'labo 1':
      for (const [i, [fx, fy, teinte]] of FLACONS.entries()) {
        // Ça mijote : trois bulles, et une petite fumée de la couleur du flacon.
        const age = modulo(t * 0.8 + hasard(i, 712), 1);
        p(fx - 3 + Math.floor(hasard(i, Math.floor(t * 0.8 + hasard(i, 712)), 713) * 5), fy - 3 - age * 4, 2, 2, '#FFFFFF');
        for (let k = 0; k < 3; k++) {
          const monte = modulo(t * 0.22 + k / 3 + hasard(i, 714), 1);
          ctx.globalAlpha = 0.5 * (1 - monte);
          p(fx - 2 + Math.sin(monte * 7 + i) * 3, fy - 22 - monte * 22, 3 + monte * 4, 3, teinte);
        }
        ctx.globalAlpha = 1;
      }
      ECRANS.labo.forEach(([ex, ey], i) => {
        for (let k = 0; k < 36; k++) {
          const a = modulo(k - t * 22 + i * 9, 36);
          const pic = a > 14 && a < 17 ? -7 : a >= 17 && a < 19 ? 5 : Math.sin(a * 0.5) * 1.4;
          p(ex + 2 + k, ey + 14 + pic, 1, 2, '#5FF0B8');
        }
        p(ex + 2, ey + 23, 4 + modulo(Math.floor(t * 2), 9) * 4, 2, '#3E9A78');
      });
      for (let k = 0; k < 4; k++) {
        const a = t * 14 + k * 1.571;
        p(CENTRIFUGE.x + Math.cos(a) * 10 - 1, 106 + Math.sin(a) * 1.6, 3, 2, Math.sin(a) > 0 ? '#5FC8A0' : '#A9C9BC');
      }
      for (const [i, bx] of [170, 420].entries()) {
        // Le bras à pipettes : il choisit, il descend, il goûte, il remonte.
        const cycle = modulo(t * 0.25 + i * 0.5, 1);
        const [cx, bas] = [bx + 14 + 46 * (0.5 - 0.5 * Math.cos(Math.floor(t * 0.25 + i * 0.5) * 2 + Math.min(1, cycle * 2.5) * 2)), cycle < 0.4 ? 0 : 30 * Math.sin(((cycle - 0.4) / 0.6) * Math.PI)];
        p(cx - 6, 24, 13, 5, '#6F9C8A'), p(cx - 5, 24, 11, 4, '#DCE9E3'), p(cx - 1, 29, 3, 6 + bas, '#8FB8A8'), p(cx - 4, 34 + bas, 9, 5, '#6F9C8A'), p(cx - 3, 35 + bas, 7, 3, '#DCE9E3'), p(cx, 39 + bas, 1, 5, '#5FC8A0');
      }
      break;
    case 'labo 2': {
      const [cx, cy] = derive(21, 8, 60, 110);
      p(cx, cy, 6, 9, '#EFF8F4'), p(cx, cy + 5, 6, 4, '#E48AB8'), p(cx, cy, 1, 9, '#6F9C8A'), p(cx + 5, cy, 1, 9, '#6F9C8A');
      break;
    }
    case 'serre 0':
      for (let i = 0; i < 8; i++) {
        // La buée coule sur la verrière.
        const age = modulo(t * 0.07 + hasard(i, 721), 1);
        p(8 + hasard(i, 722) * 490, 30 + age * 90, 1, 3, '#FFFFFF');
      }
      break;
    case 'serre 1':
      for (const [bac, [bx, by, l]] of BACS.entries()) {
        if (x + bx > 400 || x + bx + l < -16) continue;
        for (let k = 0; k * 15 + 8 < l; k++) {
          const graine = bac * 10 + k;
          const px = bx + 8 + k * 15;
          // Pour elles, Kaka n'est pas un caca : c'est un repas de fête.
          const ecart = (kaka - (x + px)) / 16;
          const penche = Math.round(Math.max(-PENCHE, Math.min(PENCHE, ecart)) + Math.sin(t * 1.3 + graine) * 0.8);
          const cligne = modulo(t + hasard(graine, 723) * 6, 4.2) > 0.14;
          coller(ctx, image(`plante ${graine % 4} ${penche} ${cligne}`, () => dessinerPlante(graine % 4, penche, cligne)), x + px - piedDePlante(penche), y + by - 37);
          const age = modulo(t * 0.42 + hasard(graine, 724) * 3, 3);
          if (age < 1 && Math.abs(ecart) < 5) coller(ctx, image('petit cœur', petitCoeur), x + px + penche + Math.sin(age * 8) * 2, y + by - 42 - age * 15);
        }
        // La brume d'arrosage, un jet sur deux.
        if (modulo(t * 0.3 + bac * 0.37, 1) < 0.35) for (let k = 0; k < 10; k++) p(bx + 6 + k * (l / 11), by - 30 + modulo(t * 34 + k * 7, 26), 1, 2, '#F4FBFF');
        lueur(bx + l / 2, by - 30, 26, '#FFB0D8', 0.35 + 0.08 * Math.sin(t * 2 + bac));
      }
      break;
    case 'salleOdile 0':
      for (const [vx, vy, r] of VENTILATEURS) {
        if (x + vx < -r || x + vx > 384 + r) continue;
        for (let k = 0; k < 4; k++) {
          const a = t * 1.7 + k * 1.571;
          ctx.fillStyle = k % 2 ? '#A4CDE2' : '#B8DAEB';
          ctx.beginPath();
          ctx.moveTo(x + vx, y + vy);
          ctx.arc(x + vx, y + vy, r - 3, a, a + 0.62);
          ctx.fill();
        }
        p(vx - 4, vy - 4, 9, 9, '#5F96B4'), p(vx - 3, vy - 3, 7, 7, '#DCF0F9');
      }
      break;
    case 'salleOdile 1':
      // Les pensées d'ODILE, en rouge.
      for (let i = 0; i < 27; i++) {
        const [cx, cy] = [249 + Math.floor(i / 9) * 30 + (i % 3) * 5, 50 + (i % 9) * 10];
        if (hasard(i, Math.floor(t * (1.5 + hasard(i, 731) * 3)), 732) > 0.45) p(cx, cy, 2, 2, '#E8323E');
      }
      for (const [i, [vx, vy]] of VOYANTS.entries()) if (Math.sin(t * 3 + i * 2.1) > 0.3) lueur(vx - 12, vy - 16, 9, '#FF5A5A', 0.6);
      for (const [ex, ey] of ECRANS.salleOdile) {
        const a = modulo(t * 0.5, 1);
        p(ex + 2, ey + 2 + a * 15, 24, 1, '#5CC4D4');
        for (let k = 0; k < 6; k++) p(ex + 4 + k * 4, ey + 16, 2, -2 - Math.round(5 + 4 * Math.sin(t * 2.2 + k * 1.3)), '#E8646C');
      }
      break;
    case 'salleOdile 2':
      // Le froid descend des tuyaux.
      for (let i = 0; i < 9; i++) {
        const age = modulo(t * 0.16 + hasard(i, 741), 1);
        ctx.globalAlpha = 0.32 * (1 - age);
        p(20 + hasard(i, 742) * 460 + age * 10, 34 + age * 40, 12 + age * 16, 3 + age * 3, '#FFFFFF');
      }
      ctx.globalAlpha = 1;
      break;
    case 'cargo 0':
      hublots(HUBLOTS.cargo);
      break;
    case 'cargo 1':
      for (let i = 0; i < 14; i++) {
        const [mx, my] = derive(i + 40, 5, 40, 170);
        if (Math.sin(t * 2 + i) > -0.3) p(mx, my, 1, 1, i % 3 ? '#FFD84A' : '#FFF3C0');
      }
      break;
    case 'cargo 2':
      // La lumière d'or file vers le fond : c'est par là.
      for (const [i, lx] of LAMPES_CARGO.entries()) {
        const force = Math.max(0, Math.cos(t * 3 - i * 0.785));
        p(lx - 3, 25, 7, 2, force > 0.5 ? '#FFF3C0' : '#C8962A');
        if (force > 0.05) lueur(lx, 28, 20, '#FFC61A', 0.55 * force);
      }
      break;
  }
}
