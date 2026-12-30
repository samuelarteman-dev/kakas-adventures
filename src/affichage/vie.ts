// Ce qui bouge dans les fonds : bulles, vapeur, lampes, regards dans le noir, chauves-souris, moulin.
// Tout se calcule depuis l'horloge, sans mémoire : même instant, même image. Aucun effet sur le jeu.
import { hasard } from '../dessins/calque';
import { FOND_H, FOND_L } from '../dessins/decors';
import { BOUCHES, BOULE, bouleAFacettes, CHAMPIGNONS, ENCEINTES, FENETRES, halo, LAMPES, MANOMETRES, membrane, MOULIN, VILLAGE } from '../dessins/details';
import type { NomDecor } from '../regles/monde';
import { coller, image, rect, type Ctx } from './images';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;

/** Fait vivre un plan de fond. (x, y) : place du coin du plan à l'écran. `plan` : 0 le plus loin, 2 le plus près. */
export function animerFond(ctx: Ctx, decor: NomDecor, plan: number, x: number, y: number, t: number): void {
  const p = (px: number, py: number, l: number, h: number, teinte: string): void => rect(ctx, x + px, y + py, l, h, teinte);
  const lueur = (px: number, py: number, r: number, teinte: string, force = 1): void => {
    ctx.globalAlpha = force;
    coller(ctx, image(`halo ${r} ${teinte}`, () => halo(r, teinte)), x + px - r, y + py - r);
    ctx.globalAlpha = 1;
  };
  /** Une goutte d'eau perle, puis tombe. Pâle : rien à voir avec la javel. */
  const goutte = (px: number, haut: number, bas: number, graine: number, teinte: string): void => {
    const cycle = 2.6 + hasard(graine, 301) * 2.4;
    const age = modulo(t + hasard(graine, 302) * 9, cycle);
    if (age < 1) return p(px, haut, 1, 1 + Math.round(age * 2), teinte);
    const chute = haut + 160 * (age - 1) ** 2;
    if (chute < bas) p(px, chute, 1, 3, teinte);
    else if (chute < bas + 14) p(px - 2, bas, 1, 1, teinte), p(px + 2, bas, 1, 1, teinte);
  };
  /** Deux yeux s'ouvrent dans le noir, regardent, se referment. */
  const regard = (px: number, py: number, graine: number, teinte: string): void => {
    const age = modulo(t + hasard(graine, 311) * 11, 7 + hasard(graine, 312) * 5);
    if (age > 3.4 || (age > 1.5 && age < 1.62)) return;
    const dx = age > 2.2 ? 1 : 0;
    const h = age < 0.12 || age > 3.28 ? 1 : 2;
    p(px + dx, py + 2 - h, 2, h, teinte);
    p(px + dx + 5, py + 2 - h, 2, h, teinte);
  };
  const papillon = (px: number, py: number, graine: number, teinte: string, etendue: number): void => {
    const [a, b] = [t * (1.1 + hasard(graine, 321)) + graine * 2, t * (1.7 + hasard(graine, 322)) + graine];
    const [mx, my] = [px + Math.cos(a) * etendue + Math.sin(b * 1.9) * 3, py + Math.sin(b) * etendue * 0.6];
    const ouvert = Math.floor(t * 11 + graine) % 2;
    p(mx, my, 1, 2, '#3B2A34');
    p(mx - 1 - ouvert, my - ouvert, 1 + ouvert, 1 + ouvert, teinte);
    p(mx + 1, my - ouvert, 1 + ouvert, 1 + ouvert, teinte);
  };
  const vacille = (graine: number): number => 0.82 + 0.12 * Math.sin(t * 9 + graine * 3) + 0.06 * Math.sin(t * 23 + graine);

  switch (`${decor} ${plan}`) {
    case 'siphon 1':
      MANOMETRES.forEach(([mx, my], i) => {
        // La pression monte, l'aiguille s'affole.
        const a = -1.6 + Math.sin(t * 0.7 + i * 2) * 1.1 + Math.sin(t * 17 + i) * 0.08;
        for (let d = 0; d < 5; d++) p(mx + Math.round(Math.cos(a) * d), my + Math.round(Math.sin(a) * d), 1, 1, '#B8505A');
      });
      for (const [i, [gx, haut]] of ([[58, 43], [230, 43], [404, 43], [212, 105], [375, 160]] as const).entries()) goutte(gx, haut, 200, i, '#E8F6FC');
      break;
    case 'siphon 2':
      for (let i = 0; i < 16; i++) {
        // Des bulles montent en zigzag, et éclatent.
        const duree = 6 + hasard(i, 331) * 7;
        const age = modulo(t + hasard(i, 332) * 20, duree) / duree;
        const r = 1 + Math.floor(hasard(i, 333) * 4);
        const [bx, by] = [hasard(i, 334) * (FOND_L - 20) + 10 + Math.sin(t * 1.4 + i) * 5, 214 - age * (150 + hasard(i, 335) * 50)];
        if (age > 0.96) {
          for (const [dx, dy] of [[-r - 1, 0], [r + 1, 0], [0, -r - 1], [0, r + 1]] as const) p(bx + dx, by + dy, 1, 1, '#FFFFFF');
          continue;
        }
        p(bx - r + 1, by - r, 2 * r - 1, 1, '#EAF5FA'), p(bx - r + 1, by + r, 2 * r - 1, 1, '#EAF5FA');
        p(bx - r, by - r + 1, 1, 2 * r - 1, '#EAF5FA'), p(bx + r, by - r + 1, 1, 2 * r - 1, '#EAF5FA');
        if (r > 1) p(bx - r + 1, by - r + 1, 1, 1, '#FFFFFF');
      }
      break;
    case 'colonne 0':
      // Dans l'immeuble, on se lève, on éteint, on se recouche.
      FENETRES.forEach(([fx, fy, qui], i) => {
        if (hasard(Math.floor(t / 5 + hasard(i, 341) * 7), i, 342) < 0.5) return;
        ctx.globalAlpha = 0.6;
        for (const [dx, dy, l, h] of [[0, 0, 7, 10], [9, 0, 7, 10], [0, 11, 7, 11], [9, 11, 7, 11]] as const) p(fx + dx, fy + dy, l, h, '#D8C69A');
        ctx.globalAlpha = 1;
        lueur(fx + 8, fy + 11, 22, '#D8C69A', 0.7);
        if (qui === 'chat' && t % 4 < 3.8) p(fx + 5, fy + 16, 1, 1, '#F4F0D0'), p(fx + 7, fy + 16, 1, 1, '#F4F0D0');
      });
      break;
    case 'colonne 1': {
      for (const [i, [gx, haut]] of ([[28, 60], [100, 126], [186, 90], [268, 190], [346, 40], [436, 150]] as const).entries()) goutte(gx, haut, haut + 110, i + 10, '#A9C4DE');
      // Une araignée fait l'ascenseur.
      const long = 34 + Math.sin(t * 0.6) * 22;
      p(214, 44, 1, long, '#5A6E90');
      p(212, 44 + long, 5, 4, '#141C2B');
      for (const dx of [-2, 6]) p(212 + dx, 43 + long + (Math.floor(t * 5) % 2), 1, 3, '#141C2B');
      break;
    }
    case 'grandEgout 0':
      for (let i = 0; i < 4; i++) {
        regard(i * 128 + 59, 104 + hasard(i, 351) * 26, i, '#BFE0B8');
        for (let k = 0; k < 7; k++) {
          // L'eau du fond scintille.
          const brille = Math.sin(t * 1.7 + k * 1.9 + i * 4);
          if (brille > 0) p(i * 128 + 22 + hasard(k, i, 352) * 76, 152 + k * 8, 4 + brille * 8, 1, '#4FB6B4');
        }
      }
      break;
    case 'grandEgout 1':
      for (const [bx, by, r] of BOUCHES) {
        // L'eau tombe des bouches, en rubans. Sourde et verdâtre : celle qui dissout est la seule bien bleue.
        const [haut, l] = [by + r - 5, r - 3];
        p(bx - l / 2 - 1, haut, l + 2, FOND_H - haut, '#17545A');
        p(bx - l / 2, haut, l, FOND_H - haut, '#1F6A6C');
        for (let k = 0; k < l; k += 2) for (let d = modulo(t * 90 + hasard(k, r) * 40, 26) - 26; d < FOND_H - haut; d += 26) p(bx - l / 2 + k, haut + Math.max(0, d), 1, 9, '#3F9490');
        for (let k = 0; k < 5; k++) p(bx - 9 + hasard(Math.floor(t * 9), k, r) * 18, 172 + hasard(Math.floor(t * 9), k, r + 1) * 5, 2, 2, '#5CB0A8');
      }
      break;
    case 'grandEgout 2':
      LAMPES.grandEgout.forEach(([lx, ly], i) => {
        lueur(lx, ly + 5, 30, '#F0B480', vacille(i));
        for (let k = 0; k < 2; k++) papillon(lx, ly + 7, i * 3 + k, '#D8C8B0', 12);
      });
      goutte(47, 48, 170, 21, '#A8DCD8'), goutte(302, 48, 170, 22, '#A8DCD8');
      break;
    case 'vieuxReseau 0':
      for (const [i, [rx, ry]] of ([[80, 88], [166, 104], [252, 84], [422, 100], [330, 126], [28, 132]] as const).entries()) regard(rx, ry, i + 30, '#D8B4E8');
      break;
    case 'vieuxReseau 1':
      CHAMPIGNONS.forEach(([cx, cy], i) => lueur(cx, cy - 6, 18, '#5CD0C8', 0.75 + 0.25 * Math.sin(t * 1.3 + i * 1.7)));
      for (let i = 0; i < 5; i++) {
        // Des chauves-souris traversent. Elles ne font que passer.
        const [vitesse, sens] = [26 + hasard(i, 361) * 20, i % 2 ? 1 : -1];
        const [cx, cy] = [modulo(hasard(i, 362) * FOND_L + t * vitesse * sens, FOND_L), 58 + hasard(i, 363) * 54 + Math.sin(t * 2.2 + i * 2) * 9];
        const aile = Math.floor(t * 9 + i) % 2;
        p(cx - 1, cy, 3, 3, '#0D0718'), p(cx - 1, cy - 1, 1, 1, '#0D0718'), p(cx + 1, cy - 1, 1, 1, '#0D0718');
        for (const c of [-1, 1]) p(cx + (c < 0 ? -4 : 2), cy + (aile ? 0 : 1), 3, 1, '#0D0718'), p(cx + (c < 0 ? -7 : 5), cy + (aile ? -2 : 2), 3, 2, '#0D0718');
      }
      break;
    case 'vieuxReseau 2':
      LAMPES.vieuxReseau.forEach(([lx, ly], i) => lueur(lx, ly + 9, 32, '#E89AA0', vacille(i + 5)));
      for (const [i, sx] of [36, 240, 410].entries()) {
        // Un collier fuit : trois bouffées de vapeur, puis plus rien.
        const age = modulo(t + i * 1.7, 5);
        for (let k = 0; k < 9; k++) {
          const a = age - k * 0.16;
          if (a < 0 || a > 1.5) continue;
          const r = 2 + a * 6;
          ctx.globalAlpha = 0.24 * (1 - a / 1.5);
          p(sx + a * 20 + Math.sin(k * 2 + a * 3) * 3 - r / 2, 36 - a * 26 + hasard(k, i, 371) * 6 - r / 2, r, r, '#B7A6DC');
        }
        ctx.globalAlpha = 1;
      }
      break;
    case 'antre 0':
      for (let i = 0; i < 26; i++) {
        // La boule à facettes promène ses reflets sur les murs.
        const a = (i / 26) * Math.PI * 2 + t * 0.5;
        if (Math.cos(a) < -0.2) continue;
        const [px, py] = [BOULE.x + Math.sin(a) * 240, 60 + hasard(i, 381) * 120];
        ctx.globalAlpha = 0.4;
        p(px, py, 4, 3, i % 3 ? '#C0606A' : '#D8A0A0');
        ctx.globalAlpha = 1;
      }
      break;
    case 'antre 1': {
      // Les enceintes battent la mesure de Raoul : 96 à la minute.
      const coup = Math.max(0, 1 - modulo((t * 96) / 60, 1) * 3);
      for (const [ex, ey] of ENCEINTES) {
        for (const dy of [0, 42]) {
          const r = 9 + Math.round(coup * 2);
          coller(ctx, image(`membrane ${r}`, () => membrane(r)), x + ex - 13, y + ey + dy + 26 - 13);
        }
      }
      p(BOULE.x, 0, 1, BOULE.y - BOULE.r, '#2B2A33');
      coller(ctx, image(`boule ${Math.floor(t * 8) % 6}`, () => bouleAFacettes(Math.floor(t * 8) % 6)), x + BOULE.x - BOULE.r, y + BOULE.y - BOULE.r);
      break;
    }
    case 'riviere 0': {
      // Le soleil se défait dans la rivière, et les oiseaux rentrent.
      for (let k = 0; k < 9; k++) {
        const l = 34 - k * 2 + Math.sin(t * 2 + k * 1.3) * 7;
        p(300 - l / 2 + Math.sin(t + k) * 2, 180 + k * 4, l, 1, '#FFF0C0');
      }
      volDOiseaux(ctx, x, y + 58, t, 0);
      volDOiseaux(ctx, x, y + 84, t, 1);
      break;
    }
    case 'riviere 1':
      VILLAGE.forEach(([vx, vy], i) => {
        if (Math.sin(t * 0.4 + i * 2) > -0.6) p(vx - 3, vy + (vy === 121 ? -2 : 3), 3, 4, '#FFD9A0');
      });
      for (let i = 0; i < 4; i++) {
        // Les ailes du moulin.
        const a = t * 0.8 + (i * Math.PI) / 2;
        for (let d = 3; d < 22; d++) {
          p(MOULIN.x + Math.round(Math.cos(a) * d), MOULIN.y - 2 + Math.round(Math.sin(a) * d), 1, 1, '#5A2450');
          if (d > 8) p(MOULIN.x + Math.round(Math.cos(a) * d - Math.sin(a) * 2), MOULIN.y - 2 + Math.round(Math.sin(a) * d + Math.cos(a) * 2), 1, 1, '#C77A92');
        }
      }
      // La cheminée du village fume.
      for (let k = 0; k < 6; k++) {
        const a = modulo(t * 0.35 + k / 6, 1);
        ctx.globalAlpha = 0.5 * (1 - a);
        p(105 + a * 16 + Math.sin(t + k) * 2, 122 - a * 34, 2 + a * 5, 2 + a * 4, '#E8A8B0');
      }
      ctx.globalAlpha = 1;
      break;
    case 'riviere 2':
      for (let i = 0; i < 6; i++) papillon(40 + i * 82, 128 + hasard(i, 391) * 20, i + 40, i % 2 ? '#FFE0E8' : '#FFC890', 15);
      grainesAuVent(ctx, x, y + 60, t);
      break;
  }
}

/** Cinq oiseaux en V traversent le ciel, d'un bord à l'autre. */
export function volDOiseaux(ctx: Ctx, x: number, y: number, t: number, rang: number): void {
  const [vx, vy] = [modulo(t * (9 + rang * 4) + rang * 230, FOND_L + 60) - 30, Math.sin(t * 0.5 + rang) * 6];
  for (let i = 0; i < 5; i++) {
    const [ox, oy] = [x + vx - Math.abs(i - 2) * 8, y + vy + (i - 2) * 6];
    const aile = Math.floor(t * 5 + i * 0.7) % 2;
    rect(ctx, ox, oy, 2, 1, '#6B2F5A');
    for (const dx of [-3, 2]) rect(ctx, ox + dx, oy - aile, 3, 1, '#6B2F5A');
  }
}

/** Des graines de pissenlit dérivent dans la lumière du soir. */
export function grainesAuVent(ctx: Ctx, x: number, y: number, t: number): void {
  for (let i = 0; i < 12; i++) {
    const [gx, gy] = [x + modulo(hasard(i, 392) * FOND_L + t * (7 + hasard(i, 393) * 9), FOND_L), y + hasard(i, 394) * 90 + Math.sin(t * 0.9 + i) * 8];
    rect(ctx, gx, gy, 1, 1, '#FFF4DC');
    if (i % 3 === 0) rect(ctx, gx - 1, gy - 1, 3, 1, '#FFF4DC');
  }
}
