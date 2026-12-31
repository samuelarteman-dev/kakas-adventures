// Où s'affichent les messages : sous les pieds de Kaka, dans la terre, là où il n'y a rien à voir. Sans navigateur, donc testable.
import { TUILE, VUE_LARGEUR } from '../reglages';
import { tuileEn, TUILES, zoneEn } from '../regles/monde';
import type { Partie } from '../regles/partie';
import { cadrer } from './camera';
import { auFestival } from './rendu-festival';

/**
 * `sol` : dans la bande du sol. `fond` : tout en bas, dans la dernière rangée, là où le jeu descend dans des fosses.
 * `mur` : dans le mur de gauche, à la hauteur de Kaka, pendant une chute. `haut` : seulement dans la montée du festival.
 */
export type PlaceMessage = 'sol' | 'fond' | 'mur' | 'haut';

/** Le haut de chaque place à l'écran, en px. Au `mur`, c'est la hauteur du milieu. */
const HAUTEUR: Readonly<Record<PlaceMessage, number>> = { sol: 166, fond: 200, mur: 92, haut: 25 };
/** Le mur de gauche d'une chute, en px. Il ne bouge pas : le texte y tient en lignes courtes. */
const MUR = { largeur: 96, texte: 82 } as const;

/** La plus longue ligne permise à cette place, en px. */
export const ligneMax = (place: PlaceMessage): number => (place === 'mur' ? MUR.texte : 300);

/** Le cadre d'un message à l'écran, pour un texte de cette taille, et le décalage du texte dans son cadre. */
export function cadreDuMessage(place: PlaceMessage, l: number, h: number): { x: number; y: number; l: number; h: number; dx: number; dy: number } {
  if (place === 'mur') return { x: Math.round((MUR.largeur - l) / 2) - 5, y: Math.round(HAUTEUR.mur - h / 2) - 4, l: l + 10, h: h + 7, dx: 5, dy: 4 };
  // Tout en bas, il n'y a qu'une rangée de terre : le cadre se serre autour du texte.
  const serre = place === 'fond';
  return { x: Math.round((VUE_LARGEUR - l) / 2) - 7, y: HAUTEUR[place], l: l + 14, h: h + (serre ? 4 : 7), dx: 7, dy: serre ? 2 : 4 };
}

/** La bande du sol : assez grande pour le plus long message, et pour le nom d'un boss. En px de l'écran. */
const BANDE = { gauche: 72, droite: 312, haut: 160, bas: 188 } as const;
/** Le chemin que l'image peut faire pendant qu'on lit : le message choisit une place où il pourra rester. En px. */
const CHEMIN = { avant: 340, arriere: 80 } as const;

/** `avant` : la place du même message, un instant plus tôt. Il n'en bouge que s'il se met à cacher quelque chose. */
export function placeDuMessage(partie: Partie, avant?: PlaceMessage): PlaceMessage {
  const { kaka, monde } = partie;
  const role = zoneEn(monde, kaka)?.role;
  if (auFestival(partie)) return role === 'montee' ? 'haut' : 'sol';
  if (role === 'chute') return 'mur';
  if (avant === 'fond') return 'fond';
  const { x, y } = cadrer(partie);
  const [debut, fin] = avant === 'sol' ? [0, 0] : [CHEMIN.arriere, CHEMIN.avant];
  /** Rien que de la terre, d'un bout à l'autre ? Ni fosse, ni eau, ni passage. */
  for (let py = y + BANDE.haut; py < y + BANDE.bas; py += 8) for (let px = x - debut + BANDE.gauche; px <= x + fin + BANDE.droite; px += 8) {
    if (tuileEn(monde, Math.floor(px / TUILE), Math.floor(py / TUILE)) !== TUILES.MUR) return 'fond';
  }
  return 'sol';
}
