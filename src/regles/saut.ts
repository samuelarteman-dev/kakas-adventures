// Mesure un saut avec la vraie physique du jeu, et calcule la vitesse de départ voulue.
import { PAS, REGLAGES_ORIGINE, TUILE, type Categorie, type Reglages } from '../reglages';
import { avancerKaka, creerKaka } from './kaka';
import { lireNiveau } from './monde';

const PLAINE = lireNiveau(
  [...Array<string>(20).fill('.'.repeat(80)), '.D' + '.'.repeat(78), '#'.repeat(80)].join('\n'),
);

export interface MesureSaut {
  hauteur: number;
  longueur: number;
}

/** Kaka prend son élan sur un sol plat, saute bouton tenu, et on mesure. */
export function mesurerSaut(categorie: Categorie, reglages: Reglages): MesureSaut {
  const kaka = creerKaka(PLAINE.depart, reglages.categories[categorie].tailleMax);
  const elan = Math.ceil(reglages.tempsElan / PAS) + 2;
  for (let i = 0; i < elan; i++) {
    avancerKaka(kaka, PLAINE, { gauche: false, droite: true, saut: false }, reglages);
  }
  const depart = { x: kaka.x, y: kaka.y };
  let plusHaut = kaka.y;
  do {
    avancerKaka(kaka, PLAINE, { gauche: false, droite: true, saut: true }, reglages);
    plusHaut = Math.min(plusHaut, kaka.y);
  } while (!kaka.auSol && kaka.x < 79 * TUILE);
  return { hauteur: depart.y - plusHaut, longueur: kaka.x - depart.x };
}

/** Vitesse de départ qui donne cette hauteur de saut, à 60 calculs par seconde. */
export function vitessePourHauteur(hauteur: number, graviteMontee: number): number {
  const demiPas = (graviteMontee * PAS) / 2;
  return demiPas + Math.sqrt(demiPas ** 2 + 2 * graviteMontee * hauteur);
}

/** Hauteur de saut d'origine, arrondie au px : 40, 56 et 72 dans les égouts, 66, 92 et 118 dans la station. */
export function hauteurOrigine(categorie: Categorie, origine: Reglages = REGLAGES_ORIGINE): number {
  return Math.round(mesurerSaut(categorie, origine).hauteur);
}
