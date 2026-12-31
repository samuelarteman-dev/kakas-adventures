// Les quatre scènes de fin. Tout est joué au premier degré : c'est une tragédie.
import { collerCaca, clignement, LISERES } from '../affichage/animation';
import type { Decor } from '../affichage/decor';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { animerFond, volDOiseaux } from '../affichage/vie';
import { dessinerBulle, dessinerCoeur, dessinerGrain, dessinerNenuphar, dessinerTournesol } from '../dessins/bestiaire';
import { dessinerCaca } from '../dessins/caca';
import { Calque, hasard } from '../dessins/calque';
import { peindreFonds, THEMES } from '../dessins/decors';
import { VILLAGE } from '../dessins/details';
import { VUE_HAUTEUR, VUE_LARGEUR, type Categorie } from '../reglages';
import type { TypeFin } from '../regles/partie';
import { ENTIER as E, EPURATION as P, GAMEOVER as O, GRAIN as G } from './deroule';
import { bras, doux, entre, gerbe, grosPlan, nappe, part, rideau, trempe } from './outils';
import { bergeDevant, herbesDevant, NUIT, parapluie, rat, reflets, SOIR, type Humeur, type Lueur } from './temoins';

const RIVIERE = 160;
const BRUN = ['#8A4B20', '#B86C34', '#6B3716'];
/** Au couchant, tout ce qui vit prend la couleur du ciel. */
const COUCHANT: Lueur = ['#8A3460', 0.24];

export function dessinerFin(ctx: Ctx, type: TypeFin, t: number, categorie: Categorie, decor: Decor): void {
  if (type === 'entier') dessinerEntier(ctx, t, categorie, decor);
  else if (type === 'grain') dessinerGrainFinal(ctx, t, decor);
  else if (type === 'epuration') dessinerEpuration(ctx, t, categorie);
  else dessinerGameOver(ctx, t, decor);
  rideau(ctx, VUE_LARGEUR / 2, 130, part(t, 0, 0.6) * 1.2);
}

/** La rivière au coucher du soleil, la berge à gauche. */
export function riviere(ctx: Ctx, t: number, decor: Pick<Decor, 'fond'>): void {
  const [loin, milieu, pres] = decor.fond('riviere');
  ctx.drawImage(loin!, -100, 0);
  animerFond(ctx, 'riviere', 0, -100, 0, t);
  ctx.drawImage(milieu!, -60 - caler(t), 8);
  animerFond(ctx, 'riviere', 1, -60 - t, 8, t);
  ctx.drawImage(pres!, 40, 0);
  animerFond(ctx, 'riviere', 2, 40, 0, t);
  const eau = THEMES.riviere.eau;
  nappe(ctx, RIVIERE, t, eau);
  // Le soleil se reflète.
  for (let y = RIVIERE + 4; y < VUE_HAUTEUR; y += 3) {
    const l = 26 + Math.sin(y * 1.7 + t * 3) * 12 - (y - RIVIERE) * 0.2;
    rect(ctx, 200 - l / 2 + Math.sin(y + t * 2) * 4, y, l, 1, eau.surface);
  }
}

function berge(ctx: Ctx, decor: Decor): void {
  const terrain = decor.murs('riviere');
  ctx.drawImage(terrain, 0, 157, 96, 67, -14, 149, 96, 67);
}

const nenuphar = (ctx: Ctx, l: number, x: number, y: number): void => coller(ctx, image(`nénuphar ${l}`, () => dessinerNenuphar(l)), x - l / 2, y);

/** Kaka ou Kakette, dont une part a déjà fondu. */
export function fondant(ctx: Ctx, categorie: Categorie, noeud: boolean, x: number, y: number, fondu: number, lisere: keyof typeof LISERES = 'brun'): void {
  const etape = Math.round(Math.min(1, fondu) * 28);
  if (etape >= 28) return;
  const toile = image(`fonte ${categorie} ${noeud} ${etape} ${lisere}`, () => {
    const nu = dessinerCaca({ categorie, noeud, yeux: etape > 0 ? 'fermes' : 'ouverts' }).eroder((etape / 28) * 1.02);
    return new Calque(nu.l + 2, nu.h + 2).coller(nu, 1, 1).contour(LISERES[lisere]);
  });
  coller(ctx, toile, x - toile.width / 2, y - toile.height + 1);
}

function bulles(ctx: Ctx, x: number, y: number, t: number, force: number, large = 40): void {
  for (let i = 0; i < 16; i++) {
    if (hasard(i, 11) > force) continue;
    const p = (hasard(i, 12) + t * (0.35 + hasard(i, 13) * 0.4)) % 1;
    const r = 1 + Math.floor(hasard(i, 14) * 3);
    coller(ctx, image(`bulle ${r}`, () => dessinerBulle(r)), x + (hasard(i, 15) - 0.5) * large + Math.sin(t * 2 + i) * 2, y - p * 54);
  }
}

export function coeur(ctx: Ctx, x: number, y: number, age: number, grand: boolean): void {
  if (age <= 0 || age >= 1) return;
  const toile = image(`cœur ${grand}`, () => dessinerCoeur(grand));
  const e = grand && age > 0.1 ? 2 : 1;
  ctx.drawImage(toile, caler(x - (toile.width * e) / 2), caler(y - age * 18 - (toile.height * e) / 2), toile.width * e, toile.height * e);
}

function dessinerEntier(ctx: Ctx, t: number, categorie: Categorie, decor: Decor): void {
  riviere(ctx, t, decor);
  const eau = THEMES.riviere.eau;
  const houle = Math.sin(t * 1.8);
  // La feuille s'éloigne quand ils la quittent.
  const quitte = doux(part(t, E.glissade, E.glissade + 1.6));
  const enfonce = Math.sin(part(t, E.pose, E.pose + 0.5) * Math.PI) * 3;
  const [px, py] = [206 + quitte * 74, 153 + houle + enfonce];
  nenuphar(ctx, 70, px, py);
  // Trois rats sont venus voir, et ne disent rien.
  const emus: Humeur = t > E.bulles + 0.4 ? 'bravo' : 'calme';
  assistance(ctx, t, emus, [['mamie', 8], ['pêcheur', 30], ['enfant', 58]]);

  const saut = part(t, E.saut, E.pose);
  const eauY = doux(part(t, E.glissade, E.fonte));
  const fondu = part(t, E.fonte, E.bulles);
  const [kx, ky] = [entre(entre(entre(34, 66, part(t, 0, E.saut)), 190, saut), 193, eauY), entre(entre(149, py + 3, saut) - Math.sin(saut * Math.PI) * 34, 172 + houle, eauY)];
  const [lx, ly] = [entre(221, 219, eauY), entre(py + 3, 172 + houle, eauY)];
  const rapproche = doux(part(t, E.mains, E.mains + 0.6));

  if (fondu < 0.72) {
    const demi = categorie === 'gros' ? 8 : 5;
    // Ils se prennent la main, et ne se lâchent plus.
    if (rapproche > 0) {
      const milieu = (kx + demi + lx - 10) / 2;
      bras(ctx, kx + demi, ky - 8, entre(kx + demi, milieu, rapproche), ky - 8 + 2 * rapproche);
      bras(ctx, lx - 10, ly - 8, entre(lx - 10, milieu, rapproche), ly - 8 + 2 * rapproche);
    }
  }
  const marche = t < E.saut ? ((Math.floor(t * 9) % 2) + 1) as 1 | 2 : 0;
  if (fondu === 0) {
    collerCaca(ctx, { categorie, lisere: 'brun', pied: marche, pose: saut > 0 && saut < 0.5 ? 'etire' : 'normal', yeux: t > E.coeur + 0.3 ? 'fermes' : 'ouverts' }, kx, ky);
    collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: 'brun', yeux: t > E.coeur + 0.3 ? 'fermes' : 'ouverts' }, lx, ly);
  } else {
    fondant(ctx, categorie, false, kx + fondu * 6, ky + fondu * 5, fondu);
    fondant(ctx, 'gros', true, lx - fondu * 6, ly + fondu * 5, fondu);
  }
  reflets(ctx, RIVIERE + 2, t, 0.42);
  berge(ctx, decor);
  if (eauY > 0) {
    // L'eau passe devant eux, et brunit un peu.
    for (const x of [kx, lx]) trempe(ctx, x - 14, RIVIERE + 2, 28, 20, eau.fond);
    const nuage = Math.sin(fondu * Math.PI);
    for (let i = 0; i < 5; i++) rect(ctx, 206 - (40 - i * 7) * nuage, RIVIERE + 4 + i * 3, (80 - i * 14) * nuage, 1, BRUN[i % 3]!);
    for (let x = 150; x < 262; x += 3) if (Math.sin(x * 0.4 + t * 5) > 0) rect(ctx, x, RIVIERE + 1 + Math.sin(x + t * 3), 3, 1, eau.surface);
  }
  gerbe(ctx, 206, RIVIERE + 3, t - E.glissade - 0.35, 26, [eau.surface, eau.clair], 0.5);
  bulles(ctx, 206, RIVIERE + 2, t, Math.sin(part(t, E.fonte, E.bulles + 0.6) * Math.PI));
  coeur(ctx, 206, 122, part(t, E.coeur, E.coeur + 1.5), true);

  const pres = (t > E.mains && t < E.glissade) || (t > E.fonte + 0.3 && t < E.bulles - 0.5);
  if (pres) grosPlan(ctx, 206, 146);

  // Un cœur de bulles remonte.
  const monte = part(t, E.bulles, E.duree - 0.6);
  if (monte > 0) {
    const [r, cy] = [entre(0.5, 2.1, doux(Math.min(1, monte * 1.6))), entre(RIVIERE - 4, 74, doux(monte)) + houle * 1.5];
    coeurDeBulles(ctx, 206, cy, r, t);
  }
  bergeDevant(ctx, t, SOIR, pres, pres);
}

/** Les rats de la berge. Ils ont fait le chemin depuis les quais, à pied. */
function assistance(ctx: Ctx, t: number, humeur: Humeur, rangs: readonly (readonly [Parameters<typeof rat>[2], number])[]): void {
  for (const [tenue, x] of rangs) rat(ctx, t, tenue, x, 149, { humeur, lueur: COUCHANT });
}

/** Le cœur de bulles qui sort de la rivière : trente bulles, dont on ne voit que celles hors de l'eau. */
export function coeurDeBulles(ctx: Ctx, cx: number, cy: number, r: number, t: number, eau = RIVIERE): void {
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const x = cx + 16 * Math.sin(a) ** 3 * r + Math.sin(t * 3 + i) * 0.8;
    const y = cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r;
    if (y > eau) continue;
    const taille = 2 + (i % 3);
    coller(ctx, image(`bulle ${taille}`, () => dessinerBulle(taille)), x - taille, y - taille);
  }
}

function dessinerGrainFinal(ctx: Ctx, t: number, decor: Decor): void {
  riviere(ctx, t, decor);
  const houle = Math.sin(t * 1.8);
  berge(ctx, decor);
  assistance(ctx, t, t > G.serre + 0.5 ? 'bravo' : t > G.fonte && t < G.flotte ? 'peur' : 'calme', [['dame', 8], ['marin', 28], ['enfant', 47]]);
  const [kx, ky] = [entre(30, 72, part(t, 0, 0.9)), 149];
  const [lx, ly] = [168, 156 + houle];
  nenuphar(ctx, 46, lx, 153 + houle);

  const tend = doux(part(t, G.bras, G.bras + 0.7));
  const fondu = part(t, G.fonte, G.chute);
  const flotte = part(t, G.flotte, G.arrive);
  const serre = doux(part(t, G.arrive, G.serre));

  // Kakette tend les bras vers lui, puis vers le grain, puis le serre.
  const yeux = serre >= 1 || clignement(t, 1.2) ? 'fermes' : 'ouverts';
  collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: 'brun', yeux }, lx, ly);

  // Le grain de maïs : tout ce qui reste de Kaka.
  let [gx, gy] = [kx, ky - 6];
  if (t > G.chute) {
    const chute = part(t, G.chute, G.flotte);
    [gx, gy] = [entre(kx, 92, chute), entre(ky - 6, RIVIERE, chute * chute) - Math.sin(chute * Math.PI) * 14];
    if (flotte > 0) [gx, gy] = [entre(92, lx - 26, doux(flotte)), RIVIERE + Math.sin(t * 3) * 1.4];
    if (serre > 0) [gx, gy] = [entre(lx - 26, lx, serre), entre(RIVIERE, ly - 6, serre) - Math.sin(serre * Math.PI) * 7];
  }
  if (fondu > 0.45) coller(ctx, image('grain', dessinerGrain), gx - 4, gy - 5);
  if (fondu < 1) {
    if (tend > 0 && fondu < 0.6) {
      bras(ctx, kx + 3, ky - 6, kx + 3 + 11 * tend, ky - 10);
      bras(ctx, kx + 3, ky - 3, kx + 3 + 11 * tend, ky - 3);
    }
    if (fondu > 0) fondant(ctx, 'petit', false, kx, ky, fondu);
    else collerCaca(ctx, { categorie: 'petit', lisere: 'brun', pied: t < 0.9 ? ((Math.floor(t * 10) % 2) + 1) as 1 | 2 : 0 }, kx, ky);
  }
  for (let i = 0; i < 14 && fondu > 0 && fondu < 1; i++) {
    const p = (hasard(i, 31) + t * 0.9) % 1;
    rect(ctx, kx + (hasard(i, 32) - 0.5) * 16, ky - p * 22, 2, 2, BRUN[i % 3]!);
  }
  gerbe(ctx, 92, RIVIERE, t - G.flotte, 12, [THEMES.riviere.eau.surface], 0.35);

  if (serre > 0.6) {
    // Contre elle.
    bras(ctx, lx - 10, ly - 9, lx - 3, ly - 4, 1);
    bras(ctx, lx + 8, ly - 9, lx + 2, ly - 4, 1);
  } else if (tend > 0) {
    const vise = flotte > 0.75 ? 7 : 0;
    bras(ctx, lx - 9, ly - 9, lx - 9 - 14 * tend, ly - 10 + vise);
    bras(ctx, lx - 9, ly - 6, lx - 9 - 14 * tend, ly - 6 + vise);
  }
  coeur(ctx, lx, 126, part(t, G.serre + 0.4, G.duree - 0.1), false);
  reflets(ctx, RIVIERE + 2, t, 0.42, { gauche: 83 });
  const chezLui = t > G.bras && t < G.chute - 0.3;
  const chezElle = t > G.serre;
  if (chezLui) grosPlan(ctx, 104, 138);
  if (chezElle) grosPlan(ctx, lx, 132);
  bergeDevant(ctx, t, SOIR, chezLui || chezElle, chezElle);
}

/** Assombrit tout ce qui est déjà peint, vers le bleu de la nuit. */
function assombrir(ctx: Ctx, force: number): void {
  const vers = (fin: number): number => Math.round(255 + (fin - 255) * force);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${vers(44)}, ${vers(52)}, ${vers(116)})`;
  ctx.fillRect(0, 0, VUE_LARGEUR, VUE_HAUTEUR);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * La rivière et son village, du couchant à la nuit noire. `couche` et `nuit` vont de 0 à 1.
 * `bord` peint la berge, que seul le niveau 1 possède. `fenetre` : l'éclat de chaque fenêtre du village.
 */
export function riviereLaNuit(ctx: Ctx, t: number, decor: Pick<Decor, 'fond'>, couche: number, nuit: number, bord: () => void, fenetre: (rang: number) => number): void {
  const eau = THEMES.riviere.eau;
  const [, milieu, pres] = decor.fond('riviere');
  coller(ctx, image('ciel sans soleil', () => peindreFonds('riviere', false)[0]), -100, 0);
  coller(ctx, image('soleil qui part', soleil), 200 - 28, 134 - 28 + couche * 44);
  // Le ciel passe au bleu : le couchant s'éteint par-dessous.
  ctx.globalAlpha = nuit * 0.85;
  ctx.drawImage(image('ciel de nuit', cielDeNuit), 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalAlpha = 1 - nuit;
  volDOiseaux(ctx, -60, 60, t, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(milieu!, -60, 8);
  ctx.drawImage(pres!, 40, 0);
  nappe(ctx, RIVIERE, t * 0.7, eau);
  for (let y = RIVIERE + 4; y < VUE_HAUTEUR; y += 3) {
    const l = (26 + Math.sin(y * 1.7 + t * 3) * 12 - (y - RIVIERE) * 0.2) * (1 - couche);
    if (l > 1) rect(ctx, 200 - l / 2 + Math.sin(y + t * 2) * 4, y, l, 1, eau.surface);
  }
  bord();
  assombrir(ctx, nuit * 0.8);

  // Les étoiles s'allument une à une, puis les fenêtres du village.
  for (let i = 0; i < 46; i++) {
    const age = nuit * 1.6 - hasard(i, 91) * 1.2;
    if (age <= 0) continue;
    ctx.globalAlpha = Math.min(1, age * 2) * (0.65 + 0.35 * Math.sin(t * 2 + i * 1.7));
    rect(ctx, hasard(i, 92) * VUE_LARGEUR, 6 + hasard(i, 93) ** 1.4 * 104, 1, i % 7 ? 1 : 2, i % 3 ? '#DDE4FF' : '#FFF3D0');
  }
  for (const [i, [vx, vy]] of VILLAGE.entries()) {
    ctx.globalAlpha = fenetre(i);
    rect(ctx, vx - 60 - 3, vy + 8 + (vy === 121 ? -2 : 3), 3, 4, '#FFD98A');
  }
  ctx.globalAlpha = 1;
}

/** Le soleil se couche, la nuit tombe, et Kakette regarde toujours vers les égouts. */
function dessinerGameOver(ctx: Ctx, t: number, decor: Decor): void {
  const couche = doux(part(t, O.couchant - 0.4, O.nuit - 0.4));
  const nuit = doux(part(t, O.couchant + 0.5, O.nuit + 0.4));
  riviereLaNuit(ctx, t, decor, couche, nuit, () => berge(ctx, decor), () => nuit);
  // Un seul rat est resté. Il a apporté sa lanterne.
  rat(ctx, t, 'gardien', 62, 149, { lueur: ['#4A2E5E', 0.3] });

  const houle = Math.sin(t * 1.8);
  const [lx, ly] = [212, 156 + houle];
  nenuphar(ctx, 46, lx, 153 + houle);
  collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: 'ambre', yeux: clignement(t, 1.9) ? 'fermes' : 'ouverts' }, lx, ly, true);
  assombrir(ctx, nuit * 0.35);
  lanterne(ctx, 73, 137, t, nuit);
  coeur(ctx, lx, 128, part(t, O.coeur, O.coeur + 1.5), false);
  reflets(ctx, RIVIERE + 2, t, 0.42, { gauche: 83 });
  const pres = t > O.nuit;
  if (pres) grosPlan(ctx, lx - 71, 128);
  bergeDevant(ctx, t, nuit > 0.5 ? NUIT : SOIR, pres, false, 34);
}

/** Un halo en trois cercles, sans dégradé : la lanterne du gardien. */
function lanterne(ctx: Ctx, x: number, y: number, t: number, force: number): void {
  for (const [r, a] of [[26, 0.1], [16, 0.16], [7, 0.3]] as const) {
    ctx.globalAlpha = a * force;
    ctx.fillStyle = '#FFC46A';
    for (let j = -r; j <= r; j += 1) {
      const demi = Math.round(Math.sqrt(r * r - j * j) + Math.sin(t * 5) * 0.6);
      ctx.fillRect(x - demi, y + j, demi * 2, 1);
    }
  }
  ctx.globalAlpha = force;
  rect(ctx, x - 1, y - 2, 3, 4, '#FFF3C0');
  ctx.globalAlpha = 1;
}

function dessinerEpuration(ctx: Ctx, t: number, categorie: Categorie): void {
  if (t < P.station) dessinerVanne(ctx, t, categorie);
  else if (t < P.champ) dessinerStation(ctx, t - P.station, t, categorie);
  else dessinerChamp(ctx, t);
  for (const moment of [P.station, P.champ]) rideau(ctx, VUE_LARGEUR / 2, 120, Math.min(1, Math.abs(t - moment) / 0.45) * 1.1);
}

/** La pluie s'arrête, et la vanne claque devant Kaka. */
function dessinerVanne(ctx: Ctx, t: number, categorie: Categorie): void {
  const choc = t - P.vanne;
  ctx.save();
  if (choc > 0 && choc < 0.35) ctx.translate(0, Math.round(Math.sin(choc * 70) * 3 * (1 - choc / 0.35)));
  coller(ctx, image('déversoir', deversoir), 0, 0);
  // Là-haut, sur le mur, on est venu en voisins. Avec un parapluie pour deux.
  const effroi: Humeur = choc > -0.15 && choc < 0.9 ? 'peur' : 'calme';
  const gris: Lueur = ['#33404F', 0.3];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, -10, VUE_LARGEUR, 54);
  ctx.clip();
  rat(ctx, t, 'monsieur', 44, 64, { humeur: effroi, lueur: gris }), rat(ctx, t, 'dame', 68, 64, { humeur: effroi, lueur: gris });
  rat(ctx, t, 'pêcheur', 318, 64, { humeur: effroi, regard: -1, lueur: gris });
  ctx.restore();
  parapluie(ctx, 57, 30, 'rouge');
  // L'intérieur du tuyau : l'eau file encore, Kaka arrive.
  const force = 1 - part(t, 0.4, P.arret);
  const niveau = 160 - 10 * force;
  rect(ctx, 148, niveau, 88, 164 - niveau, '#2C7F9E');
  for (let x = 148; x < 236; x += 4) if (Math.sin(x * 0.7 - t * 14) > 0) rect(ctx, x, niveau, 4, 1, '#A9E3EE');
  const approche = part(t, 0.7, P.vanne);
  if (choc < 0.1) collerCaca(ctx, { categorie, lisere: 'ambre', pied: ((Math.floor(t * 10) % 2) + 1) as 1 | 2 }, 192, 146 + approche * 14);
  const ferme = part(t, P.vanne - 0.16, P.vanne);
  ctx.save();
  ctx.beginPath();
  ctx.rect(140, 66, 104, 100);
  ctx.clip();
  coller(ctx, image('vanne', vanne), 144, 66 - 100 * (1 - ferme * ferme));
  ctx.restore();
  // La pluie faiblit, puis plus rien.
  ctx.fillStyle = '#A8C4D6';
  for (let i = 0; i < 150 * force; i++) {
    const y = (hasard(i, 41) * 240 + t * (300 + hasard(i, 42) * 120)) % 240;
    ctx.fillRect(Math.round(hasard(i, 43) * 430 - y * 0.15), Math.round(y - 12), 1, 9);
  }
  if (choc > 0 && choc < 0.7) gerbe(ctx, 192, 164, choc, 40, ['#A9E3EE', '#D9D2C8', '#8B8F96'], 0.7);
  reflets(ctx, 183, t, 0.34);
  // Chaque goutte fait son rond dans l'eau. Il y en a de moins en moins.
  for (let i = 0; i < 26 * Math.max(0.1, force); i++) {
    const age = (t * 1.6 + hasard(i, 44)) % 1;
    const tour = Math.floor(t * 1.6 + hasard(i, 44));
    const [x, y] = [hasard(i + tour * 7, 45) * VUE_LARGEUR, 188 + hasard(i + tour * 7, 46) * 26];
    ctx.globalAlpha = 0.7 * (1 - age);
    for (const cote of [-1, 1]) rect(ctx, x + cote * age * 9, y, 3, 1, '#CFEAF2');
  }
  ctx.globalAlpha = 1;
  bergeDevant(ctx, t, ['#10181E', '#3E5562'], false);
  ctx.restore();
}

/** Le bassin rond de la station d'épuration, et son grand bras qui tourne. */
function dessinerStation(ctx: Ctx, age: number, t: number, categorie: Categorie): void {
  coller(ctx, image('station', station), 0, 0);
  const [cx, cy, rx, ry] = [192, 158, 136, 34];
  const angle = age * 1.5 + 2.3;
  for (let i = 0; i < 40; i++) {
    const [a, r] = [hasard(i, 51) * 6.28 + age * 1.1, 0.2 + hasard(i, 52) * 0.72];
    rect(ctx, cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 7, 1, '#9FD0C0');
  }
  const [bx, by] = [cx + Math.cos(angle) * rx * 0.94, cy + Math.sin(angle) * ry * 0.94];
  const kaka = (): void => {
    const a = angle + 0.6;
    collerCaca(ctx, { categorie, lisere: 'brun', yeux: clignement(t) ? 'fermes' : 'pieds' }, cx + Math.cos(a) * rx * 0.68, cy + Math.sin(a) * ry * 0.68 + 7);
  };
  // Deux souris en blouse prennent des notes. Personne ne leur a rien demandé.
  const jour: Lueur = ['#8FB6C0', 0.12];
  rat(ctx, t, 'blouse', 30, 152, { regard: 1, lueur: jour }), rat(ctx, t, 'laborantine', 358, 154, { regard: -1, lueur: jour });
  const devant = Math.sin(angle) > 0;
  if (!devant) kaka();
  // La passerelle, son garde-corps et sa colonne.
  for (let i = 0; i <= 40; i++) {
    const p = i / 40;
    const [x, y] = [entre(cx, bx, p), entre(cy, by, p) - 9];
    rect(ctx, x - 2, y, 4, 4, '#4C5963');
    rect(ctx, x - 2, y, 4, 1, '#C9D3DA');
    if (i % 5 === 0) rect(ctx, x, y - 6, 1, 6, '#4C5963');
    rect(ctx, x - 2, y - 7, 4, 1, '#F2C230');
  }
  rect(ctx, cx - 7, cy - 18, 14, 20, '#4C5963');
  rect(ctx, cx - 5, cy - 18, 5, 20, '#8D9AA2');
  rect(ctx, cx - 9, cy - 21, 18, 4, '#C9D3DA');
  if (devant) kaka();
  // Le ciel et les cuves se retournent dans le bassin.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(192, 164, 130, 31, 0, 0, Math.PI * 2);
  ctx.clip();
  reflets(ctx, cy + 4, t, 0.26, { bas: 197, ecrase: 2.6, ondule: 1.4 });
  ctx.restore();
  herbesDevant(ctx, t, 34);
}

/** Un champ de tournesols. L'un d'eux a les yeux de Kaka. */
function dessinerChamp(ctx: Ctx, t: number): void {
  coller(ctx, image('ciel du champ', cielDuChamp), 0, 0);
  const fleur = (r: number, yeux?: 'ouverts' | 'fermes'): HTMLCanvasElement => image(`tournesol ${r} ${yeux}`, () => dessinerTournesol(r, yeux));
  const tige = (x: number, y: number, bas: number, large: number, penche: number): void => {
    for (let i = y; i < bas; i++) rect(ctx, x + penche * (1 - (i - y) / (bas - y)), i, large, 1, i % 2 ? '#3E8F3A' : '#357D33');
    for (const [dy, sens] of [[0.35, 1], [0.6, -1]] as const) {
      const fy = y + (bas - y) * dy;
      for (let i = 0; i < large * 4; i++) rect(ctx, x + sens * i + (sens > 0 ? large : 0), fy - i * 0.5 + (i > large * 2 ? (i - large * 2) * 0.8 : 0), 1, Math.max(1, large * 2 - i * 0.5), '#57A84A');
    }
  };
  for (const [rang, nombre, r, y, large] of [[0, 26, 4, 118, 1], [1, 15, 7, 134, 2], [2, 9, 11, 152, 3]] as const) {
    for (let i = 0; i < nombre; i++) {
      const x = ((i + 0.5 + (hasard(i, rang, 61) - 0.5) * 0.4) / nombre) * (VUE_LARGEUR + 30) - 15;
      if (rang === 2 && Math.abs(x - 192) < 34) continue;
      const vent = Math.sin(t * 1.4 + x * 0.03) * (rang + 1);
      const haut = y + (hasard(i, rang, 62) - 0.5) * 14;
      tige(x, haut, VUE_HAUTEUR, large, vent);
      const toile = fleur(r);
      coller(ctx, toile, x + vent - toile.width / 2 + large / 2, haut - toile.height / 2);
    }
  }
  abeilles(ctx, t);
  const vent = Math.sin(t * 1.2) * 3;
  tige(190, 104, VUE_HAUTEUR, 5, vent);
  const yeux = (t > P.clin && t < P.clin + 0.16) || (t > P.clin + 0.4 && t < P.clin + 0.56) || (t > P.duree && clignement(t)) ? 'fermes' : 'ouverts';
  const toile = fleur(17, yeux);
  coller(ctx, toile, 192 + vent - toile.width / 2, 98 - toile.height / 2);
  // Deux promeneurs. L'un des deux a bien vu la fleur cligner.
  const surpris: Humeur = t > P.clin && t < P.clin + 1.4 ? 'peur' : 'calme';
  rat(ctx, t, 'épicier', 62, 197, { humeur: surpris, lueur: ['#E8C860', 0.08] }), rat(ctx, t, 'mamie', 268, 198, { regard: -1, lueur: ['#E8C860', 0.08] });
  const pres = t > P.clin + 0.9;
  if (pres) grosPlan(ctx, 192, 100);
  herbesDevant(ctx, t, pres ? 46 : 36);
}

/** Des abeilles, qui se fichent bien de savoir qui elles butinent. */
function abeilles(ctx: Ctx, t: number): void {
  for (let i = 0; i < 7; i++) {
    const x = hasard(i, 2131) * VUE_LARGEUR + Math.sin(t * (0.9 + i * 0.1) + i) * 30;
    const y = 70 + hasard(i, 2132) * 90 + Math.sin(t * 2.1 + i * 2) * 8;
    rect(ctx, x, y, 5, 3, '#E8A81E'), rect(ctx, x + 1, y, 1, 3, '#2A2010'), rect(ctx, x + 3, y, 1, 3, '#2A2010');
    rect(ctx, x + 1, y - (Math.floor(t * 20 + i) % 2 ? 2 : 1), 3, 1, '#F4FAFF');
  }
}

// Les images peintes une fois.

function cielDeNuit(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  ['#1B2350', '#26306A', '#374485', '#4F5B9E', '#6F74B0'].forEach((t, i) => c.rect(0, i * 36, VUE_LARGEUR, i === 4 ? VUE_HAUTEUR : 36, t));
  // Des bandes tramées, comme le ciel du soir.
  for (let i = 1; i < 5; i++) for (let x = 0; x < VUE_LARGEUR; x++) for (let y = -6; y < 6; y++) if ((x + y) % 2 === 0 && (y < 0 ? y > -4 || x % 4 === 0 : y < 3)) c.point(x, i * 36 + y, ['#1B2350', '#26306A', '#374485', '#4F5B9E', '#6F74B0'][y < 0 ? i : i - 1]!);
  return c;
}

const soleil = (): Calque => new Calque(57, 57).ovale(28, 28, 27, 27, '#FFD98A').ovale(28, 28, 23, 23, '#FFEFC0');

function deversoir(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const bandes = ['#3B4A5C', '#46586C', '#54697E', '#67808F'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, bandes[Math.min(3, Math.floor((y / 150) * 3 + ((x + y) % 2) * 0.5))]!);
  for (let i = 0; i < 9; i++) c.ovale(hasard(i, 71) * 384, 10 + hasard(i, 72) * 22, 40, 11, '#33404F').ovale(hasard(i, 73) * 384, 6 + hasard(i, 74) * 12, 46, 10, '#2A3542');
  // Le mur de béton et son ouverture.
  for (let y = 44; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const joint = y % 24 === 20 || (x + (Math.floor(y / 24) % 2) * 32) % 64 === 0;
      c.point(x, y, y < 47 ? '#A9B4B8' : joint ? '#5B686E' : hasard(x >> 1, y >> 1, 75) > 0.85 ? '#6D7B81' : '#77868C');
    }
  }
  c.rect(136, 56, 112, 112, '#39444A').rect(140, 60, 104, 106, '#8D9AA2').rect(144, 64, 96, 102, '#39444A').rect(148, 66, 88, 98, '#141B20');
  for (let i = 0; i < 5; i++) c.rect(148 + i * 3, 66, 88 - i * 6, 98 - i * 3, ['#141B20', '#18222A', '#1C2932', '#20303A', '#243742'][i]!);
  // En bas, la rivière qu'il n'atteindra pas.
  return c.rect(0, 180, c.l, 36, '#2C6E8A').rect(0, 180, c.l, 2, '#8CC4D2').rect(120, 168, 144, 8, '#5B686E').rect(120, 168, 144, 2, '#A9B4B8');
}

function vanne(): Calque {
  const c = new Calque(96, 100).rect(0, 0, 96, 100, '#23292E').rect(2, 0, 92, 98, '#5F6A72').rect(2, 0, 4, 98, '#8D9AA2').rect(2, 94, 92, 4, '#39444A');
  for (let y = 10; y < 94; y += 28) c.rect(8, y, 80, 8, '#4C565D').rect(8, y, 80, 1, '#8D9AA2').rect(8, y + 8, 80, 1, '#39444A');
  for (let y = 4; y < 96; y += 14) for (const x of [10, 84]) c.rect(x, y, 3, 3, '#C9D3DA').rect(x + 1, y + 1, 2, 2, '#39444A');
  // Des bandes de danger, en bas.
  for (let y = 84; y < 94; y++) for (let x = 6; x < 92; x++) c.point(x, y, (x + y) % 16 < 8 ? '#F2C230' : '#23292E');
  return c;
}

function station(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const bandes = ['#8FC9E8', '#A9D8EE', '#C6E6F2', '#E2F3F2'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) c.point(x, y, bandes[Math.min(3, Math.floor((y / 110) * 3 + ((x + y) % 2) * 0.5))]!);
  for (const [x, y, l] of [[60, 28, 26], [250, 20, 34], [340, 44, 20]] as const) c.ovale(x, y, l, 5, '#FFFFFF').ovale(x - 6, y - 4, l * 0.5, 5, '#FFFFFF');
  c.ovale(80, 128, 150, 24, '#7DB56B').ovale(320, 130, 140, 26, '#6BA65E');
  // Les gros digesteurs ronds.
  for (const [x, r] of [[66, 28], [330, 34], [276, 22]] as const) {
    c.ovale(x, 104 - r * 0.5, r, r * 0.9, '#6E8790').ovale(x - r * 0.1, 102 - r * 0.5, r * 0.9, r * 0.8, '#A9BEC4').ovale(x - r * 0.3, 98 - r * 0.6, r * 0.4, r * 0.4, '#CFDEE0').rect(x - r, 104 - r * 0.5, r * 2, 40, '#8CA3AA').rect(x - r, 104 - r * 0.5, 4, 40, '#CFDEE0').rect(x + r - 5, 104 - r * 0.5, 5, 40, '#6E8790');
  }
  c.rect(94, 104, 154, 7, '#4C5963').rect(94, 105, 154, 2, '#C9D3DA');
  c.rect(0, 128, c.l, 88, '#8DBB74');
  for (let i = 0; i < 240; i++) c.rect(hasard(i, 81) * 384, 130 + hasard(i, 82) * 86, 1, 2, '#6BA65E');
  // Le bassin.
  return c.ovale(192, 163, 152, 45, '#5B686E').ovale(192, 159, 152, 44, '#C3CDD0').ovale(192, 160, 142, 38, '#6E7D82').ovale(192, 162, 138, 35, '#4E9C8E').ovale(192, 164, 130, 31, '#5DB0A0');
}

function cielDuChamp(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const bandes = ['#4FA8E0', '#74BEEA', '#9CD3F0', '#C9E8F2', '#F2F0D0'];
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const p = (y / 120) * 4;
      const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
      c.point(x, y, bandes[Math.min(4, Math.floor(p) + (p % 1 > trame ? 1 : 0))]!);
    }
  }
  for (const [x, y, l] of [[80, 34, 34], [286, 26, 40], [350, 60, 22]] as const) c.ovale(x, y, l, 6, '#FFFFFF').ovale(x - 8, y - 5, l * 0.5, 6, '#FFFFFF').ovale(x + 8, y - 3, l * 0.4, 5, '#FFFFFF');
  return c.ovale(60, 128, 180, 18, '#8CBF5E').ovale(320, 130, 170, 20, '#7AB04F').rect(0, 126, c.l, 90, '#5E9A3E');
}
