// Une partie : Kaka dans son monde, l'eau qui le ronge, la mort et le retour.
import { PAS, type Reglages } from '../reglages';
import { contactEau, pertePar } from './eau';
import { avancerKaka, categorieDe, creerKaka, type Commandes, type EvenementKaka, type Kaka } from './kaka';
import { copierMonde, type Monde, type Point } from './monde';

export type Evenement = EvenementKaka | 'passageMoyen' | 'passagePetit' | 'mortEau' | 'retour';

export interface Partie {
  /** Le décor tel qu'il est écrit dans le fichier, jamais modifié. */
  modele: Monde;
  monde: Monde;
  kaka: Kaka;
  /** Dernier point de passage, et la taille de Kaka à son premier passage. */
  passage: { position: Point; taille: number };
  etat: 'jeu' | 'mort';
  attenteRetour: number;
  /** Temps de jeu écoulé, en s. */
  temps: number;
}

export function creerPartie(modele: Monde, reglages: Reglages): Partie {
  return {
    modele,
    monde: copierMonde(modele),
    kaka: creerKaka(modele.depart, reglages.tailleDepart),
    passage: { position: modele.depart, taille: reglages.tailleDepart },
    etat: 'jeu',
    attenteRetour: 0,
    temps: 0,
  };
}

/** Avance la partie d'un pas de 1/60 s et raconte ce qui vient de se passer. */
export function avancerPartie(partie: Partie, commandes: Commandes, reglages: Reglages): Evenement[] {
  partie.temps += PAS;

  if (partie.etat === 'mort') {
    partie.attenteRetour -= PAS;
    if (partie.attenteRetour > 0) return [];
    const taille = Math.max(partie.passage.taille, reglages.tailleMinRetour);
    partie.monde = copierMonde(partie.modele);
    partie.kaka = creerKaka(partie.passage.position, taille);
    // Un bouton gardé appuyé pendant la mort ne fait pas sauter Kaka au retour.
    partie.kaka.sautTenu = commandes.saut;
    partie.etat = 'jeu';
    return ['retour'];
  }

  const { kaka, monde } = partie;
  const evenements: Evenement[] = avancerKaka(kaka, monde, commandes, reglages);

  const avant = categorieDe(kaka.taille, reglages);
  kaka.taille -= pertePar(contactEau(kaka, monde, reglages), reglages) * PAS;
  if (kaka.taille <= 1e-6) {
    kaka.taille = 0;
    partie.etat = 'mort';
    partie.attenteRetour = reglages.dureeMort;
    evenements.push('mortEau');
    return evenements;
  }
  const apres = categorieDe(kaka.taille, reglages);
  if (apres !== avant) evenements.push(apres === 'moyen' ? 'passageMoyen' : 'passagePetit');
  return evenements;
}
