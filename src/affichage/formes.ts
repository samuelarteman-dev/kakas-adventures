// Kaka, Kakette et Raoul en formes simples. Les vrais dessins arrivent à l'étape 3.
import type { Categorie, Reglages } from '../reglages';
import type { Point } from '../regles/monde';
import type { Arene, Raoul } from '../regles/raoul';

export type Pinceau = (x: number, y: number, largeur: number, hauteur: number, couleur: string) => void;

export const COULEURS_KAKA: Record<Categorie, string> = {
  gros: '#8A4B20',
  moyen: '#F08A24',
  petit: '#FFE14D',
};
export const CONTOUR = '#1E1E1E';
const NOEUD = '#DE202E';

/** Kaka et Kakette : la même forme, au nœud près. `pieds` est le milieu du dessous du corps. */
export function dessinerCaca(rect: Pinceau, pieds: Point, categorie: Categorie, reglages: Reglages, noeud = false): void {
  const { largeur, hauteur } = reglages.categories[categorie];
  const [x, y] = [pieds.x - largeur / 2, pieds.y - hauteur];
  rect(x, y, largeur, hauteur, CONTOUR);
  rect(x + 1, y + 1, largeur - 2, hauteur - 2, COULEURS_KAKA[categorie]);
  if (!noeud) return;
  rect(pieds.x - 5, y - 3, 4, 5, NOEUD);
  rect(pieds.x + 1, y - 3, 4, 5, NOEUD);
  rect(pieds.x - 1, y - 2, 2, 3, NOEUD);
}

const PELAGE = '#5E6660';
const PELAGE_SOMBRE = '#474E49';
const DENT = '#FFFFFF';
const OEIL = '#F4F4E8';
const OEIL_ROUGE = '#FF2A1A';

/** Raoul : un bloc aux dimensions exactes de ce qui blesse, une tête, deux yeux, ses dents. */
export function dessinerRaoul(rect: Pinceau, raoul: Raoul, arene: Arene, temps: number, reglages: Reglages): void {
  const { largeur, hauteur, hauteurCharge, teteLargeur, teteHauteur, releve, vacille } = reglages.raoul;
  const { phase, x, dents } = raoul;
  if (phase === 'absent') return;
  const { sol } = arene;
  const battre = (rythme: number): number => (Math.floor(temps * rythme) % 2 === 0 ? 1 : -1);

  const corps = (gauche: number, haut: number, l: number, h: number): void => {
    rect(gauche, haut, l, h, CONTOUR);
    rect(gauche + 1, haut + 1, l - 2, h - 2, PELAGE);
  };
  /** La tête regarde vers `sens`. Un œil plus gros que l'autre, et une dent par saut encore à faire. */
  const tete = (gauche: number, haut: number, l: number, h: number, sens: number, oeil: string): void => {
    rect(gauche, haut, l, h, CONTOUR);
    rect(gauche + 1, haut + 1, l - 2, h - 2, PELAGE_SOMBRE);
    const place = (part: number, taille: number): number => gauche + (sens > 0 ? part * l : (1 - part) * l) - taille / 2;
    rect(place(0.72, 9), haut + 5, 9, 9, oeil);
    rect(place(0.36, 5), haut + 7, 5, 5, oeil);
    rect(place(0.76, 3), haut + 8, 3, 3, CONTOUR);
    rect(place(0.38, 2), haut + 9, 2, 2, CONTOUR);
    for (let i = 0; i < dents; i++) {
      rect(place(0.8 - i * 0.22, 7), haut + h - 9, 7, 9, CONTOUR);
      rect(place(0.8 - i * 0.22, 5), haut + h - 9, 5, 8, DENT);
    }
  };
  const debout = (gauche: number, h: number, sens: number, oeil: string): void => {
    corps(gauche, sol - h, largeur, h);
    rect(sens > 0 ? gauche - 14 : gauche + largeur, sol - 9, 14, 5, PELAGE_SOMBRE); // la queue
    tete(sens > 0 ? gauche + largeur - 44 : gauche, sol - h, 44, Math.min(h - 8, 40), sens, oeil);
  };

  switch (phase) {
    case 'entree':
      debout(x, hauteur, raoul.sens, OEIL);
      break;
    case 'avertissement': {
      // Il gratte le sol, ses yeux rougissent.
      debout(x + battre(16) * 0.75, hauteur, raoul.sens, OEIL_ROUGE);
      const patte = raoul.sens > 0 ? x + largeur - 16 : x + 2;
      rect(patte + battre(8) * 5, sol - 5, 14, 5, CONTOUR);
      break;
    }
    case 'charge':
      debout(x, hauteurCharge, raoul.sens, OEIL_ROUGE);
      break;
    case 'percute':
      debout(x + battre(20), hauteurCharge, -raoul.sens, OEIL_ROUGE);
      break;
    case 'sonne': {
      // Affalé. Sa tête repose côté centre, et des étoiles tournent au-dessus.
      const aDroite = x + largeur / 2 > (arene.gauche + arene.droite) / 2;
      const gaucheTete = aDroite ? x : x + largeur - teteLargeur;
      corps(aDroite ? x + 26 : x, sol - 36, largeur - 26, 36);
      tete(gaucheTete, sol - teteHauteur, teteLargeur, teteHauteur, aDroite ? -1 : 1, '#8D948F');
      for (let i = 0; i < 3; i++) {
        const angle = temps * 5 + (i * Math.PI * 2) / 3;
        rect(gaucheTete + teteLargeur / 2 + Math.cos(angle) * 16 - 1.5, sol - teteHauteur - 9 + Math.sin(angle) * 3, 3, 3, '#FFE14D');
      }
      break;
    }
    case 'releve': {
      // Invincible : il clignote le temps de se relever.
      if (Math.floor(temps * 12) % 2 === 0) break;
      const monte = Math.min(1, Math.max(0, 1 - raoul.reste / releve) * 1.6);
      debout(x, 36 + (hauteur - 36) * monte, raoul.sens, OEIL);
      break;
    }
    case 'vacille': {
      // Il tangue, puis part en arrière sur la grille de sortie.
      const chute = Math.max(0, 1 - raoul.reste / (vacille * 0.45));
      debout(x + battre(7) * 2 * (1 - chute) + chute * 18, hauteur - (hauteur - 20) * chute, -1, '#8D948F');
      break;
    }
    case 'vaincu':
      corps(x + 18, sol - 14, largeur, 14);
      rect(x + 34, sol - 22, 8, 9, PELAGE_SOMBRE);
      rect(x + 78, sol - 22, 8, 9, PELAGE_SOMBRE);
      break;
  }
}
