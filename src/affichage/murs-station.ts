// Ce qui vit et bouge sur les murs de la station : hublots, écrans, bulles, chaussettes en orbite, habitants à part, et le lever de soleil.
// Tout se calcule depuis l'horloge et la place de Kaka, sans mémoire. Aucun effet sur le jeu.
import { BOCAL, dessinerBocal, dessinerChaussette, dessinerCle, dessinerFleur, dessinerMicrobe, dessinerOeil, dessinerSortie, PLANTE, type Fleur, type Microbe } from '../dessins/betes-station';
import { Calque, hasard } from '../dessins/calque';
import type { Detail, Paroi } from '../dessins/paroi';
import { gyrophares, HAUT_DES_GYROPHARES, PRISON, REGARDS, SORTIE } from '../dessins/paroi-station';
import { quartierEn, type NomQuartier } from '../niveau/quartiers';
import { TUILE, VUE_LARGEUR } from '../reglages';
import type { Point, Zone } from '../regles/monde';
import { FLEURS_CHANTENT } from '../son/concerts-station';
import { mettreEnScene, regardVers, type Vie } from './habitants';
import { coller, image, rect, type Ctx } from './images';
import { collerHublot, gyrophare, lueurEn, type Ambiance } from './vie-station';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;
const borner = (a: number, bas: number, haut: number): number => Math.max(bas, Math.min(haut, a));

// ——— Le lever de soleil. Trois secondes, d'un hublot à l'autre.
export const LEVER = 3;
/** Sa force, de 0 à 1. */
const eclat = (depuis: number): number => (depuis > 0 && depuis < LEVER ? Math.min(1, Math.sin((depuis / LEVER) * Math.PI) * 1.5) : 0);
/** Où est le rayon, en px de l'écran : il entre par la gauche et sort par la droite. */
const rayon = (depuis: number): number => -90 + (depuis / LEVER) * (VUE_LARGEUR + 180);

// ——— Les habitants qui ont leur façon à eux d'entrer en scène.
mettreEnScene('microbe', ({ ctx, nom, x, y, n, t, vie }) => {
  // Kaka passe : il se colle à la vitre et l'acclame. Il n'a pas souvent de visite.
  const pres = Math.abs(vie.kaka - x) < 96;
  const humeur = vie.humeur === 'peur' ? 'peur' : pres ? 'bravo' : 'calme';
  const vue = Math.floor(t * (pres ? 6 : 1.4) + n * 0.37) % 4;
  const regard = regardVers(vie.kaka - x);
  coller(ctx, image(`bocal ${nom} ${vue} ${regard} ${humeur}`, () => dessinerBocal(nom as Microbe, vue, regard, humeur)), x - BOCAL.l / 2, y - BOCAL.h);
});
mettreEnScene('germe', ({ ctx, nom, x, y, n, t, vie, humeur }) => {
  const [vue, regard] = [Math.floor(t * 2 + n) % 2, regardVers(vie.kaka - x)];
  const h = humeur === 'soleil' ? 'calme' : humeur;
  coller(ctx, image(`germe ${nom} ${vue} ${regard} ${h}`, () => dessinerMicrobe(new Calque(32, 32), nom as Microbe, 16, 15, 8, vue, regard, h)), x - 16, y - 27 - Math.abs(Math.sin(t * 2.2 + n)) * 3);
});
/** Une plante : elle suit le soleil, la musique, ou l'odeur. */
mettreEnScene('fleur', ({ ctx, nom, x, y, n, t, vie, quartier }) => {
  const jour = eclat(vie.depuis);
  const dx = vie.kaka - x;
  const chante = quartier === 'jungle';
  const gourmande = quartier === 'compost';
  const pas = Math.floor(vie.temps / 0.125) % 16;
  const temps = FLEURS_CHANTENT.some((d) => pas === d || (d === 14 && pas === 15));
  // Au compost, Kaka n'est pas un caca : c'est un repas de fête.
  const attire = jour > 0 ? (rayon(vie.depuis) - x) / 30 : gourmande ? dx / 11 : dx / 40;
  const penche = Math.round(borner(attire + Math.sin(t * 1.3 + n) * 1.4, -8, 8) / 2) * 2;
  const bouche = gourmande && Math.abs(dx) < 120 ? (Math.floor(t * 3 + n) % 3 ? 'miam' : 'close') : chante && temps ? 'chante' : 'close';
  const cligne = modulo(t + hasard(n, 723) * 6, 4.2) < 0.14;
  const haut = 28 + (Math.floor(n * 7.3) % 5) * (chante ? 6 : 4);
  const epanouie = jour > 0.3 || (chante && temps);
  coller(ctx, image(`fleur ${nom} ${haut} ${penche} ${bouche} ${cligne} ${epanouie}`, () => dessinerFleur(nom as Fleur, haut, penche, bouche, cligne, epanouie)), x - PLANTE.x, y - PLANTE.h);
  const age = modulo(t * 0.42 + hasard(n, 724) * 3, 3);
  if (gourmande && age < 1 && Math.abs(dx) < 90) coller(ctx, image('petit cœur', petitCoeur), x + penche * 2 + Math.sin(age * 8) * 2, y - haut - 16 - age * 14);
  // Elles chantent : des notes montent.
  if (chante && temps) for (let i = 0; i < 2; i++) rect(ctx, x + penche * 2 + 9 + i * 5, y - haut - 12 - i * 4, 2, 2, '#FFD8F0'), rect(ctx, x + penche * 2 + 10 + i * 5, y - haut - 17 - i * 4, 1, 5, '#FFD8F0');
});
const petitCoeur = (): Calque => new Calque(5, 5).rect(0, 1, 5, 1, '#F06AA0').rect(0, 0, 2, 1, '#F06AA0').rect(3, 0, 2, 1, '#F06AA0').rect(1, 2, 3, 1, '#F06AA0').point(2, 3, '#F06AA0').point(1, 1, '#FFD0E8');
/** La tête en bas : (x, y) est la place de ses pieds, au plafond. */
mettreEnScene('envers', ({ ctx, nom, x, y, n, t, vie, humeur, portrait }) => {
  const dort = nom === 'dormeur';
  const court = nom === 'pilote';
  const p = portrait(`gens/${nom}`, Math.floor(t * (court ? 7 : 0.8) + n) % 2, dort ? 0 : regardVers(x - vie.kaka), dort && humeur !== 'peur' ? (humeur === 'soleil' ? 'soleil' : 'bravo') : humeur);
  ctx.save();
  ctx.translate(Math.round(x - p.x), Math.round(y + p.y + (dort ? Math.sin(t * 0.9 + n) * 2 : court ? Math.abs(Math.sin(t * 11)) * 2 : 0)));
  ctx.scale(1, -1);
  ctx.drawImage(p.toile, 0, 0);
  ctx.restore();
  // Il ronfle, et ses « z » tombent vers le haut. Ou l'inverse.
  if (dort) for (let i = 0; i < 3; i++) {
    const age = modulo(t * 0.35 + i / 3, 1);
    const [zx, zy, l] = [x + 10 + age * 14 + Math.sin(age * 8) * 2, y + 52 + age * 22, 3 + Math.round(age * 2)];
    rect(ctx, zx, zy, l, 1, '#C8D8F0'), rect(ctx, zx, zy + l, l, 1, '#C8D8F0');
    for (let k = 1; k < l; k++) rect(ctx, zx + l - 1 - k, zy + k, 1, 1, '#C8D8F0');
  }
});
/** En apesanteur : il flotte, il ne touche rien. */
mettreEnScene('flotte', ({ ctx, nom, x, y, n, t, vie, humeur, portrait }) => {
  const p = portrait(`gens/${nom}`, Math.floor(t * 1.2 + n) % 2, regardVers(vie.kaka - x), humeur);
  ctx.drawImage(p.toile, Math.round(x - p.x + Math.sin(t * 0.37 + n) * 5), Math.round(y - p.y + Math.sin(t * 0.9 + n * 1.7) * 4));
});
/** Attablé : on ne voit pas ses jambes. */
const TABLE = 10;
mettreEnScene('table', ({ ctx, nom, x, y, n, t, vie, humeur, portrait }) => {
  const p = portrait(`gens/${nom}`, Math.floor(t * 1.6 + n) % 2, regardVers(vie.kaka - x), (vie.colere ?? 0) > 0.6 ? 'peur' : humeur);
  const h = p.y - TABLE;
  ctx.drawImage(p.toile, 0, 0, p.toile.width, h, Math.round(x - p.x), Math.round(y - p.y), p.toile.width, h);
});
/** Celui qui est dehors. Il salue Kaka, puis il comprend, et il lâche sa clé. */
mettreEnScene('station', ({ ctx, x, y, t, vie }) => {
  const dx = vie.kaka - x;
  const compris = dx > -34;
  const [px, py] = [Math.round(x + Math.sin(t * 0.5) * 5), Math.round(y + Math.sin(t * 0.8) * 4)];
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 96, y - 78, SORTIE.l, SORTIE.h);
  ctx.clip();
  // Son câble le retient à la coque.
  for (let i = 0; i < 30; i++) rect(ctx, px + 14 + i * 1.9, py - 40 - i * 1.3 + Math.sin(i * 0.3 + t) * 3, 2, 1, i % 2 ? '#C8B0C8' : '#8A7AA8');
  coller(ctx, image(`sortie ${compris} ${Math.floor(t * 4) % 2}`, () => dessinerSortie(compris ? 'comprend' : 'salue', Math.floor(t * 4) % 2)), px - 28, py - 60);
  // Plus Kaka s'éloigne, plus la clé aussi.
  const loin = compris ? borner(dx + 34, 0, 200) : 0;
  if (compris) coller(ctx, image(`clé ${Math.floor(t * 3) % 8}`, () => dessinerCle(Math.floor(t * 3) % 8)), px - 40 - loin * 0.34, py - 40 + loin * 0.1);
  ctx.restore();
});

/** Fait vivre le mur. L'ordre compte : la lumière du dehors, puis ce qui flotte dedans. */
export function animerMursStation(ctx: Ctx, paroi: Paroi, zone: Zone, camera: Point, t: number, vie: Vie, { alerte, phase }: Ambiance): void {
  const [ox, oy] = [zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y];
  const la = quartierEn(zone, { x: camera.x + VUE_LARGEUR / 2 })!.cle;
  for (const { x, y, r, dehors } of paroi.bouches) if (r && dehors && x + ox > -r && x + ox < VUE_LARGEUR + r) collerHublot(ctx, Math.round(x + ox), Math.round(y + oy), r, t, dehors);
  const visible = ({ x, dessin }: Detail): boolean => x + ox < VUE_LARGEUR && x + ox + dessin.l > 0;
  for (const d of paroi.details) if (visible(d)) animerDetail(ctx, d, Math.round(d.x + ox), Math.round(d.y + oy), t, vie);
  if (zone.decor !== 'cargo') gyrophares(paroi.calque.l).forEach((x, i) => gyrophare(ctx, Math.round(x + ox), HAUT_DES_GYROPHARES + oy, phase + i * 1.3, alerte));
  flotter(ctx, la, camera.x, oy, t);
  if (zone.decor === 'salleOdile') chezOdile(ctx, ox, oy, t, vie);
  leverDuSoleil(ctx, paroi, ox, oy, t, vie.depuis);
}

/** L'œil suit Kaka. Il cligne de temps en temps, pour avoir l'air naturel. */
function animerDetail(ctx: Ctx, d: Detail, x: number, y: number, t: number, vie: Vie): void {
  const oeil = REGARDS.get(d.dessin);
  if (oeil) {
    const ferme = modulo(t + d.x * 0.017, 5.3);
    const ouvert = ferme < 0.12 ? 0 : ferme < 0.24 ? 0.5 : 1;
    const regard = Math.round(borner((vie.kaka - (x + oeil.x)) / 90, -1, 1) * 4) / 4;
    const teinte = (vie.colere ?? 0) > 0.5 ? 'rouge' : 'vert';
    const { r } = oeil;
    coller(ctx, image(`œil ${r} ${regard} ${ouvert} ${teinte}`, () => dessinerOeil(r, regard, ouvert, teinte)), x + oeil.x - (r * 4 + 2) / 2, y + oeil.y - (r * 2 + 4) / 2);
    return;
  }
  const bulles = (bx: number, by: number, teinte: string, combien = 3): void => {
    for (let k = 0; k < combien; k++) {
      const age = modulo(t * 0.4 + k / combien + d.x * 0.01, 1);
      ctx.globalAlpha = 0.9 * (1 - age);
      rect(ctx, bx + Math.sin(age * 9 + k * 2) * 4, by - age * 18, 2, 2, teinte);
    }
    ctx.globalAlpha = 1;
  };
  switch (d.quoi) {
    case 'mousse qui déborde': case 'seau d’expérience ratée': return bulles(x + d.dessin.l * 0.4, y + 6, '#A4F0D0', 4);
    case 'distillation': return bulles(x + d.dessin.l * 0.3, y + 10, '#D8B0F0');
    case 'machine à café': case 'grille-pain': return bulles(x + d.dessin.l * 0.5, y, '#C8C0CC');
    case 'tonneau qui fermente': case 'tas d’épluchures': case 'bac à compost': return bulles(x + d.dessin.l * 0.5, y + 2, '#A8C088');
    case 'goutte-à-goutte': case 'courge sous perfusion': return bulles(x + d.dessin.l * 0.5, y + d.dessin.h * 0.5, '#C8E0F0', 2);
    case 'avis aux deux portraits': {
      // Une ligne balaie les portraits : la machine compare.
      const ligne = modulo(t * 14 + d.x, d.dessin.h - 14);
      ctx.globalAlpha = 0.35;
      rect(ctx, x + 4, y + 9 + ligne, d.dessin.l - 8, 1, '#F0A0A8');
      ctx.globalAlpha = 1;
      return;
    }
    case 'gyrophare vert': return lueurEn(ctx, x + d.dessin.l / 2, y + 8, 14, '#5FF0B8', 0.3 + 0.3 * Math.sin(t * 2.4));
    case 'néon vert': case 'nid d’ampoules': return lueurEn(ctx, x + d.dessin.l / 2, y + d.dessin.h / 2, 18, '#E8D0A0', 0.25 + 0.1 * Math.sin(t * 3 + d.x));
  }
}

type Epave = (cran: number) => Calque;
const chaussette = (corps: string, clair: string): Epave => (cran) => dessinerChaussette(cran, [corps, clair]);
/** Un petit objet qui tourne sur lui-même, en huit crans. */
const tige = (dessin: (c: Calque, dx: number, dy: number) => void): Epave => (cran) => {
  const c = new Calque(22, 22);
  dessin(c, Math.cos(cran * 0.785), Math.sin(cran * 0.785));
  return c;
};
const EPAVES: Record<string, Epave> = {
  'chaussette bleue': chaussette('#6A8AB0', '#C8D8F0'), 'chaussette rose': chaussette('#A86A80', '#F0C8D0'), 'chaussette verte': chaussette('#5E8A74', '#B8E0C8'),
  'brosse à dents': tige((c, x, y) => c.trait(11 - x * 8, 11 - y * 8, 11 + x * 8, 11 + y * 8, '#14101C', 4).trait(11 - x * 7, 11 - y * 7, 11 + x * 7, 11 + y * 7, '#B87A8E', 2).trait(11 + x * 5 - y * 2, 11 + y * 5 + x * 2, 11 + x * 8 - y * 2, 11 + y * 8 + x * 2, '#F0F0F4', 2)),
  stylo: tige((c, x, y) => c.trait(11 - x * 7, 11 - y * 7, 11 + x * 6, 11 + y * 6, '#0E1220', 3).trait(11 - x * 6, 11 - y * 6, 11 + x * 5, 11 + y * 5, '#8FA6E0', 1).ovale(11 + x * 7, 11 + y * 7, 1, 1, '#E8D8C0')),
  boulon: tige((c, x, y) => c.trait(11 - x * 4, 11 - y * 4, 11 + x * 4, 11 + y * 4, '#0E1220', 4).trait(11 - x * 4, 11 - y * 4, 11 + x * 4, 11 + y * 4, '#A8B4D4', 2).ovale(11 - x * 4, 11 - y * 4, 3, 3, '#6A7AA0')),
  nouille: (cran) => { const c = new Calque(26, 22); for (let i = 0; i < 24; i++) c.rect(1 + i, 10 + Math.sin(i * 0.5 + cran * 0.785) * 5, 2, 3, '#1A1420'); for (let i = 0; i < 24; i++) c.rect(1 + i, 11 + Math.sin(i * 0.5 + cran * 0.785) * 5, 2, 1, '#D8B888'); return c; },
  fourchette: tige((c, x, y) => c.trait(11 - x * 8, 11 - y * 8, 11 + x * 4, 11 + y * 4, '#A8B4D4', 2).trait(11 + x * 4 - y * 2, 11 + y * 4 + x * 2, 11 + x * 9 - y * 2, 11 + y * 9 + x * 2, '#C8D4E8').trait(11 + x * 4 + y * 2, 11 + y * 4 - x * 2, 11 + x * 9 + y * 2, 11 + y * 9 - x * 2, '#C8D4E8')),
  'boule d’eau': (cran) => { const c = new Calque(16, 16); const v = Math.sin(cran * 0.785); return c.ovale(8, 8, 5 + v, 5 - v, '#6A6AA0').ovale(8, 8, 4 + v, 4 - v, '#A8B0E0').ovale(6, 6, 1.4, 1.2, '#F4F0FF'); },
  pétale: tige((c, x, y) => c.ovale(11 + x * 2, 11 + y * 2, 4, 2.4, '#C86AA8').ovale(11 + x, 11 + y, 2, 1.2, '#F4B8E0')),
  épluchure: (cran) => { const c = new Calque(20, 18); for (let i = 0; i < 16; i++) c.rect(2 + i, 8 + Math.sin(i * 0.4 + cran * 0.785) * 4, 2, 3, i % 5 ? '#8A6A54' : '#5E8A5E'); return c; },
  éprouvette: tige((c, x, y) => c.trait(11 - x * 7, 11 - y * 7, 11 + x * 6, 11 + y * 6, '#0E1A1C', 5).trait(11 - x * 6, 11 - y * 6, 11 + x * 5, 11 + y * 5, '#BCE0D4', 3).trait(11, 11, 11 + x * 5, 11 + y * 5, '#8E66C4', 3)),
};
const EN_ORBITE: Partial<Record<NomQuartier, readonly (keyof typeof EPAVES)[]>> = {
  cabine: ['chaussette bleue', 'brosse à dents', 'chaussette rose', 'chaussette verte'], conduit: ['boulon', 'chaussette bleue', 'stylo'], paillasses: ['éprouvette', 'stylo', 'éprouvette'], quarantaine: ['éprouvette', 'chaussette verte'],
  cantine: ['nouille', 'fourchette', 'nouille', 'chaussette rose', 'nouille'], semis: ['boule d’eau', 'boule d’eau', 'boule d’eau', 'pétale', 'boule d’eau'], jungle: ['pétale', 'pétale', 'boule d’eau', 'chaussette verte'], compost: ['épluchure', 'épluchure', 'pétale'],
};
/** Les orphelins : ils font le tour de la station, personne ne les réclame. */
function flotter(ctx: Ctx, quartier: NomQuartier, camX: number, oy: number, t: number): void {
  EN_ORBITE[quartier]?.forEach((quoi, i) => {
    const l = VUE_LARGEUR + 60;
    const x = modulo(hasard(i, 701) * l + t * (i % 2 ? -7 : 9) * (0.7 + hasard(i, 702)) - camX * 0.9, l) - 30;
    const y = oy + 52 + hasard(i, 703) * 74 + Math.sin(t * (0.4 + hasard(i, 704) * 0.5) + i) * 8;
    const cran = Math.floor(modulo(t * (0.7 + hasard(i, 705) * 0.6) * (i % 2 ? -1 : 1), 8));
    coller(ctx, image(`épave ${quoi} ${cran}`, () => EPAVES[quoi]!(cran)), x - 11, y - 11);
  });
  if (quartier === 'jungle' || quartier === 'compost') for (let i = 0; i < 16; i++) {
    // Du pollen, ou des moucherons. Il vaut mieux ne pas savoir.
    const x = modulo(hasard(i, 711) * 400 + t * 5 * (0.5 + hasard(i, 712)) - camX, 400) - 8;
    rect(ctx, x, oy + 46 + hasard(i, 713) * 96 + Math.sin(t * 1.2 + i) * 6, 1, 1, quartier === 'jungle' ? '#F0B8E0' : '#B8A0A8');
  }
}

/** Blanc chirurgical, froid. Puis elle s'énerve. */
function chezOdile(ctx: Ctx, ox: number, oy: number, t: number, { colere = 0 }: Vie): void {
  // Les barreaux de la prison passent devant les microbes, au tour d'après : ici, juste leur lueur.
  lueurEn(ctx, ox + PRISON.x + PRISON.l / 2, oy + PRISON.y + 14, 40, '#8AE0C0', 0.2);
  for (let i = 0; i < 7; i++) {
    // Le froid descend du plafond.
    const age = modulo(t * 0.16 + hasard(i, 741), 1);
    ctx.globalAlpha = 0.4 * (1 - age);
    rect(ctx, ox + 20 + hasard(i, 742) * 340 + age * 10, oy + 34 + age * 30, 12 + age * 16, 3 + age * 3, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
  if (colere <= 0.02) return;
  ctx.globalAlpha = 0.5 * colere;
  rect(ctx, ox, oy + 32, 384, 128, '#C81E30');
  ctx.globalAlpha = 0.45 * colere;
  // Le bas de la pièce sombre, le haut brûle.
  const voile = ctx.createLinearGradient(0, oy + 32, 0, oy + 160);
  voile.addColorStop(0, 'rgba(255,60,60,1)');
  voile.addColorStop(0.45, 'rgba(255,60,60,0)');
  ctx.fillStyle = voile;
  ctx.fillRect(ox, oy + 32, 384, 128);
  ctx.globalAlpha = 1;
}

/** Un rayon d'or traverse la pièce, d'un hublot à l'autre. La poussière brille, les ombres tournent. */
function leverDuSoleil(ctx: Ctx, paroi: Paroi, ox: number, oy: number, t: number, depuis: number): void {
  const force = eclat(depuis);
  if (force <= 0) return;
  const [centre, haut, bas] = [rayon(depuis), oy + 32, oy + 160];
  // Toute la pièce se dore un peu.
  ctx.globalAlpha = 0.13 * force;
  rect(ctx, 0, haut, VUE_LARGEUR, bas - haut, '#FFB850');
  ctx.globalAlpha = 1;
  // Le rayon : large, penché, avec l'ombre des croisillons dedans.
  const pente = 70;
  const pan = (gauche: number, droite: number, alpha: number): void => {
    const lisse = ctx.createLinearGradient(centre + gauche, 0, centre + droite, 0);
    lisse.addColorStop(0, 'rgba(255,196,96,0)');
    lisse.addColorStop(0.3, `rgba(255,206,116,${alpha})`);
    lisse.addColorStop(0.7, `rgba(255,214,130,${alpha})`);
    lisse.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = lisse;
    ctx.beginPath();
    ctx.moveTo(centre + gauche - pente / 2, haut);
    ctx.lineTo(centre + droite - pente / 2, haut);
    ctx.lineTo(centre + droite + pente / 2, bas);
    ctx.lineTo(centre + gauche + pente / 2, bas);
    ctx.fill();
  };
  pan(-86, -14, 0.34 * force);
  pan(-4, 34, 0.28 * force);
  pan(44, 92, 0.34 * force);
  // Chaque ouverture jette son propre cône, qui tourne avec le soleil.
  for (const { x, y, r = 34 } of paroi.bouches) {
    const [px, py] = [x + ox, y + oy];
    if (px < -80 || px > VUE_LARGEUR + 80) continue;
    lueurEn(ctx, px, py, r + 14, '#FFE0A0', force * 0.9);
    const vise = borner(px + (centre - px) * 0.7, px - 150, px + 150);
    const cone = ctx.createLinearGradient(px, py - r * 0.5, vise, bas);
    cone.addColorStop(0, 'rgba(255,226,160,0)');
    cone.addColorStop(0.22, `rgba(255,226,160,${0.44 * force})`);
    cone.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(px - r * 0.7, py - r * 0.5);
    ctx.lineTo(px + r * 0.7, py - r * 0.5);
    ctx.lineTo(vise + r * 1.9, bas);
    ctx.lineTo(vise - r * 1.9, bas);
    ctx.fill();
  }
  // L'ombre de chacun tourne autour de ses pieds.
  for (const { qui, x, y } of paroi.habitants) {
    const px = x + ox;
    if (px < -40 || px > VUE_LARGEUR + 40 || /^(envers|flotte|table|station)/.test(qui)) continue;
    const vers = borner((px - centre) / 6, -34, 34);
    ctx.globalAlpha = 0.34 * force;
    ctx.fillStyle = '#0A0410';
    ctx.beginPath();
    ctx.moveTo(px - 7, y + oy);
    ctx.lineTo(px + 7, y + oy);
    ctx.lineTo(px + 6 + vers, y + oy + 5);
    ctx.lineTo(px - 6 + vers, y + oy + 5);
    ctx.fill();
  }
  // La poussière : invisible le reste du temps, évidemment.
  for (let i = 0; i < 46; i++) {
    const [px, py] = [centre - 100 + hasard(i, 751) * 200 + Math.sin(t * 0.8 + i) * 6, haut + 4 + hasard(i, 752) * (bas - haut - 8) + Math.cos(t * 0.6 + i * 1.3) * 5];
    ctx.globalAlpha = force * (0.45 + 0.55 * Math.sin(t * 5 + i * 2.1));
    if (ctx.globalAlpha > 0.05) rect(ctx, px, py, i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 3 ? '#FFF0C0' : '#FFFFFF');
  }
  ctx.globalAlpha = 1;
}
