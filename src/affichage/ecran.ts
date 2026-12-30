// L'écran : le jeu est peint en 384 × 216, puis agrandi sans aucun flou.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import type { Ctx } from './images';

/** Perte de place acceptée pour que tous les pixels aient exactement la même taille. */
const PERTE_MAX = 1.12;
/** Au-delà, un pixel un peu plus large que son voisin ne se voit plus : on remplit l'écran. */
const ECHELLE_FINE = 4;

export class Ecran {
  /** Là où tout se dessine, en px du jeu. */
  readonly ctx: Ctx;
  private readonly sortie: Ctx;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly cadre: HTMLElement,
  ) {
    const tampon = document.createElement('canvas');
    tampon.width = VUE_LARGEUR;
    tampon.height = VUE_HAUTEUR;
    const ctx = tampon.getContext('2d', { alpha: false });
    const sortie = canvas.getContext('2d', { alpha: false });
    if (!ctx || !sortie) throw new Error('Ce navigateur ne sait pas afficher le jeu (Canvas 2D absent).');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.sortie = sortie;
    this.ajuster();
  }

  /** Remplit la place disponible. Le reste devient des bandes noires. */
  ajuster(): void {
    const densite = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.cadre;
    const [place, haut] = [clientWidth * densite, clientHeight * densite];
    let echelle = Math.max(1, Math.min(place / VUE_LARGEUR, haut / VUE_HAUTEUR));
    if (echelle < ECHELLE_FINE && echelle / Math.floor(echelle) < PERTE_MAX) echelle = Math.floor(echelle);
    const largeur = Math.round(VUE_LARGEUR * echelle);
    const hauteur = Math.round(VUE_HAUTEUR * echelle);
    if (this.canvas.width !== largeur || this.canvas.height !== hauteur) {
      this.canvas.width = largeur;
      this.canvas.height = hauteur;
    }
    const position = {
      width: `${largeur / densite}px`,
      height: `${hauteur / densite}px`,
      left: `${Math.round((place - largeur) / 2) / densite}px`,
      top: `${Math.round((haut - hauteur) / 2) / densite}px`,
    };
    Object.assign(this.canvas.style, position);
    // Les écrans de texte se calent sur l'image du jeu, au même pixel.
    const { style } = this.cadre;
    style.setProperty('--image-haut', position.top);
    style.setProperty('--image-gauche', position.left);
    style.setProperty('--image-largeur', position.width);
    style.setProperty('--image-hauteur', position.height);
    style.setProperty('--px', `${echelle / densite}px`);
  }

  /** Envoie l'image peinte à l'écran, décalée de quelques px quand tout tremble. */
  montrer(dx = 0, dy = 0): void {
    const { width, height } = this.canvas;
    const e = width / VUE_LARGEUR;
    this.sortie.imageSmoothingEnabled = false;
    if (dx !== 0 || dy !== 0) this.sortie.drawImage(this.ctx.canvas, 0, 0, width, height);
    this.sortie.drawImage(this.ctx.canvas, Math.round(dx) * e, Math.round(dy) * e, width, height);
  }
}
