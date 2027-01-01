// Les quartiers : une zone longue change de visage en route. C'est du décor : ni la carte ni les règles ne les connaissent.
// Le mur du fond, la matière des blocs, les plateformes, le liseré de Kaka et la musique suivent le quartier.
import { TUILE } from '../reglages';
import { zoneEn, type Monde, type NomDecor, type Point, type Zone } from '../regles/monde';

export type NomQuartier =
  | 'siphon' | 'colonne' | 'quais' | 'villeDesRats' | 'marche' | 'champignons' | 'jouets' | 'file' | 'club' | 'riviere'
  | 'cabine' | 'conduit' | 'paillasses' | 'quarantaine' | 'cantine' | 'semis' | 'jungle' | 'compost' | 'salleOdile' | 'cargo';

/** Autour de Kaka : une lumière ambre quand le fond est sombre, un trait brun très foncé quand il est clair. */
export type Lisere = 'ambre' | 'brun';

export interface Quartier {
  cle: NomQuartier;
  /** Le joueur le lit dans la pause, et sur le bouton qui reprend une partie. */
  nom: string;
  /** En colonnes, depuis le début de la zone. `fin` n'en fait pas partie. */
  debut: number;
  fin: number;
  lisere: Lisere;
}

const entier = (cle: NomQuartier, nom: string, fin: number, lisere: Lisere): readonly Quartier[] => [{ cle, nom, debut: 0, fin, lisere }];

export const QUARTIERS: Partial<Record<NomDecor, readonly Quartier[]>> = {
  siphon: entier('siphon', 'Le siphon', 48, 'brun'),
  colonne: entier('colonne', 'La colonne', 24, 'ambre'),
  grandEgout: [
    { cle: 'quais', nom: 'Les quais', debut: 0, fin: 86, lisere: 'ambre' },
    { cle: 'villeDesRats', nom: 'La ville des rats', debut: 86, fin: 172, lisere: 'ambre' },
    { cle: 'marche', nom: 'Le marché', debut: 172, fin: 259, lisere: 'ambre' },
  ],
  vieuxReseau: [
    { cle: 'champignons', nom: 'Les Champignons-Élysées', debut: 0, fin: 80, lisere: 'ambre' },
    { cle: 'jouets', nom: 'Les jouets perdus', debut: 80, fin: 160, lisere: 'ambre' },
    { cle: 'file', nom: 'La file de Chez Raoul', debut: 160, fin: 243, lisere: 'ambre' },
  ],
  antre: entier('club', 'Le club', 24, 'ambre'),
  riviere: entier('riviere', 'La rivière', 10, 'brun'),
  cabine: entier('cabine', 'La cabine', 40, 'ambre'),
  conduit: entier('conduit', 'Le conduit', 70, 'ambre'),
  labo: [
    { cle: 'paillasses', nom: 'Les paillasses', debut: 0, fin: 70, lisere: 'ambre' },
    { cle: 'quarantaine', nom: 'La quarantaine', debut: 70, fin: 140, lisere: 'ambre' },
    { cle: 'cantine', nom: 'La cantine', debut: 140, fin: 214, lisere: 'ambre' },
  ],
  serre: [
    { cle: 'semis', nom: 'Les semis', debut: 0, fin: 75, lisere: 'ambre' },
    { cle: 'jungle', nom: 'La jungle', debut: 75, fin: 150, lisere: 'ambre' },
    { cle: 'compost', nom: 'Le compost', debut: 150, fin: 220, lisere: 'ambre' },
  ],
  salleOdile: entier('salleOdile', 'Chez ODILE', 24, 'brun'),
  cargo: entier('cargo', 'Le cargo', 10, 'ambre'),
};

/** Là où le grand moment se voit : tout le parcours, mais ni les combats, ni l'arrivée. */
export const GRAND_MOMENT: ReadonlySet<NomDecor> = new Set<NomDecor>(['siphon', 'colonne', 'grandEgout', 'vieuxReseau', 'cabine', 'conduit', 'labo', 'serre']);

/** Dans la colonne, un voisin tous les dix blocs : le haut du premier étage croisé, et l'écart entre deux, en px depuis le haut de la zone. */
export const VOISINS_DE_LA_COLONNE = { premier: 78, ecart: 10 * TUILE, combien: 5 } as const;
/** Devant quel voisin passe Kaka ? Rien s'il n'est devant personne. */
export function voisinEn(zone: Zone | undefined, { y }: Pick<Point, 'y'>): number | undefined {
  if (zone?.decor !== 'colonne') return undefined;
  const { premier, ecart, combien } = VOISINS_DE_LA_COLONNE;
  const n = Math.floor((y - zone.lig * TUILE - premier) / ecart);
  return n >= 0 && n < combien ? n : undefined;
}

/** Le quartier de ce point du monde, en px. Rien au festival : lui, il a ses zones. */
export function quartierEn(zone: Zone | undefined, { x }: Pick<Point, 'x'>): Quartier | undefined {
  const liste = zone && QUARTIERS[zone.decor];
  if (!liste) return undefined;
  const col = Math.floor(x / TUILE) - zone.col;
  return liste.find((q) => col < q.fin) ?? liste.at(-1);
}

/** Le nom de cet endroit, pour le joueur : son quartier, ou sa zone au festival. `sinon` : un autre point, si celui-ci est hors de la carte. */
export function lieuEn(monde: Monde, point: Point, sinon?: Point): string | undefined {
  const zone = zoneEn(monde, point);
  if (!zone) return sinon && lieuEn(monde, sinon);
  return quartierEn(zone, point)?.nom ?? zone.nom;
}
