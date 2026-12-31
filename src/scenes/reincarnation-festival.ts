// De la station au festival : l'étincelle dorée du cargo tombe du ciel étoilé, devient une étoile filante, et passe derrière la colline.
import { coller, image, rect, type Ctx } from '../affichage/images';
import { hasard } from '../dessins/calque';
import { cielNoir } from '../dessins/espace';
import { CIEL } from '../dessins/prairie';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES_FESTIVAL } from '../textes';
import { REINCARNATION_FESTIVAL as R } from './deroule';
import { doux, entre, part } from './outils';
import { LEVE_DE_L_AFFICHE } from './ouverture-festival';
import { dessinerPrairie, feteDeScene, HORIZON } from './prairie';
import { sousTitre } from './texte';

/** Tout le ciel, du noir de l'espace jusqu'à la prairie, en px. */
const CHUTE = CIEL.horizon - HORIZON - LEVE_DE_L_AFFICHE + VUE_HAUTEUR;

export function dessinerReincarnationFestival(ctx: Ctx, t: number): void {
  // La caméra tombe avec elle, freine, et se pose exactement où l'ouverture commence.
  const reste = CHUTE * (1 - doux(part(t, 0.3, R.duree - 0.25)));
  if (reste > CHUTE - VUE_HAUTEUR) {
    coller(ctx, image('ciel noir', cielNoir), 0, reste - CHUTE);
    // Le ciel du soir commence là où finit la nuit.
  }
  dessinerPrairie(ctx, { dx: 0, leve: LEVE_DE_L_AFFICHE + reste, fete: feteDeScene(t - R.duree), ecran: 'danse' });
  if (reste > CHUTE - VUE_HAUTEUR) {
    ctx.globalAlpha = part(reste, CHUTE - VUE_HAUTEUR, CHUTE);
    rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#05060F');
    ctx.globalAlpha = 1;
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.9);
      rect(ctx, hasard(i, 771) * VUE_LARGEUR, (((hasard(i, 772) * 260 + reste * 0.7) % 260) + 260) % 260 - 20, 1, 1, i % 4 ? '#DDE4FF' : '#FFF3D0');
    }
    ctx.globalAlpha = 1;
  }
  etincelle(ctx, t);
  sousTitre(ctx, TEXTES_FESTIVAL.reincarnation, Math.min(part(t, 0.35, 0.7), 1 - part(t, R.duree - 0.55, R.duree - 0.2)));
}

/** D'abord un éclat d'or qui tombe droit, puis une étoile filante qui file vers la grande scène. */
function etincelle(ctx: Ctx, t: number): void {
  const p = part(t, R.chute, R.etoile);
  const q = part(t, R.etoile, R.passe);
  if (t < R.chute * 0.5 || q >= 1) return;
  const [x, y] = [entre(250, 226, p) - q * 190, entre(-12, 74, doux(p)) + q * 34 + q * q * 52];
  // La queue pointe d'où elle vient : vers le haut, puis de plus en plus couchée.
  const penche = doux(part(t, R.etoile - 0.25, R.etoile + 0.35));
  const [ux, uy] = [entre(0.12, 0.86, penche), -entre(1, 0.42, penche)];
  const long = entre(26, 74, penche) * (1 - q * 0.35);
  for (let i = Math.floor(long); i >= 0; i--) {
    ctx.globalAlpha = (1 - i / long) * 0.95;
    const gros = i < 5 ? 3 : i < 18 ? 2 : 1;
    rect(ctx, x + ux * i - gros / 2, y + uy * i - gros / 2, gros, gros, i < 6 ? '#FFFFFF' : i < 22 ? '#FFE97A' : '#F0A030');
  }
  for (let i = 0; i < 14; i++) {
    const age = (hasard(i, 781) + t * 1.7) % 1;
    ctx.globalAlpha = (1 - age) * 0.9;
    rect(ctx, x + ux * age * long * 0.9 + (hasard(i, 782) - 0.5) * 12 * age, y + uy * age * long * 0.9 + (hasard(i, 783) - 0.5) * 12 * age + age * 5, 1, 1, i % 2 ? '#FFE97A' : '#FFFFFF');
  }
  ctx.globalAlpha = 1;
  const eclat = 4 + Math.sin(t * 21) * 2;
  rect(ctx, x - eclat, y, eclat * 2 + 1, 1, '#FFFFFF');
  rect(ctx, x, y - eclat, 1, eclat * 2 + 1, '#FFFFFF');
}
