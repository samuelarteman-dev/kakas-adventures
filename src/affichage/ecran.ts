// L'écran : le jeu se peint en gros pixels nets, à la finesse de l'écran, dans un seul canevas.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { reglerFinesse, type Ctx } from './images';

/** Perte de place acceptée pour que tous les pixels aient exactement la même taille. */
const PERTE_MAX = 1.12;
/** Au-delà, un pixel un peu plus large que son voisin ne se voit plus : on remplit l'écran. */
const ECHELLE_FINE = 4;
/** Au-delà de 5 pas par pixel, l'œil ne voit plus de différence, la carte graphique si. */
const FINESSE_MAX = 5;
/** Sur les écrans très denses des téléphones, un pas de deux pixels d'écran reste invisible. */
const DENSITE_UTILE = 1.5;

export class Ecran {
  /** Là où tout se dessine, en px du jeu. */
  readonly ctx: Ctx;
  private finesse = 0;
  /** Plafond abaissé sur les appareils qui peinent. */
  private plafond = FINESSE_MAX;
  private echelle = 1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly cadre: HTMLElement,
  ) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Ce navigateur ne sait pas afficher le jeu (Canvas 2D absent).');
    this.ctx = ctx;
    this.ajuster();
  }

  /** Remplit la place disponible. Le reste devient des bandes noires. */
  ajuster(): void {
    const densite = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.cadre;
    const [place, haut] = [clientWidth * densite, clientHeight * densite];
    let echelle = Math.max(1, Math.min(place / VUE_LARGEUR, haut / VUE_HAUTEUR));
    if (echelle < ECHELLE_FINE && echelle / Math.floor(echelle) < PERTE_MAX) echelle = Math.floor(echelle);
    this.echelle = echelle;
    const largeur = Math.round(VUE_LARGEUR * echelle);
    const hauteur = Math.round(VUE_HAUTEUR * echelle);
    const position = {
      width: `${largeur / densite}px`,
      height: `${hauteur / densite}px`,
      left: `${Math.round((place - largeur) / 2) / densite}px`,
      top: `${Math.round((haut - hauteur) / 2) / densite}px`,
    };
    Object.assign(this.canvas.style, position);
    this.affiner(Math.max(1, Math.min(this.plafond, Math.round(echelle / Math.max(1, densite / DENSITE_UTILE)))));
    // Les écrans de texte se calent sur l'image du jeu, au même pixel.
    const { style } = this.cadre;
    style.setProperty('--image-haut', position.top);
    style.setProperty('--image-gauche', position.left);
    style.setProperty('--image-largeur', position.width);
    style.setProperty('--image-hauteur', position.height);
    style.setProperty('--px', `${echelle / densite}px`);
  }

  /**
   * `n` pixels de canevas pour un pixel du jeu. Le navigateur met ensuite l'image à la taille exacte :
   * seul le bord des gros pixels est adouci, et rien du tout quand l'écran tombe juste.
   */
  private affiner(n: number): void {
    this.canvas.style.imageRendering = this.echelle / n > 2.2 ? 'pixelated' : 'auto';
    if (n === this.finesse) return;
    this.finesse = n;
    this.canvas.width = VUE_LARGEUR * n;
    this.canvas.height = VUE_HAUTEUR * n;
    reglerFinesse(n);
    this.preparer();
  }

  /** Change la finesse d'un ou deux crans. Faux si c'est impossible. */
  changerFinesse(crans: number): boolean {
    const voulue = Math.min(FINESSE_MAX, Math.max(1, this.finesse + crans));
    if (voulue === this.finesse) return false;
    this.plafond = voulue;
    this.affiner(voulue);
    return true;
  }

  /** Avant chaque image. (dx, dy) : décalage de l'image quand tout tremble, en px du jeu. */
  preparer(dx = 0, dy = 0): void {
    const n = this.finesse;
    this.ctx.setTransform(n, 0, 0, n, Math.round(dx * n), Math.round(dy * n));
    this.ctx.imageSmoothingEnabled = false;
  }
}
