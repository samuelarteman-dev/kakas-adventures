// Kaka, Kakette et leur radeau, à l'écran : les corps, les bras, les cœurs, la fumée et les bulles. Ils ne décident de rien.
import { Calque } from '../dessins/calque';
import { PALETTE_CACA as P } from '../dessins/caca';
import { COUPLE, dessinerVedette, type Tete } from '../dessins/couple';
import { FOND, RADEAU, radeau } from '../dessins/cuvette';
import { blocDeTexte } from '../dessins/police';
import { TEXTES } from '../textes';
import type { Bulle, Pose, Qui, Signe, Tableau } from '../scenes/vie-du-couple';
import { LISERES } from './animation';
import { coller, image, rect, versToile, type Ctx } from './images';

// Le radeau.

/** De combien le radeau s'enfonce à cet endroit : il flotte, et il penche du côté le plus lourd. */
export type Houle = (x: number) => number;
export function houle(t: number, { kaka, kakette }: Tableau, tremble: number, tire: number): Houle {
  const poids = ((kaka.x + kakette.x) / 2 - 192) / 108;
  const pente = poids * 2.2 + Math.sin(t * 0.9) * 0.5 + Math.sin(tire * 9) * tire * 5;
  const flotte = Math.sin(t * 1.35) * 0.9 + tire * 4;
  return (x) => flotte + ((x - 192) / 108) * pente + Math.sin(t * 1.7 + x * 0.045) * 0.5 + Math.sin(t * 46 + x * 0.5) * 0.8 * tremble;
}
export function dessinerRadeau(ctx: Ctx, creux: Houle): void {
  const toile = image('radeau', radeau);
  const pas = 6;
  for (let x = 0; x < RADEAU.l; x += pas) ctx.drawImage(toile, x, 0, pas, RADEAU.h, FOND.radeau.x + x, Math.round(FOND.radeau.y + creux(FOND.radeau.x + x + pas / 2)), pas, RADEAU.h);
}

// Les corps. Chaque tête déjà dessinée ressert, et les plus anciennes laissent la place.

const TETES = 240;
const tetes = new Map<string, HTMLCanvasElement>();
function toileDe(tete: Tete): HTMLCanvasElement {
  const { noeud, humeur, regard, cligne, tourne = 0, dos, pied, tasse = 0, penche = 0, assis, flaque, noeudDe } = tete;
  const nette: Tete = { noeud, humeur, regard, cligne, tourne: Math.round(tourne), dos, pied, tasse: Math.round(tasse), penche: Math.round(penche), assis, flaque, noeudDe };
  const cle = Object.values(nette).join('|');
  let toile = tetes.get(cle);
  if (toile) tetes.delete(cle);
  else toile = versToile(new Calque(COUPLE.l + 2, COUPLE.h + 2).coller(dessinerVedette(nette), 1, 1).contour(LISERES.ambre));
  tetes.set(cle, toile);
  if (tetes.size > TETES) tetes.delete(tetes.keys().next().value!);
  return toile;
}

type Trace = readonly (readonly [number, number])[];
/** Un bras : une courbe de l'épaule à la main. `creux` : de combien il plie vers le bas. */
function courbe(x1: number, y1: number, x2: number, y2: number, creux: number): Trace {
  const pas = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.5));
  return Array.from({ length: pas + 1 }, (_, i) => { const p = i / pas; return [x1 + (x2 - x1) * p, y1 + (y2 - y1) * p + Math.sin(p * Math.PI) * creux] as const; });
}
/** Les bras de quelqu'un, dessinés depuis ses pieds. `sens` : vers où il les tend. */
function brasDe(pose: Pose, t: number, sens: -1 | 1): Trace[] {
  const penche = (pose.penche ?? 0) * 0.45;
  const bas = pose.tasse ?? 0;
  const [epaule, y] = [20, -17 + bas];
  const g = -epaule + penche, d = epaule + penche;
  const devant = sens * epaule + penche;
  switch (pose.bras) {
    case 'coucou': return [courbe(d, y, d + 11 + Math.sin(t * 15) * 5, y - 24, 3), courbe(g, y, g - 3, y + 7, 2)];
    case 'noeud': { const [nx, ny] = pose.noeudDe ?? [0, 0]; return [courbe(g, y, -12 + nx + penche, -37 + ny + bas, 0), courbe(d, y, 8 + nx + penche, -37 + ny + bas, -2)]; }
    case 'croises': return [courbe(d - 2, y, -6, y + 5, 3), courbe(g + 2, y + 1, 7, y + 7, 3)];
    case 'pousse': return [courbe(devant, y - 2, devant + sens * 12, y - 3, 1), courbe(devant - sens * 3, y + 5, devant + sens * 11, y + 4, 2)];
    case 'moulin': { const a = t * 19; return [courbe(g, y, g - 7 + Math.cos(a) * 8, y - 4 + Math.sin(a) * 12, 0), courbe(d, y, d + 7 - Math.cos(a + 1.6) * 8, y - 4 + Math.sin(a + 1.6) * 12, 0)]; }
    case 'pointe': return [courbe(devant, y, devant + sens * (13 + Math.sin(t * 16) * 2), y - 5, 1)];
    case 'calin': return [courbe(devant - sens * 5, y + 5, devant + sens * 11, y + 6 + Math.sin(t * 2.6), 3)];
    case 'ventre': return [courbe(g, y, -7, y + 7 + Math.sin(t * 24), 4), courbe(d, y, 7, y + 7 - Math.sin(t * 24), 4)];
    case 'front': return [courbe(d, y, 6 + Math.sin(t * 9) * 8, y - 17, -3), courbe(g, y, g - 3, y + 7, 2)];
    default: return [];
  }
}
function tracer(ctx: Ctx, x: number, y: number, trace: Trace, quoi: 'ambre' | 'bras'): void {
  const [hx, hy] = trace.at(-1)!;
  const points = (e: number, main: number, teinte: string, dx = 0): void => {
    for (const [px, py] of trace) rect(ctx, x + px - e / 2 + dx, y + py - e / 2 + dx, e, e, teinte);
    rect(ctx, x + hx - main / 2 + dx, y + hy - main / 2 + 1 + dx, main, main - 2, teinte), rect(ctx, x + hx - main / 2 + 1 + dx, y + hy - main / 2 + dx, main - 2, main, teinte);
  };
  if (quoi === 'ambre') return points(8, 11, LISERES.ambre);
  points(6, 9, P.K), points(4, 7, P.B), points(1, 3, P.L, -1);
}

/** Kaka, Kakette, leurs bras et leurs ombres. */
export function dessinerLeCouple(ctx: Ctx, t: number, tableau: Tableau, creux: Houle): void {
  const sol = (x: number): number => FOND.radeau.y + 1 + Math.round(creux(x));
  const ordre: readonly Qui[] = tableau.devant === 'kaka' ? ['kakette', 'kaka'] : ['kaka', 'kakette'];
  const sensDe = (qui: Qui): -1 | 1 => { const { tourne = 0 } = tableau[qui]; return tourne ? (tourne > 0 ? 1 : -1) : tableau.kaka.x < tableau.kakette.x === (qui === 'kaka') ? 1 : -1; };
  const membres = new Map<Qui, Trace[]>(ordre.map((qui) => [qui, brasDe(tableau[qui], t, sensDe(qui))]));
  const mains = ordre.every((qui) => tableau[qui].bras === 'main');
  for (const qui of ordre) {
    const { x } = tableau[qui];
    ctx.globalAlpha = 0.25;
    rect(ctx, x - 19, sol(x) - 1, 38, 2, '#4A5A8C');
    ctx.globalAlpha = 1;
  }
  for (const qui of ordre) for (const trace of membres.get(qui)!) tracer(ctx, tableau[qui].x, sol(tableau[qui].x) - (tableau[qui].y ?? 0), trace, 'ambre');
  for (const qui of ordre) {
    const pose = tableau[qui];
    const y = sol(pose.x) - (pose.y ?? 0);
    if (pose.jambe) dessinerLaJambe(ctx, pose.x, y, pose.jambe);
    const toile = toileDe({ ...pose, noeud: qui === 'kakette' });
    coller(ctx, toile, pose.x - COUPLE.milieu - 1, y - COUPLE.bas - 1);
    for (const trace of membres.get(qui)!) tracer(ctx, pose.x, y, trace, 'bras');
  }
  if (!mains) return;
  // Main dans la main : deux bras qui se rejoignent au milieu.
  const { kaka, kakette } = tableau;
  const [x1, x2] = [kaka.x + 20 + (kaka.penche ?? 0) * 0.45, kakette.x - 20 + (kakette.penche ?? 0) * 0.45];
  const [y, milieu] = [sol((x1 + x2) / 2) - 17, (x1 + x2) / 2];
  const creuse = 4 + Math.sin(t * 2.7 * 2) * 1.5;
  for (const [x, autre] of [[x1, x2], [x2, x1]] as const) tracer(ctx, 0, y, courbe(x, 0, (x + autre) / 2, creuse, 1), 'bras');
  rect(ctx, milieu - 1, y + creuse - 2, 1, 5, P.K);
}

/** Une jambe tendue vers l'eau, à gauche du radeau. */
function dessinerLaJambe(ctx: Ctx, x: number, y: number, tendue: number): void {
  const trace = courbe(-14, -8, -18 - tendue * 11, -5 + tendue * 13, -4);
  const [px, py] = trace.at(-1)!;
  for (const [e, teinte] of [[8, LISERES.ambre], [6, P.K], [4, P.D]] as const) {
    for (const [tx, ty] of trace) rect(ctx, x + tx - e / 2, y + ty - e / 2, e, e, teinte);
    rect(ctx, x + px - 8 - e / 2 + 2, y + py - e / 2 + 1, 10 + e - 4, e, teinte);
  }
}

// Ce qu'ils ressentent, en petits dessins.

/** Un dessin en lettres, chaque lettre une couleur, entouré d'un trait. */
function motif(cle: string, lignes: readonly string[], teintes: Record<string, string>, trait: string): HTMLCanvasElement {
  return image(`signe ${cle}`, () => {
    const c = new Calque(Math.max(...lignes.map((l) => l.length)) + 2, lignes.length + 2);
    lignes.forEach((ligne, y) => [...ligne].forEach((l, x) => l !== '.' && c.point(x + 1, y + 1, teintes[l]!)));
    return c.contour(trait);
  });
}
const COEURS = [
  ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..'],
  ['.RRR.RRR.', 'RWWRRRRRR', 'RWRRRRRRR', 'RRRRRRRRR', 'RRRRRRRRr', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....'],
] as const;
const ROUGES = { R: '#F0384E', W: '#FFD8DE', r: '#B81830' };
const COLERES = [
  [['....JJ', '...JJ.', '..JJ..', '.JJJJJ', '...JJ.', '..JJ..', '.JJ...', '.J....'], { J: '#FFD84A' }],
  [['.RR..RR.', '..R..R..', 'RR....RR', '........', '........', 'RR....RR', '..R..R..', '.RR..RR.'], { R: '#F0384E' }],
  [['.VVVV..', 'V....V.', 'V.VV..V', 'V.V.V.V', 'V.V...V', '.V.VVV.'], { V: '#8A5AF0' }],
] as const;
const ETOILE = ['...J...', '...J...', 'JJJWJJJ', '.JJJJJ.', '..JJJ..', '.JJ.JJ.', '.J...J.'];
const ZED = [['DDDD', '..D.', '.D..', 'DDDD'], ['DDDDDD', '....D.', '...D..', '..D...', '.D....', 'DDDDDD'], ['DDDDDDDD', 'DDDDDDDD', '.....DD.', '....DD..', '...DD...', '..DD....', 'DDDDDDDD', 'DDDDDDDD']];

/** Un nuage rond de `r` px. */
const nuage = (r: number, clair: string, sombre: string, trait: string): HTMLCanvasElement =>
  image(`nuage ${r} ${clair}`, () => new Calque(r * 2 + 5, r * 2 + 5).ovale(r + 2, r + 2, r, r, sombre).ovale(r + 1.4, r + 1.4, r - 0.6, r - 0.8, clair).contour(trait));
/** Une bouffée : elle grossit, puis s'efface. */
export function bouffee(ctx: Ctx, x: number, y: number, age: number, duree: number, [clair, sombre, trait]: readonly [string, string, string], grosse = 5): void {
  if (age < 0 || age > duree) return;
  const p = age / duree;
  const toile = nuage(Math.max(1, Math.round(1 + (grosse - 1) * Math.min(1, p * 1.8))), clair, sombre, trait);
  ctx.globalAlpha = Math.min(1, (1 - p) * 2);
  coller(ctx, toile, x - toile.width / 2, y - toile.height / 2);
  ctx.globalAlpha = 1;
}
export const FUMEE = ['#C8CCDC', '#9298B0', '#4A4E68'] as const;
const PAPIER = ['#FFFFFF', '#D8E0F0', '#7E97C2'] as const;

export function dessinerLesSignes(ctx: Ctx, tableau: Tableau, creux: Houle): void {
  for (const s of tableau.signes) dessinerUnSigne(ctx, s, FOND.radeau.y + 1 + creux(s.x) - s.y);
}
function dessinerUnSigne(ctx: Ctx, { quoi, x, age, sens = 1 }: Signe, y: number): void {
  const centrer = (toile: HTMLCanvasElement, cx: number, cy: number): void => coller(ctx, toile, cx - toile.width / 2, cy - toile.height / 2);
  switch (quoi) {
    case 'coeur': {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.9 - age) * 2.5));
      centrer(motif(`coeur ${age < 0.14 ? 0 : 1}`, COEURS[age < 0.14 ? 0 : 1], ROUGES, '#5A0A1A'), x + Math.sin(age * 4) * 3, y - age * 11);
      break;
    }
    case 'colere': {
      const [lignes, teintes] = COLERES[Math.abs(Math.round(x)) % 3]!;
      centrer(motif(`colere ${Math.abs(Math.round(x)) % 3}`, lignes, teintes as Record<string, string>, '#2A1206'), x + Math.sin(age * 50), y - Math.min(1, age * 8) * 4);
      break;
    }
    case 'poussiere': for (let i = 0; i < 3; i++) bouffee(ctx, x + sens * (age * (18 + i * 14)) + i * sens * 3, y - 3 - i * 2 - age * 8, age - i * 0.05, 0.42, PAPIER, 4); break;
    case 'vitesse': for (let i = 0; i < 3; i++) { const l = 6 + ((Math.floor(age * 14) + i * 5) % 4) * 3; rect(ctx, sens < 0 ? x - l - (i % 2) * 4 : x + (i % 2) * 4, y + i * 8, l, 1, '#6A82B4'); } break;
    case 'sueur': for (let i = 0; i < 3; i++) {
      const [a, cote] = [age % 0.9, i - 1];
      const [gx, gy] = [x + cote * (12 + a * 24) + 2, y - 2 - Math.abs(cote ? 0 : 5) - a * 26 + a * a * 46];
      ctx.globalAlpha = Math.max(0, Math.min(1, (0.9 - a) * 5));
      rect(ctx, gx - 2, gy, 4, 4, '#1E5A9A'), rect(ctx, gx - 1, gy - 2, 2, 7, '#1E5A9A'), rect(ctx, gx - 1, gy, 2, 4, '#7CD0FF'), rect(ctx, gx - 1, gy + 1, 1, 1, '#FFFFFF');
    } break;
    case 'fumee': bouffee(ctx, x + Math.sin(age * 6 + x) * 3, y - age * 26, age, 1.1, FUMEE, 5); break;
    case 'dodo': {
      const n = Math.min(2, Math.floor(age / 0.45));
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.5 - age) * 3));
      centrer(motif(`dodo ${n}`, ZED[n]!, { D: '#FFFFFF' }, '#3A4A8C'), x + sens * age * 15 + Math.sin(age * 5) * 2, y - age * 12);
      break;
    }
    case 'eclat': {
      const r = Math.round(Math.sin(Math.min(1, age / 0.7) * Math.PI) * 6);
      rect(ctx, x - r, y, r * 2 + 1, 1, '#FFF3A8'), rect(ctx, x, y - r, 1, r * 2 + 1, '#FFF3A8');
      if (r > 1) rect(ctx, x - 1, y - 1, 3, 3, '#FFFFFF');
      break;
    }
    case 'vapeur': for (let i = 0; i < 3; i++) bouffee(ctx, x + sens * (age * 16 + i * 4), y - i * 2 - age * 5, age - i * 0.1, 0.6, PAPIER, 3); break;
    case 'etoiles': for (let i = 0; i < 4; i++) { const a = age * 5 + (i * Math.PI) / 2; centrer(motif('etoile', ETOILE, { J: '#FFD84A', W: '#FFF8D0' }, '#5A3206'), x + Math.cos(a) * 22, y + Math.sin(a) * 5); }
  }
  ctx.globalAlpha = 1;
}

// Les bulles : à côté de la tête, jamais sur le logo ni sur les boutons.

const PAROLES = { chatouille: TEXTES.bulles.chatouille, colle: TEXTES.bulles.colle, noeud: TEXTES.bulles.noeud, mains: TEXTES.bulles.mains, occupe: TEXTES.bulles.occupe } as const;
function bulle(texte: string, crie: boolean, versGauche: boolean): HTMLCanvasElement {
  return image(`bulle ${texte} ${versGauche}`, () => {
    // Une phrase par ligne, tant qu'elle tient.
    const mots = blocDeTexte(texte.replace(/([.!?]) (?=\p{Lu})/gu, '$1\n'), 78, crie ? '#C01828' : '#2A1206');
    const [l, h] = [mots.l + 10, mots.h + 7];
    const c = new Calque(l + 12, h + 6);
    const x0 = versGauche ? 9 : 2;
    c.rect(x0 + 1, 2, l - 2, h, '#FFFFFF').rect(x0, 3, l, h - 2, '#FFFFFF');
    // Un cri a des pointes.
    if (crie) for (let i = 0; i < 5; i++) { const x = x0 + 4 + (i * (l - 8)) / 4; c.forme([[x - 4, 4], [x, 1], [x + 4, 4]], '#FFFFFF').forme([[x - 4, h], [x + 1, h + 3], [x + 4, h]], '#FFFFFF'); }
    const pointe = Math.round(h * 0.6);
    if (versGauche) c.forme([[x0 + 1, pointe - 3], [2, pointe + 5], [x0 + 1, pointe + 4]], '#FFFFFF'); else c.forme([[x0 + l - 2, pointe - 3], [x0 + l + 6, pointe + 5], [x0 + l - 2, pointe + 4]], '#FFFFFF');
    c.coller(mots, x0 + 5, 6);
    return c.contour('#2A1206');
  });
}
export function dessinerLesBulles(ctx: Ctx, bulles: readonly (Bulle & { reste: number })[], { kaka, kakette }: Tableau): void {
  for (const { qui, texte, reste } of bulles) {
    const [moi, autre] = qui === 'kaka' ? [kaka, kakette] : [kakette, kaka];
    const aDroite = autre.x < moi.x;
    const toile = bulle(PAROLES[texte], texte === 'occupe', aDroite);
    const secoue = texte === 'occupe' ? Math.round(Math.sin(reste * 40)) : 0;
    const x = Math.max(2, Math.min(384 - toile.width - 2, aDroite ? moi.x + 24 : moi.x - 24 - toile.width));
    coller(ctx, toile, Math.round(x), Math.round(FOND.radeau.y - 22 - toile.height / 2 - (reste < 0.1 ? 0 : 1) + secoue));
  }
}
