// L'affiche de chaque niveau : un grand film d'amour, dans un égout, dans l'espace, sur le toit d'une cabine.
import { clignement, collerCaca } from '../affichage/animation';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { Calque, couleur, hasard } from '../dessins/calque';
import { plaqueDeRue } from '../dessins/enseignes';
import { barreaux, BOUCHE, capsule, CHEZ_LUI, FUITE, galerie, GONDOLE, gondoleFlanc, gondoleFond, LANTERNES, lanterneEn } from '../dessins/galerie';
import { dessinerRatDebout, RAT_DEBOUT, type Regard } from '../dessins/rats';
import { blocDeTexte, ecrire, largeurTexte } from '../dessins/police';
import { dessinerCoeur } from '../dessins/bestiaire';
import { dessinerChaussette, dessinerOeil, dessinerSortie } from '../dessins/betes-station';
import { cielNoir } from '../dessins/espace';
import { dessinerPersonne } from '../dessins/gens';
import { brosseEnOrbite, TOUR as TOUR_DE_L_AFFICHE, tourDeLAffiche } from '../dessins/plans-station';
import { dessinerCabine } from '../dessins/prairie';
import { dessinerTerre } from '../dessins/terre';
import type { Affiche } from '../niveau/fiche';
import { VUE_LARGEUR } from '../reglages';
import { TEXTES, TEXTES_FESTIVAL } from '../textes';
import { MURS_EGOUTS } from '../textes-murs';
import { halo } from './boucle';
import { bras, doux, tourne } from './outils';
import { dessinerCouple } from './ouverture';
import { LEVE_DE_L_AFFICHE } from './ouverture-festival';
import { dessinerPrairie, feteDeScene, feuDArtifice, type Fusee } from './prairie';

/** Dans l'espace, le milieu du couple. */
const COUPLE = { x: 116 } as const;
const PLAQUE_DU_QUAI = MURS_EGOUTS.plaques[0]!;
/** Milieu du bouton de départ, au bout de sa chaîne. */
export const POIGNEE = { x: 266, y: 152 };

/** L'affiche du niveau choisi : la galerie, l'espace ou la prairie. Le titre du jeu ne bouge pas. */
export function dessinerTitre(ctx: Ctx, t: number, { decor, sousTitre }: Affiche): void {
  if (decor === 'espace') dessinerEspace(ctx, t);
  else if (decor === 'prairie') dessinerFeteAuLoin(ctx, t);
  else dessinerGalerie(ctx, t);
  poserLeTitre(ctx, sousTitre, decor === 'espace' ? '#0A0E22' : decor === 'prairie' ? '#1A0A34' : '#06120F');

  if (decor === 'espace') tourne(ctx, COUPLE.x, HAUT_DU_VOL + 8, Math.sin(t * 0.5) * 0.24, () => dessinerCouple(ctx, COUPLE.x, HAUT_DU_VOL + 20 + Math.sin(t * 0.9) * 2, t, 27));
  else if (decor === 'prairie') dessinerSurLeToit(ctx, t);
  const age = (t % 3.2) / 3.2;
  if (age < 0.6) {
    const coeur = image('cœur false', () => dessinerCoeur());
    const [x, y] = decor === 'espace' ? [COUPLE.x, HAUT_DU_VOL + 16] : decor === 'prairie' ? [TOIT.x, TOIT.y] : [EN_GONDOLE.x + 14, EN_GONDOLE.y];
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

/** Les pieds du couple, dans la gondole. */
const EN_GONDOLE = { x: 104, y: 186 } as const;

/** Une galerie d'égout, et une promenade en gondole. Au bout, la rivière. */
function dessinerGalerie(ctx: Ctx, t: number): void {
  coller(ctx, image('galerie', galerie), 0, 0);
  // Les lanternes tremblent un peu, et l'eau les répète.
  for (const [i, lampe] of LANTERNES.entries()) {
    const { x, y, r } = lanterneEn(lampe);
    const force = 0.13 + 0.03 * Math.sin(t * 7 + i * 2.3) + 0.02 * Math.sin(t * 17 + i);
    halo(ctx, x, y, r * 1.7, '#FFC060', force);
    rect(ctx, x - r / 6, y - r / 5, r / 3, r / 2.6, '#FFF0B0');
    rect(ctx, x - r / 6 - 1, y - r / 5 - 1, r / 3 + 2, 1, '#0A1614');
  }
  for (let i = 0; i < 34; i++) {
    const p = hasard(i, 1321);
    const y = FUITE.y + 8 + p * p * 74;
    const large = (y - FUITE.y) * 1.25;
    const brille = Math.sin(t * (1.2 + hasard(i, 1322)) + i * 1.7);
    if (brille < 0.1) continue;
    const pres = i % 3 === 0;
    const x = FUITE.x + (pres ? (hasard(i, 1323) - 0.5) * 12 * (1 + p) : (hasard(i, 1323) - 0.5) * 2 * large) + Math.sin(t + i) * 1.5;
    rect(ctx, x, y, 2 + p * 9 * brille, 1, pres ? '#FFD890' : i % 3 === 1 ? '#6AA888' : '#3E7E66');
  }
  // La lune et la pluie tombent par la bouche ouverte.
  ctx.fillStyle = '#A8C8F0';
  ctx.globalAlpha = 0.11 + 0.015 * Math.sin(t * 0.8);
  for (const e of [0, 7]) {
    ctx.beginPath();
    ctx.moveTo(BOUCHE.x - 20 + e, 13);
    ctx.lineTo(BOUCHE.x + 20 - e, 13);
    ctx.lineTo(162 - e * 2, 198);
    ctx.lineTo(72 + e * 2, 198);
    ctx.fill();
  }
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 26; i++) {
    const p = (hasard(i, 1331) + t * (1.1 + hasard(i, 1332) * 0.4)) % 1;
    rect(ctx, BOUCHE.x - 17 + hasard(i, 1333) * 34 + p * (hasard(i, 1334) * 56 - 6), 8 + p * 184, 1, 5 + p * 4, '#C8DCF4');
  }
  ctx.globalAlpha = 1;
  // Le tuyau fuit, goutte après goutte.
  const chute = (t * 0.8) % 1;
  if (chute < 0.7) rect(ctx, 318, 84 + (chute / 0.7) ** 2 * 112, 2, 3, '#8AB8A8');
  else for (const d of [-1, 1]) rect(ctx, 318 + d * (chute - 0.7) * 24, 194 - Math.sin(((chute - 0.7) / 0.3) * Math.PI) * 6, 1, 1, '#B8D8C8');

  // Raoul, derrière ses barreaux : deux yeux, deux dents. Il cligne. Il a tout son temps.
  const { x: rx, y: ry } = CHEZ_LUI;
  const regard = Math.round(Math.sin(t * 0.5) * 1.6);
  // À peine plus clair que le noir : une grosse tête, deux oreilles.
  rect(ctx, rx - 22, ry - 12, 44, 58, '#0C0F12'), rect(ctx, rx - 18, ry - 17, 36, 6, '#0C0F12'), rect(ctx, rx - 22, ry - 24, 11, 12, '#0C0F12'), rect(ctx, rx + 11, ry - 24, 11, 12, '#0C0F12');
  for (const cote of [-1, 1]) {
    const [ex, l] = [rx + cote * 11, 11];
    if (clignement(t, 1.7)) rect(ctx, ex - l / 2, ry + 2, l, 1, '#7A3A10');
    else {
      halo(ctx, ex, ry + 1, 11, '#FF7A1E', 0.1);
      rect(ctx, ex - l / 2, ry - 1, l, 5, '#FF8A1E'), rect(ctx, ex - l / 2 + 1, ry - 3, l - 2, 9, '#FF8A1E'), rect(ctx, ex - l / 2 + 2, ry - 2, l - 5, 3, '#FFC860');
      rect(ctx, ex - 1 + regard, ry - 2, 3, 7, '#1A0604');
    }
  }
  rect(ctx, rx - 14, ry + 13, 28, 2, '#3A1010');
  for (const x of [rx - 9, rx + 1]) rect(ctx, x, ry + 14, 9, 16, '#FFF6CF'), rect(ctx, x + 7, ry + 14, 2, 16, '#D8C98E'), rect(ctx, x, ry + 29, 9, 1, '#D8C98E');
  coller(ctx, image('barreaux', barreaux), 0, 0);
  const plaque = image('plaque du quai', () => plaqueDeRue(PLAQUE_DU_QUAI));
  coller(ctx, plaque, VUE_LARGEUR - plaque.width - 6, 86);

  // Sur le quai, l'accordéoniste. Il connaît leur chanson.
  const rat = (tenue: 'accordéon' | 'marin', vue: number, regarde: Regard, x: number, sol: number): void => coller(ctx, image(`rat ${tenue} ${vue} ${regarde}`, () => dessinerRatDebout(tenue, vue, regarde)), x - RAT_DEBOUT.x, sol - RAT_DEBOUT.sol);
  rat('accordéon', Math.floor(t * 1.6) % 2, -1, 326, 209);
  if ((t * 0.5) % 1 < 0.7) {
    const p = ((t * 0.5) % 1) / 0.7;
    const [nx, ny] = [304 - p * 20 + Math.sin(p * 9) * 3, 170 - p * 26];
    ctx.globalAlpha = 1 - p;
    rect(ctx, nx, ny, 3, 2, '#F8E8C0'), rect(ctx, nx + 2, ny - 6, 1, 7, '#F8E8C0'), rect(ctx, nx + 3, ny - 6, 2, 2, '#F8E8C0');
    ctx.globalAlpha = 1;
  }

  // La gondole : un rouleau vide, une bougie dans une capsule, et un rat qui pousse.
  const [gx, gy] = [EN_GONDOLE.x - GONDOLE.l / 2 - 6, EN_GONDOLE.y - GONDOLE.plancher + Math.sin(t * 1.1) * 1.2];
  const roulis = Math.sin(t * 0.9) * 0.012;
  tourne(ctx, EN_GONDOLE.x, 190, roulis, () => {
    coller(ctx, image('gondole, fond', gondoleFond), gx, gy);
    rat('marin', Math.floor(t * 0.7) % 2, 1, 40, gy + 32);
    dessinerCouple(ctx, EN_GONDOLE.x + 14, gy + GONDOLE.plancher - 2, t, 27);
    const [bx, by] = [gx + 146, gy + 14];
    halo(ctx, bx + 9, by - 1, 20 + Math.sin(t * 9), '#FFD070', 0.14);
    coller(ctx, image('capsule', capsule), bx, by);
    const f = Math.floor(t * 9) % 3;
    rect(ctx, bx + 8 + (f === 1 ? 1 : 0), by - 5 - (f === 2 ? 1 : 0), 2, 6, '#FFB040'), rect(ctx, bx + 8, by - 2, 3, 3, '#FFE9A0');
    coller(ctx, image('gondole, flanc', gondoleFlanc), gx, gy);
  });
  // L'eau lèche le carton. Il tient. Pour l'instant.
  for (let x = gx + 14; x < gx + 176; x += 3) rect(ctx, x, 203 + Math.round(Math.sin(x * 0.2 + t * 2.4)), 3, 1, (x | 0) % 4 ? '#5A9C78' : '#A8D8B4');
  for (let y = 205; y < 216; y += 2) for (let x = gx + 24; x < gx + 166; x += 8) if (hasard(x | 0, y, 1341) > 0.45) rect(ctx, x + Math.sin(t * 1.6 + y) * 2, y, 6, 1, y < 210 ? '#8A8464' : '#3E5A48');

  // La chaîne du bouton pend de la voûte.
  const balance = Math.sin(t * 1.3) * 1.5;
  for (let y = 0; y < POIGNEE.y - 4; y += 4) {
    const x = POIGNEE.x + balance * (y / POIGNEE.y);
    rect(ctx, x - 1, y, 3, 4, '#0A1614');
    rect(ctx, x, y + (y % 8 ? 0 : 1), 1, 2, '#D8E4DC');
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
  // Une chaussette et une brosse à dents tournent autour de la Terre. Elles ne retomberont jamais.
  enOrbite(ctx, t, false);
  const vue = Math.floor((t / TOUR) * VUES) % VUES;
  const terre = image(`Terre de l'affiche ${vue}`, () => dessinerTerre(58, vue / VUES));
  coller(ctx, terre, COUPLE.x - terre.width / 2, 158 - terre.height / 2);
  enOrbite(ctx, t, true);
  dessinerTour(ctx, t);
  // La sangle du bouton, qui ondule faute de poids.
  for (let y = 0; y < POIGNEE.y - 4; y += 2) {
    const x = POIGNEE.x + Math.sin(t * 0.9 + y * 0.035) * 3 * Math.sin((y / (POIGNEE.y - 4)) * Math.PI);
    rect(ctx, x - 3, y, 7, 2, '#5A2A10');
    rect(ctx, x - 2, y, 5, 2, '#F08A2A');
    if (y % 6 === 0) rect(ctx, x, y, 1, 2, '#FFD0A0');
  }
}

function enOrbite(ctx: Ctx, t: number, devant: boolean): void {
  for (const [i, tour] of [13, 19].entries()) {
    const a = (t / tour) * Math.PI * 2 + i * 2.4;
    if (Math.sin(a) > 0 !== devant) continue;
    const penche = i ? -0.34 : 0.26;
    const [u, v] = [Math.cos(a) * (76 + i * 7), Math.sin(a) * 15];
    const [x, y] = [COUPLE.x + u * Math.cos(penche) - v * Math.sin(penche), 160 + u * Math.sin(penche) + v * Math.cos(penche)];
    const objet = i ? image('brosse en orbite', brosseEnOrbite) : image('chaussette en orbite', () => dessinerChaussette(0, ['#D0524E', '#FFD0A0']));
    tourne(ctx, x, y, t * (i ? 0.9 : -0.6), () => coller(ctx, objet, x - objet.width / 2, y - objet.height / 2));
  }
}

/** L'équipage passe derrière les hublots. Et parfois, quelqu'un d'autre regarde. */
const PASSANTS = ['mécano', 'commandante', 'gourmand', 'savante', 'cantinier', 'jardinière'] as const;
function dessinerTour(ctx: Ctx, t: number): void {
  const [x, y] = [TOUR_DE_L_AFFICHE.x, TOUR_DE_L_AFFICHE.y + Math.sin(t * 0.4) * 1.2];
  const { r, hublots } = TOUR_DE_L_AFFICHE;
  hublots.forEach(([hx, hy], i) => {
    const [cx, cy] = [x + hx, y + hy];
    // Toutes les neuf secondes, un hublot s'éteint, et un œil vert s'ouvre.
    const veille = i === 1 ? (t + 3) % 9 : 9;
    const odile = veille < 2.4;
    ctx.save();
    ctx.beginPath(), ctx.ellipse(cx, cy, r + 1, r + 1, 0, 0, Math.PI * 2), ctx.clip();
    rect(ctx, cx - r - 1, cy - r - 1, 2 * r + 3, 2 * r + 3, odile ? '#04120E' : '#E8A848');
    if (odile) {
      const ouvert = Math.round(doux(Math.min(1, veille / 0.35, (2.4 - veille) / 0.3)) * 5) / 5;
      const regard = Math.round(Math.sin(veille * 2.6) * 3) / 4;
      const oeil = image(`œil de l'affiche ${regard} ${ouvert}`, () => dessinerOeil(7, regard, ouvert));
      halo(ctx, cx, cy, 13, '#2EC88A', 0.2 * ouvert);
      coller(ctx, oeil, cx - oeil.width / 2, cy - oeil.height / 2);
    } else {
      rect(ctx, cx - r, cy - r, 2 * r + 2, 9, '#FFDC90'), rect(ctx, cx - r, cy + 7, 2 * r + 2, 10, '#A86A34');
      rect(ctx, cx - 11, cy - 6, 8, 11, '#B87A3C'), rect(ctx, cx + 5, cy - 9, 7, 8, '#C88A48');
      // Un passage toutes les quatre secondes et demie. Le deuxième a la tête en bas : il n'a rien remarqué.
      const rang = Math.floor(t / 4.5 + i * 0.37);
      const p = (t / 4.5 + i * 0.37) % 1;
      const qui = PASSANTS[(rang * 2 + i) % PASSANTS.length]!;
      const sens = (rang + i) % 2 ? 1 : -1;
      const personne = image(`${qui} de l'affiche ${Math.floor(t * 2) % 2} ${sens}`, () => dessinerPersonne(qui, Math.floor(t * 2) % 2, sens));
      const px = cx + sens * (p * 1.5 - 0.75) * 64;
      if ((rang + i) % 3 === 1) tourne(ctx, px, cy, Math.PI, () => coller(ctx, personne, px - 30, cy - 21 + Math.sin(t * 2) * 1.5));
      else coller(ctx, personne, px - 30, cy - 21 + Math.sin(t * 2 + i) * 1.5);
    }
    ctx.restore();
  });
  coller(ctx, image("tour de l'affiche", tourDeLAffiche), x, y);
  // Le reflet sur chaque vitre.
  ctx.globalAlpha = 0.3;
  for (const [hx, hy] of hublots) for (let j = 0; j < 9; j++) rect(ctx, x + hx - 6 - j * 0.6, y + hy - 11 + j, 3, 1, '#FFFFFF');
  ctx.globalAlpha = 1;
  // Celui qui est sorti prendre l'air. Il n'y en a pas. Il salue quand même.
  const [ax, ay] = [168 + Math.sin(t * 0.5) * 4, 156 + Math.sin(t * 0.8) * 3];
  const [bx, by] = [x + TOUR_DE_L_AFFICHE.module - 2, y + 108];
  for (let i = 0; i <= 60; i++) {
    const p = i / 60;
    const [lx, ly] = [ax + 40 + (bx - ax - 40) * p, ay + 34 + (by - ay - 34) * p + Math.sin(p * Math.PI) * 14 + Math.sin(p * 9 + t * 1.4) * 2.5 * Math.sin(p * Math.PI)];
    rect(ctx, lx - 1, ly - 1, 3, 3, '#101A3A'), rect(ctx, lx, ly, 2, 1, i % 6 < 3 ? '#F4F0E4' : '#F08A2A');
  }
  const etat = t % 7 < 5.6 ? 'salue' : 'comprend';
  const pas = Math.floor(t * 3) % 2;
  const sorti = image(`sortie de l'affiche ${etat} ${pas}`, () => dessinerSortie(etat, pas).contour('#101A3A'));
  tourne(ctx, ax + 28, ay + 30, Math.sin(t * 0.6) * 0.14, () => coller(ctx, sorti, ax, ay));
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
