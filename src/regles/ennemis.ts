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
  /** Limites de sa promenade : un mur, un bord ou une limite posée dans le décor. */
  min: number;
  max: number;
  vivant: boolean;
  /** Les rats d'un même sol forment une bande : ils marchent en file et tournent ensemble. */
  bande: number;
  /** Une crotte l'a attiré : il ne pense plus qu'à elle, et ne blesse personne. */
  occupe?: boolean;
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
  /** Là où la goutte s'écrase, en px. Une crotte posée dessous la prend avant le sol du décor. */
  sol: number;
  readonly fond: number;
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
  const limites = de(monde.objets, 'limiteRat');
  const demi = reglages.rat.largeur / 2;
  const bandes = new Map<string, number>();
  const rats = de(monde.objets, 'rat').map((o): Rat => {
    const libre = (col: number): boolean => {
      const sol = tuileEn(monde, col, o.lig + 1);
      return (
        !arrete(tuileEn(monde, col, o.lig), 'moyen') &&
        (arrete(sol, 'moyen') || porteSeulement(sol)) &&
        !limites.some((autre) => autre.lig === o.lig && autre.col === col)
      );
    };
    let [debut, fin] = [o.col, o.col];
    while (libre(debut - 1)) debut--;
    while (libre(fin + 1)) fin++;
    const sol = `${o.lig},${debut}`;
    if (!bandes.has(sol)) bandes.set(sol, bandes.size);
    return {
      x: o.x,
      y: o.y,
      sens: -1,
      min: debut * TUILE + demi,
      max: (fin + 1) * TUILE - demi,
      vivant: true,
      bande: bandes.get(sol)!,
    };
  });
  // Chaque bande se met en file : jamais deux rats l'un dans l'autre.
  for (const bande of parBande(rats)) {
    bande.sort((a, b) => a.x - b.x);
    const { min, max } = bande[0]!;
    const longueur = (bande.length - 1) * reglages.rat.file;
    const tete = Math.max(min, Math.min(bande[0]!.x, max - longueur));
    bande.forEach((rat, i) => (rat.x = tete + i * reglages.rat.file));
  }
  return rats;
}

function parBande(rats: readonly Rat[]): Rat[][] {
  const bandes = new Map<number, Rat[]>();
  for (const rat of rats) {
    if (!rat.vivant) continue;
    const bande = bandes.get(rat.bande);
    if (bande) bande.push(rat);
    else bandes.set(rat.bande, [rat]);
  }
  return [...bandes.values()];
}

/** Le museau sur la crotte : ce qui reste entre leurs milieux, en px. */
const MUSEAU = 13;

/**
 * Tous les rats avancent. Le premier de la file qui touche un bord fait tourner toute sa bande.
 * `sentir` : la crotte que ce rat a sentie, s'il y en a une. Toute sa file va la voir. Rend celles où quelqu'un est arrivé.
 */
export function avancerRats<T extends { x: number }>(rats: readonly Rat[], reglages: Reglages, sentir?: (rat: Rat) => T | undefined): T[] {
  const pas = reglages.rat.vitesse * PAS;
  const atteintes: T[] = [];
  for (const bande of parBande(rats)) {
    const { min, max, sens } = bande[0]!;
    let [gauche, droite] = [Infinity, -Infinity];
    for (const { x } of bande) [gauche, droite] = [Math.min(gauche, x), Math.max(droite, x)];
    const attires = sentir ? bande.flatMap((rat) => { const appat = sentir(rat); return appat ? [{ rat, appat }] : []; }) : [];
    for (const rat of bande) if (rat.occupe || attires.length > 0) rat.occupe = attires.length > 0;
    if (attires.length > 0) {
      const { rat: guide, appat } = attires.sort((a, b) => Math.abs(a.appat.x - a.rat.x) - Math.abs(b.appat.x - b.rat.x))[0]!;
      const cote = appat.x < guide.x ? -1 : 1;
      const chemin = Math.max(0, Math.min(pas, Math.abs(appat.x - guide.x) - MUSEAU, cote < 0 ? gauche - min : max - droite));
      for (const rat of bande) {
        rat.x += cote * chemin;
        rat.sens = appat.x < rat.x ? -1 : 1;
      }
      if (chemin < 1e-6) atteintes.push(appat);
      continue;
    }
    // Pas la place de faire un pas : il attend, sans trembler sur place.
    if (droite - gauche + pas > max - min) continue;
    const reste = sens < 0 ? gauche - min : max - droite;
    const avance = sens * Math.min(pas, reste);
    const suivant = reste <= pas ? (-sens as -1 | 1) : sens;
    for (const rat of bande) {
      rat.x += avance;
      rat.sens = suivant;
    }
  }
  return atteintes;
}

export function boiteRat(rat: Rat, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.rat;
  return { gauche: rat.x - largeur / 2, droite: rat.x + largeur / 2, haut: rat.y - hauteur, bas: rat.y };
}

/** Ce qui blesse, chez un rat : un peu moins que ce qu'on voit. Frôler n'est pas toucher. */
export function corpsRat(rat: Rat, reglages: Reglages): Boite {
  const { gauche, droite, haut, bas } = boiteRat(rat, reglages);
  const { indulgence } = reglages.rat;
  return { gauche: gauche + indulgence, droite: droite - indulgence, haut: haut + indulgence, bas };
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
    fond: solSous(monde, o.col, o.lig),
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

/** Un jet qui part d'un mur et traverse jusqu'au mur d'en face. Même cadence et même annonce qu'une goutte. */
export interface Jet {
  /** Sortie du jet et mur d'en face, en px. Une crotte sur son chemin l'arrête avant le mur du décor. */
  x: number;
  mur: number;
  readonly fond: number;
  y: number;
  decalage: number;
  touchee: number;
}

export function creerJets(monde: Monde, reglages: Reglages): Jet[] {
  return monde.objets.flatMap((o) => {
    if (o.type !== 'jetDroite' && o.type !== 'jetGauche') return [];
    const sens = o.type === 'jetDroite' ? 1 : -1;
    let col = o.col;
    while (!arrete(tuileEn(monde, col + sens, o.lig), 'gros')) col += sens;
    const mur = (col + (sens > 0 ? 1 : 0)) * TUILE;
    return [{
      x: (o.col + (sens > 0 ? 0 : 1)) * TUILE,
      mur,
      fond: mur,
      y: o.y - TUILE / 2,
      // Les jets d'une même cheminée se suivent de bas en haut, à un rythme régulier.
      decalage: ((o.lig % 3) * reglages.goutte.periode) / 3,
      touchee: -1,
    }];
  });
}

/** Le jet de cette buse à cet instant, et son numéro. Sans `x`, il n'y a encore que l'ombre. */
export function jetDe(jet: Jet, temps: number, reglages: Reglages): { numero: number; annonce: number; x?: number } {
  const { periode, annonce, vitesse } = reglages.goutte;
  const t = temps + jet.decalage;
  const numero = Math.floor(t / periode);
  if (numero === jet.touchee) return { numero, annonce: 0 };
  const age = t - numero * periode;
  if (age < annonce) return { numero, annonce: age / annonce };
  const sens = Math.sign(jet.mur - jet.x);
  const x = jet.x + sens * (age - annonce) * vitesse;
  return sens * (jet.mur - x) > 0 ? { numero, annonce: 1, x } : { numero, annonce: 0 };
}

export function boiteJet(jet: Jet, x: number, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.goutte;
  return { gauche: x - hauteur / 2, droite: x + hauteur / 2, haut: jet.y - largeur / 2, bas: jet.y + largeur / 2 };
}

export function boiteGoutte(x: number, y: number, reglages: Reglages): Boite {
  const { largeur, hauteur } = reglages.goutte;
  return { gauche: x - largeur / 2, droite: x + largeur / 2, haut: y - hauteur, bas: y };
}
