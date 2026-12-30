// TOUTES les valeurs réglables du jeu sont ici, et nulle part ailleurs.
// Unités : px = pixel du jeu (l'écran en fait 384 × 216), s = seconde.

/** Côté d'une tuile, en px. */
export const TUILE = 16;
/** Largeur de la zone visible, en px. */
export const VUE_LARGEUR = 384;
/** Hauteur de la zone visible, en px. */
export const VUE_HAUTEUR = 216;
/** Durée d'un pas de calcul, en s : le jeu calcule toujours 60 fois par seconde. */
export const PAS = 1 / 60;

export type Categorie = 'gros' | 'moyen' | 'petit';
export const CATEGORIES: readonly Categorie[] = ['gros', 'moyen', 'petit'];

export interface ReglagesCategorie {
  tailleMin: number;
  tailleMax: number;
  largeur: number;
  hauteur: number;
  vitesse: number;
  vitesseSaut: number;
}

export interface Reglages {
  categories: Record<Categorie, ReglagesCategorie>;
  graviteMontee: number;
  graviteDescente: number;
  chuteMax: number;
  delaiBord: number;
  memoireSaut: number;
  coupeSaut: number;
  tempsElan: number;
  tempsArret: number;
  pertePieds: number;
  perteCorps: number;
  profondeurFlaque: number;
  tailleDepart: number;
  tailleMinRetour: number;
  dureeMort: number;
  dureeMessage: number;
}

export const REGLAGES_ORIGINE: Reglages = {
  categories: {
    gros: {
      tailleMin: 67, // plus petite taille encore « Gros »
      tailleMax: 100, // plus grande taille possible
      largeur: 20, // largeur de la zone de collision, px
      hauteur: 20, // hauteur de la zone de collision, px
      vitesse: 100, // vitesse au sol, px/s
      vitesseSaut: 276, // vitesse de départ du saut, px/s (donne 40 px de haut)
    },
    moyen: {
      tailleMin: 34, // plus petite taille encore « Moyen »
      tailleMax: 66, // plus grande taille « Moyen »
      largeur: 14, // largeur de la zone de collision, px
      hauteur: 14, // hauteur de la zone de collision, px
      vitesse: 115, // vitesse au sol, px/s
      vitesseSaut: 325, // vitesse de départ du saut, px/s (donne 56 px de haut)
    },
    petit: {
      tailleMin: 1, // plus petite taille avant la dissolution
      tailleMax: 33, // plus grande taille « Petit »
      largeur: 10, // largeur de la zone de collision, px
      hauteur: 10, // hauteur de la zone de collision, px
      vitesse: 130, // vitesse au sol, px/s
      vitesseSaut: 367, // vitesse de départ du saut, px/s (donne 72 px de haut)
    },
  },

  graviteMontee: 900, // freine Kaka quand il monte, px/s²
  graviteDescente: 1200, // tire Kaka vers le bas quand il descend, px/s²
  chuteMax: 300, // vitesse de chute à ne jamais dépasser, px/s

  delaiBord: 0.1, // temps pour sauter encore après avoir quitté un bord, s
  memoireSaut: 0.12, // un appui trop tôt reste en mémoire pour l'atterrissage, s
  coupeSaut: 0.45, // vitesse de montée gardée quand on relâche le bouton (0,45 = 45 %)
  tempsElan: 0.1, // temps pour atteindre la vitesse maximale au sol, s
  tempsArret: 0.1, // temps pour s'arrêter depuis la vitesse maximale, s

  pertePieds: 5, // points de taille perdus par seconde, pieds dans l'eau
  perteCorps: 12, // points de taille perdus par seconde, corps sous l'eau
  profondeurFlaque: 4, // hauteur d'eau d'une flaque, px

  tailleDepart: 100, // taille de Kaka au début du jeu
  tailleMinRetour: 40, // taille minimale au retour à un point de passage
  dureeMort: 1, // temps entre la mort et le retour, s
  dureeMessage: 2.5, // temps d'affichage d'un message, s
};

/** Copie indépendante : le panneau de réglages modifie la copie, jamais l'original. */
export function copierReglages(source: Reglages = REGLAGES_ORIGINE): Reglages {
  return {
    ...source,
    categories: {
      gros: { ...source.categories.gros },
      moyen: { ...source.categories.moyen },
      petit: { ...source.categories.petit },
    },
  };
}
