// Un écran de texte tout simple, sur fond de nuit étoilée. Il tient la place d'une scène pas encore dessinée.
import { image, rect, type Ctx } from '../affichage/images';
import { hasard } from '../dessins/calque';
import { blocDeTexte } from '../dessins/police';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';

export function ecranDeTexte(ctx: Ctx, t: number, titre: string, phrase = ''): void {
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#0A0E22');
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.5 + i * 2.3);
    rect(ctx, hasard(i, 401) * VUE_LARGEUR, hasard(i, 402) * VUE_HAUTEUR, 1, 1, '#FFF8DC');
  }
  ctx.globalAlpha = Math.min(1, t / 0.5);
  if (titre) {
    const bloc = image(`écran ${titre}`, () => blocDeTexte(titre, 180, '#FFE9A0', '#5A1F3E'));
    ctx.drawImage(bloc, VUE_LARGEUR / 2 - bloc.width, 74, bloc.width * 2, bloc.height * 2);
  }
  if (phrase) {
    const bloc = image(`écran ${phrase}`, () => blocDeTexte(phrase, 300, '#FFFFFF'));
    ctx.drawImage(bloc, Math.round((VUE_LARGEUR - bloc.width) / 2), 112);
  }
  ctx.globalAlpha = 1;
}
