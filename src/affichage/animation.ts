// Les animations de Kaka et de Kakette : marche, saut, atterrissage, clignement, regard vers les pieds.
import { dessinerCaca, type OptionsCaca } from '../dessins/caca';
import { Calque } from '../dessins/calque';
import { REGLAGES_ORIGINE, type Categorie, type Reglages } from '../reglages';
import { categorieDe } from '../regles/kaka';
import type { Evenement, Partie } from '../regles/partie';
import { coller, image, type Ctx } from './images';

const DUREE_ECRASE = 0.1;
const REFUS = REGLAGES_ORIGINE.lest.refus;
/** Le document demande une demi-seconde, sans que le joueur perde le contrôle. */
export const DUREE_REGARD = 0.5;
/** Il n'a plus assez de matière : il fait non de la tête. Temps d'un demi-tour, en s. */
const NON = 0.08;
/** Longueur d'un quart de foulée, en px : pied gauche levé, posé, pied droit levé, posé. */
const PAS_DE_MARCHE = 5;
const FOULEE = [1, 0, 2, 0] as const;

export function clignement(temps: number, decalage = 0): boolean {
  return (temps + decalage) % 3.1 < 0.13;
}

export class AnimationKaka {
  versGauche = false;
  private ecrase = 0;
  private regard = 0;
  private non = 0;
  private chemin = 0;
  private temps = 0;
  private dernierX = 0;

  avancer(partie: Partie, evenements: readonly Evenement[], ecoule: number): void {
    const { kaka } = partie;
    this.temps += ecoule;
    this.ecrase = Math.max(0, this.ecrase - ecoule);
    this.regard = Math.max(0, this.regard - ecoule);
    this.non = Math.max(0, this.non - ecoule);
    if (evenements.includes('lestRefuse')) this.non = REFUS;
    if (evenements.includes('atterrissage')) this.ecrase = DUREE_ECRASE;
    if (evenements.includes('passageMoyen') || evenements.includes('passagePetit')) this.regard = DUREE_REGARD;
    if (kaka.vx > 5) this.versGauche = false;
    else if (kaka.vx < -5) this.versGauche = true;
    const pas = Math.abs(kaka.x - this.dernierX);
    this.dernierX = kaka.x;
    if (kaka.auSol && Math.abs(kaka.vx) > 5 && pas < 12) this.chemin += pas;
    else this.chemin = 0;
  }

  /** De quel côté il est tourné. Quand il fait non, il regarde d'un côté, puis de l'autre. */
  get tourneAGauche(): boolean {
    return this.versGauche !== (Math.ceil(this.non / NON) % 2 === 1);
  }

  options(partie: Partie, reglages: Reglages): OptionsCaca {
    const { kaka } = partie;
    const pied = this.chemin === 0 ? 0 : FOULEE[Math.floor(this.chemin / PAS_DE_MARCHE) % 4]!;
    // Le corps monte d'un pixel quand un pied se lève, s'étire dans la montée et dans la chute, s'écrase au sol.
    const tendu = kaka.auSol ? pied !== 0 : kaka.vy < -20 || kaka.vy > 170;
    return {
      categorie: categorieDe(kaka.taille, reglages),
      pied,
      pose: this.ecrase > 0 && kaka.auSol ? 'ecrase' : tendu ? 'etire' : 'normal',
      yeux: this.regard > 0 ? 'pieds' : this.non > 0 || clignement(this.temps) ? 'fermes' : 'ouverts',
    };
  }
}

/** Une fine lumière chaude autour de lui : dans le noir, on ne le perd jamais des yeux. Sur un fond clair, un trait brun très foncé. */
export const LISERES = { ambre: '#FFC46A', brun: '#2A1206' } as const;
/** Colle Kaka ou Kakette, (x, y) sous le milieu de ses pieds. */
export function collerCaca(ctx: Ctx, options: OptionsCaca & { lisere?: boolean | keyof typeof LISERES }, x: number, y: number, versGauche = false): void {
  const { categorie, noeud = false, pied = 0, pose = 'normal', yeux = 'ouverts' } = options;
  if (options.lisere) {
    const lisere = options.lisere === true ? 'ambre' : options.lisere;
    const cerne = image(`caca cerné ${lisere} ${categorie} ${noeud} ${pied} ${pose} ${yeux}`, () => {
      const nu = dessinerCaca(options);
      return new Calque(nu.l + 2, nu.h + 2).coller(nu, 1, 1).contour(LISERES[lisere]);
    });
    coller(ctx, cerne, x - cerne.width / 2, y - cerne.height + 1, versGauche);
    return;
  }
  const toile = image(`caca ${categorie} ${noeud} ${pied} ${pose} ${yeux}`, () => dessinerCaca(options));
  coller(ctx, toile, x - toile.width / 2, y - toile.height, versGauche);
}

/** Largeur du dessin selon la taille, pour les scènes. */
export const COTE: Record<Categorie, number> = { gros: 24, moyen: 18, petit: 12 };
