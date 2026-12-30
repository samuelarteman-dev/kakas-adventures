// La fiche d'un niveau : tout ce qui lui est propre. Le reste du code la lit, et ne connaît aucun numéro de zone.
import type { Decor } from '../affichage/decor';
import type { Ctx } from '../affichage/images';
import type { Categorie, Reglages } from '../reglages';
import type { Monde, TypeFin } from '../regles/monde';
import type { Evenement } from '../regles/partie';
import type { Repere } from '../scenes/deroule';
import type { NomMorceau } from '../son/morceaux';

/** Une scène jouée sans le joueur : l'ouverture, une fin. */
export interface Scene {
  /** Durée en s, puis bruitages, chacun à son moment. */
  duree: number;
  reperes: readonly Repere[];
}

export interface Ouverture extends Scene {
  dessiner(ctx: Ctx, t: number): void;
}

export interface SceneDeFin extends Scene {
  titre: string;
  texte: string;
  musique: NomMorceau;
  /** Force de la pluie pendant la scène, de 0 à 1, s'il en reste. */
  pluie?(t: number): number;
  dessiner(ctx: Ctx, t: number, categorie: Categorie, decor: Decor): void;
}

/** De quoi les mêmes dangers ont l'air ici. Leurs règles ne changent jamais. */
export interface Habits {
  rat: 'rat' | 'aspirobot';
  goutte: 'javel' | 'désinfectant';
  lingette: 'dans l’eau' | 'dans l’air';
  passage: 'bouée' | 'débouche-toilettes';
  kakette: 'sur un nénuphar' | 'en apesanteur';
}

export interface Fiche {
  /** Le bouton du choix ajoute son rang devant : « 1. Les égouts ». */
  nom: string;
  /** Les zones avec leur rôle, leur décor et leur place, le boss, et la fin d'une partie ratée. */
  monde: Monde;
  /** La physique, le chrono et tout ce qui se règle. */
  reglages: Reglages;
  habits: Habits;
  boss: { nom: string; replique: string };
  /** Comment on voit le temps passer. */
  chrono: 'pluie' | 'cargo';
  ouverture: Ouverture;
  fins: Readonly<Partial<Record<TypeFin, SceneDeFin>>>;
  /** Les messages à l'écran, événement par événement. */
  messages: Readonly<Partial<Record<Evenement, string>>>;
  musiques: Readonly<Record<'ouverture' | 'parcours' | 'boss' | 'victoire', NomMorceau>>;
  /** La case du record dans la mémoire du navigateur. On ne la renomme jamais. */
  caseRecord: string;
}
