// Surveille le rythme des images. Si l'appareil peine, on lui demande un peu moins de finesse. Sans navigateur, donc testable.

/** On se prononce après tant d'images, ou plus tôt quand elles traînent, en ms. */
const FENETRE = 90;
const PATIENCE = 1500;
const MINIMUM = 15;
/** Au-delà, l'œil voit des saccades : moins de 48 images par seconde. En ms. */
const LENT = 21;
/** Vraiment lent : deux crans d'un coup. */
const TRES_LENT = 40;
/** Il faut gagner au moins ça, sinon la finesse n'y est pour rien. */
const GAIN = 0.85;

export class Allure {
  private ecarts: number[] = [];
  private duree = 0;
  /** Rythme avant la dernière baisse, en ms. */
  private avant: number | undefined;
  private baisse = 1;
  private fini = false;

  /** Note le temps écoulé depuis l'image d'avant, en ms. Répond de combien de crans changer : négatif pour baisser. */
  noter(ecart: number): number | undefined {
    // Un onglet qui revient au premier plan n'est pas un appareil lent.
    if (this.fini || ecart > 250) return undefined;
    this.ecarts.push(ecart);
    this.duree += ecart;
    const { length } = this.ecarts;
    if (length < FENETRE && (this.duree < PATIENCE || length < MINIMUM)) return undefined;
    const milieu = this.ecarts.sort((a, b) => a - b)[length >> 1]!;
    [this.ecarts, this.duree] = [[], 0];
    if (this.avant !== undefined && milieu > this.avant * GAIN) {
      // Baisser n'a rien changé : l'écran ou l'économie d'énergie impose ce rythme. On rend sa finesse à l'image.
      this.fini = true;
      return this.baisse;
    }
    this.avant = undefined;
    if (milieu <= LENT) return undefined;
    this.avant = milieu;
    this.baisse = milieu > TRES_LENT ? 2 : 1;
    return -this.baisse;
  }

  arreter(): void {
    this.fini = true;
  }
}
