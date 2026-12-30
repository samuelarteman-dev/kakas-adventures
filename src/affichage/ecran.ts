// L'écran : garde les proportions 384 × 216 et dessine sans aucun flou.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';

export class Ecran {
  private readonly ctx: CanvasRenderingContext2D;
  /** Nombre de points de l'écran réel pour un pixel du jeu. */
  private echelle = 1;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly cadre: HTMLElement,
  ) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error("Ce navigateur ne sait pas afficher le jeu (Canvas 2D absent).");
    this.ctx = ctx;
    this.ajuster();
  }

  /** Remplit la place disponible. Le reste devient des bandes noires. */
  ajuster(): void {
    const densite = window.devicePixelRatio || 1;
    const { clientWidth, clientHeight } = this.cadre;
    const [place, haut] = [clientWidth * densite, clientHeight * densite];
    this.echelle = Math.max(1, Math.min(place / VUE_LARGEUR, haut / VUE_HAUTEUR));
    const largeur = Math.round(VUE_LARGEUR * this.echelle);
    const hauteur = Math.round(VUE_HAUTEUR * this.echelle);
    if (this.canvas.width !== largeur || this.canvas.height !== hauteur) {
      this.canvas.width = largeur;
      this.canvas.height = hauteur;
    }
    Object.assign(this.canvas.style, {
      width: `${largeur / densite}px`,
      height: `${hauteur / densite}px`,
      left: `${Math.round((place - largeur) / 2) / densite}px`,
      top: `${Math.round((haut - hauteur) / 2) / densite}px`,
    });
    // Les messages se calent sur l'image du jeu, pas sur la fenêtre : jamais par-dessus le chrono.
    this.cadre.style.setProperty('--image-haut', this.canvas.style.top);
    this.cadre.style.setProperty('--image-largeur', this.canvas.style.width);
  }

  /** Rectangle en px du jeu, calé sur les points réels de l'écran : bords toujours nets. */
  rectangle(x: number, y: number, largeur: number, hauteur: number, couleur: string): void {
    const e = this.echelle;
    const [x1, y1] = [Math.round(x * e), Math.round(y * e)];
    const [x2, y2] = [Math.round((x + largeur) * e), Math.round((y + hauteur) * e)];
    this.ctx.fillStyle = couleur;
    this.ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
  }

  /** Texte en px du jeu. `y` est la ligne de base des lettres. */
  texte(texte: string, x: number, y: number, taille: number, couleur: string, ancrage: CanvasTextAlign = 'left'): void {
    const e = this.echelle;
    this.ctx.font = `700 ${taille * e}px system-ui, sans-serif`;
    this.ctx.textAlign = ancrage;
    this.ctx.fillStyle = couleur;
    this.ctx.fillText(texte, Math.round(x * e), Math.round(y * e));
  }
}
