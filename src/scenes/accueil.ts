// L'écran titre de tout le jeu : le fond d'une cuvette, le logo en feu, et Kaka et Kakette sur leur radeau de papier. Ici, on peint.
// Ce qui s'y passe est décidé dans vie-du-titre.ts et vie-du-couple.ts.
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { bouffee, dessinerLeCouple, dessinerLesBulles, dessinerLesSignes, dessinerRadeau, FUMEE, houle } from '../affichage/vie-de-la-cuvette';
import { Calque, couleur, hasard } from '../dessins/calque';
import { bateau, blocParfume, canard, DANSE, eau, flammes, FOND, papierQuiPend, poisson, porcelaine, TROUS } from '../dessins/cuvette';
import type { NomPaire } from '../dessins/fesses';
import { fessesGeantes, GEANTES } from '../dessins/fesses-geantes';
import { logo, logoEclaire, TAILLE_LOGO } from '../dessins/logo';
import { blocDeTexte } from '../dessins/police';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES } from '../textes';
import { TOURBILLON } from './deroule';
import { doux, entre, part } from './mouvement';
import { PASSAGES, RONDS, type Tableau } from './vie-du-couple';
import { REFLET, type VieDuTitre } from './vie-du-titre';

export { FOND } from '../dessins/cuvette';

const flamme = (n: number): HTMLCanvasElement => image(`flammes ${n}`, () => flammes(n, logo()));
const paire = (nom: NomPaire, rouge: boolean): HTMLCanvasElement => paires.get(`${nom} ${rouge}`) ?? peindreLaPaire(nom, rouge);
/** Seulement la paire du moment et la suivante : les autres ne prennent pas de mémoire. */
const paires = new Map<string, HTMLCanvasElement>();
function peindreLaPaire(nom: NomPaire, rouge: boolean): HTMLCanvasElement {
  const c = fessesGeantes(nom, rouge);
  const toile = Object.assign(document.createElement('canvas'), { width: c.l, height: c.h });
  toile.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(c.pixels.buffer), c.l, c.h), 0, 0);
  paires.set(`${nom} ${rouge}`, toile);
  while (paires.size > 4) paires.delete(paires.keys().next().value!);
  return toile;
}

/** Peint d'avance ce qui va servir, une image à la fois. Faux quand tout est prêt. */
export function preparerAccueil({ couple }: VieDuTitre): boolean {
  const nom = couple.prochaines;
  for (const rouge of [false, true]) if (!paires.has(`${nom} ${rouge}`)) return peindreLaPaire(nom, rouge), true;
  return false;
}
/** Le logo et toutes ses flammes, avant la première image : la danse ne bute jamais. */
export function allumerLeLogo(): void {
  for (let n = 0; n < DANSE.images; n++) flamme(n);
}

/** Tout l'écran titre. `tire` : de 0 à 1, la chasse est tirée. */
export function dessinerAccueil(ctx: Ctx, vie: VieDuTitre, tire = 0): void {
  const { temps: t, couple, confort } = vie;
  const { nuit, passage } = couple;
  const tremble = confort.calme ? 0 : passage?.moment === 'alerte' ? part(passage.age, 0, 0.4) : nuit * 0.5;
  const tableau = tire ? emporter(couple.tableau(), t, tire) : couple.tableau();
  const creux = houle(t, tableau, tremble, tire);

  coller(ctx, image('porcelaine', porcelaine), 0, 0);
  lesParois(ctx, t);
  leauEtSesHabitants(ctx, vie, tremble, tire);
  dessinerRadeau(ctx, creux);
  if (nuit > 0) faireNuit(ctx, nuit, couple.basDesFesses(), passage?.moment === 'alerte' ? part(passage.age, 0.1, 1) : nuit);
  lesFesses(ctx, vie);

  // Le logo et son feu restent devant les fesses, quoi qu'il arrive.
  laLueur(ctx, t, nuit, confort.calme);
  coller(ctx, flamme(confort.calme ? 0 : Math.floor(t * DANSE.parSeconde) % DANSE.images), FOND.flammes.x, 0);
  leLogo(ctx, vie);
  laFumee(ctx, vie);
  dessinerLeCouple(ctx, t, tableau, creux);
  dessinerLesSignes(ctx, tableau, creux);
  // Un cœur qui monte passe derrière les mots : on lit toujours la phrase.
  coller(ctx, image('sous-titre', sousTitre), Math.round((VUE_LARGEUR - image('sous-titre', sousTitre).width) / 2), FOND.phrase - 2);
  laGoutte(ctx, vie);
  if (!tire) dessinerLesBulles(ctx, couple.bulles, tableau);
}

/** Lisible sur la porcelaine, dans la pénombre et sur du rose : des lettres claires, et deux traits sombres autour. */
function sousTitre(): Calque {
  const mots = blocDeTexte(TEXTES.phraseGenerale, 300, '#FFF6DC');
  return new Calque(mots.l + 4, mots.h + 3).coller(mots, 2, 1).contour('#3B1406').contour('#3B1406');
}

/** La chasse part : ils sont emportés vers le milieu, et ils le savent. */
function emporter(avant: Tableau, t: number, tire: number): Tableau {
  const tourne = (x: number, signe: number) => ({ x: entre(x, 192 + signe * 15 + Math.sin(t * 13) * 7 * tire, doux(Math.min(1, tire * 1.5))), humeur: 'terrorise' as const, regard: [0, 1] as const, bras: 'moulin' as const, penche: Math.sin(t * 15 + signe) * 7 * tire, y: Math.abs(Math.sin(t * 19 + signe)) * 4 * tire });
  return { kaka: tourne(avant.kaka.x, -1), kakette: tourne(avant.kakette.x, 1), signes: [], devant: 'kaka' };
}

/** Ce qui bouge sur les parois : le papier qui pend, le bloc parfumé, les filets d'eau des trous, et la lumière de l'eau. */
function lesParois(ctx: Ctx, t: number): void {
  const papier = image('papier qui pend', papierQuiPend);
  // Il pend d'en haut : chaque rangée se balance un peu plus que celle du dessus.
  for (let y = 0; y < papier.height; y += 2) ctx.drawImage(papier, 0, y, papier.width, 2, caler(13 + Math.sin(t * 1.1 - y * 0.045) * (y / papier.height) ** 1.4 * 3.4), y, papier.width, 2);
  const bloc = image('bloc parfumé', blocParfume);
  coller(ctx, bloc, 352 + Math.sin(t * 1.4) * 1.2, 27);
  // Une petite fleur d'odeur s'échappe du bloc.
  for (let i = 0; i < 3; i++) {
    const a = (t * 0.34 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(a * Math.PI) * 0.8;
    rect(ctx, 362 + Math.sin(t * 2 + i * 2.1) * 5, 62 + a * 30, 2, 2, ['#5AE0C0', '#9AF0D8', '#FFFFFF'][i]!);
  }
  ctx.globalAlpha = 1;
  // Il reste toujours un filet de la dernière chasse.
  for (const [i, { x, y }] of TROUS.entries()) {
    const p = (t * (0.22 + hasard(i, 901) * 0.1) + hasard(i, 902)) % 1;
    if (i === 1) continue;
    const bas = entre(y + 3, FOND.eau, p ** 2);
    ctx.globalAlpha = 0.5;
    rect(ctx, x + 2, y + 3, 1, Math.min(26, (bas - y) * 0.5), '#BFE0F8');
    ctx.globalAlpha = 1;
    rect(ctx, x + 2, bas - 3, 1, 3, '#5AB0E8'), rect(ctx, x + 2, bas - 1, 1, 1, '#FFFFFF');
  }
  // L'eau renvoie la lumière : des vaguelettes claires dansent en bas de la porcelaine.
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 16; i++) {
    const y = 128 + (i % 5) * 7 + Math.sin(t * 0.8 + i) * 2;
    const x = ((hasard(i, 911) * 420 + Math.sin(t * 0.6 + i * 1.7) * 12) % 420) - 18;
    const l = 10 + Math.sin(t * 1.5 + i * 2.3) * 8;
    if (l > 3) rect(ctx, x, y, l, 1, '#FFFFFF'), rect(ctx, x + l * 0.6, y + 1, l * 0.5, 1, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
}

function leauEtSesHabitants(ctx: Ctx, vie: VieDuTitre, tremble: number, tire: number): void {
  const { temps: t, couple } = vie;
  const { eau: haut, siphon } = FOND;
  const vague = (x: number): number => Math.sin(x * 0.07 + t * 1.9) * 1.1 + Math.sin(x * 0.031 - t * 1.2) * 0.9 + Math.sin(x * 0.9 + t * 55) * 1.3 * tremble + (tire ? Math.min(0, -Math.abs(x - siphon.x) * 0.06 + 6) * -tire * 0.5 : 0);
  // Le bateau et le canard, derrière la ligne d'eau. Quand ça sent mauvais, le canard plonge.
  const peur = couple.passage && couple.passage.moment !== 'fuite' ? part(couple.nuit, 0.2, 0.9) : couple.nuit;
  const derive = Math.sin(t * 0.22) * 5;
  coller(ctx, image('bateau', bateau), 17 + derive, haut - 20 + vague(36) + Math.sin(t * 1.5) * 0.6);
  coller(ctx, image('canard', canard), 338 + Math.sin(t * 0.31 + 1) * 7, haut - 15 + vague(350) + peur * 24, Math.cos(t * 0.31 + 1) < 0);
  ctx.drawImage(image('eau', eau), 0, haut);
  // Le poisson rouge fait ses longueurs, et s'arrête parfois pour regarder.
  const tour = (t * 0.045 + 0.72) % 2;
  const [aller, p] = [tour < 1, tour % 1];
  const nage = doux(Math.min(1, p * 2.2)) * 0.5 + doux(Math.max(0, (p - 0.55) / 0.45)) * 0.5;
  const fx = entre(-24, 400, aller ? nage : 1 - nage);
  coller(ctx, image(`poisson ${Math.floor(t * 6) % 2}`, () => poisson(Math.floor(t * 6) % 2)), fx, haut + 11 + Math.sin(t * 1.7) * 2, !aller);
  for (let i = 0; i < 3; i++) { const a = (t * 0.7 + i * 0.33) % 1; if (a < 0.7) rect(ctx, fx + (aller ? 19 : 0) + i, haut + 12 - a * 11, 2, 2, '#BFEFFF'); }
  // Le siphon respire.
  for (let i = 0; i < 6; i++) {
    const a = (t * (0.3 + hasard(i, 921) * 0.2) + hasard(i, 922)) % 1;
    const [x, y] = [siphon.x - 60 + hasard(i, 923) * 120 + Math.sin(t * 3 + i) * 2, VUE_HAUTEUR - a * (VUE_HAUTEUR - haut - 10)];
    rect(ctx, x, y, 2, 2, '#7CCBEC'), rect(ctx, x, y, 1, 1, '#FFFFFF');
  }
  // Le feu se reflète dans l'eau.
  for (let i = 0; i < 30; i++) {
    const y = haut + 5 + i * 1.5;
    const large = 128 - i * 2.4;
    const force = Math.sin(t * (2 + hasard(i, 931) * 2) + i * 1.9);
    if (force < -0.1) continue;
    ctx.globalAlpha = 0.16 + force * 0.24 + couple.nuit * 0.15;
    const x = 192 + (hasard(i, 932) - 0.5) * 2 * large;
    rect(ctx, x - 7 - force * 6, y, 14 + force * 12, 1, i % 3 ? '#FFB04A' : '#FFE27A');
  }
  ctx.globalAlpha = 1;
  // La surface.
  for (let x = 0; x < VUE_LARGEUR; x += 3) {
    const y = haut + vague(x);
    rect(ctx, x, y - 1, 3, 1, '#F4FCFF'), rect(ctx, x, y, 3, 2, '#8CDCF0');
    if (Math.sin(x * 0.11 - t * 1.4) > 0.5) rect(ctx, x, y + 3, 3, 1, '#A8E8F8');
  }
  if (tire) tournoyer(ctx, t, tire);
}

/** L'eau commence à tourner autour du siphon. */
function tournoyer(ctx: Ctx, t: number, tire: number): void {
  const { x, y } = FOND.siphon;
  for (let r = 10; r < 210; r += 11) for (let k = 0; k < 3; k++) {
    const depart = k * 2.094 + r * 0.035 - t * (9 - r * 0.02);
    ctx.globalAlpha = tire * (0.85 - r / 300);
    for (let a = 0; a < 1.3; a += 3.2 / r) {
      const [px, py] = [x + Math.cos(depart + a) * r, y + 14 + Math.sin(depart + a) * r * 0.26];
      if (py > FOND.eau + 1) rect(ctx, px, py, 4, a < 0.9 ? 1 : 2, k ? '#BFF0FF' : '#FFFFFF');
    }
  }
  ctx.globalAlpha = 1;
}

/** La lumière de la salle de bains est bouchée : tout bleuit, et l'ombre gagne le radeau depuis les bords. */
function faireNuit(ctx: Ctx, nuit: number, bas: number, ombre: number): void {
  ctx.globalAlpha = nuit * 0.48;
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#101C50');
  const toile = image('ombre des fesses', ombreGeante);
  ctx.globalAlpha = nuit * 0.75;
  // L'ombre s'élargit sur l'eau et sur le papier, puis suit les fesses.
  const l = toile.width * (0.35 + 0.65 * doux(ombre));
  ctx.drawImage(toile, 192 - l / 2, entre(150, 140, part(bas, 0, 120)), l, toile.height);
  ctx.globalAlpha = 1;
}
function ombreGeante(): Calque {
  const c = new Calque(360, 54);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const d = Math.min(...[100, 260].map((cx) => ((x - cx) / 100) ** 2 + ((y - 27) / 27) ** 2));
    if (d < 1 && (d < 0.72 || (x + y) % 2)) c.point(x, y, couleur('#0A1238', d < 0.5 ? 0.44 : 0.3));
  }
  return c;
}

/** Les deux moitiés bougent séparément : elles cherchent leur place. */
function lesFesses(ctx: Ctx, { couple }: VieDuTitre): void {
  const bas = couple.basDesFesses();
  const { passage } = couple;
  if (!passage || bas < 0) return;
  const { dx, cote } = couple.dandinement();
  const demi = GEANTES.l / 2;
  const poser = (toile: HTMLCanvasElement): void => {
    for (const k of [0, 1] as const) ctx.drawImage(toile, k * demi, 0, demi, GEANTES.h, caler(192 - demi + k * demi + dx), caler(bas - GEANTES.bas + (k ? -cote : cote)), demi, GEANTES.h);
  };
  const rouge = couple.rougeur();
  if (rouge < 1) poser(paire(passage.nom, false));
  if (rouge > 0) ctx.globalAlpha = rouge, poser(paire(passage.nom, true)), (ctx.globalAlpha = 1);
  // Pincée : un petit éclat là où ça fait mal.
  if (passage.pince && passage.age < 0.25) for (let i = 0; i < 6; i++) { const a = i * 1.05; rect(ctx, 192 + RONDS.ecart * 0.5 + Math.cos(a) * (6 + passage.age * 60), bas - 14 + Math.sin(a) * (6 + passage.age * 60), 3, 3, i % 2 ? '#FFE05A' : '#FFFFFF'); }
}

/** Le feu éclaire la porcelaine juste sous le logo. */
function laLueur(ctx: Ctx, t: number, nuit: number, calme: boolean): void {
  ctx.globalAlpha = 0.5 + nuit * 0.4 + (calme ? 0 : 0.06 * Math.sin(t * 5) + 0.05 * Math.sin(t * 8.3));
  coller(ctx, image('lueur du feu', () => {
    const c = new Calque(320, 34);
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
      const d = ((x - 160) / 160) ** 2 + (y / 34) ** 2;
      if (d < 1 && (d < 0.35 || (d < 0.7 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0))) c.point(x, y, couleur('#FFB45A', 0.5 * (1 - d * 0.6)));
    }
    return c;
  }), 32, 92);
  ctx.globalAlpha = 1;
}

/** Les lettres, et le reflet qui glisse dessus en biais. */
function leLogo(ctx: Ctx, { reflet }: VieDuTitre): void {
  const { x, y } = FOND.logo;
  coller(ctx, image('logo', logo), x, y);
  if (reflet === undefined) return;
  const clair = image('logo éclairé', logoEclaire);
  const { l, h } = TAILLE_LOGO;
  const avance = entre(-20, l + h * 0.5 + 20, doux(reflet / REFLET.duree));
  for (let j = 0; j < h; j++) for (const [decale, large] of [[0, 13], [18, 4]] as const) {
    const a = Math.max(0, Math.round(avance - j * 0.5 - decale - large));
    const b = Math.min(l, Math.round(avance - j * 0.5 - decale));
    if (b > a) ctx.drawImage(clair, a, j, b - a, 1, x + a, y + j, b - a, 1);
  }
}

/** Ça roussit : de la fumée monte d'où les fesses ont touché le feu. */
function laFumee(ctx: Ctx, { couple }: VieDuTitre): void {
  const p = couple.passage;
  if (!p || p.pince || (p.moment !== 'brulure' && p.moment !== 'fuite')) return;
  const age = p.age + (p.moment === 'fuite' ? PASSAGES.brulure : 0);
  // Huit foyers le long des deux ronds, et de chacun montent trois volutes de plus en plus petites : des panaches, pas un collier de perles.
  for (let i = 0; i < 24; i++) {
    const [foyer, rang] = [i % 8, Math.floor(i / 8)];
    const ne = 0.06 + hasard(foyer, 941) * 0.3 + rang * 0.14;
    const x = 78 + foyer * 32.5 + (hasard(foyer, 942) - 0.5) * 20 + (hasard(i, 943) - 0.5) * 9 + Math.sin(age * 4 + foyer * 2) * (2 + rang * 2);
    bouffee(ctx, x, 108 + (hasard(foyer, 944) - 0.5) * 12 - Math.max(0, age - ne) * (30 + hasard(i, 945) * 22), age - ne, 0.7 + hasard(i, 946) * 0.35, FUMEE, 7 - rang * 2);
  }
}

const GOUTTES = [['.KKK.', 'KBBBK', '.KKK.'], ['..K..', '.KBK.', 'KLBBK', 'KBBBK', '.KKK.'], ['...K...', '..KBK..', '..KBK..', '.KLBBK.', 'KLWBBBK', 'KBLBBDK', 'KBBBDDK', '.KBDDK.', '..KKK..']];
const TEINTES_GOUTTE: Record<string, string> = { K: '#3B1F0E', B: '#8A4B20', L: '#D08A50', W: '#FFE8CC', D: '#6B3716' };
function uneGoutte(taille: number): Calque {
  const lignes = GOUTTES[taille]!;
  const c = new Calque(lignes[0]!.length, lignes.length);
  lignes.forEach((ligne, y) => [...ligne].forEach((l, x) => l !== '.' && c.point(x, y, TEINTES_GOUTTE[l]!)));
  return c;
}

/** Une goutte enfle sous une lettre, s'étire, tombe, et fait « ploc ». */
function laGoutte(ctx: Ctx, vie: VieDuTitre): void {
  const g = vie.etatDeLaGoutte();
  if (!g) return;
  const { x, y, enfle, etire, ploc } = g;
  if (!ploc) {
    // Elle enfle, un fil de plus en plus fin la retient, et elle lâche.
    const taille = Math.min(2, Math.floor(enfle * 3));
    const fil = Math.round(etire * 6);
    if (fil) rect(ctx, x - 1, y - 2, 3, fil + 3, '#3B1F0E'), rect(ctx, x, y - 2, 1, fil + 3, '#8A4B20');
    const toile = image(`goutte ${taille}`, () => uneGoutte(taille));
    coller(ctx, toile, x - (toile.width - 1) / 2, y + fil - 3);
    return;
  }
  const p = ploc / 0.75;
  ctx.globalAlpha = 1 - p * p;
  for (const r of [p * 17, p * 17 - 6]) if (r > 1) rect(ctx, x - r, y + 1, 4 + r * 0.3, 1, '#FFFFFF'), rect(ctx, x + r - 3 - r * 0.3, y + 1, 4 + r * 0.3, 1, '#FFFFFF'), rect(ctx, x - r * 0.6, y + 3, r * 1.2, 1, '#FFFFFF');
  for (const [vx, vy] of [[-22, 62], [3, 82], [24, 58]] as const) { const py = y - vy * ploc + 210 * ploc * ploc; if (py < y) rect(ctx, x + vx * ploc, py, 2, 2, '#8A4B20'), rect(ctx, x + vx * ploc, py, 1, 1, '#FFFFFF'); }
  const mot = image('ploc', () => { const m = blocDeTexte(TEXTES.ploc, 60, '#FFFFFF'); return new Calque(m.l + 2, m.h + 1).coller(m, 1, 1).contour('#1E5A9A'); });
  coller(ctx, mot, Math.max(2, x - mot.width / 2), y - 16 - p * 9);
  ctx.globalAlpha = 1;
}

// La chasse part : l'image entière tourbillonne, et disparaît dans le siphon.

/** Pour chaque pixel, depuis le siphon : sa direction, sa distance, et sa place dans la spirale. Calculés une fois. */
interface Siphon {
  cos: Float32Array;
  sin: Float32Array;
  loin: Uint16Array;
  spirale: Float32Array;
  toile: CanvasRenderingContext2D;
  image: ImageData;
  /** L'affiche au moment où l'eau l'emporte. */
  avant?: Uint32Array;
}
let siphon: Siphon | undefined;
/** Du noir à l'écume. */
const EAU_DU_SIPHON = ['#050A18', '#10306A', '#1C5A9C', '#3CA4D8', '#E4F8FF'].map((c) => couleur(c));

function creerSiphon(cx: number, cy: number): Siphon {
  const [l, h] = [VUE_LARGEUR, VUE_HAUTEUR];
  const toile = Object.assign(document.createElement('canvas'), { width: l, height: h }).getContext('2d', { willReadFrequently: true })!;
  toile.imageSmoothingEnabled = false;
  const s: Siphon = { cos: new Float32Array(l * h), sin: new Float32Array(l * h), loin: new Uint16Array(l * h), spirale: new Float32Array(l * h), toile, image: toile.createImageData(l, h) };
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < l; x++, i++) {
    const [dx, dy] = [x - cx, (y - cy) * 1.5];
    const d = Math.hypot(dx, dy);
    s.loin[i] = Math.round(d);
    s.cos[i] = d ? dx / d : 1;
    s.sin[i] = d ? dy / d : 0;
    s.spirale[i] = Math.atan2(dy, dx) * 3 + Math.log(d + 6) * 7;
  }
  return s;
}

export function dessinerTourbillon(ctx: Ctx, t: number, vie: VieDuTitre): void {
  const { x, y } = FOND.siphon;
  // L'eau tourne déjà, le radeau part vers le milieu. Puis tout est emporté.
  if (t < TOURBILLON.tourne || !siphon?.avant) dessinerAccueil(ctx, vie, doux(part(t, 0, TOURBILLON.tourne)) || 0.001);
  siphon ??= creerSiphon(x, y);
  if (t < TOURBILLON.tourne) siphon.avant = undefined;
  else tourbillonner(ctx, siphon, part(t, TOURBILLON.tourne, TOURBILLON.duree - 0.12), x, y);
}

/** Aspire l'affiche vers (cx, cy). `p` de 0 à 1. Chaque pixel reste un gros pixel. */
function tourbillonner(ctx: Ctx, s: Siphon, p: number, cx: number, cy: number): void {
  const [l, h] = [VUE_LARGEUR, VUE_HAUTEUR];
  if (!s.avant) {
    s.toile.drawImage(ctx.canvas, 0, 0, l, h);
    s.avant = new Uint32Array(s.toile.getImageData(0, 0, l, h).data.buffer);
  }
  const apres = new Uint32Array(s.image.data.buffer);
  // Un vrai siphon : le milieu tourne bien plus vite que les bords, et l'eau prend la place de ce qui est parti.
  const [zoom, tour, nuit] = [1 / Math.max(0.004, (1 - p) ** 1.7), p ** 1.6 * 16, Math.max(0, (p - 0.55) / 0.45)];
  // À la même distance, tout tourne ensemble.
  const tours = Array.from({ length: 460 }, (_, d) => ((a) => [Math.cos(a) * d * zoom, Math.sin(a) * d * zoom] as const)(-tour * (46 / (46 + d))));
  for (let i = 0; i < apres.length; i++) {
    const d = s.loin[i]!;
    const [c, n] = tours[d]!;
    const x = Math.round(cx + s.cos[i]! * c - s.sin[i]! * n);
    const y = Math.round(cy + (s.sin[i]! * c + s.cos[i]! * n) / 1.5);
    if (x >= 0 && y >= 0 && x < l && y < h) {
      apres[i] = s.avant[y * l + x]!;
      continue;
    }
    // Des bras d'eau en spirale. L'ombre gagne depuis les bords.
    const onde = Math.sin(s.spirale[i]! + p * 34);
    const ton = (onde > 0.93 ? 4 : onde > 0.6 ? 3 : onde > 0 ? 2 : 1) - Math.floor(nuit * 4 + (((i ^ (i / l)) & 1) / 2) * nuit + (d / 420) * nuit * 4);
    apres[i] = EAU_DU_SIPHON[Math.max(0, ton)]!;
  }
  s.toile.putImageData(s.image, 0, 0);
  ctx.drawImage(s.toile.canvas, 0, 0, l, h);
}
