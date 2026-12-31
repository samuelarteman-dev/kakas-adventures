// Les trois fins de la station. Même règle qu'au niveau 1 : tout est joué au premier degré.
import { clignement, collerCaca, LISERES } from '../affichage/animation';
import type { Decor } from '../affichage/decor';
import { SEUL } from '../affichage/habitants';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { collerHublot } from '../affichage/vie-station';
import { dessinerGrain, dessinerLingette } from '../dessins/bestiaire';
import { dessinerCaca, type OptionsCaca } from '../dessins/caca';
import { Calque, couleur, hasard } from '../dessins/calque';
import { CARGO_DEHORS, cargoDehors, cielNoir, FLANC, flancDuCargo, SOUTE, souteDuCargo, STATION_DEHORS, stationDehors, terreQuiMonte } from '../dessins/espace';
import { dessinerRenverse, VUES_RENVERSE } from '../dessins/objets-station';
import { peindreTerre } from '../dessins/terre';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Categorie } from '../reglages';
import { ENTIER_STATION as E, ETOILE as S, GRAIN_STATION as G } from './deroule';
import { coeur, fondant, riviereLaNuit } from './fins';
import { bergeDevant, debrisDevant, equipageAuHublot, membreDEquipage, NUIT, rat, reflets, souteDevant, type Humeur } from './temoins';
import { bras, doux, entre, grosPlan, part, rideau, tourne, voile } from './outils';

const BRUN = ['#8A4B20', '#B86C34', '#6B3716'];
/** Dans le noir et or de la soute, des bras sombres ne se verraient pas. */
const BRAS_ECLAIRE = '#C07A40';
const [HX, HY, HR] = SOUTE.hublot;

interface Flotteur extends OptionsCaca {
  /** Le milieu du corps. */
  x: number;
  y: number;
  angle?: number;
  versGauche?: boolean;
  echelle?: number;
}
function flotte(ctx: Ctx, { x, y, angle = 0, versGauche = false, echelle = 1, ...options }: Flotteur): void {
  const bas = options.categorie === 'gros' ? 12 : options.categorie === 'moyen' ? 9 : 6;
  tourne(ctx, x, y, angle, () => collerCaca(ctx, { ...options, lisere: 'ambre' }, x, y + bas, versGauche), echelle);
}

/** Tend les deux bras de `a` vers un point, sans forcément l'atteindre. */
function tendre(ctx: Ctx, x: number, y: number, vx: number, vy: number, long: number): void {
  if (long <= 0) return;
  const d = Math.max(1, Math.hypot(vx - x, vy - y));
  const [ux, uy] = [(vx - x) / d, (vy - y) / d];
  for (const cote of [-1, 1]) bras(ctx, x + ux * 7 - uy * 3 * cote, y + uy * 7 + ux * 3 * cote, x + ux * (7 + long) - uy * 2 * cote, y + uy * (7 + long) + ux * 2 * cote, 0, BRAS_ECLAIRE);
}

// Le cargo.

/** La soute, et ce qu'on voit par son hublot : des étoiles, puis la Terre qui monte. */
function soute(ctx: Ctx, t: number, terre: number, humeur: Humeur = 'calme'): void {
  coller(ctx, image('soute du cargo', souteDuCargo), 0, 0);
  if (terre > 0) {
    const vue = Math.round(terre * 48);
    coller(ctx, image(`terre qui monte ${vue}`, () => terreQuiMonte(HR, vue / 48)), HX - HR, HY - HR);
  } else collerHublot(ctx, HX, HY, HR, t * 3, 'étoiles');
  auHublotDuSas(ctx, t, humeur);
  // Des poussières d'or, que rien ne fait retomber.
  for (let i = 0; i < 18; i++) if (Math.sin(t * 1.6 + i * 2) > -0.2) rect(ctx, 60 + ((hasard(i, 951) * 330 + t * (2 + hasard(i, 952) * 4)) % 330), 28 + hasard(i, 953) * 146 + Math.sin(t * 0.7 + i) * 5, 1, 1, i % 3 ? '#FFD84A' : '#FFF3C0');
}

/** L'équipage n'a pas eu le droit de monter. Il regarde par le hublot de la porte, le nez contre la vitre. */
function auHublotDuSas(ctx: Ctx, t: number, humeur: Humeur): void {
  const [x, y, r] = [20, 82, 17];
  for (const [rayon, teinte] of [[r + 3, '#274C60'], [r + 2, '#C9E2EE'], [r + 1, '#6E8E9E'], [r, '#3E5E78']] as const) disque(ctx, x, y, rayon, teinte);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 0.5, y + 0.5, r, 0, Math.PI * 2);
  ctx.clip();
  membreDEquipage(ctx, t, 'commandante', x - 8, y + 41, { humeur, n: 1, lueur: ['#3E5E78', 0.12] });
  membreDEquipage(ctx, t, 'cantinier', x + 9, y + 44, { humeur, n: 2, lueur: ['#3E5E78', 0.12] });
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 26; i++) rect(ctx, x - 14 + i * 0.6, y + 10 - i, 4, 1, '#FFFFFF');
  ctx.globalAlpha = 1;
  ctx.restore();
}
function disque(ctx: Ctx, x: number, y: number, r: number, teinte: string): void {
  for (let j = -r; j <= r; j++) {
    const demi = Math.floor(Math.sqrt((r + 0.4) ** 2 - j * j));
    rect(ctx, x - demi, y + j, demi * 2 + 1, 1, teinte);
  }
}

/** Vu du dehors : le cargo quitte la station, au-dessus de la Terre. Il s'éloigne, sans jamais sortir de l'image. */
function dehors(ctx: Ctx, age: number, t: number, passagers: 'deux' | 'elle et le grain'): void {
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  coller(ctx, image('Terre du cargo', () => peindreTerre(new Calque(VUE_LARGEUR, 110), 250, 190, 176, 0.42)), 0, VUE_HAUTEUR - 110);
  coller(ctx, image('station dehors', stationDehors), -66, 14);
  // Aux hublots, l'équipage fait signe. Il a déjà oublié pourquoi il leur en voulait.
  for (const [i, hx] of [77, 146, 160].entries()) equipageAuHublot(ctx, hx - 66, 14 + 75, t + i, true);
  // Le soleil passe sur les panneaux : un éclat, lent, en diagonale.
  const glisse = ((age * 26) % 150) - 30;
  ctx.globalAlpha = 0.34;
  for (const [px, py, pl, ph] of [[58, 10, 50, 36], [122, 10, 50, 36], [58, 104, 50, 36], [122, 104, 50, 36]] as const) for (let j = 0; j < ph; j++) {
    const [g, d] = [Math.max(px, px + glisse - j * 0.6), Math.min(px + pl, px + glisse - j * 0.6 + 9)];
    if (d > g) rect(ctx, g - 66, 14 + py + j, d - g, 1, '#E8F4FF');
  }
  ctx.globalAlpha = 1;
  const x = STATION_DEHORS.amarre[0] - 66 - 2 + 126 * (1 - Math.exp(-(age ** 2) * 0.5));
  const y = 14 + STATION_DEHORS.amarre[1] - 24 + Math.sin(age * 1.2) * 2 + age * 1.5;
  // La flamme, puis un chapelet de petites fumées.
  const force = part(age, 0.15, 0.5);
  for (let i = 0; i < 9; i++) {
    const vie = (age * 0.9 + i / 9) % 1;
    if (age < 0.3 + i * 0.08) continue;
    ctx.globalAlpha = 0.6 * (1 - vie);
    rect(ctx, x - 8 - vie * 40, y + 22 + Math.sin(i * 2) * 3 * vie, 3 + vie * 4, 3 + vie * 4, '#8FA0C8');
  }
  ctx.globalAlpha = 1;
  const l = force * (13 + 4 * Math.sin(t * 40));
  for (const [dl, h, teinte] of [[1, 9, '#FF7A2A'], [0.7, 6, '#FFC61A'], [0.4, 3, '#FFF8DC']] as const) rect(ctx, x + 3 - l * dl, y + CARGO_DEHORS.moteur[1] - h / 2, l * dl, h, teinte);
  coller(ctx, image('cargo dehors', cargoDehors), x, y);
  // À la fenêtre, tout petits.
  const [fx, fy] = [x + CARGO_DEHORS.hublot[0], y + CARGO_DEHORS.hublot[1]];
  const minuscule = (dx: number, noeud: boolean): void => {
    rect(ctx, fx + dx, fy - 2, 2, 2, BRUN[0]!), rect(ctx, fx + dx - 1, fy, 4, 2, BRUN[0]!), rect(ctx, fx + dx - 2, fy + 2, 6, 3, BRUN[0]!);
    if (noeud) rect(ctx, fx + dx - 1, fy - 4, 4, 2, '#DE202E');
  };
  if (passagers === 'deux') minuscule(-4, false), minuscule(3, true);
  else minuscule(-1, true), rect(ctx, fx, fy + 3, 2, 2, '#FFC61A');
  debrisDevant(ctx, t, 306 - age * 9, 38 + age * 4);
}

/** La lumière du soleil entre par le hublot, et gagne toute l'image. */
function lumiereDor(ctx: Ctx, force: number): void {
  if (force <= 0) return;
  ctx.fillStyle = '#FFD060';
  ctx.globalCompositeOperation = 'screen';
  for (const [large, alpha] of [[1, 0.22], [0.55, 0.24]] as const) {
    ctx.globalAlpha = alpha * force;
    ctx.beginPath();
    ctx.moveTo(HX - HR * large, HY - 20);
    ctx.lineTo(HX + HR * large, HY + 10);
    ctx.lineTo(HX - 120 + 260 * large, VUE_HAUTEUR);
    ctx.lineTo(HX - 160 - 220 * large, VUE_HAUTEUR);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  voile(ctx, '#B87A10', 0.62 * force, 'lumiere');
}

export function dessinerEntierStation(ctx: Ctx, t: number, categorie: Categorie): void {
  if (t >= E.detache && t < E.terre) {
    dehors(ctx, t - E.detache, t, 'deux');
    rideau(ctx, 192, 108, 1.2 * Math.min(part(t, E.detache, E.detache + 0.3), 1 - part(t, E.terre - 0.3, E.terre)));
    return;
  }
  const or = part(t, E.or, E.duree - 0.3);
  soute(ctx, t, part(t, E.terre, E.duree - 0.2), t > E.coeur && t < E.detache ? 'bravo' : t > E.rate - 0.2 && t < E.mur + 0.4 ? 'peur' : 'calme');
  lumiereDor(ctx, or);

  // Sans gravité, on file tout droit, à la même vitesse, jusqu'au prochain mur.
  const vol = part(t, E.elan, E.mur);
  const retour = part(t, E.retour, E.mains);
  const [mx, my] = [t < E.terre ? 230 : HX, 112 + Math.sin(t * 1.5) * 2];
  const kaka = { x: 0, y: 0, angle: 0 };
  const kakette = { x: 0, y: 0, angle: 0 };
  if (t < E.retour) {
    Object.assign(kaka, { x: entre(entre(20, 46, part(t, 0, E.elan)), 326, vol), y: entre(150, 52, vol), angle: 2.7 * vol });
    Object.assign(kakette, { x: entre(HX, 104, vol), y: entre(104, 148, vol) + Math.sin(t * 1.6) * 3 * (1 - vol), angle: -2.3 * vol });
  } else {
    const [p, droit] = [retour, doux(retour)];
    Object.assign(kaka, { x: entre(326, mx + 14, p), y: entre(52, my, p), angle: 2.7 * (1 - droit) });
    Object.assign(kakette, { x: entre(104, mx - 14, p), y: entre(148, my, p), angle: -2.3 * (1 - droit) });
  }
  const ensemble = retour >= 1;
  // Une fois réunis, ils tournent un peu, d'un seul bloc : la valse n'est pas loin.
  const balance = ensemble ? Math.sin((t - E.mains) * 0.9) * 0.22 : 0;
  tourne(ctx, mx, my, balance, () => {
    if (ensemble) bras(ctx, kakette.x + 8, kakette.y + 3, kaka.x - 9, kaka.y + 3, 3, BRAS_ECLAIRE);
    else if (t > E.elan - 0.3) {
      // Ils tendent les bras. Au premier passage, il manque deux doigts, et personne n'en a.
      const envie = t < E.retour ? Math.sin(part(t, E.elan - 0.3, E.mur) * Math.PI) : part(t, E.retour, E.retour + 0.4);
      tendre(ctx, kaka.x, kaka.y, kakette.x, kakette.y, 11 * envie);
      tendre(ctx, kakette.x, kakette.y, kaka.x, kaka.y, 11 * envie);
    }
    const yeux = t > E.coeur + 0.3 ? 'fermes' : clignement(t, 0.6) || (t > E.mur && t < E.mur + 0.25) ? 'fermes' : 'ouverts';
    // Ils se cherchent des yeux : chacun regarde du côté de l'autre.
    flotte(ctx, { ...kaka, categorie, yeux, versGauche: kaka.x > kakette.x });
    flotte(ctx, { ...kakette, categorie: 'gros', noeud: true, yeux, versGauche: kakette.x > kaka.x });
  });
  coeur(ctx, mx, my - 26, part(t, E.coeur, E.coeur + 1.1), true);
  reflets(ctx, SOUTE.sol + 3, t, 0.4, { ondule: 0, ecrase: 2.2 });
  if (ensemble && t < E.detache) grosPlan(ctx, mx, my - 12);
  souteDevant(ctx, t);
  voile(ctx, '#FFC040', 0.3 * or, 'lumiere');
  if (t < 0.6) rideau(ctx, 60, 140, part(t, 0, 0.6) * 1.2);
  if (t >= E.terre) rideau(ctx, 192, 108, part(t, E.terre, E.terre + 0.3) * 1.2);
}

export function dessinerGrainStation(ctx: Ctx, t: number): void {
  if (t >= G.detache) {
    dehors(ctx, t - G.detache, t, 'elle et le grain');
    rideau(ctx, 192, 108, 1.2 * part(t, G.detache, G.detache + 0.3));
    return;
  }
  soute(ctx, t, 0, t > G.effrite && t < G.part + 0.6 ? 'peur' : t > G.garde ? 'bravo' : 'calme');
  // À la porte : la lumière du sas est derrière lui, on ne perd pas une miette.
  const [kx, ky] = [entre(8, 24, part(t, 0, G.bras)), 148];
  const [lx, ly] = [HX - 8, 112 + Math.sin(t * 1.6) * 2.5];
  const effrite = part(t, G.effrite, G.part + 0.5);
  const tend = doux(part(t, G.bras, G.bras + 0.6));
  const vol = part(t, G.part, G.arrive);
  const garde = doux(part(t, G.arrive, G.garde));

  // Ses miettes ne tombent pas : elles s'éparpillent, lentement, dans toute la soute.
  if (effrite > 0) for (let i = 0; i < 46; i++) {
    const age = t - G.effrite - hasard(i, 961) * 1.7;
    if (age < 0) continue;
    const [a, v] = [(hasard(i, 962) - 0.5) * 2.6, 4 + hasard(i, 963) * 15];
    const taille = 1 + (i % 3);
    rect(ctx, kx + (hasard(i, 964) - 0.3) * 8 + Math.cos(a) * v * age, ky + (hasard(i, 965) - 0.5) * 12 + Math.sin(a) * v * age, taille, taille, BRUN[i % 3]!);
  }

  // Kakette l'appelle des bras, puis attend le grain, les mains ouvertes.
  const yeux = garde >= 1 || clignement(t, 1.2) ? 'fermes' : 'ouverts';
  if (garde <= 0 && tend > 0) tendre(ctx, lx, ly, kx, ky, 12 * tend);
  flotte(ctx, { x: lx, y: ly, categorie: 'gros', noeud: true, yeux, versGauche: true });

  // Le grain de maïs part tout droit : ici, rien ne l'arrête.
  const [gx, gy] = vol < 1 ? [entre(kx + 4, lx - 20, vol), entre(ky, ly, vol)] : [entre(lx - 20, lx, garde), entre(ly, ly + 5, garde)];
  if (effrite > 0.35) tourne(ctx, gx, gy, t * 1.6 * (1 - garde), () => coller(ctx, image('grain', dessinerGrain), gx - 4, gy - 5));
  if (effrite < 1) {
    if (tend > 0 && effrite < 0.55) for (const y of [-2, 2]) bras(ctx, kx + 5, ky + y, kx + 5 + 9 * tend, ky + y - 3 * tend);
    if (effrite > 0) fondant(ctx, 'petit', false, kx, ky + 6, effrite, 'ambre');
    else flotte(ctx, { x: kx, y: ky, categorie: 'petit' });
  }
  if (garde > 0.5) {
    // Au creux de ses mains.
    bras(ctx, lx - 10, ly + 2, lx - 4, ly + 9, 1, BRAS_ECLAIRE), bras(ctx, lx + 9, ly + 2, lx + 3, ly + 9, 1, BRAS_ECLAIRE);
  }
  coeur(ctx, lx, ly - 24, part(t, G.garde + 0.3, G.detache + 0.2), true);
  reflets(ctx, SOUTE.sol + 3, t, 0.4, { ondule: 0, ecrase: 2.2 });
  // De près, on garde le hublot de la porte dans l'image.
  if (t > G.bras && t < G.part) grosPlan(ctx, 96, 122);
  if (t > G.arrive - 0.6) grosPlan(ctx, lx, ly);
  if (t <= G.bras || t >= G.part) souteDevant(ctx, t);
  if (t < 0.5) rideau(ctx, 60, 140, part(t, 0, 0.5) * 1.2);
}

// L'étoile filante.

/** Kaka, ou ce qu'il en reste quand il a perdu sa dernière vie. `chaleur` de 0 à 3 : il rougit. */
function corps(ctx: Ctx, x: number, y: number, angle: number, echelle: number, categorie: Categorie, restes: boolean, chaleur = 0, lisere: keyof typeof LISERES = 'ambre'): void {
  // Assez pour le reconnaître, pas assez pour le sauver.
  const taille = restes ? 'gros' : categorie;
  const toile = image(`corps ${taille} ${restes} ${chaleur} ${lisere}`, () => {
    let c = dessinerCaca({ categorie: taille, yeux: restes || chaleur > 1 ? 'fermes' : 'ouverts' });
    const tons = [[], ['#A8441E', '#D86A34', '#8A2A16'], ['#D84A1E', '#FF8A3A', '#B02A16'], ['#FF8A2A', '#FFD868', '#E8501E']][chaleur]!;
    tons.forEach((ton, i) => c.teinter(ton, (_x, _y, avant) => avant === couleur(BRUN[i]!)));
    if (restes) c = c.eroder(0.3);
    return new Calque(c.l + 2, c.h + 2).coller(c, 1, 1).contour(LISERES[lisere]);
  });
  tourne(ctx, x, y, angle, () => coller(ctx, toile, x - toile.width / 2, y - toile.height / 2), echelle);
}

export function dessinerEtoile(ctx: Ctx, t: number, categorie: Categorie, decor: Decor, restes: boolean): void {
  if (t < S.silence) dessinerSas(ctx, t, categorie, decor, restes);
  else if (t < S.chute) dessinerVide(ctx, t, categorie, restes);
  else if (t < S.sol) dessinerMeteore(ctx, t, categorie, restes);
  else dessinerVillage(ctx, t, decor);
}

/** Le sas s'ouvre d'un coup, et la station se vide de tout ce qui n'est pas vissé. */
function dessinerSas(ctx: Ctx, t: number, categorie: Categorie, decor: Decor, restes: boolean): void {
  const age = t - S.sas;
  const ouvert = age > 0;
  ctx.save();
  if (ouvert) ctx.translate(Math.round(Math.sin(t * 70) * 3 * Math.exp(-age * 1.6)), Math.round(Math.cos(t * 57) * 2 * Math.exp(-age * 1.6)));
  // C'est la vraie pièce du combat, avec l'équipage derrière sa vitre. Tout déborde un peu : ça secoue.
  const zone = decor.zone('salleOdile');
  const camera = { x: zone.col * TUILE, y: zone.lig * TUILE - 12 };
  const ambiance = { alerte: 1, phase: t * 16, kaka: 120 };
  decor.dessinerFonds(ctx, camera, t, 0, ambiance, undefined, { ...SEUL, temps: t, kaka: 118, humeur: 'peur' });
  decor.dessinerMurs(ctx, camera);
  for (const [bx, by, l, h, teinte] of [[-6, -6, VUE_LARGEUR + 12, 19, '#D8E8EE'], [-6, 0, 7, VUE_HAUTEUR, '#8FB4C8'], [-6, VUE_HAUTEUR - 1, VUE_LARGEUR + 12, 7, '#5A8CA8']] as const) rect(ctx, bx, by, l, h, teinte);
  // Puis le trou dans le mur : dehors, la nuit et un bout de Terre.
  ctx.drawImage(image('ciel noir', cielNoir), 0, 0, 66, 128, 324, 44, 66, 128);
  const bout = image('Terre du sas', () => peindreTerre(new Calque(66, 128), 90, 166, 104, 0.42));
  ctx.drawImage(bout, 324, 44);
  rect(ctx, 308, 44, 16, 128, '#274C60'), rect(ctx, 310, 44, 5, 128, '#8FB4C8'), rect(ctx, 318, 44, 4, 128, '#3A5A6C');
  for (let y = 44; y < 172; y += 4) rect(ctx, 315, y, 3, 4, y % 16 < 8 ? '#E8B02A' : '#2A2620');
  // La porte : elle tremble, puis elle part.
  const depart = ouvert ? age * age * 300 + age * 260 : Math.round(Math.sin(t * 80));
  if (depart < 90) tourne(ctx, 336 + depart, 96, ouvert ? age * 5 : 0, () => {
    rect(ctx, 325 + depart, 44, 22, 128, '#0E1A22'), rect(ctx, 326 + depart, 44, 20, 128, '#6E8E9E'), rect(ctx, 326 + depart, 44, 3, 128, '#C9E2EE');
    rect(ctx, 326 + depart, 60, 20, 8, '#E8B02A'), rect(ctx, 326 + depart, 124, 20, 8, '#E8B02A'), rect(ctx, 332 + depart, 90, 9, 9, '#D8202A');
  });

  // Tout file vers le trou, de plus en plus vite. Chacun son retard, chacun sa pirouette.
  const file = (x: number, y: number, retard: number): readonly [number, number, number] => {
    const a = Math.max(0, age - retard);
    const p = a * a * 330;
    return [x + p, entre(y, 96, Math.min(1, p / Math.max(1, 336 - x))), a];
  };
  for (let i = 0; i < 22; i++) {
    const [x, y, a] = file(hasard(i, 971) * 290, 150 + hasard(i, 972) * 20 - (i % 2) * hasard(i, 973) * 90, hasard(i, 974) * 0.6);
    if (ouvert && x < 420) rect(ctx, x, y, 2 + Math.abs(Math.sin(a * 14 + i)) * 7, 5, i % 3 ? '#FFFFFF' : '#EFE8D8');
  }
  for (const [i, x0] of [60, 210, 262].entries()) {
    const [x, y, a] = file(x0, 168, 0.1 + i * 0.12);
    tourne(ctx, x, y, a * 7, () => coller(ctx, image(`lingette ${i}`, () => dessinerLingette(i)), x - 11, y - 5));
  }
  for (const [i, x0] of [30, 176].entries()) {
    const [x, y, a] = file(x0, 166, 0.2 + i * 0.1);
    const vue = Math.floor(a * 20) % VUES_RENVERSE;
    tourne(ctx, x, y, a * 6, () => coller(ctx, image(`renversé ${vue} allumé`, () => dessinerRenverse(vue, 'allumé')), x - 12, y - 7));
  }
  const [x, y, a] = file(118, 160, 0.16);
  if (!restes && a > 0 && a < 1) bras(ctx, x - 8, y, x - 20, y - 5), bras(ctx, x - 8, y + 3, x - 20, y + 5);
  corps(ctx, x, y, a * a * 4, 1, categorie, restes, 0, 'brun');
  // Le carrelage est ciré : on y voit la catastrophe une deuxième fois.
  reflets(ctx, 173, t, 0.2, { bas: 194, ondule: 0, ecrase: 2 });

  if (ouvert) for (let i = 0; i < 40; i++) {
    const p = (hasard(i, 975) + t * (1.8 + hasard(i, 976))) % 1;
    ctx.globalAlpha = 0.75;
    rect(ctx, entre(-40, 340, p), entre(26 + hasard(i, 977) * 140, 96, p * p * 0.6), 10 + 16 * p, 1, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Un seul lent battement orange : pas de clignotement, certains yeux n'aiment pas ça.
  voile(ctx, '#FF8A1A', 0.14 + 0.07 * Math.sin(t * 5));
  if (t < 0.3) rideau(ctx, 118, 150, part(t, 0, 0.3) * 1.2);
}

/** Dehors. Plus un bruit. Il est tout petit ; elle est derrière une vitre. */
function dessinerVide(ctx: Ctx, t: number, categorie: Categorie, restes: boolean): void {
  const age = t - S.silence;
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  coller(ctx, image('grande Terre', () => peindreTerre(new Calque(260, 180), 170, 176, 166, 0.42)), VUE_LARGEUR - 260, VUE_HAUTEUR - 180);
  for (let i = 0; i < 9; i++) {
    const [x, y] = [180 + hasard(i, 981) * 150 + age * (6 + hasard(i, 982) * 9), 16 + hasard(i, 983) * 110 + age * 5];
    rect(ctx, x, y, 1 + Math.abs(Math.sin(age * 1.4 + i)) * 4, 3, '#E8ECF4');
  }
  const [x, y] = [entre(206, 252, part(age, 0, 2.6)), entre(58, 92, part(age, 0, 2.6))];
  corps(ctx, x, y, age * 1.7, 0.6, categorie, restes);

  debrisDevant(ctx, t, 330 + age * 7, 150 - age * 6);
  // La fenêtre du cargo glisse lentement hors du champ.
  const recul = -age * 7;
  coller(ctx, image('flanc du cargo', flancDuCargo), recul, 0);
  const [fx, fy] = [FLANC.x + recul, FLANC.y];
  ctx.save();
  ctx.beginPath();
  ctx.arc(caler(fx), fy, FLANC.r - 0.5, 0, Math.PI * 2);
  ctx.clip();
  const pose = doux(part(age, 0.25, 0.8));
  const yeux = clignement(t, 0.8) ? 'fermes' : 'ouverts';
  collerCaca(ctx, { categorie: 'gros', noeud: true, yeux }, fx, fy + 20);
  for (const cote of [-1, 1]) {
    // Ses deux mains, à plat sur la vitre.
    const [mx, my] = [fx + cote * 19, entre(fy + 20, fy - 2, pose)];
    bras(ctx, fx + cote * 9 - 1, fy + 11, mx, my + 3);
    if (pose > 0.8) rect(ctx, mx - 2, my - 1, 6, 5, BRUN[2]!), rect(ctx, mx - 1, my, 4, 3, BRUN[1]!);
  }
  // Un reflet, et un peu de buée là où elle respire.
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 26; i++) rect(ctx, fx - 28 + i * 0.7, fy + 12 - i * 1.5, 5, 1, '#FFFFFF');
  ctx.globalAlpha = 0.3 * pose * (0.6 + 0.4 * Math.sin(t * 2));
  rect(ctx, fx - 5, fy + 6, 11, 4, '#FFFFFF');
  ctx.restore();
}

/** Il rougit, il s'enflamme : le caca devient un météore. */
function dessinerMeteore(ctx: Ctx, t: number, categorie: Categorie, restes: boolean): void {
  const p = part(t, S.chute, S.sol);
  const feu = part(t, S.flamme - 0.3, S.flamme + 0.6);
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  ctx.save();
  if (feu > 0) ctx.translate(Math.round(Math.sin(t * 63) * 1.5 * feu), Math.round(Math.cos(t * 51) * 1.5 * feu));
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  const proche = entre(150, 96, doux(p));
  coller(ctx, image('Terre toute proche', () => peindreTerre(new Calque(VUE_LARGEUR + 8, 194), 154, 306, 304, 0.42)), -4, proche - 40);
  // L'océan s'allume sous lui, avant même qu'il arrive.
  if (feu > 0) for (const [l, a] of [[96, 0.1], [62, 0.14], [34, 0.2]] as const) {
    ctx.globalAlpha = a * feu;
    for (let j = -14; j <= 14; j++) {
      const demi = Math.round(l * Math.sqrt(1 - (j / 14.5) ** 2) + Math.sin(j * 2 + t * 6) * 3);
      rect(ctx, entre(96, 236, p) + 26 - demi, proche + 74 + j, demi * 2, 1, '#FFB04A');
    }
  }
  ctx.globalAlpha = 1;
  const [x, y] = [entre(96, 236, p), entre(30, 116, p)];
  const [ux, uy] = [-0.86, -0.51];
  // Le feu s'étire derrière lui.
  for (let i = 0; i < 90 * feu; i++) {
    const loin = ((hasard(i, 991) + t * (2 + hasard(i, 992) * 2)) % 1) * (30 + 74 * feu);
    const large = (1 - loin / 110) * 11;
    const ecart = (hasard(i, 993) - 0.5) * 2 * large;
    const taille = Math.max(1, 6 * (1 - loin / 105));
    const teinte = loin < 20 ? '#FFF3A8' : loin < 45 ? '#FFC61A' : loin < 72 ? '#FF7A2A' : '#C2342A';
    rect(ctx, x + ux * loin - uy * ecart - taille / 2, y + uy * loin + ux * ecart - taille / 2, taille, taille, teinte);
  }
  const chaleur = Math.min(3, Math.floor(part(t, S.chute + 0.4, S.flamme + 0.7) * 4));
  corps(ctx, x, y, (t - S.silence) * 1.7 + p * 5, 1, categorie, restes, chaleur);
  // L'air s'écrase devant lui, en arc.
  if (feu > 0) for (let a = -1.1; a <= 1.1; a += 0.09) {
    const angle = Math.atan2(-uy, -ux) + a;
    rect(ctx, x + Math.cos(angle) * 16 - 1, y + Math.sin(angle) * 16 - 1, 3, 3, Math.abs(a) < 0.5 ? '#FFF8DC' : '#FFC61A');
  }
  // Des nuages passent devant, à toute allure.
  for (let i = 0; i < 9; i++) {
    const q = (hasard(i, 2141) + t * (0.8 + hasard(i, 2142) * 0.5)) % 1;
    const [nx, ny, nl] = [entre(420, -160, q), entre(150, 116, q) + hasard(i, 2143) * 76, 60 + hasard(i, 2144) * 70];
    ctx.globalAlpha = 0.34;
    rect(ctx, nx, ny, nl, 3, '#FFFFFF'), rect(ctx, nx + 14, ny - 3, nl * 0.6, 3, '#FFFFFF'), rect(ctx, nx + 8, ny + 3, nl * 0.5, 2, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  voile(ctx, '#FFF8DC', part(t, S.sol - 0.18, S.sol));
}

/** Le village du niveau 1, la nuit. En bas, quelqu'un lève les yeux. */
function dessinerVillage(ctx: Ctx, t: number, decor: Decor): void {
  riviereLaNuit(ctx, t, decor, 1, 1, () => undefined, (rang) => (rang === 2 ? part(t, S.fenetre, S.fenetre + 0.12) : 0));
  reflets(ctx, 162, t, 0.4);
  const p = part(t, S.passe, S.passe + 1.1);
  if (p > 0 && p < 1) {
    const [x, y] = [entre(372, 20, p), entre(8, 92, p)];
    const force = Math.sin(p * Math.PI) ** 0.5;
    for (let i = 0; i < 100; i++) {
      ctx.globalAlpha = force * (1 - i / 100) ** 1.5;
      rect(ctx, x + i * 0.973, y - i * 0.232, i < 30 ? 2 : 1, i < 12 ? 2 : 1, i < 14 ? '#FFFFFF' : i < 40 ? '#FFF3A8' : '#FFB04A');
      // Son reflet file sur la rivière.
      if (i % 3 === 0) ctx.globalAlpha *= 0.35, rect(ctx, x + i * 0.973 + Math.sin(i) * 2, 300 - y + i * 0.232 - 44 + (i % 2), 3, 1, '#FFE9A0');
    }
    ctx.globalAlpha = force;
    rect(ctx, x - 3, y, 8, 2, '#FFFFFF'), rect(ctx, x, y - 3, 2, 8, '#FFFFFF');
    ctx.globalAlpha = 1;
  }
  // La fenêtre allumée se reflète elle aussi.
  const lueur = part(t, S.fenetre, S.fenetre + 0.3);
  if (lueur > 0) for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = 0.45 * lueur;
    rect(ctx, 38 + Math.sin(t * 2.4 + i * 1.7) * 2, 166 + i * 5, 5, 1, '#FFD98A');
  }
  ctx.globalAlpha = 1;
  // Dans l'herbe, deux rats du niveau 1 ont levé la tête au bon moment.
  const vu: Humeur = p > 0.1 && t < S.passe + 2 ? 'peur' : 'calme';
  rat(ctx, t, 'pêcheur', 52, 213, { humeur: vu, regard: p < 0.6 ? 1 : 0, lueur: ['#0C0A1E', 0.5] }), rat(ctx, t, 'enfant', 78, 215, { humeur: vu, regard: p < 0.7 ? 1 : 0, lueur: ['#0C0A1E', 0.5] });
  bergeDevant(ctx, t, NUIT);
  voile(ctx, '#FFF8DC', 1 - part(t, S.sol, S.sol + 0.25));
}
