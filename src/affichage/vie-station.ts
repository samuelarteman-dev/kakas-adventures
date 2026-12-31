// Ce qui bouge dans les fonds de la station. Tout se calcule depuis l'horloge et la place de Kaka, sans mémoire.
// Aucun effet sur le jeu.
import { hasard } from '../dessins/calque';
import { halo } from '../dessins/details';
import { CUVES, ECRANS, GYROPHARES, HUBLOTS, LAMPES_CARGO, VENTILATEURS, VOYANTS, type DecorStation } from '../dessins/fonds-station';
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

/** Un gyrophare : deux pinceaux orange qui balaient la pièce. */
export function gyrophare(ctx: Ctx, x: number, y: number, angle: number, alerte: number): void {
  if (x < -140 || x > 524) return;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  rect(ctx, x - 4, y - 1, 9, 5, '#B85A10');
  rect(ctx, x - 3, y - 1, 7, 4, '#F08A20');
  rect(ctx, x + Math.round(cos * 2.6) - 1, y - 1, 3, 4, sin > 0 ? '#FFF0B0' : '#FFB850');
  for (const sens of [1, -1]) {
    const portee = 130 * cos * sens;
    if (Math.abs(portee) < 2) continue;
    const force = (0.22 + 0.26 * alerte) * (0.4 + 0.6 * Math.abs(cos));
    const voile = ctx.createLinearGradient(x, 0, x + portee, 0);
    voile.addColorStop(0, `rgba(255,160,48,${force})`);
    voile.addColorStop(1, 'rgba(255,160,48,0)');
    ctx.fillStyle = voile;
    ctx.beginPath();
    ctx.moveTo(x, y + 1);
    ctx.lineTo(x + portee, y + 14);
    ctx.lineTo(x + portee, y + 62);
    ctx.fill();
  }
  if (sin > 0) lueurEn(ctx, x, y + 1, 15, '#FF9A2A', sin * (0.35 + 0.4 * alerte));
}
export function lueurEn(ctx: Ctx, x: number, y: number, r: number, teinte: string, force = 1): void {
  ctx.globalAlpha = Math.max(0, Math.min(1, force));
  coller(ctx, image(`halo ${r} ${teinte}`, () => halo(r, teinte)), x - r, y - r);
  ctx.globalAlpha = 1;
}

/** Fait vivre un plan de fond de la station. (x, y) : place du coin du plan à l'écran. */
export function animerStation(ctx: Ctx, decor: DecorStation, plan: number, x: number, y: number, t: number, { alerte, phase }: Ambiance): void {
  const p = (px: number, py: number, l: number, h: number, teinte: string): void => rect(ctx, x + px, y + py, l, h, teinte);
  const lueur = (px: number, py: number, r: number, teinte: string, force = 1): void => lueurEn(ctx, x + px, y + py, r, teinte, force);
  const hublots = (places: (typeof HUBLOTS)[keyof typeof HUBLOTS]): void => {
    for (const [hx, hy, r, dehors] of places) if (x + hx > -r && x + hx < 384 + r && y + hy > -r && y + hy < 216 + r) collerHublot(ctx, x + hx, y + hy, r, t, dehors);
  };
  /** Un objet qui dérive en ligne droite, sort d'un côté du plan et rentre par l'autre. */
  const derive = (graine: number, vitesse: number, haut: number, bas: number): readonly [number, number] => [
    modulo(hasard(graine, 701) * 512 + t * vitesse * (0.6 + hasard(graine, 702) * 0.8), 512),
    haut + hasard(graine, 703) * (bas - haut) + Math.sin(t * (0.4 + hasard(graine, 704) * 0.5) + graine) * 7,
  ];

  if (plan === 1) GYROPHARES[decor]?.forEach(([gx, gy], i) => gyrophare(ctx, x + gx, y + gy, phase + i * 1.3, alerte));

  switch (`${decor} ${plan}`) {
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
      // Les cuves respirent, et quelque chose y tourne lentement.
      for (const [i, [vx, teinte]] of CUVES.entries()) {
        lueur(vx, 94, 30, teinte, 0.3 + 0.12 * Math.sin(t * 1.1 + i * 1.9));
        for (let k = 0; k < 3; k++) {
          const monte = modulo(t * 0.16 + k / 3 + hasard(i, 714), 1);
          p(vx - 6 + Math.sin(monte * 9 + i) * 4 + k * 4, 126 - monte * 58, 2, 2, '#D8FFF0');
        }
        const a = t * 0.5 + i;
        p(vx + Math.cos(a) * 3 - 3, 96 + Math.sin(a * 0.7) * 10, 6, 5, '#0E2A2A');
        p(vx + Math.cos(a) * 3 - 1, 97 + Math.sin(a * 0.7) * 10, 1, 1, '#D8FFF0');
      }
      break;
    case 'serre 0':
      for (let i = 0; i < 24; i++) if (Math.sin(t * (0.8 + hasard(i, 721)) + i * 2) > 0.6) p(hasard(i, 722) * 510, 14 + hasard(i, 723) * 60, 1, 1, '#FFFFFF');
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
