// L'écran titre : l'affiche d'un grand film d'amour. Sur un rebord de toilettes.
import { coller, image, rect, type Ctx } from '../affichage/images';
import { grainesAuVent, volDOiseaux } from '../affichage/vie';
import { Calque, couleur, hasard } from '../dessins/calque';
import { peindreFonds } from '../dessins/decors';
import { arbre, maison } from '../dessins/details';
import { blocDeTexte, ecrire, largeurTexte } from '../dessins/police';
import { dessinerCoeur } from '../dessins/bestiaire';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES } from '../textes';
import { dessinerCouple } from './ouverture';

/** Milieu du couple, et hauteur du rebord où il se tient. */
const COUPLE = { x: 116, y: 187 };
/** Milieu du bouton de départ, au bout de sa chaîne. */
export const POIGNEE = { x: 266, y: 152 };

export function dessinerTitre(ctx: Ctx, t: number): void {
  coller(ctx, image('affiche', affiche), 0, 0);
  volDOiseaux(ctx, 0, 112, t + 14, 1);
  grainesAuVent(ctx, -40, 92, t);
  // Les rayons du soleil brillent sur l'eau de la cuvette.
  for (let i = 0; i < 16; i++) {
    const brille = Math.sin(t * 1.6 + i * 2.1);
    if (brille > 0.55) rect(ctx, 20 + hasard(i, 5) * 340, 100 + hasard(i, 6) * 76, 1, 1, '#FFF8DC');
  }
  // La chaîne de la chasse d'eau descend derrière le titre.
  const balance = Math.sin(t * 1.3) * 1.5;
  for (let y = 0; y < POIGNEE.y - 4; y += 4) {
    const x = POIGNEE.x + balance * (y / POIGNEE.y);
    rect(ctx, x - 1, y, 3, 4, '#5B3A22');
    rect(ctx, x, y + (y % 8 ? 0 : 1), 1, 2, '#FFE9A8');
  }
  const [l1, l2] = [image('titre haut', () => grandTitre(TEXTES.titre.split(' ')[0]!)), image('titre bas', () => grandTitre(TEXTES.titre.split(' ')[1]!))];
  coller(ctx, l1, (VUE_LARGEUR - l1.width) / 2, 3);
  coller(ctx, l2, (VUE_LARGEUR - l2.width) / 2, 43);
  const sousTitre = image('sous-titre', () => blocDeTexte(TEXTES.sousTitre, 300, '#FFF8DC', '#5A1F3E'));
  coller(ctx, sousTitre, (VUE_LARGEUR - sousTitre.width) / 2, 90);

  dessinerCouple(ctx, COUPLE.x, COUPLE.y, t, 27);
  const age = (t % 3.2) / 3.2;
  if (age < 0.6) {
    const coeur = image('cœur false', () => dessinerCoeur());
    coller(ctx, coeur, COUPLE.x - 3 + Math.sin(t * 4) * 2, COUPLE.y - 34 - age * 26);
  }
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

function affiche(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  const [ciel, collines] = peindreFonds('riviere', false);
  c.coller(ciel, -40, -14).coller(collines, -30, -8);
  // Au loin, le village où l'on ne tire jamais la chasse après minuit.
  for (const [x, y, eglise] of [[196, 141, false], [330, 142, false], [346, 128, true], [363, 139, false]] as const) {
    maison(c, x, y, eglise);
    c.rect(x - 3, y + (eglise ? -2 : 3), 3, 4, '#FFD9A0');
    // La colline cache le pied des murs.
    c.rect(x - 9, 153, 20, 14, '#96446F');
  }
  for (const [x, y, r] of [[14, 152, 10], [34, 156, 8], [178, 152, 8], [210, 154, 6], [316, 154, 7], [378, 150, 9]] as const) arbre(c, x, y, r);
  for (let y = 158; y < 184; y += 6) for (let x = 0; x < c.l; x++) if (hasard(x >> 2, y, 3) > 0.78) c.point(x, y + Math.round(Math.sin(x * 0.05)), '#A8527C');
  // Un soleil énorme, juste derrière eux.
  const [sx, sy, r] = [COUPLE.x, 160, 50];
  for (let y = sy - r - 5; y < VUE_HAUTEUR; y++) {
    for (let x = sx - r - 5; x <= sx + r + 5; x++) {
      const d = Math.hypot(x - sx, y - sy);
      if (d <= r) c.point(x, y, d > r - 5 ? '#FFE9A0' : '#FFF8DC');
      else if (d <= r + 4 && (x + y) % 2 === 0) c.point(x, y, '#FFE9A0');
    }
  }
  // Le rebord de porcelaine, d'un bout à l'autre de l'écran.
  c.rect(0, 185, c.l, 31, '#46677D').rect(0, 186, c.l, 30, '#E4F0F6').rect(0, 187, c.l, 4, '#FFFFFF').rect(0, 199, c.l, 1, '#9BBBCD').rect(0, 200, c.l, 16, '#BCD5E1').rect(0, 200, c.l, 3, '#A5C4D4');
  for (let x = 0; x < c.l; x++) if (hasard(x >> 3, 9) > 0.7) c.rect(x, 193, 1, 1, '#FFFFFF');
  for (const x of [COUPLE.x - 14, COUPLE.x + 14]) c.rect(x - 9, 188, 19, 2, '#A5C4D4');
  return c;
}
