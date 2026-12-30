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
  tempsDemiTour: number;
  coinTete: number;
  coinPieds: number;
  pertePieds: number;
  perteCorps: number;
  profondeurFlaque: number;
  tailleDepart: number;
  tailleMinRetour: number;
  dureeMort: number;
  dureeMessage: number;
  dureeMessageMin: number;

  vies: { depart: number; max: number };
  trognon: { gain: number };
  chrono: { duree: number; alerte: number };
  choc: { perte: number; perteRaoul: number; invincible: number };
  colonne: { chuteLibre: number; chuteFeuille: number; freinage: number };
  courant: number;
  rat: { largeur: number; hauteur: number; vitesse: number; file: number; marge: number; indulgence: number; rebond: number; rattrapage: number };
  lingette: { largeur: number; hauteur: number; ralenti: number; duree: number; appuis: number };
  goutte: { periode: number; annonce: number; vitesse: number; largeur: number; hauteur: number };
  raoul: ReglagesRaoul;
  /** Un point de passage compte encore quand Kaka le survole à cette hauteur, en px. */
  hauteurPassage: number;
  conduit: { poussee: number; cout: number; gravite: number; chuteMax: number; tempsElan: number; tempsArret: number };
  bulle: { rayon: number; course: number; periode: number; chute: number };
  souffle: { cote: number; haut: number; prise: number };
  odile: ReglagesOdile;
  battement: { duree: number; mesure: number };
  montee: { vitesse: number; delai: number; marge: number };
  score: { grain: number; seconde: number; point: number };
  tailleFinEntier: number;
}

/** Une valeur par coup encore à porter au boss : 1er, 2e, 3e. */
export type ParCoup = readonly [number, number, number];

export interface ReglagesOdile {
  largeur: number;
  hauteurBouton: number;
  largeurBouton: number;
  vitesse: ParCoup;
  visee: ParCoup;
  sonnee: ParCoup;
  bulles: ParCoup;
  placesBulles: readonly number[];
  hauteurBulles: number;
  lingettes: readonly number[];
  dessus: number;
  tolerance: number;
  chercheMax: number;
  cone: number;
  prise: number;
  aspire: number;
  perte: number;
  recrache: number;
  recracheCote: number;
  recracheDuree: number;
  tombe: number;
  remonte: number;
  rate: number;
  rebond: number;
  entree: number;
  extinction: number;
}

export interface ReglagesRaoul {
  largeur: number;
  hauteur: number;
  hauteurCharge: number;
  teteHauteur: number;
  teteLargeur: number;
  avertissement: ParCoup;
  vitesse: ParCoup;
  charges: ParCoup;
  sonne: ParCoup;
  gouttes: ParCoup;
  entree: number;
  percute: number;
  releve: number;
  bascule: number;
  rebond: number;
  rebondCote: number;
  rebondDuree: number;
  vacille: number;
  decalageGouttes: number;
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
  tempsDemiTour: 0.05, // temps pour annuler sa vitesse quand on change de sens, s
  coinTete: 5, // Kaka se cogne la tête à moins de ça d'un coin : il glisse à côté, px
  coinPieds: 4, // il rate un rebord de moins de ça : il se hisse dessus, px

  pertePieds: 5, // points de taille perdus par seconde, pieds dans l'eau
  perteCorps: 12, // points de taille perdus par seconde, corps sous l'eau
  profondeurFlaque: 4, // hauteur d'eau d'une flaque, px

  tailleDepart: 100, // taille de Kaka au début du jeu
  tailleMinRetour: 40, // taille minimale au retour à un point de passage
  dureeMort: 1, // temps entre la mort et le retour, s
  dureeMessage: 2.5, // temps d'affichage d'un message, s
  dureeMessageMin: 1.3, // temps d'affichage quand un autre message attend, s

  vies: {
    depart: 3, // vies au début du jeu, vie en cours comprise
    max: 5, // jamais plus, même avec toutes les graines de vie
  },
  trognon: {
    gain: 33, // points de taille rendus par un trognon de pomme : toujours un cran, jamais deux
  },
  chrono: {
    duree: 240, // temps donné pour tout le niveau, s
    alerte: 30, // temps restant qui déclenche « La pluie faiblit ! », s
  },
  choc: {
    perte: 15, // points de taille perdus : petit rat ou goutte de javel
    perteRaoul: 25, // points de taille perdus : Raoul
    invincible: 1.5, // temps d'invincibilité après un choc, s
  },
  colonne: {
    chuteLibre: 200, // vitesse de chute dans la colonne, px/s
    chuteFeuille: 80, // vitesse de chute, feuille de papier ouverte, px/s
    freinage: 2400, // force de freinage quand la feuille s'ouvre, px/s²
  },
  courant: 40, // poussée d'un courant d'eau, px/s
  rat: {
    largeur: 16, // px
    hauteur: 12, // px
    vitesse: 40, // px/s
    file: 24, // écart entre deux rats qui marchent en file, du milieu de l'un au milieu de l'autre, px
    marge: 5, // tolérance autour du dessus de la tête pour réussir un saut, px
    indulgence: 2, // le corps qui blesse est plus petit que le dessin : ça en moins de chaque côté, px
    rebond: 0.7, // rebond sur la tête, en part du saut normal (saut complet si le bouton est tenu)
    rattrapage: 0.1, // un appui jusqu'à ce temps après l'écrasement donne encore le saut complet, s
  },
  lingette: {
    largeur: 20, // px
    hauteur: 6, // px
    ralenti: 0.5, // vitesse gardée quand elle est accrochée (0,5 = divisée par 2)
    duree: 2, // elle part toute seule après ce temps, s
    appuis: 3, // ou après ce nombre d'appuis sur le saut
  },
  goutte: {
    periode: 1.5, // une goutte toutes les…, s
    annonce: 0.7, // l'ombre apparaît ce temps avant la chute, s
    vitesse: 220, // vitesse de chute, px/s
    largeur: 6, // px
    hauteur: 8, // px
  },
  raoul: {
    largeur: 96, // px
    hauteur: 64, // debout, px
    hauteurCharge: 48, // corps baissé, px
    teteHauteur: 28, // dessus de la tête quand il est sonné, px au-dessus du sol
    teteLargeur: 40, // px
    avertissement: [0.8, 0.7, 0.6], // il gratte le sol avant de charger, s
    vitesse: [170, 200, 230], // vitesse de charge, px/s
    charges: [1, 1, 2], // charges à la suite avant d'être sonné
    sonne: [2.8, 2.5, 2.2], // temps sonné, s
    gouttes: [0, 2, 3], // gouttes de javel sur le sommet par charge
    entree: 3.2, // temps d'arrivée, avec sa réplique, s
    percute: 0.4, // temps entre le choc contre le mur et la suite, s
    releve: 1.5, // temps pour se relever, invincible et sans danger, s
    bascule: 1, // les marches reviennent en place ce temps après son passage, s
    rebond: 280, // rebond de Kaka vers le haut après une dent, px/s
    rebondCote: 120, // rebond de Kaka vers le centre, px/s
    rebondDuree: 0.4, // durée de ce rebond vers le centre, s
    vacille: 1.2, // temps qu'il met à tomber sur la grille de sortie, s
    decalageGouttes: 0.15, // écart entre deux gouttes d'une même charge, s
  },
  hauteurPassage: 60,
  // Le niveau 2, « La station ». Rien de tout ça n'existe dans les égouts.
  conduit: {
    poussee: 90, // vitesse donnée par une poussée dans le conduit sans gravité, px/s vers le haut
    cout: 1, // points de taille éjectés à chaque poussée
    gravite: 110, // ce qui ramène Kaka vers le bas dans le conduit, px/s²
    chuteMax: 70, // vitesse de chute à ne jamais dépasser dans le conduit, px/s
    tempsElan: 0.5, // temps pour atteindre sa vitesse dans le conduit, s
    tempsArret: 0.6, // temps pour s'arrêter dans le conduit, s
  },
  bulle: {
    rayon: 20, // rayon d'une bulle d'eau, px
    course: 24, // elle monte puis descend de cette hauteur, px
    periode: 4, // durée d'un aller-retour, s
    chute: 60, // vitesse de chute de Kaka dans une bulle, px/s
  },
  souffle: {
    cote: 60, // poussée d'un souffle vers la gauche ou la droite, px/s
    haut: 90, // vitesse à laquelle un souffle vers le haut porte Kaka, px/s
    prise: 900, // force avec laquelle il l'attrape, px/s²
  },
  odile: {
    largeur: 64, // largeur de la tête d'aspiration, px
    hauteurBouton: 36, // le bouton rouge quand la tête est au sol, px au-dessus du sol
    largeurBouton: 32, // px
    vitesse: [80, 95, 110], // vitesse de la tête au plafond, px/s
    visee: [0.9, 0.75, 0.6], // temps de visée, s
    sonnee: [3, 2.6, 2.2], // temps sonnée, bouton à portée, s
    bulles: [0, 1, 2], // bulles d'eau dans la salle
    placesBulles: [132, 252], // leur place, entre les lingettes, px depuis le bord gauche
    hauteurBulles: 72, // leur hauteur moyenne au-dessus du sol, px
    lingettes: [72, 192, 312], // les trois lingettes au sol, px depuis le bord gauche
    dessus: 0.3, // elle s'arrête quand elle est au-dessus de Kaka depuis ce temps, s
    tolerance: 8, // écart qui compte encore comme « au-dessus », px
    chercheMax: 4, // elle s'arrête de toute façon après ce temps, s
    cone: 48, // largeur du cône de lumière au sol, px
    prise: 24, // elle avale une lingette à moins de cette distance du milieu du cône, px
    aspire: 1, // temps d'aspiration, s
    perte: 25, // points de taille perdus dans le cône
    recrache: 150, // Kaka recraché vers le haut, px/s
    recracheCote: 130, // et sur le côté, px/s
    recracheDuree: 0.45, // durée de cette poussée sur le côté, s
    tombe: 0.5, // temps de chute de la tête bouchée, s
    remonte: 1.5, // temps pour remonter après un coup, invincible, s
    rate: 1, // temps pour recracher la lingette et remonter après un raté, s
    rebond: 200, // rebond de Kaka sur le bouton, px/s
    entree: 3.2, // temps d'arrivée, avec sa réplique, s
    extinction: 1.5, // temps entre le troisième coup et l'ouverture du sas, s
  },
  // Le niveau 3, « Le festival ». Rien de tout ça n'existe dans les deux premiers.
  battement: {
    duree: 0.5, // l'horloge du jeu bat la mesure, son coupé ou pas, s
    mesure: 4, // battements par mesure
  },
  montee: {
    vitesse: 14, // le liquide monte derrière Kaka, px/s
    delai: 4, // il attend ce temps après son arrivée, s
    marge: 3, // il s'arrête ce nombre de tuiles sous la sortie
  },
  score: {
    grain: 100, // points par grain de maïs
    seconde: 50, // points par seconde restante
    point: 20, // points par point de taille à l'arrivée
  },
  tailleFinEntier: 34, // taille minimale à l'arrivée pour la fin « Entier »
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
    conduit: { ...source.conduit },
    odile: { ...source.odile },
    montee: { ...source.montee },
  };
}

/** Le niveau 2 : Kaka pèse trois fois rien. Vitesse au sol, zones de collision et confort du saut ne bougent pas. */
export const REGLAGES_STATION: Reglages = {
  ...REGLAGES_ORIGINE,
  categories: {
    gros: { ...REGLAGES_ORIGINE.categories.gros, vitesseSaut: 221 }, // donne 66 px de haut
    moyen: { ...REGLAGES_ORIGINE.categories.moyen, vitesseSaut: 260 }, // donne 92 px de haut
    petit: { ...REGLAGES_ORIGINE.categories.petit, vitesseSaut: 294 }, // donne 118 px de haut
  },
  graviteMontee: 360,
  graviteDescente: 420,
  chuteMax: 160,
  hauteurPassage: 200, // on saute trop haut ici : passer au-dessus compte, quelle que soit la hauteur
};
