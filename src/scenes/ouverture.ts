// La scène d'ouverture : la chute, le plouf, la chasse, la séparation, et Kaka qui lâche prise.
import { collerCaca, clignement } from '../affichage/animation';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { dessinerCoeur } from '../dessins/bestiaire';
import { PALETTE_CACA } from '../dessins/caca';
import { Calque, hasard } from '../dessins/calque';
import { THEMES } from '../dessins/decors';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { OUVERTURE as O } from './deroule';
import { bras, doux, entre, gerbe, grosPlan, part, rideau } from './outils';

const MILIEU = VUE_LARGEUR / 2;
const EAU = THEMES.siphon.eau;
/** Hauteur de l'eau avant la chasse, et tout en bas après. */
const [EAU_HAUTE, EAU_BASSE] = [108, 192];
/** Là où Kaka s'accroche : ses pieds. */
const ACCROCHE = { x: 88, y: 92 };

/** Le même ovale, vu de l'extérieur : la porcelaine a partout la même épaisseur. */
function demiExterieur(y: number): number {
  const p = Math.max(0, (y - 48) / 158);
  return p >= 1 ? 37 : 37 + 103 * Math.sqrt(1 - p * p);
}

/** Demi-largeur de la cuvette à cette hauteur : un ovale qui finit en tuyau. */
function demi(y: number): number {
  if (y < 48) return 122;
  const p = (y - 48) / 140;
  return p >= 1 ? 19 : 19 + 103 * Math.sqrt(1 - p * p);
}

export function dessinerOuverture(ctx: Ctx, t: number): void {
  if (t < O.plouf) dessinerChute(ctx, t);
  if (t > O.plouf - 0.9) dessinerCuvette(ctx, t);
  if (t > O.main && t < O.plouf - 0.9) grosPlan(ctx, MILIEU, 118);
  if (t > O.regard && t < O.lache - 0.15) grosPlan(ctx, ACCROCHE.x + 40, ACCROCHE.y - 14);
  rideau(ctx, MILIEU, 196, Math.min(part(t, 0, 0.5) * 1.2, 1 - part(t, O.duree - 0.55, O.duree)));
}

/** Un arrondi rose, cadré de très près. Ils en tombent au ralenti, main dans la main. */
function dessinerChute(ctx: Ctx, t: number): void {
  coller(ctx, image('ciel de la chute', cielDeChute), 0, 0);
  const suivi = Math.max(0, t - 2.1);
  for (let i = 0; i < 46; i++) {
    // Des éclats de lumière montent : la caméra descend avec eux.
    const vitesse = 24 + hasard(i, 82) * 46;
    const y = VUE_HAUTEUR + 10 - ((hasard(i, 81) * 240 + t * 6 + suivi * vitesse) % 240);
    const x = hasard(i, 83) * VUE_LARGEUR;
    const brille = Math.sin(t * 3 + i * 1.7);
    if (brille < -0.3) continue;
    rect(ctx, x, y, 1, 1, '#FFFFFF');
    if (brille > 0.4) rect(ctx, x - 1, y, 3, 1, '#FFFFFF'), rect(ctx, x, y - 1, 1, 3, '#FFFFFF');
  }
  const x = MILIEU + Math.sin(t * 1.5) * 9;
  const y = entre(52, 128, doux(part(t, O.chute, 2.9))) + Math.sin(t * 2) * 2 + 40 * part(t, 4.3, O.plouf) ** 2;
  if (t > O.chute - 0.1) dessinerCouple(ctx, x, y, t, 27);
  const pousse = Math.sin(part(t, 0.55, O.chute) * Math.PI) * 5;
  const remonte = suivi * suivi * 46;
  coller(ctx, image('arrondi rose', arrondiRose), 0, -48 + pousse - remonte);
}

/** Les deux, main dans la main. (x, y) est au milieu, à hauteur des pieds. */
export function dessinerCouple(ctx: Ctx, x: number, y: number, t: number, ecart: number): void {
  const yeux = clignement(t) ? 'fermes' : 'ouverts';
  bras(ctx, x - ecart / 2 + 8, y - 8, x + ecart / 2 - 10, y - 8, 3);
  collerCaca(ctx, { categorie: 'gros', yeux }, x - ecart / 2, y);
  collerCaca(ctx, { categorie: 'gros', yeux, noeud: true }, x + ecart / 2, y, false);
}

function dessinerCuvette(ctx: Ctx, t: number): void {
  const arrive = caler((1 - doux(part(t, O.plouf - 0.9, O.plouf - 0.15))) * VUE_HAUTEUR);
  const chasse = part(t, O.chasse, O.chasse + 0.4) * (1 - part(t, 10.4, 11.2));
  const secousse = chasse > 0 ? Math.round(Math.sin(t * 60) * chasse) : 0;
  ctx.save();
  ctx.translate(secousse, arrive);
  coller(ctx, image('fond de la cuvette', fondDeCuvette), 0, 0);

  const niveau = entre(EAU_HAUTE, EAU_BASSE, doux(part(t, O.chasse + 0.3, 10)));
  dessinerEauDeCuvette(ctx, niveau, t, chasse, false);

  // Kakette : le courant l'emporte vers le trou.
  const flotte = Math.sin(t * 3.2) * 1.5;
  const glisse = doux(part(t, O.glisse, O.lachent));
  const depart = part(t, O.lachent, O.aspiree);
  if (t >= O.plouf - 0.02 && t < O.aspiree + 0.1) {
    const tourne = Math.sin(depart * Math.PI * 2.2) * 34 * (1 - depart);
    const kx = entre(MILIEU + 14 + glisse * 26, MILIEU, depart) + tourne;
    const ky = entre(EAU_HAUTE + 9 + flotte + glisse * 14, 244, depart * depart);
    if (t > O.chasse + 0.3) bras(ctx, kx - 9, ky - 9, kx - 20 - 6 * glisse, ky - 15);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux: 'ouverts' }, kx, ky);
  }

  // Kaka : il tend la main, puis se rattrape au bord. Il passe alors devant tout le reste.
  const kaka = (): void => {
    const grimpe = doux(part(t, O.lachent, O.aspiree - 0.1));
    const tombe = part(t, O.lache, O.lache + 0.85);
    let x = entre(MILIEU - 14 - glisse * 22, ACCROCHE.x, grimpe);
    let y = entre(EAU_HAUTE + 9 - flotte, ACCROCHE.y, grimpe);
    if (tombe > 0) {
      x = entre(ACCROCHE.x, MILIEU, doux(Math.min(1, tombe * 1.25)));
      y = ACCROCHE.y + 160 * tombe * tombe;
    }
    const accroche = grimpe > 0.75 && tombe === 0;
    if (accroche) {
      // Ses deux bras tiennent le bord. Il se balance un peu.
      x += Math.sin(t * 5);
      bras(ctx, x - 9, y - 9, 70, 44);
      bras(ctx, x - 1, y - 17, 78, 44);
      rect(ctx, 66, 42, 6, 3, PALETTE_CACA.K);
      rect(ctx, 75, 42, 6, 3, PALETTE_CACA.K);
    } else if (tombe === 0 && t > O.chasse + 0.3) {
      bras(ctx, x + 8, y - 9, x + 20 + 6 * glisse, y - 14);
    } else if (tombe > 0) {
      bras(ctx, x - 9, y - 10, x - 16, y - 21);
      bras(ctx, x + 8, y - 10, x + 15, y - 21);
    } else {
      bras(ctx, x + 8, y - 8, x + 18, y - 8, 2);
    }
    const yeux = t > O.regard && t < O.lache ? (t > 9.9 && t < 10.05 ? 'fermes' : 'pieds') : 'ouverts';
    collerCaca(ctx, { categorie: 'gros', yeux }, x, y);
  };
  if (chasse > 0) dessinerJets(ctx, t, chasse, niveau);
  if (t >= O.plouf - 0.02 && t < O.lachent) kaka();

  dessinerEauDeCuvette(ctx, niveau, t, chasse, true);
  coller(ctx, image('cuvette', porcelaine), 0, 0);
  if (t >= O.lachent) kaka();

  gerbe(ctx, MILIEU, EAU_HAUTE, t - O.plouf, 60, [EAU.surface, EAU.clair, '#FFFFFF']);
  const age = part(t, O.coeur, O.chasse + 0.2);
  if (age > 0 && age < 1) {
    const coeur = image('grand cœur', () => dessinerCoeur(true));
    const e = age < 0.15 ? 1 : age < 0.3 ? 3 : 2;
    ctx.drawImage(coeur, caler(MILIEU - (coeur.width * e) / 2), caler(72 - age * 16 - (coeur.height * e) / 2), coeur.width * e, coeur.height * e);
  }
  ctx.restore();
}

function dessinerEauDeCuvette(ctx: Ctx, niveau: number, t: number, chasse: number, devant: boolean): void {
  // Devant les personnages, une ligne sur deux : on les devine sous l'eau.
  for (let y = Math.round(niveau); y < VUE_HAUTEUR; y += devant ? 2 : 1) {
    const l = demi(y);
    rect(ctx, MILIEU - l, y, l * 2, 1, y < niveau + 5 ? EAU.clair : EAU.fond);
  }
  const l = demi(niveau);
  for (let x = -l; x < l; x += 2) {
    const vague = Math.sin(x * 0.2 + t * 6) * (0.8 + chasse * 1.6);
    if (!devant || Math.sin(x * 0.11 - t * 5) > 0.1) rect(ctx, MILIEU + x, niveau - 1 + vague, 2, 2, EAU.surface);
  }
  if (devant || chasse <= 0) return;
  // Le tourbillon.
  for (let i = 0; i < 90; i++) {
    const profondeur = i / 90;
    const y = niveau + 4 + profondeur * (VUE_HAUTEUR - niveau - 4);
    const angle = i * 0.55 - t * 13;
    if (Math.sin(angle) < -0.1) continue;
    rect(ctx, MILIEU + Math.cos(angle) * demi(y) * 0.86, y, 5, 1, EAU.surface);
  }
}

/** L'eau de la chasse dévale les deux parois. */
function dessinerJets(ctx: Ctx, t: number, force: number, niveau: number): void {
  for (let i = 0; i < 150; i++) {
    const p = (hasard(i, 91) + t * (1.3 + hasard(i, 92))) % 1;
    const y = 52 + p * (niveau - 50);
    const cote = i % 2 ? 1 : -1;
    if (hasard(i, 94) > force) continue;
    const x = MILIEU + cote * (demi(y) - 2 - hasard(i, 93) * 13);
    rect(ctx, x, y, 2, 5 + hasard(i, 95) * 6, i % 3 ? EAU.clair : EAU.surface);
  }
}

// Les images peintes une fois.

function cielDeChute(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const bandes = ['#FFF1E4', '#FFE6DE', '#FFD8D9', '#FBC9D6', '#EFBAD6'];
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const p = (y / c.h) * (bandes.length - 1);
      const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
      const rayon = ((x + y * 0.55) % 92) < 34 && x + y > 60;
      const i = Math.floor(p) + (p % 1 > trame ? 1 : 0) - (rayon && (x + y) % 2 === 0 ? 1 : 0);
      c.point(x, y, bandes[Math.max(0, Math.min(bandes.length - 1, i))]!);
    }
  }
  return c;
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

function fondDeCuvette(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const joint = x % 24 === 0 || y % 24 === 0;
      const reflet = x % 24 === 1 || y % 24 === 1;
      c.point(x, y, joint ? '#8FB2C6' : reflet ? '#C9DEEA' : '#B4CFDE');
    }
  }
  for (let y = 48; y < c.h; y++) {
    const l = demi(y);
    for (let x = -l; x < l; x++) {
      const p = x / l;
      c.point(MILIEU + x, y, p < -0.8 ? '#C2D8E4' : p < -0.45 ? '#DCEAF2' : p < 0.2 ? '#EEF6FA' : p < 0.7 ? '#DCEAF2' : '#C2D8E4');
    }
  }
  return c;
}

/** La coupe de la cuvette, posée devant l'eau. */
function porcelaine(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 48; y < c.h; y++) {
    const l = y < 188 ? demi(y) : 19;
    const epais = demiExterieur(y) - l;
    for (const cote of [-1, 1]) {
      for (let i = 0; i < epais; i++) {
        c.point(MILIEU + cote * (l + i) - (cote < 0 ? 1 : 0), y, i === 0 || i > epais - 1.5 ? '#46677D' : i < 4 ? '#FFFFFF' : i < epais - 6 ? '#E4F0F6' : '#BCD5E1');
      }
    }
  }
  for (const [x, l] of [[40, 40], [304, 40]] as const) {
    c.rect(x + 2, 42, l - 4, 12, '#46677D').rect(x, 44, l, 8, '#46677D').rect(x + 2, 43, l - 4, 10, '#E4F0F6').rect(x + 1, 45, l - 2, 6, '#E4F0F6').rect(x + 3, 43, l - 6, 3, '#FFFFFF').rect(x + 2, 51, l - 4, 2, '#BCD5E1');
  }
  return c;
}
