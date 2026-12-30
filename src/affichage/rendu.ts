// Dessin de l'étape 1 : des formes simples, tout en gris, sauf Kaka, l'eau et le papier.
import { CATEGORIES, TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Categorie, type Reglages } from '../reglages';
import { categorieDe } from '../regles/kaka';
import { tuileEn, TUILES, type Point } from '../regles/monde';
import type { Partie } from '../regles/partie';
import type { Ecran } from './ecran';

export const COULEURS_KAKA: Record<Categorie, string> = {
  gros: '#8A4B20',
  moyen: '#F08A24',
  petit: '#FFE14D',
};
const CONTOUR = '#1E1E1E';
const FOND = '#C4C4C4';
const TRAME = '#B8B8B8';
const MUR = '#6A6A6A';
const MUR_BORD = '#4C4C4C';
const TUYAU = '#93A0A8';
const PAPIER = '#FFFFFF';
const PAPIER_PLI = '#D9D2C4';
const BARREAU = '#2C2C2C';
const EAU = '#6B9BD6';
/** Voile léger par-dessus Kaka : on voit qu'il trempe, et sa couleur reste lisible. */
const EAU_DEVANT = 'rgba(38, 118, 214, 0.22)';
const SURFACE = '#D8ECFF';

/** `position` est celle de Kaka entre deux calculs, pour un mouvement fluide. */
export function dessiner(ecran: Ecran, partie: Partie, position: Point, reglages: Reglages): void {
  const { monde, kaka } = partie;
  const limiteX = Math.max(0, monde.colonnes * TUILE - VUE_LARGEUR);
  const cameraX = Math.min(Math.max(position.x - VUE_LARGEUR / 2, 0), limiteX);
  const cameraY = monde.lignes * TUILE - VUE_HAUTEUR;
  const rect = (x: number, y: number, l: number, h: number, couleur: string): void =>
    ecran.rectangle(x - cameraX, y - cameraY, l, h, couleur);

  ecran.rectangle(0, 0, VUE_LARGEUR, VUE_HAUTEUR, FOND);

  const col1 = Math.floor(cameraX / TUILE);
  const col2 = Math.floor((cameraX + VUE_LARGEUR) / TUILE);
  const parTuile = (dessin: (col: number, lig: number, x: number, y: number) => void): void => {
    for (let lig = 0; lig < monde.lignes; lig++) {
      for (let col = col1; col <= col2; col++) dessin(col, lig, col * TUILE, lig * TUILE);
    }
  };

  parTuile((col, lig, x, y) => {
    // Une trame légère montre les tuiles : on compte les hauteurs d'un coup d'œil.
    rect(x, y, TUILE, 0.5, TRAME);
    rect(x, y, 0.5, TUILE, TRAME);
    switch (tuileEn(monde, col, lig)) {
      case TUILES.MUR:
        rect(x, y, TUILE, TUILE, MUR);
        rect(x, y, TUILE, 0.5, MUR_BORD);
        rect(x, y, 0.5, TUILE, MUR_BORD);
        break;
      case TUILES.TUYAU:
        rect(x, y, TUILE, TUILE, TUYAU);
        rect(x, y, TUILE, 2, MUR_BORD);
        rect(x, y + TUILE - 2, TUILE, 2, MUR_BORD);
        break;
      case TUILES.GRILLE:
        for (let i = 1; i < TUILE; i += 5) rect(x + i, y, 2, TUILE, BARREAU);
        break;
      case TUILES.BOUCHON:
        rect(x, y, TUILE, TUILE, PAPIER_PLI);
        rect(x + 1, y + 1, TUILE - 2, TUILE - 5, PAPIER);
        break;
    }
  });

  const dessinerEau = (couleur: string): void =>
    parTuile((col, lig, x, y) => {
      const tuile = tuileEn(monde, col, lig);
      if (tuile !== TUILES.EAU && tuile !== TUILES.FLAQUE) return;
      const profondeur = tuile === TUILES.EAU ? TUILE : reglages.profondeurFlaque;
      const surface = y + TUILE - profondeur;
      rect(x, surface, TUILE, profondeur, couleur);
      if (tuileEn(monde, col, lig - 1) !== TUILES.EAU) rect(x, surface, TUILE, 1, SURFACE);
    });
  dessinerEau(EAU);

  if (partie.etat === 'jeu') {
    const categorie = categorieDe(kaka.taille, reglages);
    const { largeur, hauteur } = reglages.categories[categorie];
    const [x, y] = [position.x - largeur / 2, position.y - hauteur];
    rect(x, y, largeur, hauteur, CONTOUR);
    rect(x + 1, y + 1, largeur - 2, hauteur - 2, COULEURS_KAKA[categorie]);
  }

  dessinerEau(EAU_DEVANT);
  dessinerJauge(ecran, kaka.taille, reglages);
}

/** Barre de taille : pleine à 100, avec un repère à chaque changement de taille. */
function dessinerJauge(ecran: Ecran, taille: number, reglages: Reglages): void {
  const [x, y, h] = [8, 8, 7];
  const max = reglages.categories.gros.tailleMax;
  ecran.rectangle(x - 1, y - 1, max + 2, h + 2, CONTOUR);
  ecran.rectangle(x, y, taille, h, COULEURS_KAKA[categorieDe(taille, reglages)]);
  for (const categorie of CATEGORIES) {
    const debut = reglages.categories[categorie].tailleMin - 1;
    if (debut > 0) ecran.rectangle(x + debut, y, 1, h, PAPIER);
  }
}
