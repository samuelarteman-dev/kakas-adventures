// L'écran titre : l'affiche d'un grand film d'amour. Sur un rebord de toilettes.
import { clignement, collerCaca } from '../affichage/animation';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { grainesAuVent, volDOiseaux } from '../affichage/vie';
import { Calque, couleur, hasard } from '../dessins/calque';
import { peindreFonds } from '../dessins/decors';
import { arbre, maison } from '../dessins/details';
import { blocDeTexte, ecrire, largeurTexte } from '../dessins/police';
import { dessinerCoeur } from '../dessins/bestiaire';
import { cielNoir, stationDehors } from '../dessins/espace';
import { dessinerCabine } from '../dessins/prairie';
import { dessinerTerre } from '../dessins/terre';
import type { Affiche } from '../niveau/fiche';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES, TEXTES_FESTIVAL } from '../textes';
import { bras, tourne } from './outils';
import { dessinerCouple } from './ouverture';
import { LEVE_DE_L_AFFICHE } from './ouverture-festival';
import { dessinerPrairie, feteDeScene, feuDArtifice, type Fusee } from './prairie';

/** Milieu du couple, et hauteur du rebord où il se tient. */
const COUPLE = { x: 116, y: 187 };
/** Milieu du bouton de départ, au bout de sa chaîne. */
export const POIGNEE = { x: 266, y: 152 };

/** L'affiche du niveau choisi : le couchant des égouts, ou l'espace. Le titre du jeu ne bouge pas. */
export function dessinerTitre(ctx: Ctx, t: number, { decor, sousTitre }: Affiche): void {
  if (decor === 'espace') dessinerEspace(ctx, t);
  else if (decor === 'prairie') dessinerFeteAuLoin(ctx, t);
  else dessinerCouchant(ctx, t);
  poserLeTitre(ctx, sousTitre, decor === 'espace' ? '#0A0E22' : decor === 'prairie' ? '#1A0A34' : '#5A1F3E');

  if (decor === 'espace') tourne(ctx, COUPLE.x, HAUT_DU_VOL + 8, Math.sin(t * 0.5) * 0.24, () => dessinerCouple(ctx, COUPLE.x, HAUT_DU_VOL + 20 + Math.sin(t * 0.9) * 2, t, 27));
  else if (decor === 'prairie') dessinerSurLeToit(ctx, t);
  else dessinerCouple(ctx, COUPLE.x, COUPLE.y, t, 27);
  const age = (t % 3.2) / 3.2;
  if (age < 0.6) {
    const coeur = image('cœur false', () => dessinerCoeur());
    const [x, y] = decor === 'espace' ? [COUPLE.x, HAUT_DU_VOL + 16] : decor === 'prairie' ? [TOIT.x, TOIT.y] : [COUPLE.x, COUPLE.y];
    coller(ctx, coeur, x - 3 + Math.sin(t * 4) * 2, y - 34 - age * 26);
  }
}

/** Le nom du jeu, toujours à la même place, et une phrase en dessous. `encre` : le contour de la phrase. */
export function poserLeTitre(ctx: Ctx, phrase: string, encre: string): void {
  const [l1, l2] = [image('titre haut', () => grandTitre(TEXTES.titre.split(' ')[0]!)), image('titre bas', () => grandTitre(TEXTES.titre.split(' ')[1]!))];
  coller(ctx, l1, (VUE_LARGEUR - l1.width) / 2, 3);
  coller(ctx, l2, (VUE_LARGEUR - l2.width) / 2, 43);
  const bloc = image(`affiche ${phrase}`, () => blocDeTexte(phrase, 300, '#FFF8DC', encre));
  coller(ctx, bloc, (VUE_LARGEUR - bloc.width) / 2, 90);
}

function dessinerCouchant(ctx: Ctx, t: number): void {
  coller(ctx, image('affiche', affiche), 0, 0);
  volDOiseaux(ctx, 0, 112, t + 14, 1);
  grainesAuVent(ctx, -40, 92, t);
  // Les rayons du soleil brillent sur l'eau de la cuvette.
  for (let i = 0; i < 16; i++) {
    const brille = Math.sin(t * 1.6 + i * 2.1);
    if (brille > 0.55) rect(ctx, 20 + hasard(i, 5) * 340, 100 + hasard(i, 6) * 76, 1, 1, '#FFF8DC');
  }
  // La chaîne de la chasse d'eau descend derrière le titre.
  const balance = Math.sin(t * 1.3) * 1.5;
  for (let y = 0; y < POIGNEE.y - 4; y += 4) {
    const x = POIGNEE.x + balance * (y / POIGNEE.y);
    rect(ctx, x - 1, y, 3, 4, '#5B3A22');
    rect(ctx, x, y + (y % 8 ? 0 : 1), 1, 2, '#FFE9A8');
  }
}

/** Dans l'espace, le couple flotte à cette hauteur. */
const HAUT_DU_VOL = 150;
/** La Terre fait un tour en autant de secondes, en autant de vues. */
const [TOUR, VUES] = [150, 180];

/** Même affiche, autre vie : la Terre à la place du soleil, une sangle à la place de la chaîne. */
function dessinerEspace(ctx: Ctx, t: number): void {
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.9);
    rect(ctx, hasard(i, 21) * VUE_LARGEUR, 4 + hasard(i, 22) * 200, 1, 1, i % 4 ? '#DDE4FF' : '#FFF3D0');
  }
  ctx.globalAlpha = 1;
  const vue = Math.floor((t / TOUR) * VUES) % VUES;
  const terre = image(`Terre de l'affiche ${vue}`, () => dessinerTerre(58, vue / VUES));
  coller(ctx, terre, COUPLE.x - terre.width / 2, 158 - terre.height / 2);
  coller(ctx, image('station dehors', stationDehors), 306, 92 + Math.sin(t * 0.4) * 1.5);
  // La sangle du bouton, qui ondule faute de poids.
  for (let y = 0; y < POIGNEE.y - 4; y += 2) {
    const x = POIGNEE.x + Math.sin(t * 0.9 + y * 0.035) * 3 * Math.sin((y / (POIGNEE.y - 4)) * Math.PI);
    rect(ctx, x - 3, y, 7, 2, '#5A2A10');
    rect(ctx, x - 2, y, 5, 2, '#F08A2A');
    if (y % 6 === 0) rect(ctx, x, y, 1, 2, '#FFD0A0');
  }
}

/** Le milieu du toit de la cabine, là où ils sont assis. */
const TOIT = { x: 74, y: 158 } as const;

/** Le premier plan de l'ouverture : la prairie, la scène, le feu d'artifice. La cabine est devant, ils sont assis sur son toit. */
function dessinerFeteAuLoin(ctx: Ctx, t: number): void {
  const fete = { ...feteDeScene(t), drop: 0.5 + (t % 4) };
  dessinerPrairie(ctx, { dx: 0, leve: LEVE_DE_L_AFFICHE, fete, ecran: 'fond', nuit: 0.55 });
  // Une salve toutes les quatre secondes, de chaque côté du titre. Une fois sur deux, un caca-smiley.
  const salve = Math.floor(t / 4);
  const droite: Fusee = salve % 2 ? [0.6, 360, 70, 23, 2, true] : [0.6, 358, 74, 24, salve % 5];
  feuDArtifice(ctx, t % 4, [droite, [1.2, 20 + hasard(salve, 792) * 8, 66, 24, (salve + 2) % 5], [1.8, 24 + hasard(salve, 793) * 20, 104, 18, (salve + 3) % 5]]);
  // Le cordon d'un pass trois jours, à la place de la chaîne.
  const balance = Math.sin(t * 1.2) * 2;
  for (let y = 0; y < POIGNEE.y - 4; y += 2) {
    const cx = POIGNEE.x + balance * (y / POIGNEE.y) + Math.sin(t * 1.6 + y * 0.05) * 0.8;
    rect(ctx, cx - 3, y, 7, 2, '#3A0C3C');
    rect(ctx, cx - 2, y, 5, 2, Math.floor(y / 10) % 2 ? '#FF5AA8' : '#2FC4C0');
    if (y % 10 === 4) rect(ctx, cx, y, 1, 2, '#FFF3D8');
  }
}

/** Assis au bord, la tête un peu penchée l'un vers l'autre. Ils ont la meilleure place. */
function dessinerSurLeToit(ctx: Ctx, t: number): void {
  const { x, y } = TOIT;
  const yeux = clignement(t) ? 'fermes' : 'ouverts';
  const cabine = image('cabine true', () => dessinerCabine(true, TEXTES_FESTIVAL.occupe));
  coller(ctx, cabine, x - cabine.width / 2, y - 14);
  const bouge = Math.sin(t * Math.PI * 2) * 0.05;
  bras(ctx, x - 5, y - 6, x + 4, y - 6, 3);
  tourne(ctx, x - 13, y, 0.07 + bouge, () => collerCaca(ctx, { categorie: 'gros', yeux, lisere: true }, x - 13, y + 1));
  tourne(ctx, x + 13, y, -0.07 + bouge, () => collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, lisere: true }, x + 13, y + 1));
}

/** Un mot en lettres de 35 px, brunes et luisantes, qui gouttent un peu. */
function grandTitre(mot: string): Calque {
  const E = 5;
  const petit = new Calque(largeurTexte(mot), 9);
  ecrire(petit, mot, 0, 0, '#FFFFFF');
  const c = new Calque(petit.l * E + 8, 7 * E + 14);
  const plein = (x: number, y: number): boolean => petit.lire(x, y) !== 0;
  const corps = couleur('#B86C34');
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < petit.l; x++) {
      if (!plein(x, y)) continue;
      c.rect(3 + x * E, 3 + y * E, E, E, corps);
      // Les coins libres s'arrondissent d'un pixel.
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
        if (!plein(x + dx, y) && !plein(x, y + dy)) c.point(3 + x * E + (dx > 0 ? E - 1 : 0), 3 + y * E + (dy > 0 ? E - 1 : 0), 0);
      }
      // Quelques coulures sous les lettres, jamais dedans : le mot reste lisible.
      if (y === 6 && hasard(x, y, mot.length) > 0.7) c.rect(4 + x * E, 3 + 7 * E, 3, 2 + Math.floor(hasard(x, 3, mot.length) * 4), corps);
    }
  }
  const avant = c.copie();
  const vide = (x: number, y: number): boolean => avant.lire(x, y) === 0;
  c.teinter('#8A4B20', (x, y) => vide(x, y + 1) || vide(x, y + 2) || vide(x + 1, y));
  c.teinter('#E0A060', (x, y) => !vide(x, y - 1) && vide(x, y - 2) && !vide(x + 1, y));
  c.teinter('#FFE2B8', (x, y) => vide(x, y - 1) && !vide(x + 2, y) && !vide(x - 1, y) && x % 9 < 6);
  // Le contour sombre bouche les petits creux, le clair ne fait que le tour du mot.
  return c.contour('#3B1F0E').contour('#3B1F0E').contour('#FFF3DC');
}

function affiche(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const [ciel, collines] = peindreFonds('riviere', false);
  c.coller(ciel, -40, -14).coller(collines, -30, -8);
  // Au loin, le village où l'on ne tire jamais la chasse après minuit.
  for (const [x, y, eglise] of [[196, 141, false], [330, 142, false], [346, 128, true], [363, 139, false]] as const) {
    maison(c, x, y, eglise);
    c.rect(x - 3, y + (eglise ? -2 : 3), 3, 4, '#FFD9A0');
    // La colline cache le pied des murs.
    c.rect(x - 9, 153, 20, 14, '#96446F');
  }
  for (const [x, y, r] of [[14, 152, 10], [34, 156, 8], [178, 152, 8], [210, 154, 6], [316, 154, 7], [378, 150, 9]] as const) arbre(c, x, y, r);
  for (let y = 158; y < 184; y += 6) for (let x = 0; x < c.l; x++) if (hasard(x >> 2, y, 3) > 0.78) c.point(x, y + Math.round(Math.sin(x * 0.05)), '#A8527C');
  // Un soleil énorme, juste derrière eux.
  const [sx, sy, r] = [COUPLE.x, 160, 50];
  for (let y = sy - r - 5; y < VUE_HAUTEUR; y++) {
    for (let x = sx - r - 5; x <= sx + r + 5; x++) {
      const d = Math.hypot(x - sx, y - sy);
      if (d <= r) c.point(x, y, d > r - 5 ? '#FFE9A0' : '#FFF8DC');
      else if (d <= r + 4 && (x + y) % 2 === 0) c.point(x, y, '#FFE9A0');
    }
  }
  // Le rebord de porcelaine, d'un bout à l'autre de l'écran.
  c.rect(0, 185, c.l, 31, '#46677D').rect(0, 186, c.l, 30, '#E4F0F6').rect(0, 187, c.l, 4, '#FFFFFF').rect(0, 199, c.l, 1, '#9BBBCD').rect(0, 200, c.l, 16, '#BCD5E1').rect(0, 200, c.l, 3, '#A5C4D4');
  for (let x = 0; x < c.l; x++) if (hasard(x >> 3, 9) > 0.7) c.rect(x, 193, 1, 1, '#FFFFFF');
  for (const x of [COUPLE.x - 14, COUPLE.x + 14]) c.rect(x - 9, 188, 19, 2, '#A5C4D4');
  return c;
}
