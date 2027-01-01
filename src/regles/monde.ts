// Le monde : une grille de tuiles et des objets, lus dans des fichiers texte.
import { TUILE, type Categorie } from '../reglages';

/** Ce que chaque caractère de décor veut dire. */
export const TUILES = {
  VIDE: '.',
  MUR: '#',
  TUYAU: 'T',
  GRILLE: 'G',
  BOUCHON: 'B',
  PLATEFORME: '=',
  MARCHE: '/',
  MARCHE_BASCULEE: '_',
  FLAQUE: '~',
  EAU: 'E',
  COURANT_DROITE: '>',
  COURANT_GAUCHE: '<',
  FLAQUE_DROITE: ')',
  FLAQUE_GAUCHE: '(',
  SORTIE: 'S',
  PORTE_OUVERTE: 'F',
  SOUFFLE_HAUT: '^',
  SOUFFLE_DROITE: '}',
  SOUFFLE_GAUCHE: '{',
} as const;
export type Tuile = (typeof TUILES)[keyof typeof TUILES];

/** Ce qui est posé dans le décor. La case garde l'eau ou le souffle de sa voisine de gauche, s'il y en a. */
export const OBJETS = {
  D: 'depart',
  P: 'passage',
  g: 'grain',
  t: 'trognon',
  v: 'graineVie',
  R: 'rat',
  x: 'limiteRat',
  L: 'lingette',
  J: 'source',
  K: 'kakette',
  A: 'arrivee',
  a: 'aideAvance',
  s: 'aideSaut',
  e: 'aideEau',
  p: 'aideFeuille',
  r: 'aideRat',
  q: 'aidePoussee',
  l: 'aideLest',
  b: 'bulle',
  i: 'jetDroite',
  j: 'jetGauche',
  // Les fesses : à partir d'ici elles viennent, viennent à deux, ou laissent Kaka tranquille.
  f: 'fesses',
  h: 'cohue',
  c: 'calme',
  // Le Régulier garde la graine d'au-dessus. La démonstration se joue derrière une grille.
  C: 'regulier',
  I: 'demonstration',
  M: 'mouche',
  N: 'nuage',
  m: 'emballage',
  u: 'ruee',
  // Les affaires de Kévin : dans un passage de petit, derrière un mur à casser, là où seul le lest mène.
  1: 'affaire1',
  2: 'affaire2',
  3: 'affaire3',
} as const;
export type TypeObjet = (typeof OBJETS)[keyof typeof OBJETS];

/** Les trois affaires que Kévin a perdues dans chaque niveau. La fiche du niveau dit lesquelles. */
export const AFFAIRES = ['affaire1', 'affaire2', 'affaire3'] as const satisfies readonly TypeObjet[];
export type Affaire = (typeof AFFAIRES)[number];

export interface Objet extends Point {
  type: TypeObjet;
  col: number;
  lig: number;
  /** Numéro de sa zone. `x` et `y` sont le milieu du bas de sa case, en px. */
  zone: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Ce qu'on fait dans une zone. Les règles et la caméra ne connaissent que le rôle, jamais le numéro.
 * course : on court et on saute. chute : on tombe, feuille ouverte ou non. conduit : sans gravité, on se pousse.
 * montee : on grimpe, et un liquide monte derrière. antre : le combat. arrivee : les retrouvailles.
 */
export type Role = 'course' | 'chute' | 'conduit' | 'montee' | 'antre' | 'arrivee';

/** Le nom du décor d'une zone : ses couleurs et ses fonds sont peints dans « dessins ». */
export type NomDecor = 'siphon' | 'colonne' | 'grandEgout' | 'vieuxReseau' | 'antre' | 'riviere' | 'cabine' | 'conduit' | 'labo' | 'serre' | 'salleOdile' | 'cargo' | 'cuvette' | 'rangee' | 'paroi' | 'sousLeToit' | 'ruee' | 'carreVip' | 'porte';

export interface Habillage {
  /** Pour s'y retrouver : le joueur ne le voit que dans le panneau de la page d'essai. */
  nom: string;
  role: Role;
  decor: NomDecor;
  /** Un gros pilier cache le raccord avec la zone d'avant. */
  pilier?: boolean;
}

/** Une zone du niveau : son numéro, son rôle, son décor et sa place dans le monde, en tuiles. */
export interface Zone extends Habillage {
  numero: number;
  col: number;
  lig: number;
  colonnes: number;
  lignes: number;
}

export type TypeFin = 'entier' | 'grain' | 'epuration' | 'gameover' | 'etoile' | 'engrais';

export type NomBoss = 'raoul' | 'odile' | 'zonzon' | 'colombin';

/** Ce qu'un niveau change aux règles : qui garde chaque antre, et comment finit une partie ratée. */
export interface ReglesDuNiveau {
  /** Un boss par antre, dans l'ordre où Kaka les rencontre. */
  boss: readonly NomBoss[];
  /** Une part de hasard : chaque nouvelle partie tire sa graine. */
  hasard?: true;
  /** Le chrono arrive à zéro, ou la dernière vie est perdue. */
  rate: { chrono: TypeFin; vies: TypeFin };
}

export interface Monde {
  regles: ReglesDuNiveau;
  /** Largeur et hauteur en tuiles. */
  colonnes: number;
  lignes: number;
  /** Jamais modifié sur place : on remplace la rangée touchée. */
  tuiles: readonly (readonly Tuile[])[];
  /** Position des pieds de Kaka au départ, en px. */
  depart: Point;
  objets: readonly Objet[];
  zones: readonly Zone[];
}

const CONNUES = new Set<string>(Object.values(TUILES));
const FLUIDES = new Set<Tuile>(['~', 'E', '>', '<', ')', '(', '^', '}', '{']);

/** Milieu du bas d'une tuile, en px : là où se posent des pieds. */
export function piedsEn(col: number, lig: number): Point {
  return { x: (col + 0.5) * TUILE, y: (lig + 1) * TUILE };
}

/** Lit un fichier de décor. Refuse un fichier bancal, avec un message clair. */
function lireGrille(texte: string): {
  tuiles: Tuile[][];
  objets: Pick<Objet, 'type' | 'col' | 'lig'>[];
  colonnes: number;
} {
  const rangees = texte
    .split(/\r?\n/)
    .map((ligne) => ligne.trimEnd())
    .filter((ligne) => ligne !== '' && !ligne.startsWith('//'));
  const colonnes = rangees[0]?.length ?? 0;
  if (colonnes === 0) throw new Error('Niveau vide.');

  const objets: Pick<Objet, 'type' | 'col' | 'lig'>[] = [];
  const tuiles = rangees.map((rangee, lig) => {
    if (rangee.length !== colonnes) {
      throw new Error(`Rangée ${lig + 1} : ${rangee.length} tuiles au lieu de ${colonnes}.`);
    }
    const lues: Tuile[] = [];
    for (let col = 0; col < colonnes; col++) {
      const caractere = rangee[col]!;
      if (caractere in OBJETS) {
        objets.push({ type: OBJETS[caractere as keyof typeof OBJETS], col, lig });
        const voisine = lues[col - 1];
        // Une buse collée au mur de gauche prend le souffle de sa voisine de droite.
        const suivante = caractere === 'i' ? (rangee[col + 1] as Tuile) : voisine;
        lues.push(suivante && FLUIDES.has(suivante) ? suivante : TUILES.VIDE);
      } else if (CONNUES.has(caractere)) {
        lues.push(caractere as Tuile);
      } else {
        throw new Error(`Caractère inconnu « ${caractere} », rangée ${lig + 1}, colonne ${col + 1}.`);
      }
    }
    return lues;
  });
  return { tuiles, objets, colonnes };
}

export interface MorceauDeNiveau extends Habillage {
  numero: number;
  texte: string;
  /** Place du coin supérieur gauche dans le monde, en tuiles. */
  col: number;
  lig: number;
}

/** Colle les zones dans un seul grand monde. Autour d'elles, tout est mur. */
export function assembler(morceaux: readonly MorceauDeNiveau[], regles: ReglesDuNiveau): Monde {
  const lus = morceaux.map((m) => ({ ...m, ...lireGrille(m.texte) }));
  const colonnes = Math.max(...lus.map((m) => m.col + m.colonnes));
  const lignes = Math.max(...lus.map((m) => m.lig + m.tuiles.length));
  const tuiles = Array.from({ length: lignes }, () => Array<Tuile>(colonnes).fill(TUILES.MUR));
  const objets: Objet[] = [];
  for (const m of lus) {
    m.tuiles.forEach((rangee, lig) => tuiles[m.lig + lig]!.splice(m.col, m.colonnes, ...rangee));
    for (const o of m.objets) {
      const [col, lig] = [o.col + m.col, o.lig + m.lig];
      objets.push({ type: o.type, col, lig, ...piedsEn(col, lig), zone: m.numero });
    }
  }
  const depart = objets.find((o) => o.type === 'depart');
  if (!depart) throw new Error('Il manque le départ (D).');
  return {
    regles,
    colonnes,
    lignes,
    tuiles,
    depart: { x: depart.x, y: depart.y },
    objets,
    zones: lus.map((m) => ({
      numero: m.numero,
      nom: m.nom,
      role: m.role,
      decor: m.decor,
      ...(m.pilier && { pilier: true }),
      col: m.col,
      lig: m.lig,
      colonnes: m.colonnes,
      lignes: m.tuiles.length,
    })),
  };
}

/** Un monde fait d'un seul fichier : décors d'essai et de test. */
export function lireNiveau(texte: string): Monde {
  return assembler([{ numero: 0, nom: 'Essai', role: 'course', decor: 'siphon', texte, col: 0, lig: 0 }], { boss: ['raoul'], rate: { chrono: 'epuration', vies: 'gameover' } });
}

/** Hors du décor : murs à gauche, à droite et en bas. En haut, le ciel est ouvert, mais un mur qui touche le haut continue : on ne passe pas par-dessus. */
export function tuileEn(monde: Monde, col: number, lig: number): Tuile {
  if (col < 0 || col >= monde.colonnes || lig >= monde.lignes) return TUILES.MUR;
  if (lig < 0) return monde.tuiles[0]![col] === TUILES.MUR ? TUILES.MUR : TUILES.VIDE;
  return monde.tuiles[lig]![col]!;
}

export function poserTuile(monde: Monde, col: number, lig: number, tuile: Tuile): void {
  const rangee = [...monde.tuiles[lig]!];
  rangee[col] = tuile;
  const tuiles = [...monde.tuiles];
  tuiles[lig] = rangee;
  monde.tuiles = tuiles;
}

/** Remplace une tuile par une autre, partout, ou seulement dans deux colonnes voisines : `col` et celle de gauche. */
export function remplacerTuiles(monde: Monde, avant: Tuile, apres: Tuile, col?: number): void {
  const ici = (c: number): boolean => col === undefined || c === col || c === col - 1;
  monde.tuiles = monde.tuiles.map((rangee) =>
    rangee.includes(avant) ? rangee.map((t, c) => (t === avant && ici(c) ? apres : t)) : rangee,
  );
}

/** La porte d'entrée d'une zone se ferme derrière Kaka. Celles des autres zones ne bougent pas. */
export function fermerLaPorte(monde: Monde, zone: Zone): void {
  remplacerTuiles(monde, TUILES.PORTE_OUVERTE, TUILES.MUR, zone.col);
}

/** La sortie d'un antre s'ouvre. `droite` : le bord droit de l'antre, en px. */
export function ouvrirLaSortie(monde: Monde, droite: number): void {
  remplacerTuiles(monde, TUILES.SORTIE, TUILES.VIDE, droite / TUILE);
}

/** Cette tuile arrête-t-elle Kaka de tous les côtés, compte tenu de sa taille ? */
export function arrete(tuile: Tuile, categorie: Categorie): boolean {
  switch (tuile) {
    case TUILES.MUR:
    case TUILES.TUYAU:
    case TUILES.SORTIE:
      return true;
    case TUILES.GRILLE:
      return categorie !== 'petit';
    case TUILES.BOUCHON:
      return categorie !== 'gros';
    default:
      return false;
  }
}

/** Plateforme qu'on traverse par en dessous et qui porte par-dessus. */
export function porteSeulement(tuile: Tuile): boolean {
  return tuile === TUILES.PLATEFORME || tuile === TUILES.MARCHE;
}

/** Casse le bouchon touché, et tous les blocs de papier collés à lui. */
export function casserBouchon(monde: Monde, col: number, lig: number): void {
  const aVoir: [number, number][] = [[col, lig]];
  for (let suivant = aVoir.pop(); suivant; suivant = aVoir.pop()) {
    const [c, l] = suivant;
    if (tuileEn(monde, c, l) !== TUILES.BOUCHON) continue;
    poserTuile(monde, c, l, TUILES.VIDE);
    aVoir.push([c - 1, l], [c + 1, l], [c, l - 1], [c, l + 1]);
  }
}

/** Zone qui contient ce point, ou rien. */
export function zoneEn(monde: Monde, { x, y }: Point): Zone | undefined {
  const [col, lig] = [Math.floor(x / TUILE), Math.floor((y - 1) / TUILE)];
  for (const z of monde.zones) {
    if (col >= z.col && col < z.col + z.colonnes && lig >= z.lig && lig < z.lig + z.lignes) return z;
  }
  return undefined;
}

/** Première surface qui arrête une goutte sous ce point, en px. */
export function solSous(monde: Monde, col: number, lig: number): number {
  let l = lig;
  while (!arrete(tuileEn(monde, col, l), 'gros') && !porteSeulement(tuileEn(monde, col, l))) l++;
  return l * TUILE;
}
