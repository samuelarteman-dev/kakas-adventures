// Les graffitis du festival : phrases, dessins au feutre, panneaux et affiche des concerts. Tout est de travers, exprès.
import { tuileEn, TUILES, type Monde, type Zone } from '../regles/monde';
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
  const marge = Math.ceil(Math.abs(pente) * c.l);
  const g = new Calque(c.l, c.h + marge);
  for (let x = 0; x < c.l; x++) {
    const dy = Math.round(pente >= 0 ? pente * x : marge + pente * x);
    for (let y = 0; y < c.h; y++) {
      const p = c.lire(x, y);
      if (p !== 0) g.point(x, y + dy, p);
    }
  }
  return g;
}

export type Outil = 'feutre' | 'bombe' | 'gravé' | 'autocollant';

/** Une phrase, écrite avec cet outil. `echelle` : 1, 2, 4 ou 8. À 8, une majuscule fait 56 px. */
export function ecrireAuMur(texte: string, outil: Outil, echelle: number, largeur: number, teinte: Couleur, creux: Couleur): Calque {
  const lignes = couperEnLignes(texte, largeur);
  const marge = outil === 'autocollant' ? 4 : 1;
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

export const GRIBOUILLIS = [
  'cœur', 'éclair', 'note', 'étoile', 'flèche', 'smiley', 'fantôme', 'soucoupe', 'casque', 'éléphant', 'bonhomme', 'bâtonnets',
] as const;
type Gribouillis = (typeof GRIBOUILLIS)[number];

/** Un dessin au feutre, d'un seul trait ou presque. */
export function gribouiller(quoi: Gribouillis, t: Couleur, variante = 0): Calque {
  const c = new Calque(34, 32);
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

/** L'affiche des concerts : un nom par ligne, DJ ZONZON tout en haut, en plus gros. 144 × 158. `dechiree` : ce qu'il en reste au troisième jour. */
export const AFFICHE = { l: 146, h: 160 } as const;
export function dessinerAffiche(dechiree = false, graine = 0): Calque {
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
  ARTISTES.slice(1).forEach((nom, i) => {
    const [x, y, teinte] = [Math.round(m - largeurTexte(nom) / 2), 56 + i * 11, teintes[i % 3]!];
    // Dans l'alphabet du jeu, le « É » tient sur la hauteur d'une minuscule. Ici, l'accent se pose par-dessus un vrai « E ».
    ecrire(c, nom.replace('É', 'E'), x, y, teinte);
    if (nom.includes('É')) c.trait(x + largeurTexte(nom.slice(0, nom.indexOf('É'))) + 3, y - 2, x + largeurTexte(nom.slice(0, nom.indexOf('É'))) + 4, y - 3, teinte);
  });
  c.rect(1, 1, AFFICHE.l - 2, 1, '#FF5AA8').rect(1, 158, AFFICHE.l - 2, 1, '#FF5AA8').rect(1, 1, 1, 158, '#FF5AA8').rect(AFFICHE.l - 2, 1, 1, 158, '#FF5AA8');
  if (!dechiree) return c;
  // Un grand morceau est parti, et le reste pend.
  for (let y = 0; y < c.h; y++) {
    const bord = 130 - Math.max(0, y - 96) * 1.1 + Math.sin(y * 0.5 + graine) * 5 + hasard(y >> 1, graine) * 5;
    for (let x = Math.max(0, Math.floor(bord)); x < c.l; x++) c.point(x, y, 0);
    for (let i = 0; i < 2; i++) if (bord + i < c.l && c.lire(bord - 2 + i, y) !== 0) c.point(bord - 2 + i, y, '#D8CFEA');
  }
  return c;
}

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
export function poserGraffitis(monde: Monde, zone: Zone, graine: number, { clairs, creux, opacite }: Encres, [gauche, droite]: readonly [number, number], [haut, bas]: readonly [number, number], pris: readonly Rectangle[] = []): Graffiti[] {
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
  const serre = (x: number, y: number, { l, h }: Calque): boolean => [...pris, ...poses.filter((g) => !g.dessous).map((g) => ({ x: g.x, y: g.y, l: g.dessin.l, h: g.dessin.h }))]
    .some((r) => Math.max(0, Math.min(x + l, r.x + r.l) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)) > l * h * 0.08);
  const poser = (x: number, y: number, quoi: string, dessin: Calque, dessous = false): boolean => {
    if (x < gauche || x + dessin.l > droite || y < haut || y + dessin.h > bas || cache(x, y, dessin.l, dessin.h)) return false;
    if (!dessous && serre(x, y, dessin)) return false;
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
      poser(x, y0 + 4, mot === 'Boum' ? 'Boum (seul)' : mot, dessin, true);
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
      let dessin: Calque;
      let quoi: string;
      if (de < 0.56) {
        quoi = suivante();
        const outil = outils[Math.floor(hasard(n, graine, 9) * outils.length)]!;
        dessin = pencher(ecrireAuMur(quoi, outil, 1, 62 + hasard(n, graine, 10) * 40, outil === 'autocollant' ? encre(n, 0.8) : encre(n), sombre), (hasard(n, graine, 11) - 0.5) * 0.16);
      } else {
        const g = GRIBOUILLIS[Math.floor(hasard(n, graine, 12) * GRIBOUILLIS.length)]!;
        quoi = g;
        dessin = pencher(gribouiller(g, encre(n), n), (hasard(n, graine, 13) - 0.5) * 0.3);
      }
      if (poser(x, y, quoi, dessin)) x += dessin.l + 4 + hasard(n, graine, 14) * 22;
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
      const dessin = texte ? pencher(ecrireAuMur(quoi, 'feutre', 1, 40 + hasard(n, graine, 18) * 24, encre(n), sombre), (hasard(n, graine, 19) - 0.5) * 0.14) : pencher(gribouiller(quoi as Gribouillis, encre(n), n), (hasard(n, graine, 20) - 0.5) * 0.3);
      if (!poser(x, y, quoi, dessin) && texte) prochaine--;
    }
  }
  return poses;
}
