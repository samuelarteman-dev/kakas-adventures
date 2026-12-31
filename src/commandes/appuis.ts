// Un écran n'obéit qu'à un appui neuf. Un doigt ou une touche qui reste appuyée n'enchaîne jamais deux écrans.

/** En ms, le délai après lequel un clic compte même sans appui vu : les aides techniques cliquent sans doigt ni touche. */
const CONFIANCE = 2500;

export class Appuis {
  private neuf = false;
  private depuis = 0;
  private attente = 0;
  /** Le cadre autour du bouton choisi ne se montre qu'à ceux qui jouent au clavier. */
  auClavier = false;

  constructor() {
    window.addEventListener('pointerdown', () => ([this.neuf, this.auClavier] = [true, false]), true);
    window.addEventListener('keydown', (e) => {
      if (!e.repeat) this.neuf = true;
      this.auClavier = true;
      // Une touche tenue se répète toute seule : sur un bouton, elle cliquerait encore et encore.
      if (e.repeat && (e.key === 'Enter' || (e.key === ' ' && e.target instanceof HTMLButtonElement))) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }

  /** L'écran vient de changer. `attente` : en ms, le temps de le voir avant qu'il obéisse. */
  changer(attente: number): void {
    [this.neuf, this.depuis, this.attente] = [false, performance.now(), attente];
  }

  /** Cet écran peut-il obéir ? */
  get pret(): boolean {
    const ecoule = performance.now() - this.depuis;
    return (this.neuf && ecoule >= this.attente) || ecoule >= CONFIANCE;
  }
}
