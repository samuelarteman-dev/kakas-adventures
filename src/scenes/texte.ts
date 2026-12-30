// Le carton de titre, à l'ancienne : le nom du niveau en grand, et sa phrase juste en dessous.
import { image, rect, type Ctx } from '../affichage/images';
import { hasard } from '../dessins/calque';
import { blocDeTexte } from '../dessins/police';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';

export function carton(ctx: Ctx, titre: string, phrase: string, force: number): void {
  if (force <= 0) return;
  ctx.globalAlpha = Math.min(1, force);
  const nom = image(`carton ${titre}`, () => blocDeTexte(titre, 180, '#FFE9A0', '#5A1F3E'));
  ctx.drawImage(nom, VUE_LARGEUR / 2 - nom.width, 74, nom.width * 2, nom.height * 2);
  const bloc = image(`carton ${phrase}`, () => blocDeTexte(phrase, 300, '#FFFFFF', '#1B1830'));
  ctx.drawImage(bloc, Math.round((VUE_LARGEUR - bloc.width) / 2), 112);
  ctx.globalAlpha = 1;
}

/** Une phrase en bas de l'image, comme un sous-titre. */
export function sousTitre(ctx: Ctx, phrase: string, force: number): void {
  if (force <= 0) return;
  // Une bande sombre, pour rester lisible sur les nuages.
  ctx.globalAlpha = 0.45 * Math.min(1, force);
  rect(ctx, 0, 173, VUE_LARGEUR, 19, '#0A0E22');
  ctx.globalAlpha = Math.min(1, force);
  const bloc = image(`sous-titre ${phrase}`, () => blocDeTexte(phrase, 300, '#FFF8DC', '#3A1838'));
  ctx.drawImage(bloc, Math.round((VUE_LARGEUR - bloc.width) / 2), 178);
  ctx.globalAlpha = 1;
}

// Le festival n'a pas encore ses scènes dessinées : ces écrans de texte tiennent leur place.

const nuit = (ctx: Ctx, t: number): void => {
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#0B1236');
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 1.5 + i * 2.3);
    rect(ctx, hasard(i, 501) * VUE_LARGEUR, hasard(i, 502) * VUE_HAUTEUR, 1, 1, '#FFE27A');
  }
  ctx.globalAlpha = 1;
};

export function ecranDeTitre(ctx: Ctx, t: number, titre: string, phrase: string): void {
  nuit(ctx, t);
  carton(ctx, titre, phrase, t / 0.4);
}

/** D'une vie à l'autre : une étincelle tombe du ciel. */
export function ecranDeVoyage(ctx: Ctx, t: number, phrase: string): void {
  nuit(ctx, t);
  const y = 10 + t * 38;
  for (let i = 0; i < 12; i++) rect(ctx, VUE_LARGEUR / 2 - 1, y - i * 5, 3, 4, i === 0 ? '#FFFFFF' : i < 5 ? '#FFE27A' : '#8A6A1C');
  sousTitre(ctx, phrase, t / 0.4);
}

export function ecranDeFin(ctx: Ctx, t: number, fin: { titre: string; texte: string } | undefined, etiquette?: string): void {
  nuit(ctx, t);
  if (!fin) return;
  carton(ctx, fin.titre, fin.texte, t / 0.4);
  if (!etiquette) return;
  // Le sac, et son étiquette.
  rect(ctx, VUE_LARGEUR / 2 - 40, 150, 80, 50, '#3FAE5A');
  rect(ctx, VUE_LARGEUR / 2 - 34, 164, 68, 20, '#FFFFFF');
  const mots = image(`étiquette ${etiquette}`, () => blocDeTexte(etiquette, 80, '#17121C'));
  ctx.drawImage(mots, Math.round((VUE_LARGEUR - mots.width) / 2), 169);
}
