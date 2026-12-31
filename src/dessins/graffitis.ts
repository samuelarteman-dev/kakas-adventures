// Les graffitis du festival : phrases, dessins au feutre, panneaux et affiche des concerts. Tout est de travers, exprès.
import { tuileEn, TUILES, type Monde, type TypeObjet, type Zone } from '../regles/monde';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, couleur, hasard, type Couleur } from './calque';
import { couperEnLignes, ecrire, largeurTexte } from './police';

/** Mot pour mot. */
export const PHRASES = [
  'Tire la chasse, animal.', 'Plus de PQ. Courage.', 'Appelle ta mère.', 'Respire par la bouche.', 'Le vrai festival est ici.', 'Entré vendredi. Toujours là.',
  "Ici, j'ai tout donné.", "La file, c'est par où ?", 'Team after', 'Tekno avant dodo', 'Drop dans 3, 2, 1', 'Qui a vu Kévin ?', "J'ai perdu ma tente. Et mon ex.",
  'Perdu : une botte gauche.', '4 jours sans douche. Et alors ?', 'Encore une et je dors. Promis.', 'La basse masse la vessie.', 'Mur du son, mur du fond.',
  'Rendez-vous scène B. Ou pas.', 'Boum boum boum', 'Ici repose mon déodorant.', 'Paix, amour et gel hydroalcoolique', "Léa + Tom + la file d'attente",
] as const;
/** De haut en bas de l'affiche. Le premier est la tête d'affiche. */
export const ARTISTES = [
  'DJ ZONZON', 'DAFT PROUT', 'PINK FLUSH', 'PETS SHOP BOYS', 'RAGE AGAINST THE LATRINE', 'MASSIVE ÉTRON', 'DEPECHE MERDE', 'LES CHEMICAL CABINES', 'RADIOCACA', 'AC/DCACA',
] as const;
export const PANNEAUX = ['CAMPING', 'BAR', 'SORTIE', 'Vers la scène', 'Zone calme', 'Objets perdus'] as const;

/** Le caca-smiley : un petit tas souriant, trois étages et une pointe de travers. Rien d'un rond jaune. `c` : son corps, `trait` : son sourire. */
export function smileyCaca(taille: number, c: Couleur | string, trait: Couleur | string, bord?: string): Calque {
  const u = taille / 26;
  const dessin = new Calque(taille + 2, taille + 2);
  const [x, y] = [taille / 2 + 0.5, 1];
  dessin.ovale(x, y + 20 * u, 11.5 * u, 4.6 * u, c).ovale(x, y + 13.5 * u, 8.8 * u, 4.4 * u, c).ovale(x + 0.6 * u, y + 7.4 * u, 5.4 * u, 3.8 * u, c).ovale(x + 2.4 * u, y + 3 * u, 2.6 * u, 2.4 * u, c);
  dessin.rect(x + 3 * u, y, 2 * u, 2 * u, c);
  // Deux yeux grands ouverts, un sourire de travers, et une dent.
  for (const cote of [-1, 1]) dessin.ovale(x + cote * 3.6 * u, y + 11.6 * u, Math.max(0.4, 1.2 * u), Math.max(0.6, 2 * u), trait);
  for (let i = -5; i <= 5; i += 0.5) dessin.rect(x + i * u, y + (18.4 - (i * i) / 9) * u, Math.max(1, u), Math.max(1, u), trait);
  if (taille >= 20) dessin.rect(x + 1.2 * u, y + 19 * u, 1.6 * u, 1.6 * u, trait);
  return bord ? dessin.contour(bord) : dessin;
}

/** Double la taille, en arrondissant les marches d'escalier : le feutre est rond. */
function doubler(c: Calque): Calque {
  const g = new Calque(c.l * 2, c.h * 2);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const [p, a, b, d, e] = [c.lire(x, y), c.lire(x, y - 1), c.lire(x + 1, y), c.lire(x - 1, y), c.lire(x, y + 1)];
    g.point(2 * x, 2 * y, d === a && d !== e && a !== b ? a : p).point(2 * x + 1, 2 * y, a === b && a !== d && b !== e ? b : p);
    g.point(2 * x, 2 * y + 1, e === d && e !== b && d !== a ? d : p).point(2 * x + 1, 2 * y + 1, b === e && b !== a && e !== d ? b : p);
  }
  return g;
}

/** De travers : chaque colonne glisse un peu. `pente` en px par px. */
export function pencher(c: Calque, pente: number): Calque {
  const { l, h } = taillePenchee(c, pente);
  const [g, marge] = [new Calque(l, h), h - c.h];
  for (let x = 0; x < c.l; x++) {
    const dy = Math.round(pente >= 0 ? pente * x : marge + pente * x);
    // Des milliers d'appels par mur : on recopie les pixels sans repasser par « lire » et « point ».
    for (let y = 0; y < c.h; y++) {
      const p = c.pixels[y * c.l + x]!;
      if (p !== 0) g.pixels[(y + dy) * g.l + x] = p;
    }
  }
  return g;
}

interface Taille { l: number; h: number }
const taillePenchee = ({ l, h }: Taille, pente: number): Taille => ({ l, h: h + Math.ceil(Math.abs(pente) * l) });

export type Outil = 'feutre' | 'bombe' | 'gravé' | 'autocollant';

const margeDe = (outil: Outil): number => outil === 'autocollant' ? 4 : 1;
/** La place que prendra une phrase écrite à l'échelle 1, sans la dessiner. La bombe coule et postillonne tout autour. */
function tailleAuMur(texte: string, outil: Outil, largeur: number): Taille {
  const lignes = couperEnLignes(texte, largeur);
  const [bord, nuage] = [margeDe(outil) * 2, outil === 'bombe' ? 6 : 0];
  return { l: Math.max(...lignes.map(largeurTexte)) + bord + nuage, h: lignes.length * 11 + bord - 1 + nuage * 2 };
}
/** Une phrase, écrite avec cet outil. `echelle` : 1, 2, 4 ou 8. À 8, une majuscule fait 56 px. */
export function ecrireAuMur(texte: string, outil: Outil, echelle: number, largeur: number, teinte: Couleur, creux: Couleur): Calque {
  const lignes = couperEnLignes(texte, largeur);
  const marge = margeDe(outil);
  const l = Math.max(...lignes.map(largeurTexte)) + marge * 2;
  let c = new Calque(l, lignes.length * 11 + marge * 2 - 1);
  if (outil === 'autocollant') c.rect(1, 0, c.l - 2, c.h, teinte).rect(0, 1, c.l, c.h - 2, teinte);
  lignes.forEach((ligne, i) => {
    // À la main, une ligne ne commence jamais au même endroit.
    const x = outil === 'autocollant' ? marge + Math.round((l - 2 * marge - largeurTexte(ligne)) / 2) : marge + Math.floor(hasard(i, texte.length, 3) * Math.max(1, l - 2 * marge - largeurTexte(ligne)));
    if (outil === 'gravé') ecrire(c, ligne, x + 1, marge + 1 + i * 11, creux);
    ecrire(c, ligne, x, marge + i * 11, outil === 'autocollant' ? creux : teinte);
  });
  for (let e = echelle; e > 1; e /= 2) c = doubler(c);
  if (outil === 'bombe') {
    // Des coulures sous les lettres, et un nuage de postillons autour.
    const g = new Calque(c.l + 6, c.h + 12).coller(c, 3, 2);
    for (let x = 0; x < c.l; x += 3) {
      if (hasard(x, texte.length, 9) > 0.16) continue;
      for (let y = c.h - 1; y >= 0; y--) if (c.lire(x, y) !== 0) { g.rect(x + 3, y + 2, echelle > 1 ? 2 : 1, 4 + hasard(x, 5) * 7, teinte); break; }
    }
    for (let i = 0; i < (c.l * c.h) / 60; i++) g.point(hasard(i, 1, texte.length) * g.l, hasard(i, 2, texte.length) * g.h, teinte);
    return g;
  }
  return c;
}

/** La feuille d'un petit dessin. */
const FEUILLE: Taille = { l: 34, h: 32 };
export const GRIBOUILLIS = [
  'cœur', 'éclair', 'note', 'étoile', 'flèche', 'smiley', 'fantôme', 'soucoupe', 'casque', 'éléphant', 'bonhomme', 'bâtonnets',
] as const;
type Gribouillis = (typeof GRIBOUILLIS)[number];

/** Un dessin au feutre, d'un seul trait ou presque. */
export function gribouiller(quoi: Gribouillis, t: Couleur, variante = 0): Calque {
  const c = new Calque(FEUILLE.l, FEUILLE.h);
  const rond = (cx: number, cy: number, rx: number, ry: number): void => {
    for (let a = 0; a < 6.28; a += 0.06) c.point(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, t);
  };
  const ligne = (...p: (readonly [number, number])[]): void => p.slice(1).forEach((b, i) => void c.trait(p[i]![0], p[i]![1], b[0], b[1], t));
  switch (quoi) {
    case 'cœur':
      for (let a = 0; a < 6.28; a += 0.04) c.rect(16 + 12 * Math.sin(a) ** 3, 13 - (10 * Math.cos(a) - 4 * Math.cos(2 * a) - 1.6 * Math.cos(3 * a) - Math.cos(4 * a)), 2, 2, t);
      if (variante % 2) ligne([2, 24], [30, 4]), ligne([26, 4], [30, 4], [30, 8]);
      return c;
    case 'éclair': ligne([20, 1], [8, 16], [16, 16], [10, 30], [27, 12], [18, 12], [24, 1], [20, 1]); return c;
    case 'note': ligne([10, 24], [10, 5], [26, 2], [26, 20]), ligne([10, 9], [26, 6]); return c.ovale(7, 25, 4, 3, t).ovale(23, 21, 4, 3, t);
    case 'étoile': ligne(...Array.from({ length: 6 }, (_, i) => [16 + Math.sin(i * 2.513) * 14, 16 - Math.cos(i * 2.513) * 14] as const)); return c;
    case 'flèche':
      // Elle fait trois tours, et elle ne mène nulle part.
      for (let a = 0; a < 9; a += 0.05) c.rect(6 + a * 2.2 + Math.cos(a) * 4, 16 + Math.sin(a) * 7, 2, 2, t);
      ligne([22, 20], [31, 17], [24, 10]);
      return c;
    case 'smiley': {
      const plein = smileyCaca(24, t, 0);
      return c.coller(plein, 4, 3);
    }
    case 'fantôme':
      for (let a = Math.PI; a < 6.29; a += 0.05) c.point(16 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, t);
      ligne([6, 12], [6, 28], [10, 24], [13, 28], [16, 24], [19, 28], [22, 24], [26, 28], [26, 12]);
      return c.ovale(12, 12, 1.4, 2.4, t).ovale(20, 12, 1.4, 2.4, t).ovale(16, 18, 2, 1.4, t);
    case 'soucoupe': rond(16, 15, 15, 4), rond(16, 10, 7, 7), ligne([8, 20], [3, 30]), ligne([24, 20], [29, 30]), ligne([16, 20], [16, 24]); return c.point(8, 15, t).point(16, 16, t).point(24, 15, t);
    case 'casque':
      for (let a = Math.PI; a < 6.29; a += 0.04) c.rect(16 + Math.cos(a) * 11, 16 + Math.sin(a) * 12, 2, 2, t);
      return c.ovale(5, 20, 3.4, 6, t).ovale(28, 20, 3.4, 6, t);
    case 'éléphant':
      rond(18, 13, 11, 8), rond(8, 11, 6, 6), rond(11, 11, 3, 5), ligne([3, 14], [1, 24], [4, 27]), ligne([12, 20], [12, 28], [16, 28], [16, 21]), ligne([23, 20], [23, 28], [27, 28], [27, 18]), ligne([29, 12], [32, 17]);
      return c.point(6, 9, t);
    case 'bonhomme': {
      const v = variante % 2 ? 1 : -1;
      rond(16, 6, 4, 4), ligne([16, 10], [16 + v, 20]), ligne([16 + v, 20], [10, 30]), ligne([16 + v, 20], [22 + v * 2, 29]), ligne([16, 13], [8, 9 - v * 4]), ligne([16, 13], [24, 9 + v * 4]);
      return c;
    }
    case 'bâtonnets':
      for (let g = 0; g < 2; g++) {
        for (let i = 0; i < 4; i++) ligne([2 + g * 17 + i * 3, 8], [2 + g * 17 + i * 3, 24]);
        if (g === 0 || variante % 2) ligne([g * 17, 21], [13 + g * 17, 11]);
      }
      return c;
  }
}

/** Un panneau de bois, qui montre une direction absurde. `sens` : 0 en haut, 1 à droite, 2 en bas, 3 à gauche. */
export function dessinerPanneau(texte: string, sens: number, bois: readonly [string, string, string]): Calque {
  const [ombre, corps, clair] = bois;
  const l = largeurTexte(texte) + 26;
  const c = new Calque(l + 2, 18).rect(1, 1, l, 15, corps).rect(1, 1, l, 1, clair).rect(1, 14, l, 2, ombre).rect(4, 4, 1, 1, ombre).rect(l - 3, 4, 1, 1, ombre);
  ecrire(c, texte, 7, 5, clair);
  const [x, y] = [l - 10, 8];
  const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][sens]! as [number, number];
  c.trait(x - dx * 4, y - dy * 4, x + dx * 4, y + dy * 4, clair);
  for (let i = 1; i < 4; i++) c.point(x + dx * (4 - i) + dy * i, y + dy * (4 - i) + dx * i, clair).point(x + dx * (4 - i) - dy * i, y + dy * (4 - i) - dx * i, clair);
  return c;
}

/** L'affiche des concerts : un nom par ligne, DJ ZONZON tout en haut, en plus gros. 144 × 158. */
export const AFFICHE = { l: 146, h: 160 } as const;
/** Où sont écrites les lignes de l'affiche : le haut de la première après DJ ZONZON, et l'écart. */
const LIGNES = { y: 56, ecart: 11 } as const;
/**
 * `reste` : ce qu'on lit encore au troisième jour, sous DJ ZONZON. L'affiche est déchirée juste en dessous, jamais à travers un nom.
 * Sans `reste`, elle est neuve et entière.
 */
export function dessinerAffiche(reste?: readonly string[], graine = 0): Calque {
  const m = AFFICHE.l / 2;
  const c = new Calque(AFFICHE.l, AFFICHE.h).rect(1, 1, AFFICHE.l - 2, 158, '#1B1440');
  for (let y = 1; y < 159; y++) for (let x = 1; x < AFFICHE.l - 1; x++) if ((x + y * 2) % 24 < 2) c.point(x, y, '#2C2162');
  // Le caca-smiley se lève derrière le nom de la tête d'affiche.
  for (let i = 0; i < 15; i++) c.trait(m, 30, m + Math.cos((i / 15) * 6.283) * 66, 30 + Math.sin((i / 15) * 6.283) * 28, '#3A2A7C', 2);
  c.coller(smileyCaca(26, '#FFD23A', '#5A3208', '#1B1440'), m - 14, 3);
  let grand = new Calque(largeurTexte(ARTISTES[0]) + 2, 10);
  ecrire(grand, ARTISTES[0], 1, 1, '#FF5AA8');
  // En capitales rondes, son « D » passe pour un « O » : on lui met des empattements.
  const pleins = Array.from({ length: grand.h }, (_, y) => y).filter((y) => grand.lire(1, y) !== 0);
  for (const y of [pleins[0]!, pleins.at(-1)!]) grand.point(0, y, '#FF5AA8');
  grand = doubler(grand).contour('#FFF3D8');
  c.coller(grand, m - grand.l / 2, 32);
  const teintes = ['#FFF3D8', '#5AF0DC', '#FFD23A'];
  (reste ?? ARTISTES.slice(1)).forEach((nom, i) => ecrire(c, nom, placeDuNom(nom, reste !== undefined), LIGNES.y + i * LIGNES.ecart, teintes[(reste && suiteDuNom(reste, i) ? i - 1 : i) % 3]!));
  c.rect(1, 1, AFFICHE.l - 2, 1, '#FF5AA8').rect(1, 158, AFFICHE.l - 2, 1, '#FF5AA8').rect(1, 1, 1, 158, '#FF5AA8').rect(AFFICHE.l - 2, 1, 1, 158, '#FF5AA8');
  if (!reste) return c;
  // Un grand morceau est parti, et le reste pend.
  const bas = LIGNES.y + 4 + reste.length * LIGNES.ecart;
  const petite = new Calque(AFFICHE.l, 92);
  for (let y = 0; y < petite.h; y++) {
    const bord = DECHIRURE + 5 + Math.sin(y * 0.5 + graine) * 5 + hasard(y >> 1, graine) * 5;
    for (let x = 0; x < Math.min(c.l, bord); x++) if (y < bas + Math.sin(x * 0.4) * 4 + hasard(x >> 1, 6) * 5) petite.point(x, y, c.lire(x, y));
    for (let i = 0; i < 2; i++) if (bord + i < c.l && petite.lire(bord - 2 + i, y) !== 0) petite.point(bord - 2 + i, y, '#D8CFEA');
  }
  return petite;
}
/** À droite, la déchirure ne descend jamais sous cette colonne : les noms s'arrêtent avant. */
const DECHIRURE = 130;
const placeDuNom = (nom: string, dechiree: boolean): number => Math.min(Math.round(AFFICHE.l / 2 - largeurTexte(nom) / 2), dechiree ? DECHIRURE - 4 - largeurTexte(nom) : Infinity);
/** « RAGE AGAINST » et « THE LATRINE » : un seul nom, sur deux lignes, d'une seule couleur. */
const suiteDuNom = (reste: readonly string[], i: number): boolean => i > 0 && !(ARTISTES as readonly string[]).includes(reste[i]!);
/** Les rectangles des noms d'une affiche déchirée, dans l'affiche. */
export const nomsDeLAffiche = (reste: readonly string[]): Rectangle[] => [
  { x: 20, y: 31, l: 107, h: 21 },
  ...reste.map((nom, i) => ({ x: placeDuNom(nom, true), y: LIGNES.y - 3 + i * LIGNES.ecart, l: largeurTexte(nom), h: 11 })),
];

/** Un graffiti posé : son coin haut gauche dans la zone, et son dessin. */
export interface Graffiti { x: number; y: number; quoi: string; dessin: Calque; dessous?: true }
/** Une place déjà prise sur le mur. `graffiti` : c'est un autocollant caca-smiley, il compte comme les autres. */
export interface Rectangle { x: number; y: number; l: number; h: number; graffiti?: true }

/** Les couleurs des graffitis d'une zone : proches de la paroi, jamais plus vives que l'action. */
export interface Encres { clairs: readonly string[]; creux: string; opacite: number }

const melanger = (n: number, graine: number): number[] => Array.from({ length: n }, (_, i) => i).sort((a, b) => hasard(a, graine, 41) - hasard(b, graine, 41));

/**
 * Pose les graffitis d'une zone, toujours les mêmes. `haut` et `bas` : la hauteur de paroi disponible, en px de la zone.
 * Trois rangées à peu près : on en voit toujours au moins six à la fois.
 */
export function poserGraffitis(monde: Monde, zone: Zone, graine: number, encres: Encres, [gauche, droite]: readonly [number, number], [haut, bas]: readonly [number, number], pris: readonly Rectangle[] = [], alentour: Alentour = { avant: [], ronds: [], devant: pris }): Graffiti[] {
  const { clairs, creux, opacite } = encres;
  const poses: Graffiti[] = [];
  const ordre = melanger(PHRASES.length, graine);
  let [prochaine, n] = [0, 0];
  /** Une part trop grande serait cachée par un bloc de décor : on va plus loin. */
  const cache = (x: number, y: number, l: number, h: number): boolean => {
    let [dedans, tout] = [0, 0];
    for (let j = y + 4; j < y + h; j += 8) for (let i = x + 4; i < x + l; i += 8) {
      tout++;
      if (tuileEn(monde, zone.col + Math.floor(i / TUILE), zone.lig + Math.floor(j / TUILE)) !== TUILES.VIDE) dedans++;
    }
    return dedans > tout * 0.25;
  };
  /** Ils se touchent, ils ne se recouvrent pas : chaque blague se lit. Les mots géants, eux, restent dessous. */
  const serre = (x: number, y: number, { l, h }: Taille): boolean => [...pris, ...poses.filter((g) => !g.dessous).map((g) => ({ x: g.x, y: g.y, l: g.dessin.l, h: g.dessin.h }))]
    .some((r) => Math.max(0, Math.min(x + l, r.x + r.l) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)) > l * h * 0.08);
  /** On demande la place d'abord, on dessine ensuite : la plupart des essais ne rentrent pas. */
  const poser = (x: number, y: number, quoi: string, taille: Taille, dessiner: () => Calque, dessous = false): boolean => {
    if (x < gauche || x + taille.l > droite || y < haut || y + taille.h > bas || cache(x, y, taille.l, taille.h)) return false;
    if (!dessous && serre(x, y, taille)) return false;
    const dessin = dessiner();
    poses.push({ x: Math.round(x), y: Math.round(y), quoi, dessin, ...(dessous && { dessous: true }) });
    return true;
  };
  const encre = (i: number, force = 1): Couleur => couleur(clairs[i % clairs.length]!, opacite * force);
  const sombre = couleur(creux, Math.min(1, opacite + 0.25));
  const suivante = (): string => PHRASES[ordre[prochaine++ % ordre.length]!]!;

  // Dessous, quelques mots énormes, à la bombe, presque effacés.
  const grands = [['Boum', 8], ['Tekno avant dodo', 4], ['Team after', 4], ['Boum boum boum', 4]] as const;
  for (let y0 = haut; y0 + 90 < bas + 1; y0 += 250) {
    for (let x = gauche + 60 + hasard(graine, y0) * 90, i = graine; x < droite; x += 330, i++) {
      const [mot, echelle] = grands[i % grands.length]!;
      const dessin = pencher(ecrireAuMur(mot, 'bombe', echelle, echelle === 8 ? 400 : 60, encre(i, 0.32), sombre), (hasard(i, graine, 5) - 0.5) * 0.12);
      poser(x, y0 + 4, mot === 'Boum' ? 'Boum (seul)' : mot, dessin, () => dessin, true);
    }
  }
  const outils: Outil[] = ['feutre', 'bombe', 'gravé', 'autocollant', 'feutre'];
  const RANGEE = 34;
  for (let y0 = haut; y0 + 24 < bas; y0 += RANGEE) {
    let x = gauche + hasard(y0, graine) * 26;
    while (x < droite) {
      n++;
      const de = hasard(n, graine, 7);
      const y = y0 + hasard(n, graine, 8) * 8;
      let taille: Taille;
      let dessiner: () => Calque;
      let quoi: string;
      if (de < 0.56) {
        quoi = suivante();
        const outil = outils[Math.floor(hasard(n, graine, 9) * outils.length)]!;
        const [largeur, pente, i] = [62 + hasard(n, graine, 10) * 40, (hasard(n, graine, 11) - 0.5) * 0.16, n];
        taille = taillePenchee(tailleAuMur(quoi, outil, largeur), pente);
        dessiner = () => pencher(ecrireAuMur(quoi, outil, 1, largeur, outil === 'autocollant' ? encre(i, 0.8) : encre(i), sombre), pente);
      } else {
        const g = GRIBOUILLIS[Math.floor(hasard(n, graine, 12) * GRIBOUILLIS.length)]!;
        quoi = g;
        const [pente, i] = [(hasard(n, graine, 13) - 0.5) * 0.3, n];
        taille = taillePenchee(FEUILLE, pente);
        dessiner = () => pencher(gribouiller(g, encre(i), i), pente);
      }
      if (poser(x, y, quoi, taille, dessiner)) x += taille.l + 4 + hasard(n, graine, 14) * 22;
      else {
        if (quoi.length > 12) prochaine--;
        x += 12;
      }
    }
  }
  // Deuxième tour : là où la caméra en verrait moins de sept, on remplit les trous avec ce qui rentre.
  const [largeur, hauteur] = [zone.colonnes * TUILE, zone.lignes * TUILE];
  const vus = (x0: number, y0: number): number => [...pris.filter((r) => r.graffiti), ...poses.filter((g) => !g.dessous).map(({ x, y, dessin: { l, h } }) => ({ x, y, l, h }))]
    .filter(({ x, y, l, h }) => Math.max(0, Math.min(x + l, x0 + VUE_LARGEUR) - Math.max(x, x0)) * Math.max(0, Math.min(y + h, y0 + VUE_HAUTEUR) - Math.max(y, y0)) >= l * h * 0.75).length;
  for (let y0 = 0; y0 <= Math.max(0, hauteur - VUE_HAUTEUR); y0 += 32) for (let x0 = 0; x0 <= Math.max(0, largeur - VUE_LARGEUR); x0 += 16) {
    // On part du bord d'où la caméra arrive, puis on balaye : le mur se remplit sans jamais se répéter.
    for (let k = 0; k < 900 && vus(x0, y0) < 7; k++) {
      n++;
      const [x, y] = [x0 + VUE_LARGEUR - 40 - (k % 45) * 8, Math.max(haut, y0) + Math.floor(k / 45) * 8 + hasard(n, graine, 15) * 4];
      if (y > Math.min(bas, y0 + VUE_HAUTEUR)) break;
      const texte = hasard(n, graine, 16) < 0.5;
      const quoi = texte ? suivante() : GRIBOUILLIS[Math.floor(hasard(n, graine, 17) * GRIBOUILLIS.length)]!;
      const [largeur, pente, i] = [40 + hasard(n, graine, 18) * 24, texte ? (hasard(n, graine, 19) - 0.5) * 0.14 : (hasard(n, graine, 20) - 0.5) * 0.3, n];
      const dessiner = (): Calque => pencher(texte ? ecrireAuMur(quoi, 'feutre', 1, largeur, encre(i), sombre) : gribouiller(quoi as Gribouillis, encre(i), i), pente);
      if (!poser(x, y, quoi, taillePenchee(texte ? tailleAuMur(quoi, 'feutre', largeur) : FEUILLE, pente), dessiner) && texte) prochaine--;
    }
  }
  return relire(monde, zone, graine, encres, [gauche, droite], [haut, bas], alentour, poses);
}

/** Une phrase déjà écrite ailleurs dans le niveau, ramenée dans le repère de cette zone. */
export interface Ecrit { x: number; y: number; l: number; h: number; quoi: string }
/** Ce qui entoure un mur : les phrases des zones d'avant, les haut-parleurs qui battent devant lui (centre et rayon), et ce qui est collé par-dessus. */
export interface Alentour { avant: readonly Ecrit[]; ronds: readonly (readonly [number, number, number])[]; devant: readonly Rectangle[] }
/** Une même phrase ne revient pas avant deux écrans, dans un sens ou dans l'autre. */
export const LOIN = { x: 2 * VUE_LARGEUR, y: 2 * VUE_HAUTEUR } as const;
const ecritDe = ({ x, y, quoi, dessin: { l, h } }: Graffiti): Ecrit => ({ x, y, l, h, quoi });
export const tropPres = (a: Ecrit, b: Ecrit): boolean => a.quoi === b.quoi && Math.max(b.x - a.x - a.l, a.x - b.x - b.l) < LOIN.x && Math.max(b.y - a.y - a.h, a.y - b.y - b.h) < LOIN.y;
export const estUnePhrase = ({ quoi }: { quoi: string }): boolean => (PHRASES as readonly string[]).includes(quoi) || quoi === 'Boum (seul)';

/**
 * La relecture : chaque phrase se lit en entier, ou n'est pas là, et aucune ne revient avant deux écrans.
 * Ce qui était bon ne bouge pas. À la place d'une phrase coupée ou répétée, on en écrit une autre qui tient, sinon un petit dessin.
 */
function relire(monde: Monde, zone: Zone, graine: number, { clairs, creux, opacite }: Encres, [gauche, droite]: readonly [number, number], [haut, bas]: readonly [number, number], { avant, ronds, devant: colles }: Alentour, poses: readonly Graffiti[]): Graffiti[] {
  const [L, H] = [zone.colonnes * TUILE, zone.lignes * TUILE];
  // Tout ce qui passe devant le mur : le terrain, les affiches et les panneaux, les haut-parleurs, les grains et les autres objets.
  const devant = new Uint8Array(L * H);
  const boucher = (x: number, y: number, l: number, h: number, si: (i: number, j: number) => boolean = () => true): void => {
    for (let j = Math.max(0, Math.floor(y)); j < Math.min(H, y + h); j++) for (let i = Math.max(0, Math.floor(x)); i < Math.min(L, x + l); i++) if (si(i, j)) devant[j * L + i] = 1;
  };
  for (let lig = 0; lig < zone.lignes; lig++) for (let col = 0; col < zone.colonnes; col++) if (tuileEn(monde, zone.col + col, zone.lig + lig) !== TUILES.VIDE) boucher(col * TUILE - 1, lig * TUILE - 3, TUILE + 2, TUILE + 4);
  // Le poteau qui sépare deux zones déborde un peu de chaque côté.
  for (const x of [0, L - 14]) boucher(x, 0, 14, H);
  for (const p of colles) boucher(p.x, p.y, p.l, p.h);
  for (const [x, y, r] of ronds) boucher(x - r - 4, y - r - 4, 2 * r + 9, 2 * r + 9, (i, j) => Math.hypot(i + 0.5 - x, j + 0.5 - y) < r + 4);
  for (const o of monde.objets) if (POSES.includes(o.type)) boucher(o.x - zone.col * TUILE - 8, o.y - zone.lig * TUILE - 18, 16, 20);
  // Une cabine en hauteur : derrière ses deux grilles, on ne voit pas le mur.
  for (let lig = 0; lig < zone.lignes; lig++) {
    const grilles = Array.from({ length: zone.colonnes }, (_, col) => col).filter((col) => tuileEn(monde, zone.col + col, zone.lig + lig) === TUILES.GRILLE);
    if (grilles.length > 1) boucher(grilles[0]! * TUILE, lig * TUILE, (grilles.at(-1)! - grilles[0]!) * TUILE, TUILE);
  }

  /** Les pixels peints d'un dessin, comptés dans le mur : on essaie des centaines de places, autant ne chercher l'encre qu'une fois. */
  const encres = new WeakMap<Calque, readonly number[]>();
  const encreDe = (d: Calque): readonly number[] => {
    const deja = encres.get(d);
    if (deja) return deja;
    const ou: number[] = [];
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.l; i++) if (d.pixels[j * d.l + i] !== 0) ou.push(j * L + i);
    encres.set(d, ou);
    return ou;
  };
  /** Combien de pixels de ce dessin sont cachés, en s'arrêtant au premier de trop. */
  const caches = (x: number, y: number, d: Calque, max: number): number => {
    let n = 0;
    const ici = y * L + x;
    for (const k of encreDe(d)) if (devant[ici + k] && ++n > max) return n;
    return n;
  };
  const dedans = (x: number, y: number, { l, h }: Taille): boolean => x >= gauche && x + l <= droite && y >= haut && y + h <= bas;
  const gardes: Graffiti[] = [];
  const seule = (e: Ecrit): boolean => ![...avant, ...gardes.filter(estUnePhrase).map(ecritDe)].some((a) => tropPres(a, e));
  /** Deux phrases côte à côte et trop proches se lisent comme une seule. */
  const collee = (a: Ecrit): boolean => gardes.some((g) => !g.dessous && estUnePhrase(g) && Math.max(g.x - a.x - a.l, a.x - g.x - g.dessin.l) < 7 && Math.min(a.y + a.h, g.y + g.dessin.h) - Math.max(a.y, g.y) > 4);
  const touche = (x: number, y: number, { l, h }: Taille, parmi: readonly Graffiti[] = gardes): boolean => parmi.some((g) => !g.dessous && x < g.x + g.dessin.l + 1 && g.x < x + l + 1 && y < g.y + g.dessin.h + 1 && g.y < y + h + 1);

  // Les mots géants d'abord. Un peu de peinture autour peut disparaître, pas leurs lettres : sinon, ils glissent, ou ils s'en vont.
  for (const g of poses.filter((p) => p.dessous)) {
    const encre = encreDe(g.dessin).length;
    for (let k = 0; k < 40; k++) {
      const x = g.x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 8;
      if (!dedans(x, g.y, g.dessin) || caches(x, g.y, g.dessin, encre * 0.01) > encre * 0.01 || !seule({ ...ecritDe(g), x })) continue;
      gardes.push({ ...g, x });
      break;
    }
  }
  // Une affiche qui s'est poussée pour montrer ses noms a pu recouvrir un petit dessin.
  const refaire: Graffiti[] = [];
  for (const g of poses.filter((p) => !p.dessous && !estUnePhrase(p))) (colles.some((r) => couvre(r, g) > 0.08) ? refaire : gardes).push(g);
  // Puis les phrases, dans l'ordre. Celles qui se mordent l'une l'autre comptent comme coupées.
  for (const g of poses.filter((p) => !p.dessous && estUnePhrase(p))) {
    if (caches(g.x, g.y, g.dessin, 0) > 0 || !seule(ecritDe(g)) || collee(ecritDe(g))) refaire.push(g);
    else {
      gardes.push(g);
      for (const k of encreDe(g.dessin)) devant[g.y * L + g.x + k] = 1;
    }
  }

  const sombre = couleur(creux, Math.min(1, opacite + 0.25));
  const outils: Outil[] = ['feutre', 'bombe', 'gravé', 'autocollant', 'feutre'];
  const encre = (i: number, force = 1): Couleur => couleur(clairs[i % clairs.length]!, opacite * force);
  /** Au plus près de l'ancienne place, sans rien toucher, et rien devant. On ne dessine que si une place de cette taille existe. */
  const caser = (g: Graffiti, quoi: string, taille: Taille, dessiner: () => Calque): boolean => {
    const [cx, cy] = [g.x + (g.dessin.l - taille.l) / 2, g.y + (g.dessin.h - taille.h) / 2];
    let d: Calque | undefined;
    // Seuls comptent les voisins qu'on peut toucher d'ici, et les phrases qui disent la même chose.
    const voisins = gardes.filter((a) => Math.abs(a.x + a.dessin.l / 2 - cx - taille.l / 2) < (a.dessin.l + taille.l) / 2 + 44 && Math.abs(a.y + a.dessin.h / 2 - cy - taille.h / 2) < (a.dessin.h + taille.h) / 2 + 28);
    const phrase = estUnePhrase({ quoi });
    const pareilles = phrase ? [...avant, ...gardes.map(ecritDe)].filter((a) => a.quoi === quoi) : [];
    for (const [dx, dy] of ALENTOURS) {
      const [x, y] = [Math.round(cx + dx), Math.round(cy + dy)];
      const e: Ecrit = { x, y, l: taille.l, h: taille.h, quoi };
      if (!dedans(x, y, taille) || touche(x, y, taille, voisins) || pareilles.some((a) => tropPres(a, e))) continue;
      d ??= dessiner();
      if (caches(x, y, d, 0) > 0 || (phrase && collee(e))) continue;
      gardes.push({ x, y, quoi, dessin: d });
      return true;
    }
    return false;
  };
  refaire.forEach((g, n) => {
    const deja = [...avant, ...gardes.filter(estUnePhrase).map(ecritDe)];
    // Trop près d'ici, où qu'on la décale : inutile de l'écrire pour voir.
    const possible = (quoi: string): boolean => !deja.some((a) => a.quoi === quoi && Math.max(g.x - a.x - a.l, a.x - g.x - g.dessin.l) < LOIN.x - 200 && Math.max(g.y - a.y - a.h, a.y - g.y - g.dessin.h) < LOIN.y - 100);
    // Les moins vues d'abord, dans un ordre qui a l'air du hasard.
    const choix = PHRASES.filter(possible).map((quoi) => ({ quoi, vue: deja.filter((a) => a.quoi === quoi).length, rang: hasard(quoi.length, n, graine) })).sort((a, b) => a.vue - b.vue || a.rang - b.rang).map((c) => c.quoi);
    const outil = outils[Math.floor(hasard(n, graine, 9) * outils.length)]!;
    const [propre, pente] = [outil === 'bombe' ? 'feutre' : outil, (hasard(n, graine, 11) - 0.5) * 0.1] as const;
    const bord = margeDe(propre) * 2;
    const ecrite = choix.some((quoi) => faconsDe(quoi).some(({ largeur, l, h }) =>
      caser(g, quoi, taillePenchee({ l: l + bord, h: h + bord }, pente), () => pencher(ecrireAuMur(quoi, propre, 1, largeur, outil === 'autocollant' ? encre(n, 0.8) : encre(n), sombre), pente))));
    if (ecrite) return;
    const quoi = GRIBOUILLIS[Math.floor(hasard(n, graine, 12) * GRIBOUILLIS.length)]!;
    caser(g, quoi, FEUILLE, () => gribouiller(quoi, encre(n), n));
  });

  // Là où il en reste moins de six à l'écran, un petit dessin bouche le trou : pas de texte, donc rien à répéter.
  const vus = (x0: number, y0: number): number => [...colles.filter((r) => r.graffiti), ...gardes.filter((g) => !g.dessous).map(({ x, y, dessin: { l, h } }) => ({ x, y, l, h }))]
    .filter(({ x, y, l, h }) => Math.max(0, Math.min(x + l, x0 + VUE_LARGEUR) - Math.max(x, x0)) * Math.max(0, Math.min(y + h, y0 + VUE_HAUTEUR) - Math.max(y, y0)) >= l * h * 0.75).length;
  const boucherLeTrou = (x0: number, y0: number, k: number): boolean => {
    const quoi = GRIBOUILLIS[Math.floor(hasard(k, graine, 21) * GRIBOUILLIS.length)]!;
    const dessin = gribouiller(quoi, encre(k), k);
    // D'abord une place où rien ne le cache, sinon une place où on en voit les trois quarts.
    for (const max of [0, Math.floor(encreDe(dessin).length / 4)]) for (let y = Math.max(haut, y0); y + dessin.h <= Math.min(bas, y0 + VUE_HAUTEUR); y += 6) for (let i = 0; i < 48; i++) {
      const x = x0 + VUE_LARGEUR - dessin.l - i * 7;
      if (x < x0 || !dedans(x, y, dessin) || touche(x, y, dessin) || caches(x, y, dessin, max) > max) continue;
      gardes.push({ x, y, quoi, dessin });
      return true;
    }
    return false;
  };
  let k = 0;
  for (let y0 = 0; y0 <= Math.max(0, H - VUE_HAUTEUR); y0 += 8) for (let x0 = 0; x0 <= Math.max(0, L - VUE_LARGEUR); x0 += 8) for (let essais = 0; essais < 12 && vus(x0, y0) < 6; essais++) boucherLeTrou(x0, y0, k++);
  return gardes;
}
const couvre = (r: Rectangle, { x, y, dessin: { l, h } }: Graffiti): number => (Math.max(0, Math.min(x + l, r.x + r.l) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y))) / (l * h);
/** Les façons d'écrire chaque phrase : une largeur, et la place du texte seul. Sans celles qui donnent les mêmes lignes. */
const facons = new Map<string, readonly { largeur: number; l: number; h: number }[]>();
function faconsDe(quoi: string): readonly { largeur: number; l: number; h: number }[] {
  const deja = facons.get(quoi);
  if (deja) return deja;
  const coupes = [92, 64, 200].map((largeur) => couperEnLignes(quoi, largeur));
  const liste = coupes.flatMap((lignes, i) => coupes.findIndex((c) => c.join('|') === lignes.join('|')) === i ? [{ largeur: [92, 64, 200][i]!, l: Math.max(...lignes.map(largeurTexte)), h: lignes.length * 11 - 1 }] : []);
  facons.set(quoi, liste);
  return liste;
}
/** Les objets qui attendent sur place, devant le mur. */
export const POSES: readonly TypeObjet[] = ['grain', 'trognon', 'graineVie', 'passage'];
/** De la place la plus proche à la plus lointaine : 40 px de côté, 24 px de haut. */
const ALENTOURS = Array.from({ length: 21 * 13 }, (_, i) => [((i % 21) - 10) * 4, (Math.floor(i / 21) - 6) * 4] as const).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
