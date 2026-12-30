// Petits robots et décors pour les tests.
import texteEssai from '../src/niveau/essai.txt?raw';
import { REGLAGES_ORIGINE, TUILE, type Categorie } from '../src/reglages';
import { avancerKaka, creerKaka, type Commandes, type Kaka } from '../src/regles/kaka';
import { copierMonde, lireNiveau, type Monde } from '../src/regles/monde';

export const R = REGLAGES_ORIGINE;
export const RIEN: Commandes = { gauche: false, droite: false, saut: false };
export const DROITE: Commandes = { ...RIEN, droite: true };
export const SAUT: Commandes = { ...RIEN, saut: true };
export const DROITE_SAUT: Commandes = { ...RIEN, droite: true, saut: true };

export const TAILLES: Record<Categorie, number> = { gros: 100, moyen: 66, petit: 33 };
export const essai = (): Monde => lireNiveau(texteEssai);

/** Pose Kaka au sol, milieu de la colonne `col`, pieds sur la rangée `lig`. */
export function kakaEn(categorie: Categorie, col: number, lig: number): Kaka {
  return creerKaka({ x: (col + 0.5) * TUILE, y: lig * TUILE }, TAILLES[categorie]);
}

/**
 * Kaka fonce à droite. Le robot essaie tous les moments de saut possibles, puis
 * recommence à sauter à chaque atterrissage. Réussi si un seul essai atteint le but.
 */
export function arriveADroite(
  monde: Monde,
  categorie: Categorie,
  depart: { col: number; lig: number },
  but: (kaka: Kaka) => boolean,
  options: { sauter?: boolean; dureeMax?: number } = {},
): boolean {
  const { sauter = true, dureeMax = 240 } = options;
  for (let premierSaut = 0; premierSaut < (sauter ? 90 : 1); premierSaut++) {
    const terrain = copierMonde(monde);
    const kaka = kakaEn(categorie, depart.col, depart.lig);
    for (let pas = 0; pas < dureeMax; pas++) {
      const tenir = sauter && pas >= premierSaut && !(kaka.auSol && kaka.sautTenu);
      avancerKaka(kaka, terrain, tenir ? DROITE_SAUT : DROITE, R);
      if (but(kaka)) return true;
    }
  }
  return false;
}
