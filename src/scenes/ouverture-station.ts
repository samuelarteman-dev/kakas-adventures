// L'ouverture du niveau 2 : ils se préparent à tomber, et ne tombent pas. Une valse, un cœur, puis l'aspiration.
import { clignement, collerCaca } from '../affichage/animation';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { collerHublot } from '../affichage/vie-station';
import type { OptionsCaca } from '../dessins/caca';
import { hasard } from '../dessins/calque';
import { levreDuConduit, TOILETTES, toilettesDeLaStation } from '../dessins/espace';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { OUVERTURE_STATION as O } from './deroule';
import { coeur } from './fins';
import { arrondiRose } from './ouverture';
import { bras, doux, entre, grosPlan, part, rideau, tourne } from './outils';

const [CX, CY, CRX, CRY] = TOILETTES.conduit;
/** Milieu du couple, à hauteur des pieds, quand il flotte. */
const COUPLE = { x: 176, y: 128 };
/** Là où Kaka tient la sangle : le milieu de son corps. */
const TENU = { x: 284, y: 98 };

export function dessinerOuvertureStation(ctx: Ctx, t: number): void {
  const souffle = part(t, O.aspire, O.aspire + 0.5) * (1 - part(t, O.lache + 0.9, O.duree));
  const fond = image('toilettes de la station', toilettesDeLaStation);
  coller(ctx, fond, 0, 0);
  ctx.save();
  if (souffle > 0) ctx.translate(Math.round(Math.sin(t * 61) * souffle), 0), coller(ctx, fond, 0, 0);
  const [hx, hy, r] = TOILETTES.hublot;
  collerHublot(ctx, hx, hy, r, t * 6);
  dessinerPapier(ctx, t, souffle);
  dessinerSangle(ctx, t, souffle);

  // Tout ce qui entre dans le conduit disparaît derrière sa lèvre.
  if (t > O.couple && t < O.lachent) dessinerValse(ctx, t);
  if (t >= O.lachent && t < O.disparue) avale(ctx, part(t, O.lachent, O.disparue), departKakette(), { categorie: 'gros', noeud: true, yeux: 'ouverts' }, 5);
  if (t >= O.lachent) dessinerKakaSeul(ctx, t);
  coller(ctx, image('lèvre du conduit', levreDuConduit), CX, 0);
  if (souffle > 0) dessinerAir(ctx, t, souffle);

  // Un arrondi rose, cadré de très près. Rien de plus.
  const entree = doux(part(t, O.rose, O.rose + 0.9)) - doux(part(t, O.pret + 0.3, O.etonnes + 0.2));
  if (entree > 0) coller(ctx, image('arrondi rose', arrondiRose), 0, -118 + 74 * entree + Math.sin(part(t, O.couple - 0.4, O.couple) * Math.PI) * 5);
  ctx.restore();

  if (t > O.etonnes + 0.3 && t < O.valse) grosPlan(ctx, COUPLE.x, COUPLE.y - 14);
  if (t > O.regard && t < O.lache - 0.12) grosPlan(ctx, 296, 104);
  rideau(ctx, t < 6 ? 192 : CX, t < 6 ? 108 : CY, Math.min(part(t, 0, 0.5) * 1.2, 1 - part(t, O.duree - 0.5, O.duree)));
}

const glisse = (t: number): number => doux(part(t, O.glisse, O.lachent));
/** Leur écart grandit quand leurs mains glissent, et l'aspiration les tire tous les deux vers la droite. */
function places(t: number): readonly [kaka: number, kakette: number, pieds: number] {
  const tire = doux(part(t, O.aspire, O.lachent)) * 26;
  return [COUPLE.x - 13.5 + tire - glisse(t) * 6, COUPLE.x + 13.5 + tire + glisse(t) * 24, COUPLE.y];
}
const departKakette = (): readonly [number, number] => [places(O.lachent)[1], COUPLE.y - 12];

function dessinerValse(ctx: Ctx, t: number): void {
  const [x1, x2, pieds] = places(t);
  // Ils sortent de l'arrondi, freinent, et s'arrêtent en l'air.
  const arrive = doux(part(t, O.couple, O.pret + 0.3));
  const flotte = Math.sin(t * 1.7) * 2.5 * part(t, O.etonnes, O.valse);
  const y = entre(66, pieds, arrive) + flotte;
  const prets = t > O.pret && t < O.etonnes;
  const danse = part(t, O.valse, O.aspire);
  // Un tour complet, lent au départ, lent à l'arrivée, avec le balancement des trois temps.
  const angle = doux(danse) * Math.PI * 2 + Math.sin(danse * Math.PI * 6) * 0.09 * Math.sin(danse * Math.PI);
  const seRegardent = t > O.etonnes + 0.25;
  const reveurs = (t > O.coeur && t < O.aspire) || prets;
  const yeux = reveurs || (t > O.etonnes && clignement(t, 0.4)) ? 'fermes' : 'ouverts';
  const milieu = (x1 + x2) / 2 + Math.sin(danse * Math.PI * 2) * 14;
  const demi = (x2 - x1) / 2;
  tourne(ctx, milieu, y - 11, angle, () => {
    const creux = 3 * (1 - glisse(t));
    bras(ctx, milieu - demi + 8, y - 8, milieu + demi - 10, y - 8, creux);
    // Prêts à tomber, ils se tassent. Surpris, ils se redressent.
    const pose = prets ? 'ecrase' : t > O.etonnes && t < O.etonnes + 0.35 ? 'etire' : 'normal';
    collerCaca(ctx, { categorie: 'gros', yeux, pose }, milieu - demi, y);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, pose }, milieu + demi, y, seRegardent);
  });
  coeur(ctx, milieu, y - 38, part(t, O.coeur, O.coeur + 1.2), true);
}

/** Happé par le conduit : il tourne, rapetisse, et passe derrière la lèvre. */
function avale(ctx: Ctx, p: number, [x, y]: readonly [number, number], options: OptionsCaca, tours: number, depart = 0): void {
  if (p >= 1) return;
  const [px, py] = [entre(x, CX + 6, p * p), entre(y, CY, doux(p))];
  ctx.save();
  ctx.beginPath();
  ctx.rect(-20, 0, CX + 20, VUE_HAUTEUR);
  ctx.ellipse(CX, CY, CRX, CRY, 0, 0, Math.PI * 2);
  ctx.clip();
  tourne(ctx, px, py, depart + p * p * tours, () => collerCaca(ctx, options, px, py + 12), 1 - 0.45 * p * p);
  ctx.restore();
}

function dessinerKakaSeul(ctx: Ctx, t: number): void {
  if (t > O.lache) return avale(ctx, part(t, O.lache, O.lache + 0.8), [TENU.x, TENU.y], { categorie: 'gros', yeux: 'ouverts' }, 1.2, -Math.PI / 2);
  // Il file vers la droite, attrape la sangle au passage, et se retrouve à l'horizontale, les pieds vers le conduit.
  const p = doux(part(t, O.lachent, O.disparue - 0.15));
  const tient = part(t, O.disparue - 0.2, O.disparue);
  const [x, y] = [entre(places(O.lachent)[0], TENU.x, p), entre(COUPLE.y - 12, TENU.y, p) + Math.sin(t * 13) * 1.3 * tient];
  const [sx, sy] = boutDeSangle(t, 1);
  if (tient > 0) bras(ctx, x - 9, y - 4, sx, sy), bras(ctx, x - 9, y + 4, sx, sy + 3);
  const yeux = t > O.regard ? (t > O.regard + 0.55 && t < O.regard + 0.7 ? 'fermes' : 'pieds') : 'ouverts';
  tourne(ctx, x, y, (-Math.PI / 2) * p + Math.sin(t * 11) * 0.05 * tient, () => collerCaca(ctx, { categorie: 'gros', yeux, pose: tient > 0 ? 'etire' : 'normal' }, x, y + 12));
}

const boutDeSangle = (t: number, souffle: number): readonly [number, number] => [entre(TOILETTES.sangle[0] + Math.sin(t * 1.3) * 3, 266, souffle), entre(92, 90 + Math.sin(t * 13) * 1.3, souffle)];

function dessinerSangle(ctx: Ctx, t: number, souffle: number): void {
  const [ax, ay] = TOILETTES.sangle;
  const [bx, by] = boutDeSangle(t, souffle);
  rect(ctx, ax - 6, ay - 1, 13, 5, '#4E6E86');
  rect(ctx, ax - 5, ay, 11, 2, '#FFFFFF');
  for (const [dx, teinte] of [[-2, '#C25A1A'], [0, '#F08A2A'], [2, '#C25A1A']] as const) {
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      rect(ctx, entre(ax, bx, p) + dx * (1 - 0.4 * Math.sin(p * Math.PI)), entre(ay + 4, by, p) + Math.sin(p * Math.PI) * 4 * souffle * Math.sin(t * 17), 2, 3, teinte);
    }
  }
  // La poignée.
  rect(ctx, bx - 5, by - 1, 11, 7, '#4E6E86');
  rect(ctx, bx - 4, by, 9, 2, '#A9D3EC');
}

/** Le rouleau, d'abord sage. Puis tout le papier part au conduit, en ruban et en feuilles. */
function dessinerPapier(ctx: Ctx, t: number, souffle: number): void {
  const [x, y] = TOILETTES.rouleau;
  const reste = 11 - 5 * part(t, O.aspire, O.duree);
  rect(ctx, x - reste, y - reste + 2, 2 * reste, 2 * reste - 4, '#FFFFFF');
  rect(ctx, x - reste + 2, y - reste, 2 * reste - 4, 2 * reste, '#FFFFFF');
  rect(ctx, x - reste, y + reste - 4, 2 * reste, 1, '#D8D0BC');
  const a = t * 20 * souffle;
  rect(ctx, x - 3, y - 3, 6, 6, '#C9B48A');
  rect(ctx, x - 1 + Math.cos(a) * 5, y - 1 + Math.sin(a) * 5, 2, 2, '#D8D0BC');
  if (souffle <= 0) {
    for (let i = 0; i < 16; i++) rect(ctx, x + reste - 8 + Math.sin(t * 1.4 + i * 0.3) * i * 0.12, y + 4 + i, 8, 1, i % 6 === 5 ? '#E2DBC8' : '#FFFFFF');
    return;
  }
  const deroule = part(t, O.aspire, O.aspire + 0.6);
  for (let i = 0; i < 60 * deroule; i++) {
    const p = i / 60;
    const [px, py] = [entre(x + 6, CX, p), entre(y + 6, CY - 6, p * p) + Math.sin(p * 11 - t * 22) * 7 * Math.sin(p * Math.PI)];
    rect(ctx, px, py + 1, 2, 8 - 3 * p, '#93A9B6');
    rect(ctx, px, py, 2, 8 - 3 * p, Math.floor(p * 24 - t * 12) % 5 === 0 ? '#D8D0BC' : '#FFFFFF');
  }
  for (let i = 0; i < 16; i++) {
    const p = (hasard(i, 931) + (t - O.aspire) * (0.7 + hasard(i, 932) * 0.6)) % 1;
    const [px, py] = [entre(hasard(i, 933) * 250, CX, p * p), entre(30 + hasard(i, 934) * 150, CY, doux(p))];
    const l = 2 + Math.abs(Math.sin(t * 9 + i)) * 6 * (1 - p * 0.6);
    // Un filet d'ombre : du papier blanc sur un mur crème, ça se perd.
    rect(ctx, px - 1, py, l + 2, 6 * (1 - p * 0.5) + 1, '#93A9B6');
    rect(ctx, px, py, l, 6 * (1 - p * 0.5), i % 3 ? '#FFFFFF' : '#EFE8D8');
  }
}

function dessinerAir(ctx: Ctx, t: number, force: number): void {
  for (let i = 0; i < 26 * force; i++) {
    const p = (hasard(i, 941) + t * (1.2 + hasard(i, 942))) % 1;
    const [x, y] = [entre(-20 + hasard(i, 943) * 200, CX - 6, p), entre(20 + hasard(i, 944) * 176, CY + (hasard(i, 945) - 0.5) * 50, p * p)];
    ctx.globalAlpha = 0.7;
    rect(ctx, x, y, Math.min(VUE_LARGEUR, 8 + p * 12), 1, '#8FB6CC');
  }
  ctx.globalAlpha = 1;
}
