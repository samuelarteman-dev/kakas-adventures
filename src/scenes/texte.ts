// Le carton de titre, à l'ancienne : le nom du niveau en grand, et sa phrase juste en dessous.
import { image, rect, type Ctx } from '../affichage/images';
import { blocDeTexte } from '../dessins/police';
import { VUE_LARGEUR } from '../reglages';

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
