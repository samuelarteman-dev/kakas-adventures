// Écrit un texte en lettres de pixels dans un élément de la page. Les lecteurs d'écran lisent le vrai texte.
import { blocDeTexte } from '../dessins/police';
import { image } from './images';

interface Options {
  couleur: string;
  contour?: string;
  /** Largeur maximale d'une ligne, en px du jeu. */
  largeur?: number;
  /** Chaque pixel de lettre vaut `grossi` pixels du jeu. */
  grossi?: number;
  /** Un texte sur plusieurs lignes se range à gauche. Sinon, il se centre. */
  aGauche?: boolean;
}

export function ecrireEnPixels(el: HTMLElement, texte: string, { couleur, contour, largeur = 360, grossi = 1, aGauche = false }: Options): void {
  const modele = image(`page ${texte} ${couleur} ${contour} ${largeur} ${aGauche}`, () => blocDeTexte(texte, largeur, couleur, contour, aGauche));
  const dessin = document.createElement('canvas');
  dessin.width = modele.width;
  dessin.height = modele.height;
  dessin.getContext('2d')!.drawImage(modele, 0, 0);
  dessin.className = 'pixels';
  dessin.style.width = `calc(var(--px) * ${modele.width * grossi})`;
  dessin.setAttribute('aria-hidden', 'true');
  const lu = document.createElement('span');
  lu.className = 'lecture';
  lu.textContent = texte;
  el.replaceChildren(lu, dessin);
}
