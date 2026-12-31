// L'ouverture de la station, en sept plans : l'orbite, l'équipage, les commandes, l'apesanteur, l'aspiration, ODILE, et Kaka qui lâche.
import { clignement, collerCaca } from '../affichage/animation';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { collerHublot } from '../affichage/vie-station';
import { dessinerOeil } from '../dessins/betes-station';
import { dessinerCaca, type OptionsCaca } from '../dessins/caca';
import { eteindre, hasard, type Calque } from '../dessins/calque';
import { neon, pancarte } from '../dessins/enseignes';
import { cielNoir, levreDuConduit, TOILETTES, toilettesDeLaStation } from '../dessins/espace';
import {
  BOUTON, brasDeKevin, cabinetDeNuit, chasseurDeNouille, COQUE, coqueDeNuit, couloirOccupe, coureur, cuisineDeNuit, deNuit, deuxBoutons, doigtDeKevin, FLANC, flancPeint, grosRouge, journalQuiFlotte, kevinAssis, kevinFlotte, modeDEmploi, portraitVert, PORTE_OCCUPEE, quiAttend, salleDeSport, salleNoire, tapis, TRONE,
} from '../dessins/plans-station';
import { dessinerTerre } from '../dessins/terre';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES, TEXTES_STATION } from '../textes';
import { MURS_STATION } from '../textes-murs';
import { halo } from './boucle';
import { OUVERTURE_STATION as O } from './deroule';
import { coeur } from './fins';
import { arrondiRose } from './ouverture';
import { bras, doux, entre, grosPlan, part, rideau, tourne, voile } from './outils';

const [CX, CY, CRX, CRY] = TOILETTES.conduit;
/** Milieu du couple, à hauteur des pieds, quand il flotte. */
const COUPLE = { x: 176, y: 128 };
/** Là où Kaka tient la sangle : le milieu de son corps. */
const TENU = { x: 284, y: 98 };

export function dessinerOuvertureStation(ctx: Ctx, t: number): void {
  if (t < O.equipage) lOrbite(ctx, t);
  else if (t < O.commandes) lEquipage(ctx, t);
  else if (t < O.rose) lesCommandes(ctx, t);
  else if (t >= O.bouton && t < O.aspire) leMauvaisBouton(ctx, t);
  else if (t >= O.odile && t < O.regard) odileSAllume(ctx, t);
  else lesToilettes(ctx, t);
}

// 1. La Terre tourne, la station passe. Son nom est peint dessus, au cas où elle l'oublierait.
function lOrbite(ctx: Ctx, t: number): void {
  coller(ctx, image('ciel noir', cielNoir), 0, 0);
  for (let i = 0; i < 24; i++) {
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.9);
    rect(ctx, hasard(i, 1601) * VUE_LARGEUR, hasard(i, 1602) * VUE_HAUTEUR, 1 + (i % 7 === 0 ? 1 : 0), 1, i % 4 ? '#DDE4FF' : '#FFF3D0');
  }
  ctx.globalAlpha = 1;
  const vue = Math.floor(t * 8);
  const terre = image(`Terre en grand ${vue}`, () => dessinerTerre(132, 0.12 + vue * 0.0035));
  coller(ctx, terre, 78 - terre.width / 2 - t * 5, 128 - terre.height / 2);
  // Elle arrive vite, glisse le temps qu'on la lise, puis la caméra tombe dans un hublot.
  const plonge = part(t, O.plonge, O.equipage);
  const [hx, hy, r] = FLANC.hublot;
  const lire = VUE_LARGEUR / 2 - FLANC.nom;
  const x = plonge > 0 ? entre(lire - 16, 192 - hx, doux(plonge)) : t < O.nom ? entre(lire, 460, (1 - part(t, 0.1, O.nom)) ** 2.4) : lire - 16 * part(t, O.nom, O.plonge);
  const y = 104 - hy + Math.sin(t * 1.1) * 2 * (1 - plonge);
  // De grandes lettres sombres qui filent sur une coque claire, ça clignote : on ne les voit que quand la station ralentit.
  tourne(ctx, 192, 104, 0, () => {
    coller(ctx, image('flanc peint', () => flancPeint(TEXTES.station, TEXTES_STATION.phrase)), x, y);
    ctx.globalAlpha = Math.max(1 - part(t, 0.5, 0.85), part(t, O.plonge, O.plonge + 0.25));
    if (ctx.globalAlpha > 0) coller(ctx, image('flanc nu', () => flancPeint('', '')), x, y);
    ctx.globalAlpha = 1;
  }, entre(1, COQUE.r / r, plonge ** 2.2));
  if (t < 0.5) rideau(ctx, 192, 108, part(t, 0, 0.5) * 1.2);
}

// 2. Le nez contre la vitre. Un tapis roulant au plafond, une nouille en fuite, et une porte fermée.
function lEquipage(ctx: Ctx, t: number): void {
  const [[x1, y1], [x2, y2]] = COQUE.ronds;
  const { baie, r } = COQUE;
  const cam = caler(entre(0, x2 - 192, doux(part(t, O.cuisine, O.cuisine + 0.42))) + entre(0, COQUE.l - VUE_LARGEUR - x2 + 192, doux(part(t, O.porte - 0.1, O.porte + 0.34))));
  ctx.save();
  ctx.translate(-cam, 0);
  rect(ctx, cam, 0, VUE_LARGEUR, VUE_HAUTEUR, '#33202C');
  const visible = (x: number, l: number): boolean => x < cam + VUE_LARGEUR && x + l > cam;
  // Kévin traverse tout le vaisseau, de hublot en hublot. Il cherche.
  const kx = t < O.porte + 0.2 ? entre(116, 474, part(t, O.equipage + 0.15, O.porte + 0.1)) : entre(486, 526, doux(part(t, O.porte + 0.2, O.porte + 0.8)));
  const kevin = (loin: boolean): void => {
    const vue = Math.floor(t * 4) % 2;
    const toile = image(`Kévin flotte ${vue} ${loin}`, () => (loin ? eteindre(kevinFlotte(vue), '#5C3834', 0.34) : kevinFlotte(vue)));
    tourne(ctx, kx, 100, Math.sin(t * 1.9) * 0.16 + (loin ? 0.12 : 0), () => coller(ctx, toile, kx - 46, 42 + Math.sin(t * 2.2) * 4));
  };
  /** Ce qui dépasse d'un hublot n'existe pas : la coque le cache. */
  const dans = (x: number, y: number, l: number, h: number, dessin: () => void): void => {
    if (!visible(x, l)) return;
    ctx.save(), ctx.beginPath(), ctx.rect(x, y, l, h), ctx.clip();
    dessin();
    ctx.restore();
  };

  dans(x1 - r, y1 - r, 2 * r + 1, 2 * r + 1, () => {
    coller(ctx, image('salle de sport', salleDeSport), x1 - 62, y1 - 62);
    kevin(true);
    const pas = t * 9;
    const saut = Math.abs(Math.sin(pas * Math.PI * 0.5)) * 3;
    coller(ctx, image(`tapis ${Math.floor(pas * 1.5) % 3}`, () => tapis(Math.floor(pas * 1.5) % 3)), x1 - 55, y1 - 60);
    // Deux élastiques le plaquent au plafond. Sans eux, il court dans le vide.
    for (const cote of [-1, 1]) for (let i = 0; i <= 22; i++) rect(ctx, entre(x1 - 6 + cote * 6, x1 + cote * 40, i / 22), entre(y1 + 10 + saut, y1 - 42, i / 22), 2, 2, i % 4 === 0 ? '#FFE498' : '#D8702A');
    coller(ctx, image(`coureur ${Math.floor(pas) % 4}`, () => coureur(Math.floor(pas) % 4)), x1 - 52, y1 - 45 + saut);
    // La sueur part dans tous les sens. Il n'y a pas de bas.
    for (let i = 0; i < 9; i++) {
      const p = (t * 1.3 + hasard(i, 1611)) % 1;
      const a = hasard(i, 1612) * 6.28;
      rect(ctx, x1 + 10 + Math.cos(a) * (10 + p * 44), y1 + 42 + Math.sin(a) * (8 + p * 40), 2, 2, p < 0.7 ? '#D8ECF8' : '#A8BCD0');
    }
    tourne(ctx, x1 - 38, y1 + 20, t * 0.7, () => { rect(ctx, x1 - 47, y1 + 16, 19, 8, '#17131E'), rect(ctx, x1 - 46, y1 + 17, 17, 6, '#F4ECE0'), rect(ctx, x1 - 42, y1 + 17, 2, 6, '#D06A5A'), rect(ctx, x1 - 35, y1 + 17, 2, 6, '#D06A5A'); });
  });

  dans(x2 - r, y2 - r, 2 * r + 1, 2 * r + 1, () => {
    coller(ctx, image('cuisine de nuit', cuisineDeNuit), x2 - 62, y2 - 62);
    kevin(true);
    const nage = Math.sin(t * 5) * 3;
    const cx = x2 - 62 + (t - O.cuisine) * 7;
    // La nouille a trois centimètres d'avance. Elle les garde.
    for (const [e, teinte] of [[4, '#4A2A10'], [2, '#F2D060']] as const) for (let i = 0; i < 74; i++) {
      const p = i / 74;
      const q = p * 7.4 - t * 7;
      rect(ctx, cx + 116 - p * 8 + Math.sin(q * 0.5) * 9 - (e - 2) / 2, y2 - 46 + p * 78 + Math.cos(q) * 3 - (e - 2) / 2, e, e, i % 9 === 0 && e === 2 ? '#FFF0B0' : teinte);
    }
    coller(ctx, image(`chasseur ${Math.floor(t * 6) % 2}`, () => chasseurDeNouille(Math.floor(t * 6) % 2)), cx - 4, y2 - 22 + nage);
    for (let i = 0; i < 5; i++) { const a = t * (0.8 + i * 0.2) + i * 1.4; const s = 3 + (i % 3); rect(ctx, x2 - 26 + Math.cos(a) * (12 + i * 5), y2 + 30 + Math.sin(a * 1.3) * 10, s, s, '#7A1E14'), rect(ctx, x2 - 26 + Math.cos(a) * (12 + i * 5), y2 + 30 + Math.sin(a * 1.3) * 10, s - 1, s - 1, '#D8482C'); }
  });

  dans(baie.x, baie.y, baie.l, baie.h, () => {
    coller(ctx, image('couloir occupé', () => couloirOccupe(TEXTES_STATION.occupe)), baie.x, baie.y);
    const attend = (qui: 'commandante' | 'pilote', x: number, vitesse: number): void => {
      const vue = Math.floor(t * vitesse) % 2;
      coller(ctx, image(`${qui} attend ${vue}`, () => quiAttend(qui, vue)), x, baie.y + 14 + Math.sin(t * 1.7 + x) * 3);
    };
    attend('commandante', baie.x + 62, 3), attend('pilote', baie.x + 114, 8);
    // Trois coups secs. La porte ne répond pas.
    const { x, y } = PORTE_OCCUPEE;
    if (t > O.porte + 0.5 && Math.floor(t * 8) % 2) for (const [dx, dy, l, h] of [[0, 14, 6, 1], [2, 7, 5, 1], [2, 21, 5, 1]] as const) rect(ctx, baie.x + x + dx, baie.y + y + dy + 14, l, h, '#FFF3C0');
    if (t > O.porte) kevin(false);
  });
  coller(ctx, image('coque de nuit', coqueDeNuit), 0, 0);
  // Les reflets glissent sur les vitres quand la caméra bouge.
  ctx.globalAlpha = 0.13;
  for (const [x, l] of [[x1 - 30, 14], [x1 - 8, 5], [x2 - 30, 14], [x2 - 8, 5], [baie.x + 40, 22], [baie.x + 72, 7], [baie.x + 150, 12]] as const) {
    const glisse = (cam - x + 192) * 0.12;
    for (let j = 0; j < 46; j += 2) rect(ctx, x + glisse - j * 0.5, 72 + j, l, 2, '#E8F4FF');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

// 3. Une ceinture, deux cale-pieds, six leviers. Le mode d'emploi fait 312 pages, et il flotte.
function lesCommandes(ctx: Ctx, t: number): void {
  const x = TRONE.x;
  const regle = MURS_STATION.cabine.find((mot) => mot.startsWith('Règle 1'))!;
  coller(ctx, image('cabinet de nuit', () => cabinetDeNuit(regle)), 0, 0);
  const respire = Math.sin(t * 2.4) * 0.8;
  coller(ctx, image('Kévin assis', kevinAssis), x - 100, respire);
  // La ceinture : deux moitiés qui se cherchent, et qui se trouvent.
  const clic = part(t, O.commandes + 0.08, O.ceinture) ** 2;
  for (const cote of [-1, 1]) {
    const [ax, bx] = [x + cote * 48, x + cote * entre(40, 7, clic)];
    const [g, d] = [Math.min(ax, bx), Math.max(ax, bx)];
    rect(ctx, g - 1, TRONE.ceinture - 6, d - g + 2, 12, '#17131E'), rect(ctx, g, TRONE.ceinture - 5, d - g, 10, '#D8702A'), rect(ctx, g, TRONE.ceinture - 5, d - g, 2, '#FFB060'), rect(ctx, g, TRONE.ceinture, d - g, 1, '#8A3A10');
    rect(ctx, bx - 8, TRONE.ceinture - 8, 16, 16, '#17131E'), rect(ctx, bx - 7, TRONE.ceinture - 7, 14, 14, '#7C89AE'), rect(ctx, bx - 7, TRONE.ceinture - 7, 14, 3, '#F2F6FF');
  }
  if (clic >= 1) rect(ctx, x - 5, TRONE.ceinture - 4, 10, 8, '#17131E'), rect(ctx, x - 4, TRONE.ceinture - 3, 8, 6, '#E03A34'), rect(ctx, x - 4, TRONE.ceinture - 3, 8, 1, '#FF9A7E');
  eclairs(ctx, x, TRONE.ceinture, t - O.ceinture);
  // Les cale-pieds. Clac. Clac.
  for (const [i, cote] of [-1, 1].entries()) {
    const ferme = part(t, O.pieds + i * 0.15 - 0.14, O.pieds + i * 0.15) ** 2;
    const [px, py] = [x + cote * 22, TRONE.pieds];
    for (let k = 0; k <= 18; k++) {
      const a = Math.PI * (k / 18);
      rect(ctx, px - 2 + Math.cos(a) * 17, py + 2 - Math.sin(a) * entre(26, 11, ferme), 4, 7, '#17131E');
    }
    for (let k = 0; k <= 18; k++) {
      const a = Math.PI * (k / 18);
      rect(ctx, px - 1 + Math.cos(a) * 17, py + 3 - Math.sin(a) * entre(26, 11, ferme), 3, 5, k % 5 === 0 ? '#FFB060' : '#D8702A');
    }
    eclairs(ctx, px, py - 8, t - O.pieds - i * 0.15);
  }
  // Les six leviers, dans l'ordre. Enfin, dans un ordre.
  const rang = (t - O.leviers) / 0.15;
  for (const [i, [lx, ly]] of TRONE.leviers.entries()) {
    const baisse = part(rang, i, i + 0.6);
    const hy = ly - 11 + baisse * 22;
    rect(ctx, lx - 6, hy - 4, 13, 9, '#17131E'), rect(ctx, lx - 5, hy - 3, 11, 7, baisse >= 1 ? '#2E9A68' : '#C8342C'), rect(ctx, lx - 5, hy - 3, 11, 2, baisse >= 1 ? '#8AE8B8' : '#FF9A7E');
    rect(ctx, lx - 5, ly + 23, 11, 2, baisse >= 1 ? '#6AE0A8' : '#5A1E1E');
  }
  const [ox, oy] = [x + 34, 14];
  const but = Math.max(-1, Math.min(5, Math.floor(rang)));
  const [lx, ly] = but < 0 ? [ox + 60, 132] : [TRONE.leviers[but]![0], TRONE.leviers[but]![1] - 11 + part(rang, but, but + 0.6) * 22];
  const main: readonly [number, number] = [Math.round(lx - ox + 2), Math.round((ly - oy) / 6) * 6 + 4];
  coller(ctx, image(`bras de Kévin ${main[0]} ${main[1]}`, () => brasDeKevin(main, 224, 176, but >= 0)), ox, oy + respire);
  // Le journal s'en va par la gauche, le mode d'emploi tourne ses pages tout seul.
  const [jx, jy] = [-26 + Math.sin(t * 1.1) * 4, 116 - (t - O.commandes) * 7];
  tourne(ctx, jx + 52, jy + 39, -0.22 + Math.sin(t * 0.9) * 0.08, () => coller(ctx, image(`journal qui flotte ${Math.floor(t * 5) % 4}`, () => journalQuiFlotte(Math.floor(t * 5) % 4)), jx, jy));
  const [mx, my] = [274, 152 + Math.sin(t * 1.7) * 4];
  tourne(ctx, mx + 48, my + 31, 0.12 + Math.sin(t * 1.3) * 0.06, () => coller(ctx, image(`mode d'emploi ${Math.floor(t * 6) % 3}`, () => modeDEmploi(Math.floor(t * 6) % 3)), mx, my));
  if (t < O.commandes + 0.12) voile(ctx, '#190F1E', 1 - part(t, O.commandes, O.commandes + 0.12));
}
/** Le petit éclat d'une boucle qui se ferme. */
function eclairs(ctx: Ctx, x: number, y: number, age: number): void {
  if (age < 0 || age > 0.22) return;
  for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) rect(ctx, x + Math.cos(i * 0.785) * (12 + age * 70 + k * 2), y + Math.sin(i * 0.785) * (10 + age * 60 + k * 2), 2, 2, '#FFF3C0');
}

// 5, au début : il y avait un petit bouton vert. Il a vu le gros rouge.
function leMauvaisBouton(ctx: Ctx, t: number): void {
  const note = MURS_STATION.conduit.find((mot) => mot.startsWith('Kévin'))!;
  const enfonce = t >= O.appuie;
  const choc = t - O.appuie;
  const tremble = enfonce ? Math.round(Math.sin(choc * 80) * 3 * Math.max(0, 1 - choc / 0.3)) : 0;
  coller(ctx, image('deux boutons', () => deuxBoutons(note)), 0, tremble);
  const { x, y, r } = BOUTON;
  coller(ctx, image(`gros rouge ${enfonce}`, () => grosRouge(enfonce ? 1 : 0)), x - r - 2, y - r - 6 + tremble);
  // La main passe devant le bon, hésite, et revient.
  const vient = doux(part(t, O.bouton, O.appuie - 0.16));
  const descend = part(t, O.appuie - 0.1, O.appuie) ** 2;
  coller(ctx, image('doigt de Kévin', doigtDeKevin), entre(330, x - 24, vient), entre(20, y - 62, vient) + descend * 26 + tremble);
  if (enfonce) {
    ctx.globalAlpha = 0.28 * Math.max(0, 1 - choc / 0.3);
    rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#FF7A5E');
    ctx.globalAlpha = 1;
  }
}

// 6. Dans le noir, quelqu'un a entendu la chasse.
function odileSAllume(ctx: Ctx, t: number): void {
  const ouvert = doux(part(t, O.oeil, O.oeil + 0.22));
  const allumee = t > O.oeil + 0.06;
  coller(ctx, image(`salle noire ${allumee}`, () => salleNoire(allumee)), 0, 0);
  if (!allumee) return;
  halo(ctx, 192, 74, 84, '#2EC88A', 0.12 * ouvert);
  // Il balaie la pièce une fois, et il vous a.
  const regard = Math.round(Math.sin(part(t, O.oeil + 0.22, O.intrus + 0.1) * Math.PI * 2) * 4) / 5;
  const cran = Math.round(ouvert * 6) / 6;
  const oeil = image(`grand œil ${regard} ${cran}`, () => dessinerOeil(33, regard, cran));
  coller(ctx, oeil, 192 - oeil.width / 2, 74 - oeil.height / 2);
  for (const [i, sens] of [-1, 1].entries()) {
    const vu = t - O.intrus - i * 0.16;
    if (vu < 0) continue;
    const [px, py] = [192 + sens * 87, 58];
    coller(ctx, image(`portrait vert ${i}`, () => portraitVert(dessinerCaca({ categorie: 'gros', noeud: i === 1, yeux: 'ouverts' }))), px - 12, py - 13);
    const m = 17 + Math.max(0, 0.2 - vu) * 70;
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) rect(ctx, px + dx * m - (dx > 0 ? 6 : 0), py + dy * m, 7, 2, '#C4FFE4'), rect(ctx, px + dx * m, py + dy * m - (dy > 0 ? 5 : 0), 2, 7, '#C4FFE4');
  }
  const lettres = Math.floor(part(t, O.intrus, O.intrus + 0.45) * TEXTES_STATION.intrus.length);
  const tout = image('intrus détectés', (): Calque => neon(TEXTES_STATION.intrus, '#C4FFE4', '#14503A', 2));
  const large = (tout.width * lettres) / TEXTES_STATION.intrus.length;
  if (lettres > 0) {
    ctx.save(), ctx.beginPath(), ctx.rect(192 - tout.width / 2, 100, large, 60), ctx.clip();
    coller(ctx, tout, 192 - tout.width / 2, 120);
    ctx.restore();
    if (large < tout.width) rect(ctx, 192 - tout.width / 2 + large, 126, 6, 16, '#2EC88A');
  }
  // Une ligne de balayage, lente.
  ctx.globalAlpha = 0.12;
  rect(ctx, 86, 26 + ((t * 70) % 124), 212, 5, '#7AE0AC');
  ctx.globalAlpha = 1;
}

/** Les toilettes de la station, la nuit : une lampe au plafond, la Terre dans le hublot. Et ce que l'équipage a laissé aux murs. */
const toilettesDeNuit = (): Calque => deNuit(habiter(toilettesDeLaStation()), [0.17, 0.19, 0.33], [
  { x: 176, y: 0, r: 250, teinte: [0.72, 0.5, 0.26] },
  { x: 166, y: 92, r: 104, teinte: [0.05, 0.14, 0.3] },
  { x: 346, y: 126, r: 70, teinte: [0.16, 0.16, 0.2] },
]);

function habiter(c: Calque): Calque {
  const devise = MURS_STATION.cabine.find((mot) => mot.startsWith('Gravité'))!;
  c.coller(pancarte(devise, 78, '#F4E8C8', '#3A2A30', ['#3A2A30', '#F2C230']), 234, 148);
  // Trois photos, un gant de toilette sanglé, des brosses dans leur filet, un tuyau.
  for (const [x, y, ciel, sol] of [[14, 30, '#7AB0D0', '#4E8A5A'], [38, 34, '#E8A070', '#8A5A6A'], [62, 28, '#8AA8E0', '#D8C080']] as const) c.rect(x, y, 20, 18, '#4E6E86').rect(x + 1, y + 1, 18, 16, '#FFFDF4').rect(x + 3, y + 3, 14, 7, ciel).rect(x + 3, y + 9, 14, 4, sol).ovale(x + 10, y + 9, 2, 3, '#5A3A28').rect(x + 7, y - 2, 6, 4, '#F2C230');
  c.rect(74, 78, 14, 34, '#8A3A46').rect(75, 79, 12, 32, '#D86A78').rect(77, 79, 2, 32, '#F0A0A8').rect(72, 86, 18, 4, '#F08A2A').rect(72, 86, 18, 1, '#FFC46A');
  c.rect(226, 128, 6, 60, '#5F8096').rect(227, 128, 2, 60, '#FFFFFF');
  for (let y = 132; y < 186; y += 9) c.rect(225, y, 8, 3, '#4E6E86');
  for (const [i, teinte] of ['#E05048', '#3E9AD0', '#5FB878', '#F2C230'].entries()) c.rect(106 + i * 7, 158, 3, 22, teinte).rect(106 + i * 7, 158, 1, 22, '#FFFFFF').rect(105 + i * 7, 151, 5, 8, '#FFFDF4').rect(105 + i * 7, 151, 5, 1, '#8FB6CC');
  c.rect(102, 170, 34, 14, '#4E6E86');
  for (let y = 171; y < 183; y++) for (let x = 103; x < 135; x++) c.point(x, y, (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? '#A9C7D6' : '#5F8096');
  return c;
}

// 4, 5 et 7. La valse, l'aspiration, et la sangle.
function lesToilettes(ctx: Ctx, t: number): void {
  const souffle = part(t, O.aspire, O.aspire + 0.4) * (1 - part(t, O.lache + 0.6, O.duree));
  const fond = image('toilettes de nuit', toilettesDeNuit);
  coller(ctx, fond, 0, 0);
  ctx.save();
  if (souffle > 0) ctx.translate(Math.round(Math.sin(t * 61) * souffle), 0), coller(ctx, fond, 0, 0);
  const [hx, hy, r] = TOILETTES.hublot;
  collerHublot(ctx, hx, hy, r, t * 6);
  halo(ctx, 176, 8, 60, '#FFD890', 0.1);
  dessinerPapier(ctx, t, souffle);
  dessinerSangle(ctx, t, souffle);

  // Tout ce qui entre dans le conduit disparaît derrière sa lèvre.
  if (t > O.couple && t < O.lachent) dessinerValse(ctx, t);
  if (t >= O.lachent && t < O.disparue) avale(ctx, part(t, O.lachent, O.disparue), departKakette(), { categorie: 'gros', noeud: true, yeux: 'ouverts' }, 5);
  if (t >= O.lachent) dessinerKakaSeul(ctx, t);
  coller(ctx, image('lèvre du conduit', () => levreDuConduit(toilettesDeNuit())), CX, 0);
  if (souffle > 0) dessinerAir(ctx, t, souffle);

  // Un arrondi rose, cadré de très près. Rien de plus.
  const entree = doux(part(t, O.rose, O.rose + 0.45)) - doux(part(t, O.pret + 0.2, O.etonnes));
  if (entree > 0) coller(ctx, image('arrondi rose', arrondiRose), 0, -118 + 74 * entree + Math.sin(part(t, O.couple - 0.25, O.couple) * Math.PI) * 5);
  ctx.restore();

  if (t > O.etonnes - 0.45 && t < O.valse) grosPlan(ctx, COUPLE.x, COUPLE.y - 14);
  if (t >= O.regard && t < O.lache - 0.05) grosPlan(ctx, 296, 104);
  // L'image se referme sur lui. Le jeu la rouvrira.
  if (t > O.lache) {
    const p = part(t, O.lache, O.lache + 0.78);
    rideau(ctx, entre(TENU.x, CX + 6, p * p), entre(TENU.y, CY, doux(p)), 0.07 + 1.03 * (1 - doux(part(t, O.lache, O.lache + 0.5))) - 0.08 * part(t, O.lache + 0.64, O.duree - 0.05));
  }
}

const glisse = (t: number): number => doux(part(t, O.glisse, O.lachent));
/** Leur écart grandit quand leurs mains glissent, et l'aspiration les tire tous les deux vers la droite. */
function places(t: number): readonly [kaka: number, kakette: number, pieds: number] {
  const tire = doux(part(t, O.aspire, O.lachent)) * 26;
  return [COUPLE.x - 13.5 + tire - glisse(t) * 6, COUPLE.x + 13.5 + tire + glisse(t) * 24, COUPLE.y];
}
const departKakette = (): readonly [number, number] => [places(O.lachent)[1], COUPLE.y - 12];

function dessinerValse(ctx: Ctx, t: number): void {
  const [x1, x2, pieds] = places(t);
  // Ils sortent de l'arrondi, freinent, et s'arrêtent en l'air.
  const arrive = doux(part(t, O.couple, O.pret + 0.25));
  const flotte = Math.sin(t * 1.7) * 2.5 * part(t, O.etonnes, O.valse);
  const y = entre(66, pieds, arrive) + flotte;
  const prets = t > O.pret && t < O.etonnes;
  const danse = part(t, O.valse, O.aspire);
  // Un tour complet, lent au départ, lent à l'arrivée, avec le balancement des trois temps.
  const angle = doux(danse) * Math.PI * 2 + Math.sin(danse * Math.PI * 6) * 0.09 * Math.sin(danse * Math.PI);
  const seRegardent = t > O.etonnes + 0.25;
  const reveurs = (t > O.coeur && t < O.aspire) || prets;
  const yeux = reveurs || (t > O.etonnes + 0.6 && clignement(t, 0.4)) ? 'fermes' : 'ouverts';
  const milieu = (x1 + x2) / 2 + Math.sin(danse * Math.PI * 2) * 14;
  const demi = (x2 - x1) / 2;
  tourne(ctx, milieu, y - 11, angle, () => {
    const creux = 3 * (1 - glisse(t));
    bras(ctx, milieu - demi + 8, y - 8, milieu + demi - 10, y - 8, creux);
    // Prêts à tomber, ils se tassent. Surpris, ils se redressent.
    const pose = prets ? 'ecrase' : t > O.etonnes && t < O.etonnes + 0.35 ? 'etire' : 'normal';
    collerCaca(ctx, { categorie: 'gros', yeux, pose, lisere: true }, milieu - demi, y);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, pose, lisere: true }, milieu + demi, y, seRegardent);
  });
  coeur(ctx, milieu, y - 38, part(t, O.coeur, O.coeur + 1.2), true);
}

/** Happé par le conduit : il tourne, rapetisse, et passe derrière la lèvre. */
function avale(ctx: Ctx, p: number, [x, y]: readonly [number, number], options: OptionsCaca, tours: number, depart = 0): void {
  if (p >= 1) return;
  const [px, py] = [entre(x, CX + 6, p * p), entre(y, CY, doux(p))];
  ctx.save();
  ctx.beginPath();
  ctx.rect(-20, 0, CX + 20, VUE_HAUTEUR);
  ctx.ellipse(CX, CY, CRX, CRY, 0, 0, Math.PI * 2);
  ctx.clip();
  tourne(ctx, px, py, depart + p * p * tours, () => collerCaca(ctx, { ...options, lisere: true }, px, py + 12), 1 - 0.45 * p * p);
  ctx.restore();
}

function dessinerKakaSeul(ctx: Ctx, t: number): void {
  if (t > O.lache) return avale(ctx, part(t, O.lache, O.lache + 0.78), [TENU.x, TENU.y], { categorie: 'gros', yeux: 'ouverts' }, 1.2, -Math.PI / 2);
  // Il file vers la droite, attrape la sangle au passage, et se retrouve à l'horizontale, les pieds vers le conduit.
  const p = doux(part(t, O.lachent, O.disparue - 0.15));
  const tient = part(t, O.disparue - 0.2, O.disparue);
  const [x, y] = [entre(places(O.lachent)[0], TENU.x, p), entre(COUPLE.y - 12, TENU.y, p) + Math.sin(t * 13) * 1.3 * tient];
  const [sx, sy] = boutDeSangle(t, 1);
  if (tient > 0) bras(ctx, x - 9, y - 4, sx, sy), bras(ctx, x - 9, y + 4, sx, sy + 3);
  const yeux = t > O.regard ? (t > O.regard + 0.3 && t < O.regard + 0.42 ? 'fermes' : 'pieds') : 'ouverts';
  tourne(ctx, x, y, (-Math.PI / 2) * p + Math.sin(t * 11) * 0.05 * tient, () => collerCaca(ctx, { categorie: 'gros', yeux, pose: tient > 0 ? 'etire' : 'normal', lisere: true }, x, y + 12));
}

const boutDeSangle = (t: number, souffle: number): readonly [number, number] => [entre(TOILETTES.sangle[0] + Math.sin(t * 1.3) * 3, 266, souffle), entre(92, 90 + Math.sin(t * 13) * 1.3, souffle)];

function dessinerSangle(ctx: Ctx, t: number, souffle: number): void {
  const [ax, ay] = TOILETTES.sangle;
  const [bx, by] = boutDeSangle(t, souffle);
  rect(ctx, ax - 6, ay - 1, 13, 5, '#4E6E86');
  rect(ctx, ax - 5, ay, 11, 2, '#FFFFFF');
  for (const [dx, teinte] of [[-2, '#C25A1A'], [0, '#F08A2A'], [2, '#C25A1A']] as const) {
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      rect(ctx, entre(ax, bx, p) + dx * (1 - 0.4 * Math.sin(p * Math.PI)), entre(ay + 4, by, p) + Math.sin(p * Math.PI) * 4 * souffle * Math.sin(t * 17), 2, 3, teinte);
    }
  }
  // La poignée.
  rect(ctx, bx - 5, by - 1, 11, 7, '#4E6E86');
  rect(ctx, bx - 4, by, 9, 2, '#A9D3EC');
}

/** Le rouleau, d'abord sage. Puis tout le papier part au conduit, en ruban et en feuilles. */
function dessinerPapier(ctx: Ctx, t: number, souffle: number): void {
  const [x, y] = TOILETTES.rouleau;
  const reste = 11 - 5 * part(t, O.aspire, O.duree);
  rect(ctx, x - reste, y - reste + 2, 2 * reste, 2 * reste - 4, '#FFFFFF');
  rect(ctx, x - reste + 2, y - reste, 2 * reste - 4, 2 * reste, '#FFFFFF');
  rect(ctx, x - reste, y + reste - 4, 2 * reste, 1, '#D8D0BC');
  const a = t * 20 * souffle;
  rect(ctx, x - 3, y - 3, 6, 6, '#C9B48A');
  rect(ctx, x - 1 + Math.cos(a) * 5, y - 1 + Math.sin(a) * 5, 2, 2, '#D8D0BC');
  if (souffle <= 0) {
    for (let i = 0; i < 16; i++) rect(ctx, x + reste - 8 + Math.sin(t * 1.4 + i * 0.3) * i * 0.12, y + 4 + i, 8, 1, i % 6 === 5 ? '#E2DBC8' : '#FFFFFF');
    return;
  }
  const deroule = part(t, O.aspire, O.aspire + 0.6);
  for (let i = 0; i < 60 * deroule; i++) {
    const p = i / 60;
    const [px, py] = [entre(x + 6, CX, p), entre(y + 6, CY - 6, p * p) + Math.sin(p * 11 - t * 22) * 7 * Math.sin(p * Math.PI)];
    rect(ctx, px, py + 1, 2, 8 - 3 * p, '#93A9B6');
    rect(ctx, px, py, 2, 8 - 3 * p, Math.floor(p * 24 - t * 12) % 5 === 0 ? '#D8D0BC' : '#FFFFFF');
  }
  for (let i = 0; i < 16; i++) {
    const p = (hasard(i, 931) + (t - O.aspire) * (0.7 + hasard(i, 932) * 0.6)) % 1;
    const [px, py] = [entre(hasard(i, 933) * 250, CX, p * p), entre(30 + hasard(i, 934) * 150, CY, doux(p))];
    const l = 2 + Math.abs(Math.sin(t * 9 + i)) * 6 * (1 - p * 0.6);
    // Un filet d'ombre : du papier blanc sur un mur crème, ça se perd.
    rect(ctx, px - 1, py, l + 2, 6 * (1 - p * 0.5) + 1, '#93A9B6');
    rect(ctx, px, py, l, 6 * (1 - p * 0.5), i % 3 ? '#FFFFFF' : '#EFE8D8');
  }
}

function dessinerAir(ctx: Ctx, t: number, force: number): void {
  for (let i = 0; i < 26 * force; i++) {
    const p = (hasard(i, 941) + t * (1.2 + hasard(i, 942))) % 1;
    const [x, y] = [entre(-20 + hasard(i, 943) * 200, CX - 6, p), entre(20 + hasard(i, 944) * 176, CY + (hasard(i, 945) - 0.5) * 50, p * p)];
    ctx.globalAlpha = 0.7;
    rect(ctx, x, y, Math.min(VUE_LARGEUR, 8 + p * 12), 1, '#8FB6CC');
  }
  ctx.globalAlpha = 1;
}
