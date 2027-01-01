// La boucle : du compost de la nuit à la fenêtre de Kévin, en neuf secondes. Puis tout recommence.
import { coller, image, rect, type Ctx } from '../affichage/images';
import { NOEUD, PALETTE_CACA } from '../dessins/caca';
import { Calque, degrade, hasard } from '../dessins/calque';
import { colline, crete, vallee } from '../dessins/fins-festival';
import { facadeDeNuit, FENETRE_DE_KEVIN, IMMEUBLE, LAMPADAIRE, mainALaFourchette, mainQuiCueille, table } from '../dessins/immeuble';
import { boule, type Rampe } from '../dessins/volume';
import { VUE_LARGEUR } from '../reglages';
import { TEXTES } from '../textes';
import { dessinerAccueil } from './accueil';
import { BOUCLE } from './deroule';
import { doux, entre, part, rideau, tourne, voile } from './outils';
import { sousTitre } from './texte';
import { VieDuTitre } from './vie-du-titre';

const B = BOUCLE;

const TOMATE: Rampe = ['#6A0A14', '#B41C1C', '#E8342A', '#FF6A4A', '#FFC0A0'];
/** Une tomate, avec ses feuilles, et parfois un nœud. Le milieu est en (r + 6, r + 10). */
function tomate(r: number, noeud: boolean): Calque {
  const c = new Calque(r * 2 + 12, r * 2 + 16);
  const [x, y] = [r + 6, r + 10];
  boule(c, x, y, r, r * 0.9, TOMATE, { reflet: '#FFF0E0' });
  for (let k = 0; k < 5; k++) c.trait(x, y - r * 0.8, x + Math.cos(k * 1.256 - 1.57) * r * 0.6, y - r * 0.8 + Math.sin(k * 1.256 - 1.57) * r * 0.36, '#3E8F3A', Math.max(1, r / 7));
  if (noeud) {
    const n = Math.max(1, Math.round(r / 9));
    NOEUD.forEach((ligne, j) => [...ligne].forEach((l, i) => l !== '.' && c.rect(x + (i - NOEUD[0]!.length / 2) * n, y - r * 0.9 + (j - 2.5) * n, n, n, l === 'R' ? PALETTE_CACA.R : PALETTE_CACA.r)));
  }
  return c.contour('#3A0810');
}

/** L'écran titre qui naît à la fin de la boucle. Ses premières secondes sont toujours les mêmes : le vrai prend la suite sans sauter. */
let titre: VieDuTitre | undefined;
export function dessinerBoucle(ctx: Ctx, t: number): void {
  if (t < B.assiette) lAube(ctx, t);
  else if (t < B.facade) lAssiette(ctx, t);
  else if (t < B.accueil) laFacade(ctx, t);
  else {
    // L'image se pose sur l'écran titre, qui a déjà commencé à vivre.
    if (!titre || titre.temps > t - B.accueil) titre = new VieDuTitre(1);
    titre.avancer(t - B.accueil - titre.temps);
    dessinerAccueil(ctx, titre);
    rideau(ctx, FENETRE_DE_KEVIN.x + 6, FENETRE_DE_KEVIN.y + 8, doux(part(t, B.accueil, B.duree)));
    return;
  }
  voile(ctx, '#FFF3D8', 0.6 * (1 - part(t, 0, 0.5)));
}

/** Où ils étaient assis, sur la colline du festival. */
const PLACE = 192;
function lAube(ctx: Ctx, t: number): void {
  // La caméra se penche vers la terre.
  const p = doux(part(t, 0.2, 2.4));
  coller(ctx, image('ciel de l’aube', () => {
    const c = new Calque(VUE_LARGEUR, 150);
    degrade(c, ['#3A4A8A', '#6A6CA8', '#A888B4', '#E8A8A8', '#FFD0A0', '#FFF0C0']);
    boule(c, 292, 112, 15, 15, ['#FFC070', '#FFD888', '#FFECB0', '#FFF8D8', '#FFFFFF'], { bord: false });
    for (const [x, y, l] of [[30, 40, 80], [52, 46, 60], [200, 62, 110], [230, 68, 60], [300, 34, 60]] as const) c.rect(x, y, l, 3, '#F4C0B8').rect(x + 6, y + 3, l - 20, 1, '#FFF0D0');
    return c;
  }), 0, -p * 18);
  coller(ctx, image('vallée au matin', () => {
    const c = vallee();
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) if (c.lire(x, y) !== 0) c.point(x, y, y < 24 ? '#B08AAA' : y < 46 ? '#8A7AA0' : y < 80 ? '#6A7A90' : '#587080');
    return c;
  }), 0, 96 - p * 26);
  // Un peu de brume, et les oiseaux du matin.
  for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = 0.2;
    rect(ctx, ((i * 97 + t * 7) % 480) - 80, 128 - p * 24 + i * 5, 110, 3, '#FFF3E0');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const [x, y, bat] = [60 + i * 13 + t * 16, 34 + (i % 2) * 6 - p * 12, Math.sin(t * 12 + i) > 0 ? 1 : 0];
    rect(ctx, x - 2, y - bat, 2, 1, '#3A2A48'), rect(ctx, x, y, 1, 1, '#3A2A48'), rect(ctx, x + 1, y - bat, 2, 1, '#3A2A48');
  }
  const haut = 122 - p * 14;
  const sol = haut + crete(PLACE) + 2;
  coller(ctx, image('colline au matin', () => {
    const c = colline();
    return c.teinter('#7AA858', (x, y, avant) => avant !== 0 && y > crete(x) + 1 && y < crete(x) + 16 && (x + y) % 3 !== 0).teinter('#4E7E48', (x, y, avant) => avant !== 0 && y >= crete(x) + 16 && (x + y) % 3 !== 0);
  }), 0, haut);

  // Deux creux dans l'herbe, là où ils étaient. Et entre les deux, ça pousse.
  for (const cote of [-1, 1]) rect(ctx, PLACE + cote * 15 - 9, sol - 1, 18, 2, '#5A7A3C');
  rect(ctx, PLACE - 7, sol - 2, 14, 4, '#5A3A24');
  rect(ctx, PLACE - 5, sol - 3, 10, 1, '#7C5434');
  const pousse = doux(part(t, B.pousse, B.fruits + 0.3));
  const tremble = t < B.pousse ? Math.sin(t * 60) * part(t, 0.1, B.pousse) : 0;
  const cueilli = part(t, B.cueille, B.assiette);
  const [h, vent] = [pousse * 62, Math.sin(t * 2.4) * 1.5 + tremble + Math.sin(cueilli * 20) * 3 * (1 - cueilli) * (cueilli > 0 ? 1 : 0)];
  const tige = (y: number): number => PLACE + Math.sin(y * 0.06) * 2 + (vent * y) / 62;
  for (let y = 0; y < h; y++) rect(ctx, tige(y) - 1, sol - y, 3, 1, '#2A6A2C'), rect(ctx, tige(y) - 1, sol - y, 1, 1, '#6AB850');
  for (let i = 0; i < 9; i++) {
    const y = 8 + i * 6.4;
    const g = Math.min(1, Math.max(0, (h - y) / 14));
    if (g <= 0) continue;
    const cote = i % 2 ? 1 : -1;
    coller(ctx, image(`feuille ${Math.round(g * 4)}`, () => feuille(Math.round(g * 4) / 4)), tige(y) + (cote > 0 ? 0 : -18), sol - y - 9, cote < 0);
  }
  for (const [i, cote] of ([-1, 1] as const).entries()) {
    const g = doux(part(t, B.fruits + i * 0.18, B.noeud - 0.1 + i * 0.1));
    if (g <= 0) continue;
    const r = Math.max(2, Math.round(g * 11));
    const saut = cueilli > 0 ? cueilli * cueilli * 190 : 0;
    const noeud = i === 1 && t > B.noeud;
    const [x, y] = [tige(40) + cote * 14 + Math.sin(t * 3 + i) * 0.6, sol - 34 + r * 0.3 - saut];
    if (cueilli <= 0) rect(ctx, tige(44), sol - 44, x - tige(44), 1, '#2A6A2C'), rect(ctx, x, sol - 44, 1, 8, '#2A6A2C');
    coller(ctx, image(`tomate ${r} ${noeud}`, () => tomate(r, noeud)), x - r - 6, y - r - 10);
  }
  // Le nœud apparaît avec un petit éclat.
  const eclat = part(t, B.noeud, B.noeud + 0.4);
  if (eclat > 0 && eclat < 1) for (let i = 0; i < 6; i++) rect(ctx, tige(40) + 14 + Math.cos(i * 1.05) * eclat * 18, sol - 46 + Math.sin(i * 1.05) * eclat * 18, 2, 2, '#FFE9A0');
  // La main descend, attrape, et remonte avec les deux.
  const descend = doux(part(t, B.main, B.cueille)) - cueilli * cueilli * 1.4;
  if (t > B.main) coller(ctx, image(`main qui cueille ${t > B.cueille}`, () => mainQuiCueille(t > B.cueille)), PLACE - 34, entre(-126, sol - 146, descend));
}
const feuille = (g: number): Calque => new Calque(20, 14).forme([[0, 9], [6 * g + 1, 9 - 6 * g], [17 * g + 1, 9 - 3 * g], [12 * g + 1, 9 + 3 * g]], '#4E9A3E').trait(0, 9, 15 * g, 9 - 2 * g, '#2A6A2C').contour('#1E4A20');

function lAssiette(ctx: Ctx, t: number): void {
  coller(ctx, image('table de Kévin', table), 0, 0);
  const tombe = (retard: number): number => {
    const p = part(t, B.assiette + retard, B.assiette + 0.3 + retard);
    return p < 1 ? -150 * (1 - p * p) : -Math.abs(Math.sin((t - B.assiette - retard - 0.3) * 14)) * 9 * Math.max(0, 1 - (t - B.assiette - retard - 0.3) / 0.4);
  };
  const pique = t > B.pique;
  const leve = doux(part(t, B.miam - 0.2, B.facade));
  const poser = (i: number, x: number, y: number): void => {
    ctx.globalAlpha = 0.3;
    for (let k = -3; k <= 3; k++) rect(ctx, x - 26 + Math.abs(k) * 4, y + 20 + k, 60 - Math.abs(k) * 8, 1, '#3A4668');
    ctx.globalAlpha = 1;
    coller(ctx, image(`grosse tomate ${i}`, () => tomate(26, i === 1)), x - 32, y - 36 + tombe(i * 0.14));
  };
  poser(1, 222, 112);
  if (!pique) poser(0, 160, 112);
  // La fourchette arrive, plante la première, et l'emporte.
  const arrive = doux(part(t, B.pique - 0.4, B.pique));
  if (arrive > 0) {
    const [x, y] = [entre(300, 164, arrive) + leve * 150, entre(-90, 104, arrive) - leve * 170 + (pique && t < B.pique + 0.12 ? 3 : 0)];
    if (pique) coller(ctx, image('grosse tomate 0', () => tomate(26, false)), x - 36, y - 28);
    coller(ctx, image('main à la fourchette', mainALaFourchette), x - 8, y - 110);
  }
  if (pique && t < B.pique + 0.5) for (let i = 0; i < 9; i++) {
    const age = t - B.pique;
    rect(ctx, 160 + (hasard(i, 1221) - 0.5) * 150 * age * 2, 104 - 80 * age + 260 * age * age - hasard(i, 1222) * 14, 2, 2, i % 3 ? '#FF6A4A' : '#FFE0A0');
  }
  // Un ventre content a tout éteint.
  voile(ctx, '#060818', part(t, B.facade - 0.16, B.facade));
}

function laFacade(ctx: Ctx, t: number): void {
  const { x, y, l, h } = FENETRE_DE_KEVIN;
  const p = doux(part(t, B.lumiere + 0.9, B.accueil));
  tourne(ctx, x + l / 2, y + h / 2, 0, () => dessinerFacade(ctx, t, t > B.lumiere), 1 + p * 0.5);
  sousTitre(ctx, TEXTES.boucle, part(t, B.facade + 0.15, B.facade + 0.4) * (1 - part(t, B.accueil - 0.2, B.accueil)));
  voile(ctx, '#060818', 1 - part(t, B.facade, B.facade + 0.25));
  // L'image se referme sur la seule fenêtre qui compte.
  if (t > B.accueil - 0.4) rideau(ctx, x + l / 2, y + h / 2, 0.9 * (1 - doux(part(t, B.accueil - 0.4, B.accueil))));
}

/** La façade vivante : la lampe de la rue, un chat sur le toit, et la fenêtre de Kévin. */
export function dessinerFacade(ctx: Ctx, t: number, allumee: boolean): void {
  coller(ctx, image('façade de nuit', facadeDeNuit), 0, 0);
  halo(ctx, LAMPADAIRE.x, LAMPADAIRE.y, 40, '#FFD890', 0.1);
  // Le chat du toit : sa queue bat la mesure.
  const [cx, cy] = [IMMEUBLE.x + 66, IMMEUBLE.toit - 21];
  rect(ctx, cx, cy - 6, 9, 6, '#05060E'), rect(ctx, cx + 7, cy - 11, 6, 6, '#05060E'), rect(ctx, cx + 7, cy - 13, 1, 2, '#05060E'), rect(ctx, cx + 12, cy - 13, 1, 2, '#05060E');
  if ((t * 0.7) % 1 > 0.1) rect(ctx, cx + 9, cy - 9, 1, 1, '#FFE05A'), rect(ctx, cx + 11, cy - 9, 1, 1, '#FFE05A');
  for (let i = 0; i < 8; i++) rect(ctx, cx - i, cy - 2 - Math.sin(i * 0.4) * 4 - Math.sin(t * 3) * i * 0.4, 2, 2, '#05060E');
  if (!allumee) return;
  const { x, y, l, h } = FENETRE_DE_KEVIN;
  halo(ctx, x + l / 2, y + h / 2, 34, '#FFD878', 0.16);
  rect(ctx, x, y, l, h, '#FFD878');
  rect(ctx, x + 1, y + 1, l - 2, 7, '#FFF0B8');
  for (let i = 0; i < 16; i++) rect(ctx, x + 1 + Math.floor(hasard(i, 1207) * 11), y + 1 + Math.floor(hasard(i, 1208) * 15), 1, 1, i % 2 ? '#FFF8DC' : '#E8B050');
  rect(ctx, x + 6, y, 1, h, '#8A6A3A'), rect(ctx, x, y + 8, l, 1, '#8A6A3A');
}

export function halo(ctx: Ctx, x: number, y: number, r: number, teinte: string, force: number): void {
  ctx.fillStyle = teinte;
  for (const e of [1, 0.66, 0.36]) {
    ctx.globalAlpha = force;
    ctx.beginPath();
    ctx.arc(x, y, r * e, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
