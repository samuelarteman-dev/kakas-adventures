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
  fesses: ReglagesFesses;
  chasse: { gargouille: number; largeur: number; hauteur: number; vitesse: number; pousse: number; indulgence: number; houle: number; houleMonte: number; houleTient: number; houleDescend: number };
  pipi: { chances: number; vitesse: number; largeur: number; duree: number; flaque: number; largeurFlaque: number };
  lest: ReglagesLest;
  caca: { chances: number; vitesse: number; largeur: number; hauteur: number; perte: number; marche: number; largeurMarche: number };
  pq: { chances: number; vitesse: number; largeur: number; hauteur: number; ecart: number; balancement: number };
  emballage: { chances: number; vitesse: number; cote: number; ecart: number; zigzag: number; glisse: number; freinage: number };
  paillettes: { vitesse: number; hauteur: number };
  ruee: { grondement: number; duree: number };
  mouche: { largeur: number; hauteur: number; vitesse: number; course: number; danse: number; periode: number };
  nuage: { largeur: number; hauteur: number; duree: number; planer: number; gravite: number };
  zonzon: ReglagesZonzon;
  colombin: ReglagesColombin;
  score: { grain: number; seconde: number; point: number };
  tailleFinEntier: number;
}

/** La crotte que Kaka lâche lui-même : sa taille est sa monnaie. */
export interface ReglagesLest {
  prix: number;
  tailleMin: number;
  rendu: number;
  max: number;
  attente: number;
  elan: number;
  fond: number;
  flotte: number;
  enfonce: number;
  remonte: number;
  portee: number;
  mange: number;
  refus: number;
}

/** Une valeur par coup encore à porter au boss : 1er, 2e, 3e. */
export type ParCoup = readonly [number, number, number];

/** Une valeur au rythme normal, une pendant une cohue. */
export type ParRythme = readonly [number, number];

/** Les fesses géantes qui descendent du haut de l'écran. */
export interface ReglagesFesses {
  largeur: number;
  hauteur: number;
  descente: number;
  remonte: number;
  /** Elle agit entre tant et tant de fois. */
  actions: readonly [number, number];
  /** Temps entre l'ombre et le départ, au minimum. Ça part ensuite sur le battement. */
  avertissement: ParRythme;
  entreMin: ParRythme;
  entreMax: ParRythme;
  calmeMin: ParRythme;
  calmeMax: ParRythme;
  /** Sur 100 : pile là où Kaka sera, puis autour de cet endroit. Le reste tombe n'importe où. */
  vise: ParRythme;
  autour: ParRythme;
  justesse: number;
  alentour: number;
  /** Deux chutes qui blessent en même temps laissent au moins ça entre elles. */
  ecart: number;
  glisse: number;
  /** Jamais plus de projectiles que ça, ombres, flaques et marches comprises. */
  max: number;
  portee: number;
  temperaments: Readonly<Record<'presse' | 'fontaine' | 'constipe' | 'raveuse' | 'punk' | 'licorne', number>>;
  fontaine: { balaye: number; vitesse: number };
  constipe: { effort: number; avertissement: number; largeur: number; largeurMarche: number };
  punk: { pipi: number; caca: number; pq: number; emballage: number };
  regulier: { toutesLes: number; portee: number };
  siffleuse: { descente: number; avertissement: number };
  fuite: number;
}

export interface ReglagesZonzon {
  largeur: number;
  hauteur: number;
  dos: number;
  largeurDos: number;
  indulgence: number;
  mixe: ParCoup;
  previent: ParCoup;
  vitesse: ParCoup;
  descente: number;
  freine: number;
  remonte: number;
  touchee: number;
  perte: number;
  rebond: number;
  balade: number;
  tour: number;
  nuage: number;
  entree: number;
  pleure: number;
}

export interface ReglagesColombin {
  largeur: ParCoup;
  hauteur: ParCoup;
  vitesse: ParCoup;
  hesite: ParCoup;
  penche: ParCoup;
  tete: ParCoup;
  /** Une fois sur combien il siffle avant de se pencher. Zéro : jamais. */
  siffle: ParCoup;
  allonge: number;
  approche: number;
  leve: number;
  abat: number;
  redresse: number;
  bain: number;
  ressort: number;
  perte: number;
  rebond: number;
  entree: number;
  accroche: number;
  pousse: number;
}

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
  lest: {
    prix: 15, // points de taille que coûte une crotte
    tailleMin: 20, // en dessous, Kaka secoue la tête et rien ne sort
    rendu: 10, // points de taille rendus quand il la reprend
    max: 3, // posées en même temps : la suivante fait disparaître la plus ancienne
    attente: 0.4, // temps entre deux appuis qui comptent, s
    elan: 30, // en l'air, elle part un peu plus vite que Kaka, px/s
    fond: 4, // sur une flaque, sous une goutte ou un jet, elle fond au bout de ce temps, s
    flotte: 3, // dans l'eau profonde, elle se dissout au bout de ce temps, s
    enfonce: 6, // ce qui trempe quand elle flotte, px
    remonte: 60, // elle remonte à la surface à cette vitesse, px/s
    portee: 64, // un rat, un aspirobot ou une mouche la sent jusque-là : 4 tuiles, px
    mange: 3, // arrivé dessus, il oublie tout le reste pendant ce temps, s
    refus: 0.4, // Kaka secoue la tête pendant ce temps, s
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
  fesses: {
    largeur: 176, // presque la moitié de l'écran, px
    hauteur: 56, // ce qui dépasse en haut de l'image, px
    descente: 0.8, // elle descend, s
    remonte: 0.8, // elle remonte, s
    actions: [3, 6], // elle agit entre 3 et 6 fois
    avertissement: [0.8, 0.7], // l'ombre prévient au moins ce temps : rythme normal, cohue, s
    entreMin: [0.7, 0.6], // temps le plus court entre deux actions, s
    entreMax: [1.7, 1.4], // temps le plus long entre deux actions, s
    calmeMin: [1, 0.6], // temps calme le plus court avant la suivante, s
    calmeMax: [2.5, 1.4], // temps calme le plus long, s
    vise: [35, 40], // sur 100 : pile là où Kaka sera
    autour: [30, 30], // sur 100 : autour de cet endroit. Le reste tombe n'importe où à l'écran
    justesse: 18, // « pile », c'est à ça près, px
    alentour: 70, // « autour », c'est à ça près, px
    ecart: 64, // place libre entre deux chutes qui blessent en même temps, px
    glisse: 70, // elle glisse vers la gauche ou la droite, au plus, px/s
    max: 12, // projectiles à l'écran, ombres, flaques et marches comprises
    portee: 304, // plus loin que ça de Kaka, on est hors de l'image, px
    temperaments: { presse: 22, fontaine: 18, constipe: 15, raveuse: 22, punk: 13, licorne: 10 }, // chances, sur 100
    fontaine: { balaye: 64, vitesse: 40 }, // un long jet qui se déplace, px et px/s
    constipe: { effort: 4, avertissement: 1.4, largeur: 48, largeurMarche: 56 }, // s, s, px, px
    punk: { pipi: 10, caca: 10, pq: 45, emballage: 35 }, // ses chances à lui, sur 100
    regulier: { toutesLes: 3, portee: 144 }, // un caca toutes les 3 s, tant que Kaka reste à cette distance de la graine, s et px
    siffleuse: { descente: 0.4, avertissement: 0.8 }, // quand Colombin siffle, s
    fuite: 0.45, // elle s'enfuit quand Kaka la touche, s
  },
  chasse: {
    gargouille: 1.4, // tout gargouille avant que la vague arrive, s
    largeur: 48, // px
    hauteur: 16, // px
    vitesse: 190, // px/s
    pousse: 60, // elle pousse Kaka vers l'avant, px/s
    indulgence: 4, // ce qui ronge est plus petit que le dessin : ça en moins devant, derrière et au-dessus, px
    houle: 32, // dans le mur, le liquide monte de ça d'un coup, px
    houleMonte: 0.4, // il monte pendant ce temps, s
    houleTient: 0.6, // il reste en haut, s
    houleDescend: 1.4, // puis il redescend, s
  },
  pipi: {
    chances: 30, // sur 100
    vitesse: 260, // px/s
    largeur: 16, // px
    duree: 1.2, // le jet coule pendant ce temps, s
    flaque: 4, // puis la flaque reste, s
    largeurFlaque: 32, // px
  },
  caca: {
    chances: 35, // sur 100
    vitesse: 260, // px/s
    largeur: 20, // ce qui blesse : un peu moins que ce qu'on voit, px
    hauteur: 24, // une fois au sol, il sert de marche de cette hauteur, px
    perte: 15, // points de taille perdus
    marche: 8, // la marche tient ce temps, puis s'affaisse, s
    largeurMarche: 32, // px
  },
  pq: {
    chances: 20, // sur 100
    vitesse: 60, // px/s
    largeur: 16, // px
    hauteur: 8, // px
    ecart: 24, // elle se balance de chaque côté de l'ombre, px
    balancement: 2, // durée d'un aller-retour : quatre battements, s
  },
  emballage: {
    chances: 15, // sur 100
    vitesse: 90, // px/s
    cote: 8, // px
    ecart: 32, // il zigzague de chaque côté de l'ombre, px
    zigzag: 1, // durée d'un aller-retour : deux battements, s
    glisse: 2, // Kaka glisse pendant ce temps, s
    freinage: 6, // il met ce nombre de fois plus de temps à s'arrêter et à tourner
  },
  paillettes: {
    vitesse: 70, // le nuage de la Licorne descend, px/s
    hauteur: 26, // il flotte à cette hauteur au-dessus du sol, px
  },
  ruee: {
    grondement: 2, // la foule gronde avant d'arriver, s
    duree: 8, // puis une deuxième paire arrive pendant ce temps, s
  },
  mouche: {
    largeur: 16, // px
    hauteur: 12, // px
    vitesse: 30, // px/s
    course: 80, // elle va et vient sur 5 tuiles, px
    danse: 20, // elle monte puis descend de cette hauteur, px
    periode: 1, // un battement pour monter, un pour descendre, s
  },
  nuage: {
    largeur: 32, // px
    hauteur: 24, // px
    duree: 3, // le nuage d'une mouche écrasée reste ce temps, s
    planer: 3, // Kaka plane pendant ce temps, s
    gravite: 0.55, // part de gravité gardée quand il plane
  },
  zonzon: {
    largeur: 72, // px
    hauteur: 48, // en vol, px
    dos: 28, // son dos au ras du sol, px au-dessus du sol
    largeurDos: 60, // ce qui compte pour un saut réussi, px
    indulgence: 6, // ce qui blesse est plus petit que le dessin : ça en moins, px
    mixe: [3, 2.6, 2.2], // temps de mix, s
    previent: [0.9, 0.8, 0.7], // avertissement, s
    vitesse: [130, 150, 170], // vitesse au ras du sol, px/s
    descente: 0.35, // temps de la descente, s
    freine: 0.6, // elle freine de l'autre côté, casque à portée, s
    remonte: 0.6, // ratée : elle remonte, s
    touchee: 1.5, // touchée : elle remonte, invincible, s
    perte: 15, // points de taille perdus de face
    rebond: 240, // rebond de Kaka sur le casque, px/s
    balade: 130, // elle va et vient sous le plafond, de chaque côté du milieu, px
    tour: 4, // durée d'un aller-retour : deux mesures, s
    nuage: 58, // le nuage vert du 3e coup, px au-dessus du sol
    entree: 3.2, // temps d'arrivée, avec sa réplique, s
    pleure: 2.4, // elle pleure de joie avant de s'en aller, s
  },
  colombin: {
    largeur: [64, 52, 40], // avant le 1er bain, le 2e, le 3e, px
    hauteur: [64, 50, 36], // px
    vitesse: [60, 80, 105], // px/s
    hesite: [0.7, 0.6, 0.5], // il hésite au bord, s
    penche: [1.4, 1.25, 1.15], // il reste penché au-dessus de la mare, s
    tete: [28, 28, 26], // hauteur de sa tête quand il se penche, px
    siffle: [0, 2, 1], // il siffle : jamais, une fois sur deux, à chaque fois
    allonge: 40, // il se penche ou s'abat jusque-là devant lui, px
    approche: 26, // à cette distance de Kaka, il lève les bras, px
    leve: 0.45, // il lève les bras avant de s'abattre, s
    abat: 0.6, // il s'abat vers l'avant, s
    redresse: 0.5, // il se relève, s
    bain: 1.6, // il se débat dans la mare, s
    ressort: 1, // il ressort du côté de Kaka, s
    perte: 25, // points de taille perdus
    rebond: 240, // rebond de Kaka sur sa tête, px/s
    entree: 3.2, // temps d'arrivée, avec sa réplique, s
    accroche: 1.4, // au troisième bain, il s'accroche au bord, s
    pousse: 0.8, // Kakette le pousse du pied, s
  },
  score: {
    grain: 200, // points par grain de maïs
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
    fesses: { ...source.fesses },
    chasse: { ...source.chasse },
    pipi: { ...source.pipi },
    caca: { ...source.caca },
    pq: { ...source.pq },
    emballage: { ...source.emballage },
    paillettes: { ...source.paillettes },
    nuage: { ...source.nuage },
    zonzon: { ...source.zonzon },
    colombin: { ...source.colombin },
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

/** Le niveau 3 se joue avec la physique des égouts. Ce qui change, c'est ce qui tombe. */
export const REGLAGES_FESTIVAL: Reglages = REGLAGES_ORIGINE;
