// Ce que Kaka entend des murs, aux niveaux 1 et 2. Les règles n'en savent rien : on compare deux instants de la partie, et on écoute.
import type { Paroi } from '../dessins/paroi';
import { REGARDS } from '../dessins/paroi-station';
import { GRAND_MOMENT, quartierEn } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import type { Point, Zone } from '../regles/monde';
import type { Clameur } from '../son/ambiance';
import type { BruitDesMurs } from '../son/bruitages-murs';
import { aLaChasse } from './chasse-den-haut';
import type { Vie } from './habitants';

/** À quelle distance on les entend, en px, combien on monte le volume, et combien de temps ils se taisent ensuite, en s. */
const VOIX = {
  accordeon: { rayon: 96, force: 1.5, repos: 9 },
  fleurs: { rayon: 20, force: 2.4, repos: 2.4 },
  microbes: { rayon: 26, force: 1.7, repos: 3.5 },
  rires: { rayon: 0, force: 1.7, repos: 3 },
  oeil: { rayon: 34, force: 1.9, repos: 4 },
  bosse: { rayon: 0, force: 1, repos: 6 },
} as const satisfies Partial<Record<BruitDesMurs, { rayon: number; force: number; repos: number }>>;
type Voix = keyof typeof VOIX;

/** Un étage au-dessus, un étage en dessous : on ne les entend plus. */
const ETAGE = 130;
/** La moitié d'un écran : ceux qui rient, on les voit. */
const A_L_ECRAN = 192;

export interface Oreille extends Pick<Vie, 'temps' | 'humeur' | 'depuis'> { kaka: Point }

const voixDe = (qui: string): Voix | undefined =>
  qui === 'rat/accordéon' ? 'accordeon' : qui.startsWith('fleur/') ? 'fleurs' : qui.startsWith('microbe/') ? 'microbes' : undefined;

/** Il se souvient de qui vient de parler : personne ne radote. */
export class Oreilles {
  private readonly silence = new Map<Voix, number>();

  vider(): void {
    this.silence.clear();
  }

  /** Ce qui s'entend entre deux instants, dans cette zone. */
  ecouter(paroi: Paroi, zone: Zone, avant: Oreille, apres: Oreille): Clameur[] {
    const cris: Clameur[] = [];
    const dire = (voix: Voix): void => {
      if (apres.temps < (this.silence.get(voix) ?? 0)) return;
      this.silence.set(voix, apres.temps + VOIX[voix].repos);
      cris.push([voix, VOIX[voix].force]);
    };
    const [ox, oy] = [zone.col * TUILE, zone.lig * TUILE];
    /** Kaka vient d'arriver assez près. */
    const approche = (x: number, y: number, rayon: number): boolean =>
      Math.abs(apres.kaka.y - y - oy) < ETAGE && Math.abs(apres.kaka.x - x - ox) < rayon && Math.abs(avant.kaka.x - x - ox) >= rayon;

    // Une chasse, là-haut. En bas, elle fait rire tout le monde.
    const egouts = aLaChasse(zone.decor);
    if (egouts && GRAND_MOMENT.has(zone.decor)) {
      if (apres.depuis < avant.depuis) dire('bosse');
      if (avant.depuis < 1.9 && apres.depuis >= 1.9 && this.entoure(paroi, ox, oy, apres.kaka)) dire('rires');
    }
    if (apres.humeur === 'bravo' && avant.humeur !== 'bravo' && this.entoure(paroi, ox, oy, apres.kaka)) dire('rires');
    for (const { qui, x, y } of paroi.habitants) {
      const voix = voixDe(qui);
      if (voix && approche(x, y, VOIX[voix].rayon)) dire(voix);
    }
    // L'œil d'ODILE : il se tourne quand on passe devant.
    if (quartierEn(zone, apres.kaka)?.cle !== 'salleOdile') for (const d of paroi.details) {
      const oeil = REGARDS.get(d.dessin);
      if (oeil && approche(d.x + oeil.x, d.y + oeil.y, VOIX.oeil.rayon)) dire('oeil');
    }
    return cris;
  }

  /** Y a-t-il des rats autour, pour rire ? */
  private entoure(paroi: Paroi, ox: number, oy: number, kaka: Point): boolean {
    return paroi.habitants.some((h) => h.qui.startsWith('rat/') && Math.abs(h.x + ox - kaka.x) < A_L_ECRAN && Math.abs(h.y + oy - kaka.y) < ETAGE);
  }
}
