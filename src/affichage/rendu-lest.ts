// Le lest posé, et ce qu'on voit sur ceux qu'il a séduits.
import { dessinerCoeur } from '../dessins/bestiaire';
import { dessinerLest } from '../dessins/lest';
import { TUILE, VUE_LARGEUR, type Reglages } from '../reglages';
import type { Lest } from '../regles/lest';
import type { Point } from '../regles/monde';
import { occupee, placeDeLaMouche } from '../regles/mouches';
import type { Partie } from '../regles/partie';
import { caler, coller, image, type Ctx } from './images';

const usureDe = ({ reste }: Lest): 0 | 1 | 2 => (reste === undefined || reste > 2 ? 0 : reste > 0.9 ? 1 : 2);

/** Derrière Kaka : on le voit toujours quand il passe au travers. */
export function dessinerLesLests(ctx: Ctx, { lests }: Partie, camera: Point, horloge: number): void {
  for (const lest of lests) {
    const x = lest.x - camera.x;
    if (x < -TUILE || x > VUE_LARGEUR + TUILE) continue;
    const usure = usureDe(lest);
    // Un radeau se dandine, et personne ne rate le moment où il s'en va.
    const roulis = lest.flotte ? Math.round(Math.sin(horloge * 4 + lest.numero)) : 0;
    if (usure === 2 && Math.floor(horloge * 10) % 3 === 0) ctx.globalAlpha = 0.6;
    coller(ctx, image(`lest ${usure}`, () => dessinerLest(usure)), x - TUILE / 2 + roulis, lest.y - TUILE - camera.y);
    ctx.globalAlpha = 1;
  }
}

/** Posée sur une flaque, elle la couvre : son pied repasse devant l'eau. */
export function couvrirLesFlaques(ctx: Ctx, { lests }: Partie, camera: Point): void {
  for (const lest of lests) {
    if (lest.flotte || !lest.posee || lest.reste === undefined) continue;
    const toile = image(`lest ${usureDe(lest)}`, () => dessinerLest(usureDe(lest)));
    ctx.drawImage(toile, 0, 11, TUILE, 5, caler(lest.x - TUILE / 2 - camera.x), caler(lest.y - 5 - camera.y), TUILE, 5);
  }
}

/** Un petit cœur au-dessus de celui qui ne pense plus qu'à elle : il ne fera de mal à personne. */
export function dessinerLesCoeurs(ctx: Ctx, { rats, mouches, temps }: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  const coeur = (x: number, y: number): void => coller(ctx, image('cœur false', () => dessinerCoeur()), x - camera.x - 3, y - camera.y - 9 - Math.abs(Math.sin(horloge * 6 + x * 0.05)) * 3);
  for (const r of rats) if (r.vivant && r.occupe) coeur(r.x, r.y - reglages.rat.hauteur);
  for (const m of mouches) {
    if (!occupee(m, temps)) continue;
    const { x, y } = placeDeLaMouche(m, temps, reglages);
    coeur(x, y - reglages.mouche.hauteur);
  }
}
