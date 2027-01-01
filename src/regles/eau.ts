// L'eau ronge Kaka. Deux niveaux : les pieds dedans, ou le corps dessous. Un courant pousse.
import { TUILE, type Reglages } from '../reglages';
import type { Boite } from './ennemis';
import { categorieDe, type Kaka } from './kaka';
import { tuileEn, TUILES, type Monde, type Tuile } from './monde';

export interface Contact {
  niveau: 'aucun' | 'pieds' | 'corps';
  /** Sens du courant : -1 vers la gauche, 1 vers la droite, 0 eau calme ou pas d'eau. */
  sens: -1 | 0 | 1;
}
const SEC: Contact = { niveau: 'aucun', sens: 0 };

export function sensDuCourant(tuile: Tuile): -1 | 0 | 1 {
  if (tuile === TUILES.COURANT_DROITE || tuile === TUILES.FLAQUE_DROITE) return 1;
  if (tuile === TUILES.COURANT_GAUCHE || tuile === TUILES.FLAQUE_GAUCHE) return -1;
  return 0;
}

/** Hauteur d'eau dans cette tuile, en px. Zéro s'il n'y en a pas. */
export function profondeur(tuile: Tuile, reglages: Reglages): number {
  switch (tuile) {
    case TUILES.EAU:
    case TUILES.COURANT_DROITE:
    case TUILES.COURANT_GAUCHE:
      return TUILE;
    case TUILES.FLAQUE:
    case TUILES.FLAQUE_DROITE:
    case TUILES.FLAQUE_GAUCHE:
      return reglages.profondeurFlaque;
    default:
      return 0;
  }
}

/** `bouchons` : le lest posé. Là où il couvre une flaque, elle ne mouille plus. */
export function contactEau(kaka: Kaka, monde: Monde, reglages: Reglages, bouchons: readonly Boite[] = []): Contact {
  const c = reglages.categories[categorieDe(kaka.taille, reglages)];

  // Corps sous l'eau : le milieu du corps est sous la surface.
  const milieu = kaka.y - c.hauteur / 2;
  const lig = Math.floor(milieu / TUILE);
  const tuile = tuileEn(monde, Math.floor(kaka.x / TUILE), lig);
  const eau = profondeur(tuile, reglages);
  if (eau > 0 && milieu > (lig + 1) * TUILE - eau) return { niveau: 'corps', sens: sensDuCourant(tuile) };

  // Pieds dans l'eau : une partie du corps, même petite, trempe.
  const [col1, col2] = [kaka.x - c.largeur / 2, kaka.x + c.largeur / 2 - 1e-6];
  for (let l = Math.floor((kaka.y - c.hauteur) / TUILE); l <= Math.floor(kaka.y / TUILE); l++) {
    for (let col = Math.floor(col1 / TUILE); col <= Math.floor(col2 / TUILE); col++) {
      const t = tuileEn(monde, col, l);
      const p = profondeur(t, reglages);
      if (p > 0 && kaka.y > (l + 1) * TUILE - p && !couverte(Math.max(col1, col * TUILE), Math.min(col2, (col + 1) * TUILE), (l + 1) * TUILE, bouchons)) return { niveau: 'pieds', sens: sensDuCourant(t) };
    }
  }
  return SEC;
}

/** Ce bout de flaque est-il entièrement sous du lest ? En px. */
function couverte(gauche: number, droite: number, bas: number, bouchons: readonly Boite[]): boolean {
  let reste = droite - gauche;
  for (const b of bouchons) if (Math.abs(b.bas - bas) < 1) reste -= Math.max(0, Math.min(droite, b.droite) - Math.max(gauche, b.gauche));
  return bouchons.length > 0 && reste < 0.5;
}

/** Points de taille perdus par seconde. Les deux pertes ne s'additionnent pas. */
export function pertePar(contact: Contact, reglages: Reglages): number {
  if (contact.niveau === 'corps') return reglages.perteCorps;
  if (contact.niveau === 'pieds') return reglages.pertePieds;
  return 0;
}
