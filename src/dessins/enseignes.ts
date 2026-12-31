// Tout ce qui se lit dans les niveaux 1 et 2 : plaques de rue, mots gravés, ardoises, affiches, néons, étiquettes, pancartes.
// Le festival, lui, écrit au feutre : c'est dans graffitis.ts.
import { Calque, hasard } from './calque';
import { couperEnLignes, ecrire, largeurTexte, placeDesAccents } from './police';

const INTERLIGNE = 10;
/** Le texte coupé en lignes, la hauteur de chacune, et la place qu'il prend. `accent` : ce qui dépasse au-dessus de la première. */
function mesurer(texte: string, largeur: number): { lignes: string[]; l: number; h: number; ys: number[]; accent: number } {
  const lignes = couperEnLignes(texte, largeur);
  // Un signe double ne commence jamais une ligne : il reste avec le mot d'avant.
  for (let i = 1; i < lignes.length; i++) {
    const seul = /^([:!?;]) ?/.exec(lignes[i]!);
    if (seul) (lignes[i - 1] += ` ${seul[1]!}`), (lignes[i] = lignes[i]!.slice(seul[0].length));
  }
  // Les lignes s'écartent d'un pixel de chaque côté d'un accent de majuscule. Le panneau, lui, garde sa taille : rien ne bouge autour.
  const ys = lignes.map((_, i) => i * INTERLIGNE);
  lignes.forEach((t, i) => i && placeDesAccents(t) && ys.forEach((y, k) => (ys[k] = y + (k < i ? -1 : 1))));
  return { lignes, l: Math.max(...lignes.map(largeurTexte)), h: lignes.length * INTERLIGNE - 1, ys, accent: Math.max(-ys[0]!, placeDesAccents(lignes[0]!)) };
}
const ecrireCentre = (c: Calque, { lignes, l, ys }: ReturnType<typeof mesurer>, x: number, y: number, teinte: string): void =>
  lignes.forEach((t, i) => ecrire(c, t, x + Math.round((l - largeurTexte(t)) / 2), y + ys[i]!, teinte));

/** Un petit panneau plein, son cadre, et son texte au milieu. */
function panneau(texte: string, largeur: number, fond: string, cadre: string, encre: string, marge = 5): Calque {
  const mots = mesurer(texte, largeur);
  const c = new Calque(mots.l + marge * 2 + 2, mots.h + marge * 2);
  c.rect(1, 0, c.l - 2, c.h, cadre).rect(0, 1, c.l, c.h - 2, cadre).rect(1, 1, c.l - 2, c.h - 2, fond);
  ecrireCentre(c, mots, marge + 1, marge, encre);
  return c;
}

/** Une plaque de rue émaillée, avec ses quatre vis et un éclat dans l'émail. */
export function plaqueDeRue(texte: string, largeur = 110): Calque {
  const c = panneau(texte, largeur, '#22384A', '#8FA89C', '#E4EEDC', 6);
  c.rect(2, 2, c.l - 4, 1, '#5E7E80').rect(2, c.h - 3, c.l - 4, 1, '#5E7E80').rect(2, 2, 1, c.h - 4, '#5E7E80').rect(c.l - 3, 2, 1, c.h - 4, '#5E7E80');
  for (const [x, y] of [[1, 1], [c.l - 2, 1], [1, c.h - 2], [c.l - 2, c.h - 2]] as const) c.point(x, y, '#3A4A44');
  const e = Math.floor(hasard(texte.length, 3) * (c.l - 14)) + 6;
  return c.rect(e, c.h - 3, 5, 2, '#5A3A30').point(e + 1, c.h - 4, '#5A3A30');
}

/** Gravé dans la pierre ou la porcelaine : un trait sombre, et la lumière dessous. */
export function graver(texte: string, largeur: number, creux: string, lumiere: string): Calque {
  const { lignes, l, h, ys, accent } = mesurer(texte, largeur);
  const c = new Calque(l + 2, h + 3 + accent);
  lignes.forEach((t, i) => {
    const x = Math.floor(hasard(i, texte.length, 5) * Math.max(1, l - largeurTexte(t)));
    ecrire(c, t, x + 1, accent + ys[i]! + 1, lumiere);
    ecrire(c, t, x, accent + ys[i]!, creux);
  });
  return c;
}

/** Peint au pinceau sur la brique : des coulures sous quelques lettres. */
export function badigeon(texte: string, largeur: number, teinte: string): Calque {
  const { lignes, l, h, ys, accent } = mesurer(texte, largeur);
  const c = new Calque(l + 1, h + 2 + accent);
  c.depasse = accent;
  lignes.forEach((t, i) => ecrire(c, t, Math.floor(hasard(i, texte.length, 7) * Math.max(1, l - largeurTexte(t))), accent + ys[i]!, teinte));
  // Pas de coulure : collée à une lettre, elle fait une cédille, et « queue » devient « qyeue ».
  return c;
}

/** Une ardoise de marchand, écrite à la craie, dans son cadre de bois. */
export function ardoise(texte: string, largeur = 74): Calque {
  const c = panneau(texte, largeur, '#1C2A2C', '#7A5E6A', '#E8ECE0', 6);
  return c.rect(1, 1, c.l - 2, 1, '#A88A94').rect(c.l * 0.3, 0, 2, 1, '#D8D0C8').rect(4, c.h - 4, c.l * 0.4, 1, '#35464A');
}

/** Une affiche collée de travers, un coin décollé. `bandeau` : une bande de couleur en haut. */
export function affichette(texte: string, largeur: number, fond: string, encre: string, bandeau?: string): Calque {
  const haut = bandeau ? 5 : 0;
  const mots = mesurer(texte, largeur);
  const { l, h } = mots;
  const c = new Calque(l + 12, h + 11 + haut).rect(0, 0, l + 12, h + 11 + haut, fond);
  if (bandeau) c.rect(0, 0, c.l, 4, bandeau);
  ecrireCentre(c, mots, 6, 6 + haut, encre);
  c.forme([[c.l - 6, c.h - 1], [c.l - 1, c.h - 6], [c.l, c.h]], 0);
  return c.trait(c.l - 6, c.h - 1, c.l - 1, c.h - 6, encre);
}

/** Un néon : le tube clair, et sa lueur autour. Éteint, il ne reste que le tube. */
export function neon(texte: string, tube: string, lueur: string, echelle: 1 | 2 = 1, largeur = 300): Calque {
  const mots = mesurer(texte, largeur);
  const petit = new Calque(mots.l + 2, mots.h + 2 + mots.accent);
  ecrireCentre(petit, mots, 1, 1 + mots.accent, tube);
  const c = new Calque(petit.l * echelle + 6, petit.h * echelle + 6);
  for (let y = 0; y < petit.h; y++) for (let x = 0; x < petit.l; x++) if (petit.lire(x, y) !== 0) c.rect(x * echelle + 2, y * echelle + 2, echelle + 2, echelle + 2, lueur);
  for (let y = 0; y < petit.h; y++) for (let x = 0; x < petit.l; x++) if (petit.lire(x, y) !== 0) c.rect(x * echelle + 3, y * echelle + 3, echelle, echelle, tube);
  return c;
}

/** Une étiquette de la station : un filet de couleur à gauche. */
export function etiquette(texte: string, largeur: number, fond: string, encre: string, filet: string): Calque {
  const c = panneau(texte, largeur, fond, encre, encre, 5);
  return c.rect(1, 1, 3, c.h - 2, filet);
}

/** Une note collante, un peu cornée. */
export function noteCollante(texte: string, largeur: number, papier: string, encre: string): Calque {
  const mots = mesurer(texte, largeur);
  const { l, h } = mots;
  const c = new Calque(l + 9, h + 10).rect(0, 0, l + 9, h + 10, papier);
  // Un pixel plus bas si besoin : l'accent d'une majuscule toucherait la barre du haut.
  ecrireCentre(c, mots, 4, 5 + (mots.accent && 1), encre);
  return c.forme([[0, c.h - 1], [0, c.h - 6], [6, c.h]], 0).trait(0, c.h - 6, 5, c.h - 1, encre).rect(0, 0, c.l, 2, encre);
}

/** Une pancarte de sécurité : des bandes de danger en haut. */
export function pancarte(texte: string, largeur: number, fond: string, encre: string, [a, b]: readonly [string, string]): Calque {
  const mots = mesurer(texte, largeur);
  const { l, h } = mots;
  const c = new Calque(l + 12, h + 15).rect(0, 0, l + 12, h + 15, encre).rect(1, 1, l + 10, h + 13, fond);
  for (let y = 1; y < 6; y++) for (let x = 1; x < c.l - 1; x++) c.point(x, y, (x + y) % 8 < 4 ? a : b);
  // Un pixel plus bas si besoin : l'accent d'une majuscule toucherait les bandes.
  ecrireCentre(c, mots, 6, 9 + (mots.accent && 1), encre);
  return c;
}

/** Un écran : un cadre, des lignes de balayage, le texte qui luit. */
export function ecran(texte: string, largeur: number, fond: string, encre: string, cadre: string): Calque {
  const mots = mesurer(texte, largeur);
  const { l, h } = mots;
  const c = new Calque(l + 14, h + 15).rect(1, 0, l + 12, h + 15, cadre).rect(0, 1, l + 14, h + 13, cadre).rect(3, 3, l + 8, h + 8, fond);
  for (let y = 4; y < h + 10; y += 2) c.rect(3, y, l + 8, 1, cadre === fond ? encre : melanger(fond));
  ecrireCentre(c, mots, 7, 7, encre);
  return c.rect(c.l - 6, c.h - 3, 2, 1, encre).rect(4, c.h - 3, 5, 1, '#000000');
}
/** Le même fond, à peine plus sombre. */
const melanger = (h: string): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.82).toString(16).padStart(2, '0')).join('')}`;
