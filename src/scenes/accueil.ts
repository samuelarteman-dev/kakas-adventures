// L'écran titre de tout le jeu. Une étincelle en fait le tour en seize secondes : tout le jeu est raconté là, sans un mot.
import { clignement, collerCaca } from '../affichage/animation';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { bouquet, laser, VIFS } from '../affichage/vie-festival';
import { dessinerBulle, dessinerRat } from '../dessins/bestiaire';
import { couleur, hasard } from '../dessins/calque';
import { cielDesTroisMondes, collinesDesTroisMondes, coupeDeLaTerre, CUVETTE, cuvetteGeante, lanterne, MONDES, petiteStation, PLACE_DE_LA_CUVETTE, PETITE_SCENE, preDesTroisMondes, raoulDansLOmbre, SORTIE, TANIERE, tuyauDeSortie } from '../dessins/trois-mondes';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES } from '../textes';
import { TOURBILLON } from './deroule';
import { bras, doux, entre, part } from './outils';
import { poserLeTitre } from './titre';

/** Milieu des deux boutons. Le premier pend au bout de la chaîne. */
export const BOUTONS = { x: 290, aventure: 120, niveau: 161 } as const;

/** Le tour de l'étincelle, en s : chaque valeur est le début d'un moment. */
export const TOUR = { chute: 0, scene: 3.4, plonge: 4.5, tuyau: 6.3, galerie: 6.9, taniere: 10.4, remonte: 11.3, bulles: 11.9, duree: 16 } as const;

/** La station traverse le ciel en cinq tours d'étincelle, puis recommence. Milieu de son dessin. */
const TRAVERSEE = TOUR.duree * 5;
export const placeDeLaStation = (t: number): { x: number; y: number } => ({ x: -86 + (((t + 26) % TRAVERSEE) / TRAVERSEE) * 556, y: 40 + Math.sin(t * 0.3) * 2 });

/** Où est l'étincelle à cet instant du tour. `quoi` : une étincelle, un cœur de bulles, ou rien parce qu'elle est dans un tuyau. */
export function placeDeLEtincelle(t: number): { x: number; y: number; quoi: 'étincelle' | 'cœur' | 'cachée' } {
  const a = ((t % TOUR.duree) + TOUR.duree) % TOUR.duree;
  const debut = t - a;
  const scene = { x: PETITE_SCENE.x, y: MONDES.horizon - 14 };
  if (a < TOUR.scene) {
    const [d, p] = [placeDeLaStation(debut), part(a, TOUR.chute, TOUR.scene)];
    return { x: entre(d.x, scene.x, p ** 0.8), y: entre(d.y, scene.y, p ** 1.6), quoi: 'étincelle' };
  }
  if (a < TOUR.plonge) return { x: scene.x + Math.sin((a - TOUR.scene) * 9) * 9, y: scene.y - 2 - Math.abs(Math.sin((a - TOUR.scene) * 6)) * 5, quoi: 'étincelle' };
  if (a < TOUR.tuyau) {
    const p = part(a, TOUR.plonge, TOUR.tuyau);
    return { x: entre(scene.x, CUVETTE.x, doux(p)), y: entre(scene.y, CUVETTE.bord, p) - Math.sin(p * Math.PI) * 36, quoi: 'étincelle' };
  }
  if (a < TOUR.galerie) return { x: CUVETTE.x, y: entre(CUVETTE.bord, MONDES.voute + 6, part(a, TOUR.tuyau, TOUR.galerie)), quoi: 'cachée' };
  if (a < TOUR.remonte) {
    const p = part(a, TOUR.galerie, TOUR.remonte);
    return { x: entre(CUVETTE.x, SORTIE.x, p), y: MONDES.quai - 5 - Math.abs(Math.sin(p * Math.PI * 7)) * 6 * (1 - p * 0.3), quoi: 'étincelle' };
  }
  if (a < TOUR.bulles) return { x: SORTIE.x, y: entre(MONDES.quai, SORTIE.y, part(a, TOUR.remonte, TOUR.bulles)), quoi: 'cachée' };
  const [f, p] = [placeDeLaStation(debut + TOUR.duree), part(a, TOUR.bulles, TOUR.duree)];
  // Quand la station est hors champ, le cœur file par le haut.
  return { x: entre(SORTIE.x, f.x, doux(p)) + Math.sin(a * 2.6) * 6 * Math.sin(p * Math.PI), y: entre(SORTIE.y - 6, f.y, p), quoi: 'cœur' };
}

function dessinerEtincelle(ctx: Ctx, t: number): void {
  for (let i = 9; i >= 1; i--) {
    const { x, y, quoi } = placeDeLEtincelle(t - i * 0.05);
    if (quoi !== 'étincelle') continue;
    ctx.globalAlpha = 0.75 * (1 - i / 10);
    const r = i < 4 ? 2 : 1;
    rect(ctx, x - r / 2 + (hasard(i, 1061) - 0.5) * i * 0.6, y - r / 2 + i * 0.3, r, r, i % 2 ? '#FFD86A' : '#FF9A5A');
  }
  ctx.globalAlpha = 1;
  const { x, y, quoi } = placeDeLEtincelle(t);
  if (quoi === 'étincelle') {
    const bras = 3 + Math.round(Math.sin(t * 9) + 1);
    ctx.globalAlpha = 0.28;
    rect(ctx, x - 4, y - 4, 9, 9, '#FFD86A');
    ctx.globalAlpha = 1;
    rect(ctx, x - bras, y, bras * 2 + 1, 1, '#FFE9A0');
    rect(ctx, x, y - bras, 1, bras * 2 + 1, '#FFE9A0');
    rect(ctx, x - 1, y - 1, 3, 3, '#FFFFFF');
  } else if (quoi === 'cœur') coeurDeBulles(ctx, x, y, 0.55 + 0.05 * Math.sin(t * 5), t);
}

const FORME_DU_COEUR = [[0, 9], [-4, 5], [4, 5], [-8, 1], [8, 1], [-9, -4], [9, -4], [-5, -8], [5, -8], [0, -4], [-3, -1], [3, -1]] as const;
/** Des bulles en forme de cœur. */
export function coeurDeBulles(ctx: Ctx, x: number, y: number, e: number, t: number): void {
  for (const [i, [bx, by]] of FORME_DU_COEUR.entries()) {
    const r = 2 + (i % 3 === 0 ? 1 : 0);
    const bulle = image(`bulle ${r}`, () => dessinerBulle(r));
    coller(ctx, bulle, x + bx * e * 1.6 - bulle.width / 2 + Math.sin(t * 3 + i) * 0.6, y + by * e * 1.6 - bulle.height / 2);
  }
}

/** Tout l'écran titre. `tire` : de 0 à 1, de combien la poignée est descendue. */
export function dessinerAccueil(ctx: Ctx, t: number, tire = 0): void {
  const tour = t % TOUR.duree;
  const { quoi, y: ey } = placeDeLEtincelle(t);
  coller(ctx, image('ciel des trois mondes', cielDesTroisMondes), 0, 0);
  for (let i = 0; i < 20; i++) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.9);
    rect(ctx, hasard(i, 1051) * VUE_LARGEUR, 3 + hasard(i, 1052) * 78, 1, 1, i % 4 ? '#DDE4FF' : '#FFF3D0');
  }
  ctx.globalAlpha = 1;
  const station = image('petite station', petiteStation);
  const { x: sx, y: sy } = placeDeLaStation(t);
  coller(ctx, station, sx - station.width / 2, sy - station.height / 2);
  // Un feu rouge au bout de l'antenne.
  if (t % 2.4 < 0.5) rect(ctx, sx - 60, sy - 1, 2, 2, '#FF5A4A');
  if (ey < 92 && quoi !== 'cachée') dessinerEtincelle(ctx, t);

  dessinerLaChaine(ctx, t, tire);
  // Le bouquet part quand l'étincelle touche la scène.
  for (const [i, dx, y, r] of [[0, -20, 114, 13], [1, 18, 110, 15], [2, 2, 119, 9]] as const) bouquet(ctx, PETITE_SCENE.x + dx, y, tour - TOUR.scene - i * 0.35, r, VIFS[(Math.floor(t / TOUR.duree) + i) % 5]!, i + 3);
  dessinerLaPetiteScene(ctx, t);
  coller(ctx, image('pré des trois mondes', preDesTroisMondes), 0, MONDES.horizon);
  dessinerLaCuvette(ctx, t);
  dessinerLaGalerie(ctx, t);
  if (ey >= 92 && quoi !== 'cachée') dessinerEtincelle(ctx, t);
  poserLeTitre(ctx, TEXTES.phraseGenerale, '#3A1440');
}

function dessinerLaChaine(ctx: Ctx, t: number, tire: number): void {
  const bas = BOUTONS.aventure - 10 + tire * 6;
  const balance = Math.sin(t * 1.3) * 1.5 * (1 - tire);
  for (let y = tire * 6 - 6; y < bas; y += 4) {
    const x = BOUTONS.x + balance * (y / bas);
    rect(ctx, x - 1, y, 3, 4, '#3A2418');
    rect(ctx, x, y + (Math.round(y - tire * 6) % 8 ? 0 : 1), 1, 2, '#FFE9A8');
  }
}

function dessinerLaPetiteScene(ctx: Ctx, t: number): void {
  const [x, y] = [PETITE_SCENE.x, MONDES.horizon];
  for (let i = 0; i < 6; i++) {
    const cote = i % 2 ? 1 : -1;
    const angle = -Math.PI / 2 + cote * (0.25 + (i >> 1) * 0.24) + Math.sin(t * 0.8 + i * 1.7) * 0.22;
    for (let k = 0; k < 5; k++) laser(ctx, x + cote * 17 + Math.cos(angle) * k * 11, y - 18 + Math.sin(angle) * k * 11, angle, 11, VIFS[i % 5]!, 0.75 * (1 - k / 5));
  }
  coller(ctx, image('collines des trois mondes', collinesDesTroisMondes), 0, y - 40);
  // L'écran change de couleur à chaque mesure, la foule saute devant.
  const mesure = Math.floor(t / 2);
  rect(ctx, x - 14, y - 16, 28, 10, VIFS[mesure % 5]!);
  ctx.globalAlpha = 0.5;
  rect(ctx, x - 14, y - 16, 28, 3, '#FFFFFF');
  ctx.globalAlpha = 1;
  for (let i = 0; i < 23; i++) {
    const saute = Math.max(0, Math.sin(t * Math.PI * 2 + (i % 3) * 1.1)) * 1.6;
    rect(ctx, x - 33 + i * 3, y + 1 + hasard(i, 1063) * 2 - saute, 2, 6, i % 2 ? '#2A1238' : '#3A1A48');
    if (i % 4 === mesure % 4) rect(ctx, x - 32 + i * 3, y - saute, 1, 1, '#FFF0C0');
  }
}

function dessinerLaCuvette(ctx: Ctx, t: number): void {
  const { x, bord } = CUVETTE;
  // Son ombre dans l'herbe, puis elle.
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 6; i++) rect(ctx, x - 44 + i * 3, MONDES.terre - 6 + i, 110 - i * 9, 1, '#0A1410');
  ctx.globalAlpha = 1;
  coller(ctx, image('cuvette géante', cuvetteGeante), PLACE_DE_LA_CUVETTE.x, PLACE_DE_LA_CUVETTE.y);
  // L'étincelle qui passe éclaire l'eau, et ils la suivent des yeux.
  const { x: ex, y: ey, quoi } = placeDeLEtincelle(t);
  const proche = quoi === 'étincelle' && ey < MONDES.terre && Math.hypot(ex - x, ey - bord) < 90;
  const yeux = clignement(t) ? 'fermes' : proche ? (ey < bord - 16 ? 'haut' : 'ouverts') : (t % TOUR.duree > TOUR.tuyau && t % TOUR.duree < TOUR.galerie + 0.6 ? 'pieds' : 'ouverts');
  for (let i = 0; i < 9; i++) if (Math.sin(t * 1.7 + i * 2.3) > 0.4) rect(ctx, x - 34 + i * 8, bord - 1 + (i % 3), 5, 1, '#7C9CC4');
  const respire = Math.sin(t * 1.9) > 0.3 ? 1 : 0;
  bras(ctx, x - 6, bord - 1, x + 4, bord - 1, 3);
  collerCaca(ctx, { categorie: 'gros', yeux, lisere: true }, x - 14, bord + 7 - respire);
  collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, lisere: true }, x + 14, bord + 7 - (1 - respire));
  const age = (t % 3.2) / 3.2;
  if (age < 0.6) petitCoeur(ctx, x + Math.sin(t * 4) * 2, bord - 21 - age * 20);
}

function petitCoeur(ctx: Ctx, x: number, y: number): void {
  for (const [dx, dy, l] of [[-3, 0, 2], [1, 0, 2], [-4, 1, 8], [-3, 2, 6], [-2, 3, 4], [-1, 4, 2]] as const) rect(ctx, x + dx, y + dy, l, dy === 1 ? 2 : 1, '#E8384A');
  rect(ctx, x - 3, y + 1, 1, 1, '#FFC0C8');
}

function dessinerLaGalerie(ctx: Ctx, t: number): void {
  const { terre, voute, quai, eau } = MONDES;
  const { x: ex, quoi } = placeDeLEtincelle(t);
  const ici = quoi === 'étincelle' && placeDeLEtincelle(t).y > voute;
  coller(ctx, image('coupe de la terre', coupeDeLaTerre), 0, terre);
  // Les lampes, une sur deux entre les piliers, et leur rond de lumière.
  for (const [i, x] of [58, 186, 250].entries()) {
    const balance = Math.sin(t * 0.9 + i * 2) * 1.5;
    for (const [r, force] of [[18, 0.1], [11, 0.14]] as const) {
      ctx.globalAlpha = force;
      ctx.fillStyle = '#FFC86A';
      ctx.beginPath();
      ctx.ellipse(x + balance, voute + 8, r * 1.5, r, 0, 0, 7);
      ctx.save(), ctx.clip();
      rect(ctx, 0, voute + 1, VUE_LARGEUR, eau - voute - 1, '#FFC86A');
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    rect(ctx, x, voute + 1, 1, 3, '#20201C');
    coller(ctx, image('lanterne', lanterne), x - 4 + balance, voute + 3);
  }
  // L'eau verte : des vagues lentes, et les lampes dedans.
  for (let x = 0; x < VUE_LARGEUR; x += 4) rect(ctx, x, eau + Math.round(Math.sin(x * 0.09 + t * 2) * 0.7), 4, 1, '#5C9A7C');
  for (let i = 0; i < 26; i++) {
    const x = (hasard(i, 1071) * 420 + t * (5 + hasard(i, 1072) * 5)) % 420 - 18;
    rect(ctx, x, eau + 2 + (i % 3) * 2, 8 + hasard(i, 1073) * 10, 1, i % 4 ? '#2E6A58' : '#C8A85A');
  }
  if (ici) for (let k = 0; k < 4; k++) rect(ctx, ex - 3 + (k % 2), eau + 1 + k * 2, 7 - k, 1, '#FFE08A');
  // Une goutte tombe du tuyau.
  const goutte = (t * 0.6) % 1;
  if (goutte < 0.7) rect(ctx, CUVETTE.x, entre(voute + 8, eau, (goutte / 0.7) ** 2), 1, 2, '#7CC8A8');

  // Raoul : on ne voit que ses verres. Ils brillent quand la lumière passe.
  const eclat = ici ? part(ex, TANIERE.x - 60, TANIERE.x + 40) : part(t % 5, 0, 1.1);
  coller(ctx, image(`Raoul dans l'ombre ${Math.round(eclat * 12)}`, () => raoulDansLOmbre(Math.round(eclat * 12) / 12)), TANIERE.x - 15, quai - 20 + (Math.sin(t * 1.4) > 0 ? 1 : 0));

  // Deux rats : ils se baladent, puis regardent passer la lumière.
  for (const [i, [centre, large, vitesse]] of ([[150, 34, 0.5], [232, 26, 0.7]] as const).entries()) {
    const phase = t * vitesse + i * 2;
    const x = centre + Math.sin(phase) * large;
    const arrete = ici && Math.abs(ex - x) < 70;
    const versGauche = arrete ? ex < x : Math.cos(phase) < 0;
    const vue = arrete ? 0 : Math.floor(t * 7) % 2;
    coller(ctx, image(`petit rat ${vue}`, () => dessinerRat(vue)), x - 11, quai - 13 - (arrete && Math.abs(ex - x) < 20 ? 3 : 0), versGauche);
  }
  // Le tuyau d'où sortira le cœur.
  coller(ctx, image('tuyau de sortie', tuyauDeSortie), SORTIE.x - 9, SORTIE.y - 2);
  const a = t % TOUR.duree;
  if (a > TOUR.remonte && a < TOUR.bulles + 0.9) for (let i = 0; i < 5; i++) {
    const p = part(a, TOUR.remonte + 0.2 + i * 0.12, TOUR.bulles + 0.4 + i * 0.12);
    if (p > 0 && p < 1) rect(ctx, SORTIE.x - 4 + i * 2, SORTIE.y - p * (14 + i * 3), 2, 2, '#D8F4FF');
  }
}

// La chasse part : l'image entière tourbillonne, et disparaît dans la cuvette.

/** Pour chaque pixel, depuis le milieu de la cuvette : sa direction, sa distance, et sa place dans la spirale. Calculés une fois. */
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
const EAU_DU_SIPHON = ['#05080C', '#0E2A34', '#1A4450', '#3C7682', '#C8E4E4'].map((c) => couleur(c));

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

export function dessinerTourbillon(ctx: Ctx, t: number, fige: number): void {
  // L'affiche continue de vivre pendant qu'on tire, puis elle est emportée telle quelle.
  if (t < TOURBILLON.tourne || !siphon?.avant) dessinerAccueil(ctx, fige + Math.min(t, TOURBILLON.tourne), doux(part(t, 0, TOURBILLON.tire)));
  siphon ??= creerSiphon(CUVETTE.x, CUVETTE.bord);
  if (t < TOURBILLON.tourne) siphon.avant = undefined;
  else tourbillonner(ctx, siphon, part(t, TOURBILLON.tourne, TOURBILLON.duree - 0.12), CUVETTE.x, CUVETTE.bord);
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
