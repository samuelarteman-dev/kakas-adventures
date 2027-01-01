// La fiche d'un niveau : tout ce qui lui est propre. Le reste du code la lit, et ne connaît aucun numéro de zone.
import type { Decor } from '../affichage/decor';
import type { Ctx } from '../affichage/images';
import type { NomAffaire } from '../dessins/affaires';
import type { Categorie, Reglages } from '../reglages';
import type { Monde, TypeFin } from '../regles/monde';
import type { Evenement } from '../regles/partie';
import type { Repere } from '../scenes/deroule';
import type { BruitsDe } from '../son/bruitages';
import type { NomMusique } from '../son/moteur';
import type { NomQuartier } from './quartiers';

/** Une scène jouée sans le joueur : l'ouverture, une fin. */
export interface Scene {
  /** Durée en s, puis bruitages, chacun à son moment. */
  duree: number;
  reperes: readonly Repere[];
}

export interface Ouverture extends Scene {
  /** La musique passe-t-elle à travers une porte fermée ? */
  etouffe?(t: number): boolean;
  /** Où la musique est prise en route, en s. Au début, si rien n'est dit. */
  depart?: number;
  /** Où la scène commence quand la réincarnation vient de finir, en s : elle a déjà montré le nom du niveau. */
  enchaine?: number;
  dessiner(ctx: Ctx, t: number, decor: Decor): void;
}

/** Le passage d'une vie à la suivante. Sa musique est celle de la vie d'avant. */
export interface Reincarnation extends Ouverture {
  musique(t: number): NomMusique | undefined;
  /** L'instant où l'image se pose : les décors du niveau se peignent à partir de là, sans qu'aucun à-coup se voie. */
  pose: number;
}

export interface SceneDeFin extends Scene {
  titre: string;
  texte: string;
  /** La musique de la scène, instant par instant. Rien : le silence. */
  musique(t: number): NomMusique | 'la même' | undefined;
  /** L'instant où tout son s'arrête net, s'il y en a un. */
  silence?: number;
  /** Force de la pluie pendant la scène, de 0 à 1, s'il en reste. */
  pluie?(t: number): number;
  /** `restes` : Kaka a perdu sa dernière vie, il n'en reste que des miettes. */
  dessiner(ctx: Ctx, t: number, categorie: Categorie, decor: Decor, restes: boolean): void;
}

/** L'affiche du niveau, derrière sa porte. */
export interface Affiche {
  decor: 'galerie' | 'espace' | 'prairie';
  sousTitre: string;
}

/** De quoi les mêmes dangers ont l'air ici. Leurs règles ne changent jamais. */
export interface Habits {
  rat: 'rat' | 'aspirobot';
  goutte: 'javel' | 'désinfectant';
  lingette: 'dans l’eau' | 'dans l’air' | 'en PQ';
  passage: 'bouée' | 'débouche-toilettes' | 'rouleau de PQ';
  kakette: 'sur un nénuphar' | 'en apesanteur' | 'à la porte';
}

/** Son nom s'affiche en grand, et sa réplique dans une bulle. */
export interface Boss {
  nom: string;
  replique: string;
  /** Où il se tient quand il se présente : sa bulle se range à côté. */
  attend: 'au sol' | 'au plafond';
  musique: NomMusique;
}

/** Sur la carte, ce sont les objets 1, 2 et 3. */
export type TroisAffaires = readonly [NomAffaire, NomAffaire, NomAffaire];

export interface Fiche {
  /** Son nom dans les sauvegardes, et celui de sa robe dans « dessins/frises.ts ». On ne le change jamais, même si le titre change. */
  cle: string;
  /** Sa porte ajoute son rang devant : « 1. Les égouts ». */
  nom: string;
  affiche: Affiche;
  /** Les zones avec leur rôle, leur décor et leur place, le boss, et la fin d'une partie ratée. */
  monde: Monde;
  /** La physique, le chrono et tout ce qui se règle. */
  reglages: Reglages;
  habits: Habits;
  /** Un boss par antre, dans l'ordre. */
  boss: readonly Boss[];
  /** Comment on voit le temps passer. */
  chrono: 'pluie' | 'cargo' | 'benne';
  /** Jouée avant l'ouverture, quand on arrive d'une vie précédente. */
  reincarnation?: Reincarnation;
  ouverture: Ouverture;
  fins: Readonly<Partial<Record<TypeFin, SceneDeFin>>>;
  /** Les trois affaires que Kévin a perdues ici : dans un passage de petit, derrière un mur à casser, là où seul le lest mène. */
  affaires: TroisAffaires;
  /** Les messages à l'écran, événement par événement. Ceux de Kévin s'y ajoutent tout seuls. */
  messages: Readonly<Partial<Record<Evenement, string>>>;
  musiques: Readonly<Record<'ouverture' | 'parcours' | 'victoire', NomMusique>> & {
    /** Celle de l'affiche, et de derrière la porte. Sinon, on entend celle du parcours. */
    readonly titre?: NomMusique;
    /** Les zones qui ont leur propre scène, par numéro. */
    readonly zones?: Readonly<Partial<Record<number, NomMusique>>>;
    /** Les quartiers qui ont la leur. */
    readonly quartiers?: Readonly<Partial<Record<NomQuartier, NomMusique>>>;
  };
  /** Hors du jeu, combien de monde on entend, de 0 à 1. */
  foule?(etape: 'titre' | 'reincarnation' | 'ouverture' | 'jeu' | 'fin' | 'score', t: number): number;
  /** Les événements qui sonnent autrement ici. */
  bruits?: BruitsDe;
  /** La case du record dans la mémoire du navigateur. On ne la renomme jamais. */
  caseRecord: string;
}
