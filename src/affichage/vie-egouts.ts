// Ce qui bouge sur les murs des égouts, en plus de leurs habitants : l'eau des canaux, le néon qui grésille, la boule du club, la péniche.
import { Calque, eteindre, hasard } from '../dessins/calque';
import { bouleAFacettes } from '../dessins/details';
import type { Detail, Paroi } from '../dessins/paroi';
import { ENCEINTES_DU_CLUB, QUAIS } from '../dessins/paroi-egouts';
import { quartierEn } from '../niveau/quartiers';
import { TUILE, VUE_LARGEUR } from '../reglages';
import type { Point, Zone } from '../regles/monde';
import type { Vie } from './habitants';
import { coller, image, rect, type Ctx } from './images';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;
/** La boule du club, en px de l'écran. Elle est au-dessus du comptoir, hors d'atteinte. */
const BOULE = { x: 118, y: 48, r: 15 } as const;

export function animerParoi(ctx: Ctx, paroi: Paroi, zone: Zone, camera: Point, t: number, vie: Vie): void {
  const [ox, oy] = [zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y];
  const la = quartierEn(zone, { x: camera.x + VUE_LARGEUR / 2 })?.cle;
  switch (zone.decor) {
    case 'grandEgout':
      // L'eau des canaux scintille, en vert sourd.
      if (la === 'quais') for (let i = 0; i < 26; i++) {
        const x = Math.floor(camera.x / 40) * 40 + i * 40 * 0.5 + hasard(i, 401) * 14 - camera.x;
        const y = oy + 128 + hasard(i, 402) * 18;
        if (Math.sin(t * 1.6 + i * 2.3) > 0.35 && dansUnCanal(paroi, x - ox)) rect(ctx, x, y, 5 + 4 * Math.sin(t + i), 1, '#5E9A84');
      }
      return;
    case 'vieuxReseau':
      for (const d of paroi.details) if (d.quoi === 'CHEZ RAOUL') gresiller(ctx, d, d.x + ox, d.y + oy, t);
      return;
    case 'antre':
      return auClub(ctx, ox, oy, t, vie);
    case 'riviere':
      return peniche(ctx, ox, oy, t);
  }
}

/** Les cinq arches des quais. Leur eau commence à la même hauteur. */
const dansUnCanal = (paroi: Paroi, x: number): boolean => paroi.calque.lire(Math.round(x), 126) !== 0 && QUAIS.some((a) => x > a + 3 && x < a + 90);

/** Le néon grésille : il lâche deux fois de suite, puis tient quelques secondes. */
function gresiller(ctx: Ctx, d: Detail, x: number, y: number, t: number): void {
  if (x > VUE_LARGEUR || x + d.dessin.l < 0) return;
  const cycle = modulo(t + d.x * 0.013, 6.5);
  const eteint = (cycle > 0.4 && cycle < 0.52) || (cycle > 0.9 && cycle < 1.25);
  if (eteint) coller(ctx, image(`néon éteint ${d.dessin.l}`, () => eteindre(d.dessin, '#2A0E20', 0.72)), x, y);
}

/** Le cône d'une enceinte, au repos ou poussé par la basse. */
const cone = (r: number): Calque => new Calque(20, 20).ovale(10, 10, 9.5, 9.5, '#0E0812').ovale(10, 10, r, r, r > 7 ? '#6A4E78' : '#4A3A5A').ovale(10, 10, r - 2, r - 2, '#33263F').ovale(10, 10, r * 0.42, r * 0.42, '#8E74A2');

/** La boule tourne, ses reflets courent sur les murs. Pendant le combat, elle tourne toute seule. */
function auClub(ctx: Ctx, ox: number, oy: number, t: number, vie: Vie): void {
  // Deux coups par seconde : le tempo exact du disco-funk, sur la même horloge que lui.
  const r = 7 + Math.round(Math.max(0, 1 - modulo(vie.temps * 2, 1) * 3) * 2);
  for (const [ex, ey] of ENCEINTES_DU_CLUB) for (const [dx, dy] of [[12, 16], [33, 16], [12, 47], [33, 47]] as const) coller(ctx, image(`cône ${r}`, () => cone(r)), ox + ex + dx - 10, oy + ey + dy - 10);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + t * 0.5;
    if (Math.cos(a) < -0.2) continue;
    ctx.globalAlpha = vie.combat ? 0.22 : 0.4;
    rect(ctx, ox + BOULE.x + 50 + Math.sin(a) * 230, oy + 44 + hasard(i, 381) * 96, 4, 3, i % 3 ? '#C0606A' : '#D8A0A0');
  }
  ctx.globalAlpha = 1;
  rect(ctx, ox + BOULE.x, oy + 32, 1, BOULE.y - BOULE.r - 32, '#2B2A33');
  const n = Math.floor(t * 8) % 6;
  coller(ctx, image(`boule ${n}`, () => bouleAFacettes(n)), ox + BOULE.x - BOULE.r, oy + BOULE.y - BOULE.r);
}

/** Une péniche passe au loin. Elle met une minute, elle n'est pas pressée. */
function peniche(ctx: Ctx, ox: number, oy: number, t: number): void {
  const x = 170 - modulo(t * 5 + 60, 420);
  const y = oy + 128 + Math.sin(t * 0.8);
  coller(ctx, image('péniche', () => {
    const c = new Calque(110, 30).forme([[2, 16], [106, 16], [98, 27], [10, 27]], '#5A2450').rect(4, 15, 102, 2, '#C77A92').rect(62, 5, 30, 11, '#7A3A5E').rect(62, 4, 30, 2, '#E8A8A0').rect(96, 0, 2, 16, '#5A2450');
    for (let i = 0; i < 3; i++) c.rect(66 + i * 9, 8, 5, 5, '#FFD9A0');
    // Du linge sur le pont, évidemment.
    c.rect(12, 3, 1, 13, '#5A2450').rect(52, 3, 1, 13, '#5A2450').trait(12, 4, 52, 4, '#C77A92').rect(18, 5, 6, 6, '#E8B8B8').rect(28, 5, 5, 8, '#B87A98').rect(38, 5, 7, 5, '#F0D0C0');
    return c;
  }), ox + x, y);
  for (let i = 0; i < 5; i++) rect(ctx, ox + x + 8 + i * 20 + Math.sin(t * 1.4 + i) * 3, y + 29 + (i % 2), 12, 1, '#FFD8A8');
}
