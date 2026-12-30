// Petits rats, lingettes et gouttes de javel.
import { PAS, TUILE, type Reglages } from '../reglages';
import { profondeur } from './eau';
import { categorieDe, type Kaka } from './kaka';
import { arrete, porteSeulement, solSous, tuileEn, type Monde, type Objet } from './monde';

export interface Rat {
  /** Milieu du corps et dessous des pattes, en px. */
  x: number;
  y: number;
  sens: -1 | 1;
  /** Limites de sa promenade : un mur, un bord, un autre rat ou une limite posée dans le décor. */
  min: number;
  max: number;
  vivant: boolean;
}

export interface Lingette {
  x: number;
  y: number;
  etat: 'flotte' | 'accrochee' | 'partie';
  /** Temps restant et appuis restants avant qu'elle lâche Kaka. */
  reste: number;
  appuis: number;
}

export interface Source {
  x: number;
  haut: number;
  /** Là où la goutte s'écrase, en px. */
  sol: number;
  decalage: number;
  /** Numéro de la goutte déjà écrasée sur Kaka, pour qu'elle ne le touche qu'une fois. */
  touchee: number;
}

/** Une goutte annoncée ou en train de tomber. Sans `y`, il n'y a encore que l'ombre. */
export interface Goutte {
  x: number;
  y?: number;
  sol: number;
  /** Avancement de l'ombre, de 0 à 1. */
  annonce: number;
}

export interface Boite {
  gauche: number;
  droite: number;
  haut: number;
  bas: number;
}

export function boiteKaka(kaka: Kaka, reglages: Reglages): Boite {
  const c = reglages.categories[categorieDe(kaka.taille, reglages)];
  return { gauche: kaka.x - c.largeur / 2, droite: kaka.x + c.largeur / 2, haut: kaka.y - c.hauteur, bas: kaka.y };
}

export function seTouchent(a: Boite, b: Boite): boolean {
  return a.gauche < b.droite && b.gauche < a.droite && a.haut < b.bas && b.haut < a.bas;
}

const de = (objets: readonly Objet[], type: Objet['type']): Objet[] => objets.filter((o) => o.type === type);

export function creerRats(monde: Monde, reglages: Reglages): Rat[] {
  const obstacles = [...de(monde.objets, 'rat'), ...de(monde.objets, 'limiteRat')];
  return de(monde.objets, 'rat').map((o) => {
    const libre = (col: number): boolean => {
      const sol = tuileEn(monde, col, o.lig + 1);
      return (
        !arrete(tuileEn(monde, col, o.lig), 'moyen') &&
        (arrete(sol, 'moyen') || porteSeulement(sol)) &&
        !obstacles.some((autre) => autre.lig === o.lig && autre.col === col)
      );
    };
    let [debut, fin] = [o.col, o.col];
    while (libre(debut - 1)) debut--;
    while (libre(fin + 1)) fin++;
    const demi = reglages.rat.largeur / 2;
    return {
      x: o.x,
      y: o.y,
      sens: -1,
      min: debut * TUILE + demi,
      max: (fin + 1) * TUILE - demi,
      vivant: true,
    };
  });
}

export function avancerRat(rat: Rat, reglages: Reglages): void {
  rat.x += rat.sens * reglages.rat.vitesse * PAS;
  if (rat.x <= rat.min) [rat.x, rat.sens] = [rat.min, 1];
  else if (rat.x >= rat.max) [rat.x, rat.sens] = [rat.max, -1];
}

export function boiteRat(rat: Rat, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.rat;
  return { gauche: rat.x - largeur / 2, droite: rat.x + largeur / 2, haut: rat.y - hauteur, bas: rat.y };
}

/** Kaka tombe-t-il sur ce dessus de tête ? `avant` est la hauteur de ses pieds au pas précédent. */
export function tombeSur(kaka: Kaka, boite: Boite, tete: Boite, avant: number, marge: number): boolean {
  return (
    kaka.vy > 0 &&
    avant <= tete.haut + marge &&
    kaka.y >= tete.haut - marge &&
    boite.gauche < tete.droite &&
    tete.gauche < boite.droite
  );
}

export function creerLingettes(monde: Monde, reglages: Reglages): Lingette[] {
  return de(monde.objets, 'lingette').map((o) => ({
    x: o.x,
    y: o.y - profondeur(tuileEn(monde, o.col, o.lig), reglages) + 2,
    etat: 'flotte',
    reste: reglages.lingette.duree,
    appuis: reglages.lingette.appuis,
  }));
}

export function boiteLingette(lingette: Lingette, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.lingette;
  return {
    gauche: lingette.x - largeur / 2,
    droite: lingette.x + largeur / 2,
    haut: lingette.y - hauteur,
    bas: lingette.y,
  };
}

export function creerSources(monde: Monde, reglages: Reglages): Source[] {
  return de(monde.objets, 'source').map((o) => ({
    x: o.x,
    haut: o.lig * TUILE,
    sol: solSous(monde, o.col, o.lig),
    // Trois rythmes décalés, selon la colonne : les voisines ne tombent pas ensemble.
    decalage: ((o.col % 3) * reglages.goutte.periode) / 3,
    touchee: -1,
  }));
}

/** Position d'une goutte lâchée après son annonce, `age` secondes après le début de l'ombre. */
export function goutteA(x: number, haut: number, sol: number, age: number, reglages: Reglages): Goutte | undefined {
  if (age < 0) return undefined;
  const annonce = Math.min(1, age / reglages.goutte.annonce);
  if (annonce < 1) return { x, sol, annonce };
  const y = haut + (age - reglages.goutte.annonce) * reglages.goutte.vitesse;
  return y < sol ? { x, y, sol, annonce } : undefined;
}

/** La goutte de cette source à cet instant, et son numéro. */
export function goutteDe(source: Source, temps: number, reglages: Reglages): { numero: number; goutte?: Goutte | undefined } {
  const t = temps + source.decalage;
  const numero = Math.floor(t / reglages.goutte.periode);
  if (numero === source.touchee) return { numero };
  const age = t - numero * reglages.goutte.periode;
  return { numero, goutte: goutteA(source.x, source.haut, source.sol, age, reglages) };
}

export function boiteGoutte(x: number, y: number, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.goutte;
  return { gauche: x - largeur / 2, droite: x + largeur / 2, haut: y - hauteur, bas: y };
}
