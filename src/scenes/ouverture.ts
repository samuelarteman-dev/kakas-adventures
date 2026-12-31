// L'ouverture des égouts, en huit plans : la rue, la fenêtre, la porte, le fond de la cuvette, l'eau, la chasse, l'immeuble en coupe, le siphon.
import { collerCaca, clignement } from '../affichage/animation';
import type { Decor } from '../affichage/decor';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { Calque, hasard } from '../dessins/calque';
import { dessinerChaine, dessinerPaire } from '../dessins/fesses';
import {
  basDuJournal, battantDeNuit, COUPE, couloirDeNuit, croisillons, dansLaCuvette, EAU_CALME, fenetreDepolie, fondDePorcelaine, immeubleEnCoupe, kevinQuiCourt, murDuReservoir, PAVE, paveEtPlaque, piedsDeKevin, PORTE_WC, ROND, VITRE,
} from '../dessins/plans-egouts';
import { FENETRE_DE_KEVIN } from '../dessins/immeuble';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES } from '../textes';
import { dessinerFacade, halo } from './boucle';
import { OUVERTURE as O } from './deroule';
import { coeur } from './fins';
import { brasCerne } from './ouverture-festival';
import { bras, doux, entre, gerbe, part, rideau, tourne, voile } from './outils';

const MILIEU = VUE_LARGEUR / 2;

export function dessinerOuverture(ctx: Ctx, t: number, decor: Decor): void {
  if (t < O.fenetre + 0.55) laRue(ctx, t);
  else if (t < O.porte) laFenetre(ctx, t);
  else if (t < O.cuvette) laPorte(ctx, t);
  else if (t < O.eau) auFond(ctx, t);
  else if (t < O.chaine) dansLEau(ctx, t);
  else if (t < O.immeuble) laChasse(ctx, t);
  else if (t < O.siphon) lImmeuble(ctx, t);
  else leSiphon(ctx, t, decor);
}

// 1. La rue, la nuit. La caméra part de la plaque, puis remonte l'immeuble jusqu'à la seule fenêtre allumée.
function laRue(ctx: Ctx, t: number): void {
  const p = doux(part(t, O.leve, O.fenetre - 0.1));
  const zoom = part(t, O.fenetre, O.fenetre + 0.55);
  const { x: fx, y: fy, l, h } = FENETRE_DE_KEVIN;
  tourne(ctx, fx + l / 2, fy + h / 2, 0, () => {
    rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#1A1E34');
    const [loin, pres] = [caler(-52 * (1 - p)), caler(-88 * (1 - p))];
    ctx.save();
    ctx.translate(0, loin);
    dessinerFacade(ctx, t, true);
    ctx.restore();
    pluie(ctx, t, 60, '#8AA0D0', 0.45, 0.8);
    coller(ctx, image('pavé et plaque', () => paveEtPlaque(TEXTES.egouts, TEXTES.sousTitre)), 0, pres);
    // La lampe éclaire la plaque ; la pluie brille dedans.
    const { x: lx, y: ly } = PAVE.lampe;
    ctx.fillStyle = '#FFD890';
    ctx.globalAlpha = 0.1;
    for (const e of [0, 16]) {
      ctx.beginPath();
      ctx.moveTo(lx - 8, ly + 18 + pres), ctx.lineTo(lx + 8, ly + 18 + pres), ctx.lineTo(lx + 60 - e, PAVE.h + pres), ctx.lineTo(60 + e * 2, PAVE.h + pres);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    halo(ctx, lx, ly + 2 + pres, 34, '#FFD890', 0.12);
    // Les gouttes éclatent sur la fonte.
    for (let i = 0; i < 26; i++) {
      const vie = (t * (1.6 + hasard(i, 1461)) + hasard(i, 1462)) % 1;
      const n = Math.floor(t * (1.6 + hasard(i, 1461)) + hasard(i, 1462));
      const [x, y] = [hasard(i, n, 1463) * VUE_LARGEUR, PAVE.sol + 6 + hasard(i, n, 1464) * 62 + pres];
      if (vie > 0.4) continue;
      const r = 1 + vie * 12;
      rect(ctx, x - r, y, r * 2, 1, '#A8C0E0');
      rect(ctx, x - r * 0.5, y - 3 + vie * 4, 1, 1, '#E8F4FF'), rect(ctx, x + r * 0.5, y - 4 + vie * 5, 1, 1, '#E8F4FF');
    }
  }, Math.exp(Math.log(11) * zoom * zoom));
  pluie(ctx, t, 46, '#D8E8FF', 0.7, 1.4);
  voile(ctx, '#FFE498', part(t, O.fenetre + 0.36, O.fenetre + 0.55));
  rideau(ctx, PAVE.plaque.x, 180, part(t, 0, 0.5) * 1.2);
}
/** De la pluie qui penche. `pres` : plus elle est proche, plus elle est longue et rapide. */
function pluie(ctx: Ctx, t: number, combien: number, teinte: string, force: number, pres: number): void {
  ctx.globalAlpha = force;
  for (let i = 0; i < combien; i++) {
    const p = (hasard(i, 1471) + t * (1.2 + hasard(i, 1472) * 0.5) * pres) % 1;
    const y = p * (VUE_HAUTEUR + 30) - 20;
    for (let k = 0; k < 3; k++) rect(ctx, hasard(i, 1473) * (VUE_LARGEUR + 60) - y * 0.2 - k * pres, y + k * 4 * pres, 1, 4 * pres, teinte);
  }
  ctx.globalAlpha = 1;
}

// 2. Derrière le verre dépoli, il court. Une main sur le ventre.
function laFenetre(ctx: Ctx, t: number): void {
  coller(ctx, image('fenêtre dépolie', fenetreDepolie), 0, 0);
  const { x, y, l, h } = VITRE;
  const p = part(t, O.court, O.porte - 0.12);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, l, h);
  ctx.clip();
  const pas = t * 7.5;
  coller(ctx, image(`Kévin court ${Math.floor(pas) % 2}`, () => kevinQuiCourt(Math.floor(pas) % 2)), entre(x - 118, x + l + 6, p), y + h - 158 - Math.abs(Math.sin(pas * Math.PI)) * 5);
  ctx.restore();
  coller(ctx, image('croisillons', croisillons), 0, 0);
  pluie(ctx, t, 34, '#D8E8FF', 0.5, 1.3);
  voile(ctx, '#FFE498', 1 - part(t, O.fenetre + 0.55, O.fenetre + 0.75));
}

// 3. La porte claque.
function laPorte(ctx: Ctx, t: number): void {
  const claque = part(t, O.porte, O.porte + 0.12) ** 2;
  const choc = t - O.porte - 0.12;
  const tremble = choc > 0 && choc < 0.3 ? Math.round(Math.sin(choc * 90) * 3 * (1 - choc / 0.3)) : 0;
  const { x, l, bas, sol } = PORTE_WC;
  ctx.save();
  ctx.translate(0, tremble);
  coller(ctx, image('couloir de nuit', couloirDeNuit), 0, 0);
  // Ses pieds, le pyjama qui descend, et le journal qui s'ouvre au-dessus.
  const tombe = part(t, O.tombe, O.tombe + 0.24) ** 2;
  const cran = Math.round(tombe * 12) / 12;
  const remue = tombe >= 1 ? Math.max(0, Math.sin((t - O.tombe) * 9)) : 0;
  ctx.save();
  ctx.beginPath();
  // Porte ouverte, on le voit de dos. Fermée, il n'en reste que le bas.
  ctx.rect(x, claque < 1 ? 0 : bas, l, sol + 10);
  ctx.clip();
  coller(ctx, image(`pieds de Kévin ${cran}`, () => piedsDeKevin(cran)), 142, sol - 174 + (remue > 0.6 ? -1 : 0));
  const ouvre = part(t, O.journal, O.journal + 0.22);
  if (t > O.journal - 0.12) {
    const o = Math.round(doux(ouvre) * 8) / 8;
    coller(ctx, image(`bas du journal ${o}`, () => basDuJournal(o)), 128, bas - 6 + 8 * doux(part(t, O.journal - 0.12, O.journal)) - 8 + Math.sin(t * 5) * 0.6);
  }
  ctx.restore();
  // Le battant : il arrive de profil, et finit à plat.
  const large = entre(0.24, 1, claque) * l;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image('battant de nuit', battantDeNuit), caler(x), 0, caler(large), bas);
  rect(ctx, x + large, 0, 3, bas, '#14202E');
  // De la poussière tombe du plafond.
  if (choc > 0) for (let i = 0; i < 16; i++) {
    const age = choc - hasard(i, 1481) * 0.2;
    if (age > 0 && age < 0.9) rect(ctx, x + hasard(i, 1482) * l, age * age * 190 + hasard(i, 1483) * 8, 1, 2, '#C8C0D4');
  }
  ctx.restore();
}

// 4. Vu du fond de la cuvette : un rond de lumière, des fesses, puis eux.
function auFond(ctx: Ctx, t: number): void {
  const { x, y, r } = ROND;
  const recule = 1 + 0.5 * (1 - doux(part(t, O.cuvette, O.fesses + 0.3))) ** 2;
  const arrive = part(t, O.fesses, O.fesses + 0.45);
  const pose = arrive >= 1 ? Math.sin(Math.min(1, (t - O.fesses - 0.45) / 0.3) * Math.PI) * 5 : 0;
  const cache = doux(arrive);
  const effort = t > O.chute - 0.5 && t < O.chute + 0.2;
  tourne(ctx, x, y, 0, () => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 1, 0, Math.PI * 2);
    ctx.clip();
    coller(ctx, image('plafond des toilettes', plafond), x - r - 4, y - r - 4);
    halo(ctx, x + 14, y - 20, 46 + Math.sin(t * 11), '#FFF6D0', 0.2);
    if (arrive > 0) {
      const balance = effort ? 0 : ([0, 1, 0, -1] as const)[Math.floor(t * 4) % 4]!;
      const tremble = effort ? Math.sin(t * 70) : 0;
      const tic = Math.floor(t * 2) % 2;
      const toile = image(`fesses de l'ouverture ${balance} ${effort} ${tic}`, () => dessinerPaire('regulier', { balance, serre: effort, effort, tic }));
      const [l, h] = [toile.width * 1.75, toile.height * 1.75];
      ctx.drawImage(toile, caler(x - l / 2 + tremble), caler(entre(y - r - h, y + r - h + 8, cache) + pose), l, h);
    }
    ctx.restore();
    coller(ctx, image('fond de porcelaine', fondDePorcelaine), 0, 0);
  }, recule);
  voile(ctx, '#0A1830', 0.3 * cache);
  // En bas, l'eau attend, à peine éclairée.
  for (let i = 0; i < 40; i++) if (Math.sin(t * 2.2 + i * 2.1) > 0.1) rect(ctx, hasard(i, 1491) * VUE_LARGEUR + Math.sin(t + i) * 4, 188 + hasard(i, 1492) * 26, 6 + hasard(i, 1493) * 20, 1, '#A8DCF0');
  if (t < O.chute) return;
  const p = part(t, O.chute, O.eau);
  const e = entre(0.3, 1.9, p ** 1.25);
  const [kx, ky] = [x + Math.sin(t * 3) * 5, entre(y + 52, 206, p ** 1.4)];
  tourne(ctx, kx, ky, Math.sin(t * 4.2) * 0.13, () => {
    const yeux = clignement(t) ? 'fermes' : 'ouverts';
    brasCerne(ctx, kx - 5, ky + 3, kx + 4, ky + 3, 3);
    collerCaca(ctx, { categorie: 'gros', yeux, lisere: true }, kx - 13.5, ky + 12);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, lisere: true }, kx + 13.5, ky + 12, true);
  }, e);
}
/** Le plafond des toilettes : une ampoule nue, une araignée qui a tout vu. */
function plafond(): Calque {
  const c = new Calque(166, 166);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const d = Math.hypot(x - 96, y - 62);
    c.point(x, y, d < 60 && (d < 40 || (x + y) % 2) ? '#FFF6D8' : d < 96 || (x + y) % 2 ? '#FFE8B4' : '#F4D090');
  }
  c.trait(0, 118, 166, 104, '#D8B478', 2).trait(118, 0, 128, 166, '#E8C88C', 1);
  c.ovale(96, 60, 6, 6, '#8A7050').ovale(96, 64, 10, 11, '#FFFFFF').ovale(96, 64, 5, 6, '#FFFBE8').rect(92, 52, 8, 6, '#5A4838');
  for (let i = 0; i < 5; i++) c.trait(18, 30, 18 + Math.cos(i * 0.4) * 34, 30 + Math.sin(i * 0.4) * 34, '#E8D8B8');
  return c.ovale(34, 48, 3, 3, '#3A2A30').rect(29, 44, 11, 1, '#3A2A30').rect(29, 50, 11, 1, '#3A2A30');
}

/** Les deux, main dans la main. (x, y) est au milieu, à hauteur des pieds. */
export function dessinerCouple(ctx: Ctx, x: number, y: number, t: number, ecart: number): void {
  const yeux = clignement(t) ? 'fermes' : 'ouverts';
  bras(ctx, x - ecart / 2 + 8, y - 8, x + ecart / 2 - 10, y - 8, 3);
  collerCaca(ctx, { categorie: 'gros', yeux }, x - ecart / 2, y);
  collerCaca(ctx, { categorie: 'gros', yeux, noeud: true }, x + ecart / 2, y, false);
}

// 5. Dans l'eau : ils flottent, ils se regardent.
function dansLEau(ctx: Ctx, t: number): void {
  const age = t - O.eau;
  coller(ctx, image('dans la cuvette', dansLaCuvette), 0, 0);
  // La lumière du haut danse sur la porcelaine.
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 30; i++) {
    const [x, y] = [hasard(i, 1501) * VUE_LARGEUR, 20 + hasard(i, 1502) * (EAU_CALME - 30)];
    const l = 10 + Math.sin(t * 2 + i * 1.3) * 8;
    if (l > 5) rect(ctx, x + Math.sin(t * 1.2 + i) * 6, y, l, 1, '#FFFFFF');
  }
  ctx.globalAlpha = 1;
  const E = 2.4;
  const plonge = age < 0.5 ? Math.sin(part(age, 0, 0.5) * Math.PI) * 26 : 0;
  const flotte = Math.sin(t * 3) * 2;
  const [x, y] = [MILIEU, EAU_CALME + 12 + plonge + flotte];
  const paire = (): void => tourne(ctx, x, y, Math.sin(t * 1.6) * 0.03, () => {
    const yeux = clignement(t, 0.8) || (t > O.coeur + 0.5 && t < O.coeur + 1) ? 'fermes' : 'ouverts';
    bras(ctx, x - 7, y - 8, x + 5, y - 8, 3);
    collerCaca(ctx, { categorie: 'gros', yeux }, x - 15, y);
    collerCaca(ctx, { categorie: 'gros', yeux, noeud: true }, x + 15, y, true);
  }, E);
  paire();
  // L'eau passe devant eux : on les devine dessous.
  for (let yy = EAU_CALME; yy < VUE_HAUTEUR; yy += 2) rect(ctx, 0, yy, VUE_LARGEUR, 1, yy < EAU_CALME + 26 ? '#22668E' : '#184466');
  surface(ctx, t, EAU_CALME, 1);
  for (let k = 0; k < 3; k++) {
    const r = ((age * 0.55 + k / 3) % 1) * 190;
    ctx.globalAlpha = Math.max(0, 0.6 - r / 260);
    for (let a = 0; a < Math.PI; a += 0.12) rect(ctx, MILIEU + Math.cos(a) * r, EAU_CALME + 3 + Math.sin(a) * r * 0.16, 7, 1, '#D8F4FF');
    ctx.globalAlpha = 1;
  }
  gerbe(ctx, MILIEU, EAU_CALME, age, 80, ['#FFFFFF', '#A8DCF0', '#5AA8D0'], 1.2);
  coeur(ctx, MILIEU, 60, part(t, O.coeur, O.coeur + 1.15), true);
  for (const [i, d] of [[0, 0.25], [1, 0.45], [2, 0.65]] as const) coeur(ctx, MILIEU + [-46, 40, -18][i]!, 74 - i * 9, part(t, O.coeur + d, O.coeur + d + 0.7), false);
}
function surface(ctx: Ctx, t: number, niveau: number, force: number): void {
  for (let x = 0; x < VUE_LARGEUR; x += 2) {
    const v = Math.sin(x * 0.07 + t * 3) * 1.4 * force + Math.sin(x * 0.19 - t * 4) * 0.8 * force;
    rect(ctx, x, niveau + v - 1, 2, 2, '#D8F4FF'), rect(ctx, x, niveau + v + 1, 2, 2, '#6CB8DC');
  }
}

// 6. La main tire la chaîne. L'eau rugit, et tout ralentit.
function laChasse(ctx: Ctx, t: number): void {
  if (t < O.courant) {
    const tire = doux(part(t, O.chaine + 0.2, O.chasse)) * 34 - doux(part(t, O.chasse + 0.1, O.courant)) * 12;
    const secoue = t > O.chasse ? Math.sin(t * 70) * 1.5 : 0;
    tourne(ctx, 190, 110, 0, () => {
      coller(ctx, image('mur du réservoir', murDuReservoir), secoue, 0);
      const chaine = image('chaîne en gros plan', () => dessinerChaine(true));
      ctx.imageSmoothingEnabled = false;
      const [cx, cy] = [caler(162), caler(-66 + tire)];
      rect(ctx, cx + 26, cy + 136, 5, 24, '#1A1828'), rect(ctx, cx + 27, cy + 138, 3, 22, '#D8DCEC');
      // La chaîne sort du réservoir ; le bras, lui, passe devant.
      for (const [zx, zy, zl] of [[0, 48, cx + 36], [cx + 36, 0, VUE_LARGEUR]] as const) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(zx, zy, zl, VUE_HAUTEUR);
        ctx.clip();
        ctx.drawImage(chaine, cx, cy, chaine.width * 2, chaine.height * 2);
        ctx.restore();
      }
      // La manche du pyjama.
      for (let i = 0; i < 34; i++) rect(ctx, cx + 45 + i, -10 + (i & 1), 1, cy + 100 + (i % 3), (i + 1) % 8 < 3 ? '#3E68B0' : i > 27 ? '#A8B4CC' : '#E0E8F8');
      rect(ctx, cx + 44, cy + 88, 36, 4, '#2A3654');
    }, 1 + 0.12 * part(t, O.chaine, O.courant));
    voile(ctx, '#E8F8FF', part(t, O.courant - 0.1, O.courant));
    return;
  }
  // Le temps se tend : l'eau rugit d'abord, puis tout glisse au ralenti.
  const a = t - O.courant;
  const lent = a < 0.4 ? a * 5 : 2 + (a - 0.4) * 1.1;
  coller(ctx, image('remous', remous), 0, 0);
  for (let i = 0; i < 230; i++) {
    const r = 26 + hasard(i, 1511) * 250;
    const angle = hasard(i, 1512) * 6.28 + (lent * 150) / (r + 40);
    const [x, y] = [MILIEU + Math.cos(angle) * r, 118 + Math.sin(angle) * r * 0.62];
    const [dx, dy] = [-Math.sin(angle), Math.cos(angle) * 0.62];
    const long = 5 + hasard(i, 1513) * 12;
    const teinte = i % 5 === 0 ? '#FFFFFF' : i % 3 ? '#5AB4E4' : '#A8E4FF';
    for (let k = 0; k < long; k += 2) rect(ctx, x + dx * k, y + dy * k, 2, i % 5 === 0 ? 2 : 1, teinte);
  }
  // Leurs mains se tiennent, s'étirent, puis se quittent.
  const tire = part(t, O.courant + 0.2, O.lachent);
  const perdu = doux(part(t, O.lachent, O.immeuble));
  const E = 2.9;
  const [ax, ay] = [entre(150, 104, tire) - perdu * 34, entre(150, 138, tire) + perdu * 10];
  const [bx, by] = [entre(234, 288, tire) + perdu * 76, entre(150, 170, tire) + perdu * 34];
  // La main : à mi-chemin tant qu'ils se tiennent, puis chacun garde la sienne tendue.
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2 - 26];
  const ecart = 4 + perdu * 26;
  const lui = { x: ax + 24, y: ay - 26 };
  const elle = { x: bx - 24, y: by - 26 };
  const grosBras = (x1: number, y1: number, x2: number, y2: number): void => {
    for (const [e, teinte] of [[10, '#FFC46A'], [7, '#6B3716']] as const) {
      const n = Math.max(1, Math.hypot(x2 - x1, y2 - y1) / 2);
      for (let k = 0; k <= n; k++) rect(ctx, x1 + ((x2 - x1) * k) / n - e / 2, y1 + ((y2 - y1) * k) / n - e / 2, e, e, teinte);
    }
    rect(ctx, x2 - 5, y2 - 5, 10, 10, '#FFC46A'), rect(ctx, x2 - 4, y2 - 4, 8, 8, '#A8622E'), rect(ctx, x2 - 3, y2 - 3, 3, 2, '#D8925A');
  };
  const penche = Math.sin(t * 2) * 0.05;
  tourne(ctx, ax, ay, -0.12 * tire - penche, () => collerCaca(ctx, { categorie: 'gros', lisere: true, yeux: 'ouverts', pose: tire > 0.5 ? 'etire' : 'normal' }, ax, ay), E);
  tourne(ctx, bx, by, 0.12 * tire + penche + perdu * 0.5, () => collerCaca(ctx, { categorie: 'gros', noeud: true, lisere: true, yeux: 'ouverts', pose: tire > 0.5 ? 'etire' : 'normal' }, bx, by, true), E);
  grosBras(lui.x, lui.y, mx - ecart - perdu * 20, my - perdu * 8);
  grosBras(elle.x, elle.y, mx + ecart + perdu * 46, my + perdu * 12);
  // Des gouttes en suspens.
  for (let i = 0; i < 34; i++) {
    const [x, y] = [(hasard(i, 1521) * 420 + lent * (8 + hasard(i, 1522) * 16)) % 420 - 18, hasard(i, 1523) * 216 - Math.sin(lent * 1.4 + i) * 9];
    const r = 1 + Math.floor(hasard(i, 1524) * 4);
    rect(ctx, x, y, r, r, '#D8F4FF'), rect(ctx, x, y, Math.max(1, r - 2), 1, '#FFFFFF');
  }
  voile(ctx, '#E8F8FF', 1 - part(t, O.courant, O.courant + 0.18));
  voile(ctx, '#061020', part(t, O.immeuble - 0.16, O.immeuble));
}
/** Le tourbillon, vu d'en haut : de plus en plus noir vers le trou. */
function remous(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const tons = ['#03101E', '#08233C', '#0E3A5E', '#155484', '#1E72A8', '#2C8EC8'];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [dx, dy] = [x - MILIEU, (y - 118) / 0.62];
    const d = Math.hypot(dx, dy);
    const v = Math.min(1, d / 210) * 5 + Math.sin(d * 0.09 + Math.atan2(dy, dx) * 3) * 0.45;
    c.point(x, y, tons[Math.max(0, Math.min(5, Math.floor(v) + (((v % 1) + 1) % 1 > ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125 ? 1 : 0)))]!);
  }
  return c;
}

// 7. L'immeuble en coupe : deux petits points dans la tuyauterie.
const longueur = (chemin: readonly (readonly [number, number])[]): number => chemin.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - chemin[i]![0], y - chemin[i]![1]), 0);
/** Où l'on est, après avoir fait une part du chemin. */
function surLeChemin(chemin: readonly (readonly [number, number])[], p: number): readonly [number, number] {
  let reste = longueur(chemin) * Math.max(0, p);
  for (let i = 1; i < chemin.length; i++) {
    const [[ax, ay], [bx, by]] = [chemin[i - 1]!, chemin[i]!];
    const l = Math.hypot(bx - ax, by - ay);
    if (reste <= l) return [ax + ((bx - ax) * reste) / l, ay + ((by - ay) * reste) / l];
    reste -= l;
  }
  return chemin[chemin.length - 1]!;
}
function lImmeuble(ctx: Ctx, t: number): void {
  const p = part(t, O.immeuble + 0.12, O.separe);
  const q = part(t, O.separe, O.siphon);
  const cadre = caler(-(COUPE.h - VUE_HAUTEUR) * doux(part(t, O.immeuble + 0.45, O.separe + 0.1)));
  coller(ctx, image('immeuble en coupe', immeubleEnCoupe), 0, cadre);
  halo(ctx, 190, 104 + cadre, 24, '#FFD878', 0.12);
  // La télé du premier et l'aquarium clignotent doucement.
  ctx.globalAlpha = 0.08 + 0.05 * Math.sin(t * 5);
  rect(ctx, 60, 166 + cadre, 60, 22, '#A8D8FF'), rect(ctx, 70, 62 + cadre, 46, 18, '#7AF0F0');
  ctx.globalAlpha = 1;
  const point = (chemin: readonly (readonly [number, number])[], ou: number, elle: boolean): void => {
    for (let k = 9; k > 0; k--) {
      const [x, y] = surLeChemin(chemin, ou - k * 0.012);
      if (ou - k * 0.012 > 0) rect(ctx, x - 1, y - 1 + cadre, 3, 3, k > 5 ? '#4A9CD0' : '#A8E4FF');
    }
    const [x, y] = surLeChemin(chemin, ou);
    halo(ctx, x, y + cadre, 9, '#FFC46A', 0.16);
    rect(ctx, x - 4, y - 3 + cadre, 8, 7, '#FFC46A'), rect(ctx, x - 3, y - 2 + cadre, 6, 5, '#8A4A20'), rect(ctx, x - 1, y - 5 + cadre, 3, 3, '#8A4A20'), rect(ctx, x - 1, y - 1 + cadre, 1, 2, '#FFFFFF'), rect(ctx, x + 1, y - 1 + cadre, 1, 2, '#FFFFFF');
    if (elle) rect(ctx, x - 2, y - 6 + cadre, 5, 2, '#FF3A4A');
  };
  if (t < O.separe) point(COUPE.commun, p ** 1.15 - 0.035, false), point(COUPE.commun, p ** 1.15, true);
  else {
    point(COUPE.elle, q ** 0.9, true);
    point(COUPE.lui, q ** 1.6, false);
  }
  voile(ctx, '#061020', 1 - part(t, O.immeuble, O.immeuble + 0.16));
}

// 8. Le siphon. C'est déjà le jeu : la caméra est posée où il commence.
const DEPART = { x: 40, y: 152 } as const;
const CAMERA = { x: 0, y: 8 } as const;
function leSiphon(ctx: Ctx, t: number, decor: Decor): void {
  decor.dessinerFonds(ctx, CAMERA, t, 1);
  decor.dessinerMurs(ctx, CAMERA);
  const age = t - O.pose;
  const tombe = part(t, O.siphon, O.pose);
  const secoue = age > 0.14 && age < 0.44 ? Math.sin(age * 75) * 2 : 0;
  collerCaca(ctx, { categorie: 'gros', pose: tombe < 1 ? 'etire' : age < 0.12 ? 'ecrase' : 'normal', yeux: secoue ? 'fermes' : 'ouverts' }, DEPART.x + secoue, entre(-10, DEPART.y, tombe ** 1.6));
  gerbe(ctx, DEPART.x, DEPART.y, age, 22, ['#A8E4FF', '#FFFFFF'], 0.5);
  if (secoue) for (let i = 0; i < 12; i++) {
    const v = age - 0.14;
    const angle = i * 0.524;
    rect(ctx, DEPART.x + Math.cos(angle) * (12 + v * 90), DEPART.y - 10 + Math.sin(angle) * (10 + v * 60) + v * v * 90, 2, 2, i % 2 ? '#A8E4FF' : '#FFFFFF');
  }
  rideau(ctx, DEPART.x, DEPART.y - 10, 1.1 * (1 - doux(part(t, O.pose + 0.34, O.duree - 0.04))) + 0.05);
}

/** Un arrondi rose. Rien de plus. */
export function arrondiRose(): Calque {
  const c = new Calque(VUE_LARGEUR, 116);
  const [cx, cy, rx, ry] = [MILIEU, -96, 262, 206];
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const d = Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
      if (d > 1) continue;
      const trame = (x + y) % 2 === 0;
      const teinte = d > 0.988 ? '#8E3B52' : d > 0.95 || (d > 0.93 && trame) ? '#E07F93' : d > 0.88 || (d > 0.86 && trame) ? '#F19DAA' : '#F9B8BF';
      c.point(x, y, teinte);
    }
  }
  // Un reflet, comme sur un ballon.
  return c.ovale(108, 66, 26, 5, '#FFD6D8').ovale(146, 74, 5, 2, '#FFD6D8');
}
