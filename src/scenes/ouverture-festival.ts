// L'ouverture du niveau 3, en huit plans : la prairie, le feu d'artifice, la descente, la cabine, le zoom, la chute, la séparation, et là-bas, dans le noir.
// Aucun visage humain : la foule et la file sont des silhouettes.
import { clignement, collerCaca } from '../affichage/animation';
import { lumiereDe, sautDeFoule, type Fete } from '../affichage/fete';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { laser, pasDe, VIFS } from '../affichage/vie-festival';
import { Calque, hasard } from '../dessins/calque';
import { dessinerPaire } from '../dessins/fesses';
import { DANSEUR, dessinerDanseur, type Danseur, type Pas } from '../dessins/foule';
import { AFFICHE, dessinerAffiche } from '../dessins/graffitis';
import {
  ATTENTE, bordDuPre, CABINE, cuvetteDeHaut, dessinerAttente, dessinerCabine, fosseProfonde, FUITE, grosRouleau, LUNETTE, lunettesDansLeNoir, PRE, premierPlan, puits, PUITS, sourireEnOr, SUITE_DE_LA_FILE, type Attente,
} from '../dessins/prairie';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES_FESTIVAL } from '../textes';
import { OUVERTURE_FESTIVAL as O } from './deroule';
import { coeur } from './fins';
import { bras, doux, entre, part, tourne, voile } from './outils';
import { animerLaScene, dessinerCielDuSoir, dessinerCollines, dessinerPrairie, feteDeScene, feuDArtifice, HORIZON, PLACE_SCENE, tournerLaRoue, type Fusee } from './prairie';

/** Au départ, la caméra regarde encore le ciel, comme sur l'affiche. */
export const LEVE_DE_L_AFFICHE = 50;

const LEVE_DU_FEU = 62;
/** La nuit tombe pendant qu'on lit l'écran géant. */
const nuit = (t: number): number => doux(part(t, 1.6, O.refrain - 0.1));

const FUSEES: readonly Fusee[] = [
  [O.refrain, 70, 44, 40, 2],
  [O.refrain + 0.12, 316, 38, 42, 0],
  [O.refrain + 0.35, 206, 26, 30, 1],
  [O.smiley, 150, 56, 52, 2, true],
  [O.smiley + 0.3, 286, 40, 40, 3],
  [O.smiley + 0.55, 352, 66, 30, 4],
  [O.smiley + 0.7, 36, 40, 34, 0],
];

export function dessinerOuvertureFestival(ctx: Ctx, t: number): void {
  const fete = feteDeScene(t, O.refrain);
  if (t < O.plonge) {
    // La caméra descend du ciel, glisse, puis relève la tête pour le feu d'artifice.
    const leve = LEVE_DE_L_AFFICHE * (1 - doux(part(t, 0, 1.1))) + LEVE_DU_FEU * (doux(part(t, O.refrain - 0.7, O.refrain + 0.3)) - doux(part(t, O.plonge - 0.45, O.plonge)));
    const ecran = t < O.ecran ? 'danse' : t < O.phrase ? 'titre' : 'phrase';
    dessinerPrairie(ctx, { dx: 26 * part(t, 0, O.plonge), leve, fete, ecran, nuit: nuit(t), tombe: 130 * part(t, O.plonge - 0.4, O.plonge) ** 2 });
    feuDArtifice(ctx, t, FUSEES);
  } else if (t < O.porte) {
    const p = part(t, O.zoom, O.porte);
    // Le zoom vise le panneau, puis la porte s'ouvre sur du noir.
    const [cx, cy] = CENTRE_DE_LA_PORTE;
    tourne(ctx, cx, cy, -0.05 * p, () => dessinerBordDuPre(ctx, t, fete), Math.exp(Math.log(9) * p * p * (0.4 + 0.6 * p)));
    voile(ctx, '#04060E', part(t, O.porte - 0.14, O.porte));
  } else if (t < O.trou) dessinerPlongeon(ctx, t);
  else if (t < O.separation) dessinerChute(ctx, t, fete);
  else if (t < O.loin) dessinerSeparation(ctx, t);
  else dessinerDansLeNoir(ctx, t);
}

// 3 et 4. La descente, puis la cabine : un seul mouvement de caméra.

/** Le chemin de la caméra vers la droite, en px du premier plan : jusqu'à l'affiche, lentement devant, puis jusqu'à la cabine. */
const [A_L_AFFICHE, A_LA_CABINE] = [420, 1120];
const chemin = (t: number): number => A_L_AFFICHE * doux(part(t, O.plonge + 0.5, O.affiche)) + 40 * part(t, O.affiche - 0.1, O.affiche + 0.5) + (A_LA_CABINE - A_L_AFFICHE - 40) * doux(part(t, O.affiche + 0.35, O.file + 0.25));
/** Le coin de la cabine quand la caméra est arrivée, et le milieu de sa porte. */
const COIN_CABINE = { x: 264, y: 40 } as const;
const [PX, PY, PL] = CABINE.porte;
const CENTRE_DE_LA_PORTE = [COIN_CABINE.x + PX + PL / 2 + 3, COIN_CABINE.y + PY + 42] as const;
const SOL_DU_PRE = COIN_CABINE.y + CABINE.h - 4;

/** Une rangée de danseurs grandeur nature, qui se répète. */
const RANGEE = { l: 520, pas: 52 } as const;
const TROUPE: readonly Danseur[] = ['bras', 'chignon', 'bras', 'drapeau', 'bob', 'bras', 'lapin', 'épaules', 'téléphone', 'totem'];
function rangee(pas: Pas, teinte: string, lueur: string): Calque {
  const c = new Calque(RANGEE.l, DANSEUR.h + 46);
  for (let i = 0; i < RANGEE.l / RANGEE.pas; i++) {
    const danseur = dessinerDanseur(TROUPE[i % TROUPE.length]!, (pas < 2 ? (i + pas) % 2 : pas) as Pas, teinte, lueur);
    const y = 46 - hasard(i, 731) * 26;
    for (const bord of [-RANGEE.l, 0, RANGEE.l]) c.coller(danseur, i * RANGEE.pas - 30 + bord, y);
  }
  return c;
}
const TONS = [['#4E2262', '#D8A8E8'], ['#3A1850', '#C8A0F0'], ['#281040', '#9AD8F0'], ['#180A2E', '#7CE8E0'], ['#0C0620', '#5AD8D0']] as const;

function dessinerBordDuPre(ctx: Ctx, t: number, fete: Fete): void {
  const dx = chemin(t);
  const avance = doux(part(t, O.plonge, O.plonge + 1.5));
  dessinerCielDuSoir(ctx, 0, t, 1);
  dessinerCollines(ctx, -45 - dx * 0.14, 84, fete);
  tournerLaRoue(ctx, 60 - dx * 0.16, 82, t);
  tourne(ctx, 262 - dx * 0.24, HORIZON, 0, () => animerLaScene(ctx, PLACE_SCENE.x - 10 - dx * 0.24, PLACE_SCENE.y, fete, 'danse'), 1 + 0.3 * avance);

  // Le sol, sous la foule.
  for (const [i, teinte] of ['#3A1A50', '#2A1240', '#1C0C30', '#120822'].entries()) rect(ctx, 0, 134 + i * 14, VUE_LARGEUR, VUE_HAUTEUR, teinte);
  // La caméra passe au-dessus des têtes, puis au milieu des bras : chaque rang grossit et sort par le bas.
  const hauteur = entre(236, 118, avance);
  const pas = pasDe(fete, 0);
  for (let i = 15; i >= -3; i--) {
    const z = 3.4 + i * 0.46 - avance * 3.5;
    if (z < 0.36) continue;
    const e = 0.78 / z;
    const ton = TONS[Math.max(0, Math.min(4, Math.floor(5.4 - z * 0.75)))]!;
    const glisse = (dx * 0.9) / z;
    // La foule s'arrête au bord du pré.
    const bord = VUE_LARGEUR * 1.35 - glisse + 60 / z;
    const toile = image(`rangée ${pas} ${ton[0]}`, () => rangee(pas, ton[0], ton[1]));
    const [l, h] = [toile.width * e, toile.height * e];
    const y = HORIZON + hauteur / z - h + sautDeFoule(fete, 26) * e;
    if (y > VUE_HAUTEUR) continue;
    const debut = -(((hasard(i, 741) * l + glisse) % l + l) % l);
    for (let x = debut; x < Math.min(VUE_LARGEUR, bord); x += l) ctx.drawImage(toile, caler(x), caler(y), caler(l), caler(h));
  }

  if (dx < 60) return;
  // Le pré : des tentes derrière, l'herbe et la boue devant.
  coller(ctx, image('premier plan du festival', premierPlan), 420 - dx * 0.5, 104);
  const pre = image('bord du pré', bordDuPre);
  // Une brume de scène, éclairée par en dessous : la file se découpe dessus.
  const brume = part(dx, 500, 900);
  for (let i = 0; i < 9 && brume > 0; i++) {
    ctx.globalAlpha = brume * (0.05 + i * 0.022);
    rect(ctx, 0, 96 + i * 10, VUE_LARGEUR, 10, '#F09AA0');
  }
  ctx.globalAlpha = 1;
  const bordDuMonde = 520 - dx;
  for (let x = Math.max(bordDuMonde, bordDuMonde + Math.floor((-bordDuMonde) / PRE.l) * PRE.l); x < VUE_LARGEUR; x += PRE.l) coller(ctx, pre, x, SOL_DU_PRE - PRE.sol - 4);
  affiche(ctx, A_L_AFFICHE + 20 + VUE_LARGEUR / 2 - dx, t);
  dessinerFile(ctx, A_LA_CABINE - dx, t, fete);
}

/** L'affiche des concerts, sur ses deux poteaux. */
function affiche(ctx: Ctx, x: number, t: number): void {
  if (x < -100 || x > VUE_LARGEUR + 100) return;
  for (const cote of [-1, 1]) rect(ctx, x + cote * 64 - 3, 18, 6, 190, '#0C0620'), rect(ctx, x + cote * 64 - 3, 18, 1, 190, '#7A5AA8');
  coller(ctx, image('affiche des concerts', () => dessinerAffiche()), x - AFFICHE.l / 2, 26);
  // Trois petites lampes l'éclairent.
  for (const i of [-1, 0, 1]) {
    rect(ctx, x + i * 40 - 5, 18, 10, 5, '#0C0620');
    rect(ctx, x + i * 40 - 3, 23, 6, 2, '#FFF3C0');
    ctx.globalAlpha = 0.1 + 0.02 * Math.sin(t * 3 + i);
    ctx.fillStyle = '#FFE9A8';
    ctx.beginPath();
    ctx.moveTo(x + i * 40, 24), ctx.lineTo(x + i * 40 + 30, 120), ctx.lineTo(x + i * 40 - 30, 120);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** Les cinq premiers, du plus pressé au plus résigné. Distance à la cabine, en px. */
const PREMIERS: readonly (readonly [Attente, number, tempo: number])[] = [['danseur', 220, 3.2], ['peignoir', 170, 1.1], ['punk', 126, 4], ['licorne', 78, 3.4], ['tambour', 26, 0]];

function dessinerFile(ctx: Ctx, d: number, t: number, fete: Fete): void {
  const occupe = t >= O.occupe;
  const [ombre, lueur] = ['#0E0820', '#8FE6E0'];
  // Une file interminable : elle recule jusqu'au bout du pré, de plus en plus petite.
  for (let i = 22; i >= 0; i--) {
    const e = 0.62 * 0.93 ** i;
    const x = d + 6 - 520 * (1 - 0.93 ** i) - 30 * Math.sin(i * 0.5);
    const y = SOL_DU_PRE + 2 - 62 * (1 - 0.92 ** i);
    if (x < -80 || x > VUE_LARGEUR + 40) continue;
    const qui = SUITE_DE_LA_FILE[i % SUITE_DE_LA_FILE.length]!;
    const vue = (Math.floor(t * 1.6 + i * 0.7) % 2) as Pas;
    const toile = image(`file ${qui} ${vue} ${i > 11}`, () => dessinerDanseur(qui, qui === 'blasé' || qui === 'coupe' || qui === 'blasée' ? 0 : (3 * vue) as Pas, i > 11 ? '#2E1846' : '#1C0F34', lueur));
    ctx.drawImage(toile, caler(x - (DANSEUR.l / 2) * e), caler(y - DANSEUR.h * e), caler(DANSEUR.l * e), caler(DANSEUR.h * e));
  }
  // La cabine, un peu penchée. Tout le monde s'est appuyé dessus.
  const [cx, cy] = [d + COIN_CABINE.x, COIN_CABINE.y];
  const coup = t > O.tambourine ? Math.max(0, 1 - ((t - O.tambourine) % 0.26) / 0.1) * (t < O.tambourine + 0.7 || t > O.occupe + 0.5 ? 1 : 0) : 0;
  tourne(ctx, cx + CABINE.l / 2, cy + CABINE.h, 0.05 + coup * 0.008, () => {
    coller(ctx, image(`cabine ${occupe}`, () => dessinerCabine(occupe, TEXTES_FESTIVAL.occupe)), cx, cy);
    // Quelqu'un bouge là-dedans : la lumière des fentes passe et revient.
    if (occupe) for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 5 + i);
      rect(ctx, cx + PX + 12 + 10 * Math.sin(t * 2.2), cy + PY + 7 + i * 5, 16, 1, '#5A3A20');
    }
    ctx.globalAlpha = 1;
  });
  // La lueur du festival, sur le bord de la cabine.
  ctx.globalAlpha = 0.16;
  rect(ctx, cx + 9, cy + 36, 3, 100, lumiereDe(VIFS, fete));
  ctx.globalAlpha = 1;
  for (const [qui, loin, tempo] of PREMIERS) {
    const deception = occupe && t < O.occupe + 0.5;
    const tambourine = coup > 0.4 ? 1 : 0;
    const vue = (qui === 'tambour' ? tambourine : Math.floor(t * tempo + loin) % 2) as 0 | 1;
    const saute = qui === 'danseur' ? -Math.abs(Math.sin(t * tempo * Math.PI)) * 2 : 0;
    coller(ctx, image(`attente ${qui} ${vue}`, () => dessinerAttente(qui, vue, ombre, lueur)), cx - loin - ATTENTE.l / 2, SOL_DU_PRE - ATTENTE.h + 3 + saute + (deception ? 2 : 0));
  }
}

// 5. Le zoom : la cuvette, vue d'en haut, et on y plonge.
function dessinerPlongeon(ctx: Ctx, t: number): void {
  const p = part(t, O.porte, O.trou);
  const e = Math.exp(Math.log(5.4) * p ** 2.2) * 0.98;
  tourne(ctx, LUNETTE.x, LUNETTE.y, 0.12 * p, () => coller(ctx, image('cuvette de haut', cuvetteDeHaut), 0, 0), Math.max(1, e));
  voile(ctx, '#04060E', Math.max(1 - part(t, O.porte, O.porte + 0.16), part(t, O.trou - 0.1, O.trou)));
}

// 6. La chute, les yeux vers le haut.
function dessinerChute(ctx: Ctx, t: number, fete: Fete): void {
  // On tombe encore un peu : le rond de lumière rapetisse.
  const recule = 1 + 2.4 * (1 - doux(part(t, O.trou, O.fond))) ** 2;
  const { x, y, r } = PUITS;
  const arrive = part(t, O.fesses, O.fesses + 0.42);
  const pose = arrive >= 1 ? Math.sin(Math.min(1, (t - O.fesses - 0.42) / 0.3) * Math.PI) * 5 : 0;
  const cache = doux(arrive);
  const effort = t > O.tombent - 0.55 && t < O.tombent + 0.2;
  tourne(ctx, x, y, 0.2 * (recule - 1), () => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 1, 0, Math.PI * 2);
    ctx.clip();
    // Le toit translucide de la cabine : dehors, la fête continue.
    rect(ctx, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, '#D4F6EE');
    ctx.globalAlpha = 0.35;
    rect(ctx, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, lumiereDe(VIFS, fete));
    ctx.globalAlpha = 1;
    for (let i = -3; i <= 3; i++) rect(ctx, x + i * 26 - 1, y - r - 2, 2, 2 * r + 4, '#A8D8D4');
    for (let i = 0; i < 3; i++) laser(ctx, x - 90, y - 60 + i * 50, 0.4 * Math.sin(t * 0.9 + i * 2), 240, VIFS[i]!, 0.5);
    if (arrive > 0) {
      const balance = effort ? 0 : ([0, 1, 0, -1] as const)[Math.floor(t * 4) % 4]!;
      const tremble = effort ? Math.sin(t * 70) : 0;
      const toile = image(`fesses de l'ouverture ${balance} ${effort} ${Math.floor(t * 2) % 2}`, () => dessinerPaire('regulier', { balance, serre: effort, effort, tic: Math.floor(t * 2) % 2 }));
      const [l, h] = [toile.width * 1.75, toile.height * 1.75];
      ctx.drawImage(toile, caler(x - l / 2 + tremble), caler(entre(y - r - h, y + r - h + 8, cache) + pose), l, h);
    }
    ctx.restore();
    // La lumière baisse d'un coup dans tout le puits.
    coller(ctx, image('puits', puits), 0, 0);
  }, recule);
  voile(ctx, '#04060E', 0.42 * cache);

  if (t < O.tombent) return;
  const p = part(t, O.tombent, O.separation);
  const e = entre(0.3, 1.7, p ** 1.25);
  const [kx, ky] = [x + Math.sin(t * 3) * 5, entre(y + 52, 176, doux(p))];
  tourne(ctx, kx, ky, Math.sin(t * 4.2) * 0.13, () => {
    const yeux = t > O.coeur && t < O.separation - 0.2 ? 'fermes' : clignement(t) ? 'fermes' : 'ouverts';
    // La lumière du haut leur fait un bord clair.
    brasCerne(ctx, kx - 5, ky + 3, kx + 4, ky + 3, 3);
    collerCaca(ctx, { categorie: 'gros', yeux, lisere: true }, kx - 13.5, ky + 12);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, lisere: true }, kx + 13.5, ky + 12);
  }, e);
  coeur(ctx, kx, ky - 26 * e, part(t, O.coeur, O.coeur + 1), true);
}

/** Un bras cerné de lumière, pour les scènes de nuit. */
export function brasCerne(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, creux = 0): void {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) bras(ctx, x1 + dx, y1 + dy, x2 + dx, y2 + dy, creux, '#FFC46A');
  bras(ctx, x1, y1, x2, y2, creux, '#6B3716');
}

// 7. La séparation : elle rebondit sur un rouleau de PQ, et part en cloche.
function dessinerSeparation(ctx: Ctx, t: number): void {
  coller(ctx, image('fosse profonde', fosseProfonde), 0, 0);
  // Des poussières dans les rais de lumière.
  for (let i = 0; i < 26; i++) if (Math.sin(t * 2 + i * 1.7) > 0) rect(ctx, 20 + ((hasard(i, 751) * 240 + t * 5) % 240), 30 + hasard(i, 752) * 130, 1, 1, '#9AD8F0');
  const [SOL, ROULEAU] = [196, 128];
  const tombe = part(t, O.separation, O.rebond) ** 1.7;
  const choc = t - O.rebond;
  const ecrase = choc > 0 && choc < 0.16 ? 1 : 0;
  coller(ctx, image(`gros rouleau ${ecrase}`, () => grosRouleau(ecrase)), ROULEAU - 38, SOL - 57);

  // Kaka : il tombe à côté, grimpe sur le rouleau, et tend les bras. Trop tard.
  const saut = part(choc, 0.2, 0.6);
  const seul = saut >= 1;
  const kaka = { x: entre(62, ROULEAU - 6, saut), y: saut > 0 ? entre(SOL, SOL - 50, saut) - Math.sin(saut * Math.PI) * 26 : entre(-10, SOL, tombe) };
  tourne(ctx, kaka.x, kaka.y, seul ? 0.09 : 0, () => {
    const tend = seul ? 13 * doux(part(choc, 0.6, 0.8)) + Math.sin(t * 9) : choc < 0 ? 6 : 0;
    if (tend > 0) for (const [dy, monte] of seul ? [[-13, 0.55], [-7, 0.05]] as const : [[-10, 0.4]] as const) brasCerne(ctx, kaka.x + 9, kaka.y + dy, kaka.x + 10 + tend, kaka.y + dy - tend * monte);
    collerCaca(ctx, { categorie: 'gros', lisere: true, pose: choc > 0 && choc < 0.14 ? 'ecrase' : choc < 0 || (saut > 0 && !seul) ? 'etire' : 'normal', yeux: t > O.ploc + 0.1 && t < O.ploc + 0.24 ? 'fermes' : 'ouverts' }, kaka.x, kaka.y);
  }, 2);

  // Kakette : le rouleau la renvoie, très loin, vers les autres rais de lumière.
  if (choc <= 0) {
    const y = entre(-10, SOL - 50, tombe);
    tourne(ctx, ROULEAU, y, 0.1, () => {
      brasCerne(ctx, ROULEAU - 9, y - 9, ROULEAU - 15, y - 12);
      collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: true, pose: 'etire' }, ROULEAU, y);
    }, 2);
    return;
  }
  const vol = part(t, O.rebond, O.ploc) ** 1.35;
  if (vol < 1) {
    // De la perspective, pour de vrai : `pres` vaut 1 tout près, et presque rien au bout.
    const pres = 1 / (1 + vol * 9);
    const k = (pres - 0.1) / 0.9;
    const [x, sol] = [FUITE.x + (ROULEAU - FUITE.x) * k, FUITE.y + 6 + (SOL - 50 - FUITE.y - 6) * k];
    const y = sol - 4 * vol * (1 - vol) * 130 * pres;
    tourne(ctx, x, y - 12 * 2 * pres, vol * 11, () => {
      brasCerne(ctx, x - 9, y - 2, x - 18, y - 6), brasCerne(ctx, x + 8, y - 2, x + 17, y - 8);
      collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: true }, x, y + 12);
    }, Math.max(0.16, 2 * pres));
    // Des traits de vitesse, au départ.
    if (choc < 0.5) for (let i = 0; i < 6; i++) rect(ctx, ROULEAU - 26 + i * 10, SOL - 62 - choc * (60 + hasard(i, 761) * 90), 1, 9 * (1 - choc * 2), '#FFF8DC');
  } else {
    // Ploc. Tout petit.
    const age = t - O.ploc;
    const r = 1 + age * 14;
    if (age < 0.5) {
      ctx.globalAlpha = 1 - age * 2;
      rect(ctx, FUITE.x - r, FUITE.y + 6, r * 2, 1, '#D8F4FF');
      for (const [vx, vy] of [[-9, 20], [0, 28], [8, 19]] as const) rect(ctx, FUITE.x + vx * age, FUITE.y + 5 - vy * age + 60 * age * age, 1, 1, '#FFFFFF');
      ctx.globalAlpha = 1;
    }
  }
}

// 8. Là-bas, dans le noir.
function dessinerDansLeNoir(ctx: Ctx, t: number): void {
  const a = t - O.loin;
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#05030E');
  for (let i = 0; i < 16; i++) rect(ctx, 0, 216 - (i + 1) * 5, VUE_LARGEUR, 5, `rgba(40,30,86,${(0.4 * (1 - i / 16)).toFixed(3)})`);
  // Quelqu'un est debout au-dessus d'elle. On ne voit que ce qui brille.
  const approche = 1 + 0.05 * a;
  tourne(ctx, 214, 60, 0.02, () => {
    ctx.globalAlpha = part(a, 0.18, 0.34);
    coller(ctx, image('carrure dans le noir', () => new Calque(230, 170).ovale(115, 34, 58, 30, '#0E0A1E').ovale(115, 92, 92, 44, '#0C081A').ovale(115, 160, 112, 46, '#0A0716')), 99, 26);
    const eclat = Math.round(part(t, O.eclat, O.eclat + 0.42) * 12) / 12;
    coller(ctx, image(`lunettes dans le noir ${eclat}`, () => lunettesDansLeNoir(eclat)), 146, 36);
    ctx.globalAlpha = part(a, 0.45, 0.6);
    coller(ctx, image('sourire en or', sourireEnOr), 186, 92);
    ctx.globalAlpha = 1;
    // L'étoile qui brille au coin du verre.
    const brille = Math.sin(part(t, O.eclat + 0.16, O.eclat + 0.6) * Math.PI);
    if (brille > 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) for (let k = 0; k < 13 * brille; k++) rect(ctx, 268 + dx * k - (k < 5 ? 1 : 0), 48 + dy * k - (k < 5 ? 1 : 0), k < 5 ? 3 : 1, k < 5 ? 3 : 1, '#FFFFFF');
  }, approche);
  // Kakette relève la tête.
  const yeux = a < 0.12 ? 'pieds' : a < 0.2 ? 'fermes' : 'haut';
  const y = entre(228, 222, doux(part(a, 0.1, 0.3)));
  tourne(ctx, 116, y, -0.06 * part(a, 0.1, 0.3), () => collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, lisere: true }, 116, y), 4);
  voile(ctx, '#000000', Math.max(1 - part(a, 0, 0.08), part(t, O.duree - 0.14, O.duree - 0.02)));
}
