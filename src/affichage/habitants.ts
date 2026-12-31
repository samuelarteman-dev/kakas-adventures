// Ceux qui vivent dans les murs des niveaux 1 et 2. Ils bougent, suivent Kaka du regard, et réagissent à ce qui lui arrive.
// Tout se calcule depuis l'horloge, sans mémoire. Aucun effet sur le jeu.
import { Calque, eteindre } from '../dessins/calque';
import { halo } from '../dessins/details';
import { dessinerPersonne, GENS, type Personne } from '../dessins/gens';
import { estStation } from '../dessins/fonds-station';
import type { Habitant, Paroi } from '../dessins/paroi';
import { dessinerBete, type Bete } from '../dessins/petites-betes';
import { dessinerRatDebout, RAT_DEBOUT, type Humeur, type Regard, type Tenue } from '../dessins/rats';
import { quartierEn, type NomQuartier } from '../niveau/quartiers';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import type { Point, Zone } from '../regles/monde';
import { image, rect, type Ctx } from './images';

/** Ce que les murs savent de la partie. */
export interface Vie {
  /** L'horloge de la partie, en s : la musique du combat bat avec elle. */
  temps: number;
  /** Où est Kaka, en px de l'écran. */
  kaka: number;
  humeur: Humeur;
  /** Depuis combien de temps le grand moment a commencé, en s. L'infini s'il n'y en a pas eu. */
  depuis: number;
  /** Le combat a commencé : on se cache. */
  combat: boolean;
  /** L'humeur d'ODILE, de 0 à 1. À 1, sa pièce est rouge. */
  colere?: number;
}
export const SEUL: Vie = { temps: 0, kaka: 0, humeur: 'calme', depuis: Infinity, combat: false };

/** Vers quelle couleur on éteint les habitants, et de combien : ils restent derrière Kaka. */
const OMBRE: Record<NomQuartier, readonly [string, number]> = {
  siphon: ['#C4D8E2', 0.3], colonne: ['#1E2A3E', 0.12], quais: ['#12363A', 0.24], villeDesRats: ['#1C3A3C', 0.2], marche: ['#183A3C', 0.2], champignons: ['#2C2048', 0.22], jouets: ['#251E46', 0.26], file: ['#2A0E20', 0.2], club: ['#26101A', 0.2],
  riviere: ['#8E4E68', 0.25], cabine: ['#3A2C3A', 0.2], conduit: ['#141C44', 0.2], paillasses: ['#12262A', 0.2], quarantaine: ['#12262A', 0.15], cantine: ['#1E2A34', 0.2], semis: ['#2A1838', 0.2], jungle: ['#1E1430', 0.18], compost: ['#241430', 0.18],
  salleOdile: ['#C8DCE6', 0.28], cargo: ['#2A2116', 0.25],
};

/** D'autres espèces, dessinées ailleurs : la station y range les siennes. */
export type Dessinateur = (nom: string, vue: number, regard: Regard, humeur: Humeur) => { calque: Calque; x: number; y: number };
const ESPECES: Record<string, Dessinateur> = {
  rat: (nom, vue, regard, humeur) => ({ calque: dessinerRatDebout(nom as Tenue, vue, regard, humeur), x: RAT_DEBOUT.x, y: RAT_DEBOUT.sol }),
  gens: (nom, vue, regard, humeur) => ({ calque: dessinerPersonne(nom as Personne, vue, regard, humeur), x: GENS.x, y: GENS.sol }),
  bete: (nom, vue, regard, humeur) => {
    const calque = dessinerBete(nom as Bete, vue, regard, humeur);
    return { calque, x: calque.l / 2, y: calque.h };
  },
};
export const accueillir = (espece: string, dessinateur: Dessinateur): void => void (ESPECES[espece] = dessinateur);

/** Ce qu'on sait d'un habitant au moment de le montrer. (x, y) : ses pieds, à l'écran. */
export interface Entree { ctx: Ctx; nom: string; x: number; y: number; n: number; t: number; vie: Vie; humeur: Humeur; quartier: NomQuartier; portrait: (qui: string, vue: number, regard: Regard, humeur: Humeur) => { toile: HTMLCanvasElement; x: number; y: number } }
/** Certains ont leur façon à eux d'entrer en scène : la tête en bas, au fond d'un bocal, dehors. */
const ENTREES: Record<string, (e: Entree) => void> = {};
export const mettreEnScene = (espece: string, entree: (e: Entree) => void): void => void (ENTREES[espece] = entree);

const VOLANTS = new Set(['bete/chauve-souris', 'bete/libellule', 'bete/lucioles']);

const memoire = new Map<string, { toile: HTMLCanvasElement; x: number; y: number }>();
function portrait(qui: string, vue: number, regard: Regard, humeur: Humeur, quartier: NomQuartier): { toile: HTMLCanvasElement; x: number; y: number } {
  const cle = `${qui} ${vue} ${regard} ${humeur} ${quartier}`;
  let p = memoire.get(cle);
  if (!p) {
    const [espece, nom] = qui.split('/') as [string, string];
    const { calque, x, y } = ESPECES[espece]!(nom, vue, regard, humeur);
    const [vers, part] = OMBRE[quartier];
    memoire.set(cle, (p = { toile: image(`habitant ${cle}`, () => eteindre(calque, vers, part)), x, y }));
  }
  return p;
}

/** Vers où il regarde. Juste en face, il regarde le joueur. */
export const regardVers = (dx: number): Regard => (Math.abs(dx) < 26 ? 0 : dx > 0 ? 1 : -1);

/** Il tremble : le tuyau du plafond vient de cogner. */
const cogne = (depuis: number): number => (depuis < 2.2 ? 1 - depuis / 2.2 : 0);

export function dessinerHabitants(ctx: Ctx, paroi: Paroi, zone: Zone, camera: Point, t: number, vie: Vie): void {
  const [ox, oy] = [zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y];
  // Le grand moment : dans les égouts on applaudit la chasse, dans la station on met ses lunettes de soleil.
  const auSoleil = estStation(zone.decor);
  const moment: Humeur = auSoleil ? (vie.depuis > 0.25 && vie.depuis < 3.1 ? 'soleil' : 'calme') : vie.depuis > 1.1 && vie.depuis < 3.4 ? 'bravo' : 'calme';
  for (const h of paroi.habitants) {
    const [x, y] = [h.x + ox, h.y + oy];
    if (x < -50 || x > VUE_LARGEUR + 50 || y < -10 || y > VUE_HAUTEUR + 70) continue;
    const humeur = vie.humeur !== 'calme' ? vie.humeur : moment;
    vivant(ctx, h, x, y, t, vie, humeur, quartierEn(zone, { x: h.x + zone.col * TUILE })!.cle);
  }
}

function vivant(ctx: Ctx, { qui, n }: Habitant, x: number, y: number, t: number, vie: Vie, humeur: Humeur, quartier: NomQuartier): void {
  if (qui === 'kevin') return kevin(ctx, x, y, t);
  if (qui === 'danseur') return danseur(ctx, x, y, t, n, vie);
  const [espece, nom] = qui.split('/') as [string, string];
  const entree = ENTREES[espece];
  if (entree) return entree({ ctx, nom, x, y, n, t, vie, humeur, quartier, portrait: (q, vue, regard, h) => portrait(q, vue, regard, h, quartier) });
  const vole = VOLANTS.has(qui);
  const vif = humeur === 'bravo' ? 5 : vole ? 6 : 1.3;
  const vue = Math.floor(t * vif + n * 0.37) % 2;
  if (vole) x += Math.sin(t * 0.5 + n) * 34, y += Math.sin(t * 1.3 + n * 2) * 9;
  // Deux yeux dans le noir : ils se ferment souvent, et ne restent pas longtemps.
  if (qui === 'bete/yeux' && (t + n * 2.3) % 4.2 < 0.16) return;
  const saute = humeur === 'bravo' && !vole ? -Math.abs(Math.sin(t * 7 + n * 1.7)) * 3 : 0;
  const tremble = humeur === 'peur' ? Math.round(Math.sin(t * 34 + n)) : 0;
  const p = portrait(qui, vue, regardVers(vie.kaka - x), humeur, quartier);
  ctx.drawImage(p.toile, Math.round(x - p.x) + tremble, Math.round(y - p.y + saute));
}

/** Kévin, au troisième. On ne voit que ses pieds, son pyjama rayé, et le journal qui dépasse. */
function kevin(ctx: Ctx, x: number, y: number, t: number): void {
  const tape = Math.sin(t * 6) > 0.3 && t % 5 < 2 ? 1 : 0;
  for (const s of [0, 1]) {
    const px = x - 14 + s * 11;
    for (let i = 0; i < 4; i++) rect(ctx, px + i * 2, y - 11, 2, 6, i % 2 ? '#7A94B8' : '#D8DCE8');
    rect(ctx, px - 1, y - 5 - (s ? tape : 0), 9, 3, '#B0605E');
    rect(ctx, px + 1, y - 7, 4, 2, '#D8AC9C');
  }
}

/** Au club : des ombres dansent. Dès que Raoul charge, il n'y a plus que des yeux sous les tables. */
function danseur(ctx: Ctx, x: number, y: number, t: number, n: number, vie: Vie): void {
  if (vie.combat) {
    const [r, g] = [15, regardVers(vie.kaka - x)];
    rect(ctx, x - r, y - 20, r * 2, 3, '#5A2430');
    rect(ctx, x - r, y - 20, r * 2, 1, '#C88A5E');
    for (let i = 0; i < 10; i++) rect(ctx, x - r + i * 3, y - 17, 3, 9 + (i % 2) * 2, i % 2 ? '#4A1A28' : '#3C1420');
    rect(ctx, x - 11, y - 7, 22, 7, '#0A0306');
    if ((t + n * 0.7) % 2.6 > 0.14) for (const s of [-5, 3]) rect(ctx, x + s, y - 6, 3, 4, '#E8D8C8'), rect(ctx, x + s + (g > 0 ? 2 : g < 0 ? 0 : 1), y - 5, 1, 2, '#0A0306');
    return;
  }
  const pas = Math.floor(t * 4 + n * 0.5) % 4;
  const toile = image(`danseur ${n % 3} ${pas}`, () => ombreQuiDanse(n % 3, pas));
  ctx.drawImage(toile, Math.round(x - 20), Math.round(y - 52 - (pas & 1)));
}
function ombreQuiDanse(n: number, pas: number): Calque {
  const c = new Calque(40, 54);
  const [x, d, o] = [20, pas === 0 ? -2 : pas === 2 ? 2 : 0, '#120509'];
  const leve = (a: number): number => (pas + a) % 4 < 2 ? -13 : 3;
  c.trait(x - 3, 38, x - 6 - d, 53, o, 3).trait(x + 3, 38, x + 5 - d, 53, o, 3).ovale(x + d * 0.5, 31, 7 + (n === 1 ? 1 : 0), 10, o).ovale(x + d, 15, 6, 6, o);
  for (const s of [-1, 1]) c.ovale(x + d + s * 6, 8, 3.6, 3.6, o).trait(x + s * 5 + d * 0.5, 26, x + s * 15 + d, 26 + leve(s > 0 ? 0 : 2), o, 3);
  c.trait(x - 6, 38, x - 15 + d, 44, o, 2).trait(x - 15 + d, 44, x - 18, 36, o, 1);
  if (n === 1) c.forme([[x - 7, 32], [x + 7, 32], [x + 11, 44], [x - 11, 44]], o);
  if (n === 2) c.rect(x + d - 7, 6, 14, 3, o).rect(x + d - 4, 1, 8, 6, o);
  // La lumière du bar accroche leur épaule.
  return c.teinter('#6A2A3A', (px, py, avant) => avant !== 0 && c.lire(px - 1, py) === 0 && py < 42);
}

/** Les lampes : chacune son petit halo. Quand la chasse passe, elles tremblent. */
export function dessinerLampes(ctx: Ctx, paroi: Paroi, zone: Zone, camera: Point, t: number, depuis: number): void {
  const [ox, oy] = [zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y];
  const choc = cogne(depuis);
  paroi.lampes.forEach(({ x, y, r, teinte }, i) => {
    const [px, py] = [x + ox, y + oy];
    if (px < -r || px > VUE_LARGEUR + r || py < -r || py > VUE_HAUTEUR + r) return;
    ctx.globalAlpha = (0.8 + 0.1 * Math.sin(t * 2.1 + i * 1.7)) * (1 - choc * 0.45 * (0.5 + 0.5 * Math.sin(depuis * 15 + i)));
    ctx.drawImage(image(`lampe ${r} ${teinte}`, () => halo(r, teinte)), Math.round(px - r + choc * 3 * Math.sin(depuis * 30 + i)), Math.round(py - r));
  });
  ctx.globalAlpha = 1;
}
