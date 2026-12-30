// Raoul, rat d'égout mutant géant : 96 × 64 px debout, 96 × 48 quand il charge ou s'affale.
import { Calque, couleur, hasard } from './calque';

const POIL = { contour: '#1B2118', nuit: '#3C4937', ombre: '#536349', base: '#70825F', clair: '#93A57C' } as const;
const PEAU = { ombre: '#9C5F62', base: '#C98A84', clair: '#E3B0A4' } as const;
const PUSTULE = ['#7FA32E', '#B9DB4B'] as const;
const DENT = { ombre: '#D8C98E', base: '#FFF6CF' } as const;

export type PoseRaoul = 'debout' | 'charge' | 'affale' | 'renverse';
export interface OptionsRaoul {
  pose: PoseRaoul;
  dents: number;
  yeux: 'calmes' | 'rouges' | 'sonnes';
  /** Temps de l'animation des pattes, 0 à 3. */
  temps?: number;
  /** Gueule grande ouverte : il hurle. */
  hurle?: boolean;
}

/** Une boule de poils : ombre en bas, lumière en haut à gauche, bord irrégulier entre les deux. */
function boule(c: Calque, cx: number, cy: number, rx: number, ry: number, teintes: { ombre: string; base: string; clair: string } = POIL): void {
  c.ovale(cx, cy, rx, ry, teintes.ombre);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const [dx, dy] = [(x - cx) / rx, (y - cy) / ry];
      if (dx * dx + dy * dy > 1) continue;
      const lumiere = -dx * 0.35 - dy * 0.95 + (hasard(x, y, 3) - 0.5) * 0.28;
      if (lumiere > 0.55 && dx * dx + dy * dy < 0.86) c.point(x, y, teintes.clair);
      else if (lumiere > -0.28) c.point(x, y, teintes.base);
    }
  }
}

function patte(c: Calque, x: number, haut: number, bas: number, arriere: boolean): void {
  c.rect(x, haut, 8, bas - haut - 3, arriere ? POIL.nuit : POIL.ombre);
  if (!arriere) c.rect(x + 1, haut, 4, bas - haut - 3, POIL.base);
  c.rect(x - 1, bas - 4, 12, 4, arriere ? PEAU.ombre : PEAU.base);
  if (!arriere) c.rect(x, bas - 4, 9, 1, PEAU.clair);
  for (let i = 0; i < 3; i++) c.point(x + 2 + i * 4, bas - 1, POIL.contour);
}

function queue(c: Calque, points: readonly (readonly [number, number])[]): void {
  for (const [teinte, dx, dy, e] of [[PEAU.ombre, 0, 0, 7], [PEAU.base, 1, 0, 5], [PEAU.clair, 2, 1, 1]] as const) {
    points.slice(1).forEach(([x, y], i) => {
      const [x0, y0] = points[i]!;
      const fin = Math.max(2, e - Math.floor(((points.length - 2 - i) / points.length) * e * 0.6));
      c.trait(x0 + dx, y0 + dy, x + dx, y + dy, teinte, fin);
    });
  }
  // Les anneaux d'une queue de rat.
  c.teinter(PEAU.ombre, (x, y, avant) => avant === couleur(PEAU.base) && (x + y) % 5 === 0);
}

/** La tête, tournée vers la droite. (x, y) est le coin haut gauche d'un cadre de 42 × 40. */
function tete(c: Calque, x: number, y: number, { dents, yeux, hurle = false }: OptionsRaoul): void {
  const t = new Calque(44, 46);
  // Oreilles.
  for (const [ox, oy, r] of [[10, 9, 7], [23, 6, 6]] as const) {
    t.ovale(ox, oy, r, r, POIL.ombre).ovale(ox + 1, oy + 1, r - 2, r - 2, PEAU.ombre).ovale(ox + 1, oy + 2, r - 3, r - 4, PEAU.base);
  }
  const machoire = hurle ? 7 : 0;
  if (hurle) {
    boule(t, 25, 31 + machoire, 13, 5);
    t.ovale(28, 29 + machoire / 2, 11, 6, '#4A1018').ovale(26, 33 + machoire / 2, 7, 3, '#C2404A');
  }
  boule(t, 18, 20, 17, 13);
  boule(t, 31, 25, 11, 7);
  if (!hurle) t.trait(18, 31, 38, 31, POIL.nuit);
  // Truffe et moustaches.
  t.ovale(40, 21, 3, 2.4, PEAU.ombre).ovale(40, 20, 2, 1, PEAU.clair);
  t.trait(33, 26, 25, 28, POIL.nuit).trait(33, 28, 26, 32, POIL.nuit);
  // Un œil plus gros que l'autre.
  const oeil = (ox: number, oy: number, r: number): void => {
    t.ovale(ox, oy, r + 1, r + 1, POIL.contour);
    if (yeux === 'sonnes') {
      t.ovale(ox, oy, r, r, '#E8E4C8');
      t.trait(ox - r + 1, oy - r + 1, ox + r - 1, oy + r - 1, POIL.contour).trait(ox - r + 1, oy + r - 1, ox + r - 1, oy - r + 1, POIL.contour);
      return;
    }
    const rouge = yeux === 'rouges';
    t.ovale(ox, oy, r, r, rouge ? '#FF3B1F' : '#F6F1C6');
    if (rouge) t.ovale(ox, oy, r - 2, r - 2, '#FFB02E');
    t.ovale(ox + 1, oy + 1, r > 4 ? 1.6 : 1, r > 4 ? 1.6 : 1, '#120808');
    // Le sourcil d'un videur contrarié.
    t.trait(ox - r - 1, oy - r - 1, ox + r, oy - r + 1, POIL.contour, 2);
  };
  oeil(17, 18, 6);
  oeil(30, 17, 3);
  // Trois énormes dents de devant. Il en perd une par saut.
  for (let i = 0; i < 3; i++) {
    const dx = 32 - i * 6;
    if (i < dents) t.rect(dx, 30, 6, 11, POIL.contour).rect(dx, 30, 5, 10, DENT.base).rect(dx + 4, 30, 1, 10, DENT.ombre).rect(dx, 39, 5, 1, DENT.ombre);
    else if (!hurle) t.rect(dx + 1, 31, 4, 2, '#4A1018');
  }
  t.point(9, 26, PUSTULE[0]).rect(7, 24, 2, 2, PUSTULE[1]);
  c.coller(t, x, y);
}

function pustules(c: Calque, places: readonly (readonly [number, number])[]): void {
  for (const [x, y] of places) c.ovale(x, y, 2.2, 2, PUSTULE[0]).rect(x - 1, y - 1, 2, 1, PUSTULE[1]);
}

/** Raoul regarde vers la droite. Le calque a exactement la taille de son corps. */
export function dessinerRaoul(o: OptionsRaoul): Calque {
  const { pose, temps = 0 } = o;
  if (pose === 'debout') {
    const c = new Calque(96, 64);
    const gratte = o.yeux === 'rouges' ? [0, 4, 7, 3][temps % 4]! : 0;
    queue(c, [[19, 5], [12, 3], [6, 7], [2, 16], [2, 28], [5, 40], [12, 50]]);
    patte(c, 66, 42, 63, true);
    patte(c, 26, 44, 63, true);
    boule(c, 38, 35, 26, 21);
    boule(c, 60, 37, 19, 19);
    boule(c, 25, 48, 13, 11);
    c.rect(17, 59, 22, 4, PEAU.base).rect(19, 59, 17, 1, PEAU.clair);
    patte(c, 52 + gratte, 44, 63 - (gratte > 4 ? 3 : 0), false);
    pustules(c, [[28, 21], [40, 16], [19, 36], [49, 24]]);
    tete(c, 51, 7, o);
    return bordure(c);
  }
  if (pose === 'affale') {
    const c = new Calque(96, 48);
    queue(c, [[16, 12], [9, 11], [4, 16], [2, 25], [5, 35], [14, 41]]);
    boule(c, 35, 31, 25, 16);
    boule(c, 52, 34, 17, 13);
    boule(c, 21, 38, 13, 9);
    c.rect(12, 44, 20, 3, PEAU.base).rect(40, 44, 18, 3, PEAU.base).rect(40, 44, 14, 1, PEAU.clair);
    pustules(c, [[22, 17], [34, 14], [46, 23]]);
    // Tête posée au sol : 40 px de large, 28 px de haut.
    const t = new Calque(44, 46);
    tete(t, 0, 0, o);
    const couchee = new Calque(40, 28);
    for (let y = 0; y < 28; y++) for (let x = 0; x < 40; x++) couchee.point(x, y, t.lire(Math.round(x * 1.08), Math.round(y * 1.5) + 1));
    c.coller(couchee, 56, 20);
    return bordure(c);
  }
  const c = new Calque(96, 48);
  const foulee = [0, 5, 9, 4][temps % 4]!;
  queue(c, [[18, 3], [10, 2], [4, 6], [2, 14], [5, 23], [14, 28]]);
  patte(c, 62 + foulee, 30, 47, true);
  patte(c, 14 + (9 - foulee), 32, 47, true);
  boule(c, 38, 26, 26, 17);
  boule(c, 58, 29, 17, 15);
  boule(c, 24, 34, 13, 10);
  patte(c, 20 + foulee, 34, 47, false);
  patte(c, 58 - foulee + 6, 34, 47, false);
  pustules(c, [[29, 15], [41, 12], [20, 26], [50, 18]]);
  tete(c, 52, 2, o);
  bordure(c);
  if (pose === 'charge') return c;
  // Renversé sur le dos, les quatre pattes en l'air.
  const dos = new Calque(96, 48);
  for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) dos.point(x, y, c.lire(x, 47 - y));
  return dos;
}

/** Contour sombre, à l'intérieur du cadre. */
function bordure(c: Calque): Calque {
  const avant = c.copie();
  return c.teinter(POIL.contour, (x, y) => avant.lire(x - 1, y) === 0 || avant.lire(x + 1, y) === 0 || avant.lire(x, y - 1) === 0 || avant.lire(x, y + 1) === 0);
}
