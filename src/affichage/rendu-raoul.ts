// Raoul à l'écran : quelle pose, quels yeux, quelle place, selon la phase du combat.
import { dessinerRaoul as peindre, type OptionsRaoul } from '../dessins/raoul';
import { VUE_LARGEUR, type Reglages } from '../reglages';
import type { Point } from '../regles/monde';
import type { Arene, Raoul } from '../regles/raoul';
import { caler, coller, image, rect, type Ctx } from './images';

const sprite = (o: OptionsRaoul): HTMLCanvasElement =>
  image(`raoul ${o.pose} ${o.dents} ${o.yeux} ${o.temps ?? 0} ${o.hurle ?? false}`, () => peindre(o));

export function dessinerRaoul(ctx: Ctx, raoul: Raoul, arene: Arene, camera: Point, horloge: number, reglages: Reglages): void {
  const { phase, dents, reste } = raoul;
  if (phase === 'absent') return;
  const { largeur, releve, vacille } = reglages.raoul;
  const x = raoul.x - camera.x;
  const sol = arene.sol - camera.y;
  if (x > VUE_LARGEUR + 60 || x < -largeur - 60) return;
  const battre = (rythme: number): number => Math.floor(horloge * rythme);
  /** `sens` : là où il regarde. Le dessin d'origine regarde à droite. */
  const poser = (o: OptionsRaoul, sens: number, dx = 0, dy = 0): void => {
    const toile = sprite(o);
    coller(ctx, toile, x + dx, sol - toile.height + dy, sens < 0);
  };
  const aDroite = raoul.x + largeur / 2 > (arene.gauche + arene.droite) / 2;
  const versLeCentre = aDroite ? -1 : 1;

  switch (phase) {
    case 'entree':
      poser({ pose: 'debout', dents, yeux: 'calmes' }, raoul.sens, 0, battre(2.5) % 2);
      break;
    case 'avertissement':
      poser({ pose: 'debout', dents, yeux: 'rouges', temps: battre(14) % 4 }, raoul.sens, battre(20) % 2);
      break;
    case 'charge':
      poser({ pose: 'charge', dents, yeux: 'rouges', temps: battre(13) % 4 }, raoul.sens, 0, battre(13) % 2 ? -1 : 0);
      break;
    case 'percute':
      poser({ pose: 'charge', dents, yeux: raoul.charges > 0 ? 'rouges' : 'sonnes' }, raoul.charges > 0 ? raoul.sens : -raoul.sens, battre(24) % 2);
      break;
    case 'sonne': {
      poser({ pose: 'affale', dents, yeux: 'sonnes' }, versLeCentre);
      // Des étoiles tournent au-dessus de sa tête : c'est le moment.
      const milieu = aDroite ? x + 20 : x + largeur - 20;
      for (let i = 0; i < 4; i++) {
        const angle = horloge * 5 + (i * Math.PI) / 2;
        const [ex, ey] = [milieu + Math.cos(angle) * 17, sol - 37 + Math.sin(angle) * 4];
        rect(ctx, ex - 2, ey, 5, 1, '#FFE14D');
        rect(ctx, ex, ey - 2, 1, 5, '#FFE14D');
        rect(ctx, ex, ey, 1, 1, '#FFFFFF');
      }
      break;
    }
    case 'releve': {
      // Invincible : il hurle, clignote, et se relève.
      if (battre(14) % 2 === 0) break;
      const age = releve - reste;
      if (age < 0.6) poser({ pose: 'affale', dents, yeux: 'sonnes' }, versLeCentre, battre(30) % 2);
      else poser({ pose: 'debout', dents, yeux: 'calmes', hurle: age < 1.2 }, raoul.sens);
      break;
    }
    case 'vacille': {
      const part = Math.min(1, Math.max(0, 1 - reste / vacille));
      if (part < 0.45) {
        poser({ pose: 'debout', dents: 0, yeux: 'sonnes' }, -1, Math.round(Math.sin(horloge * 14) * 3));
        break;
      }
      // Il part à la renverse, et roule sur la grille.
      const chute = (part - 0.45) / 0.55;
      const toile = sprite({ pose: 'debout', dents: 0, yeux: 'sonnes' });
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(caler(x + 48 + chute * 40), caler(sol - 30 - Math.sin(chute * Math.PI) * 26));
      ctx.rotate(chute * Math.PI);
      ctx.scale(-1, 1);
      ctx.drawImage(toile, -48, -34);
      ctx.restore();
      break;
    }
    case 'vaincu':
      poser({ pose: 'renverse', dents: 0, yeux: 'sonnes' }, 1, 40);
      break;
  }
}
