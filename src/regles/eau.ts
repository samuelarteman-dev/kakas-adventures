// L'eau ronge Kaka. Deux niveaux : les pieds dedans, ou le corps dessous.
import { TUILE, type Reglages } from '../reglages';
import { categorieDe, type Kaka } from './kaka';
import { tuileEn, TUILES, type Monde } from './monde';

export type Contact = 'aucun' | 'pieds' | 'corps';

/** Hauteur de la surface de l'eau dans cette tuile, en px, ou rien s'il n'y a pas d'eau. */
function surface(monde: Monde, col: number, lig: number, reglages: Reglages): number | undefined {
  const tuile = tuileEn(monde, col, lig);
  if (tuile === TUILES.EAU) return lig * TUILE;
  if (tuile === TUILES.FLAQUE) return (lig + 1) * TUILE - reglages.profondeurFlaque;
  return undefined;
}

export function contactEau(kaka: Kaka, monde: Monde, reglages: Reglages): Contact {
  const c = reglages.categories[categorieDe(kaka.taille, reglages)];

  // Corps sous l'eau : le milieu du corps est sous la surface.
  const milieu = kaka.y - c.hauteur / 2;
  const auMilieu = surface(monde, Math.floor(kaka.x / TUILE), Math.floor(milieu / TUILE), reglages);
  if (auMilieu !== undefined && milieu > auMilieu) return 'corps';

  // Pieds dans l'eau : une partie du corps, même petite, trempe.
  const [col1, col2] = [kaka.x - c.largeur / 2, kaka.x + c.largeur / 2 - 1e-6];
  for (let lig = Math.floor((kaka.y - c.hauteur) / TUILE); lig <= Math.floor(kaka.y / TUILE); lig++) {
    for (let col = Math.floor(col1 / TUILE); col <= Math.floor(col2 / TUILE); col++) {
      const eau = surface(monde, col, lig, reglages);
      if (eau !== undefined && kaka.y > eau) return 'pieds';
    }
  }
  return 'aucun';
}

/** Points de taille perdus par seconde. Les deux pertes ne s'additionnent pas. */
export function pertePar(contact: Contact, reglages: Reglages): number {
  if (contact === 'corps') return reglages.perteCorps;
  if (contact === 'pieds') return reglages.pertePieds;
  return 0;
}
