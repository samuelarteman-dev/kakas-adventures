// Dessin de l'étape 2 : des formes simples, tout en gris, sauf ce qu'il faut repérer d'un coup d'œil.
import { CATEGORIES, TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { profondeur, sensDuCourant } from '../regles/eau';
import { goutteDe, type Goutte } from '../regles/ennemis';
import { categorieDe } from '../regles/kaka';
import { tuileEn, TUILES, type Point } from '../regles/monde';
import { feuilleOuverte, secondesRestantes, type Partie } from '../regles/partie';
import { gouttesDeRaoul } from '../regles/raoul';
import { ETIQUETTE_LINGETTE } from '../textes';
import type { Ecran } from './ecran';
import { CONTOUR, COULEURS_KAKA, dessinerCaca, dessinerRaoul, type Pinceau } from './formes';

const FOND = '#C4C4C4';
const TRAME = '#B8B8B8';
const MUR = '#6A6A6A';
const MUR_BORD = '#4C4C4C';
const TUYAU = '#93A0A8';
const PLATEFORME = '#50565A';
const PAPIER = '#FFFFFF';
const PAPIER_PLI = '#D9D2C4';
const BARREAU = '#2C2C2C';
const EAU = '#6B9BD6';
/** Voile léger par-dessus Kaka : on voit qu'il trempe, et sa couleur reste lisible. */
const EAU_DEVANT = 'rgba(38, 118, 214, 0.22)';
const SURFACE = '#D8ECFF';
const MAIS = '#FFB300';
const JAVEL = '#E6FF1F';
const OMBRE = 'rgba(0, 0, 0, 0.8)';
const RAT = '#3D3D42';
const NENUPHAR = '#3E7A4C';
const DRAPEAU_LEVE = '#2E9E58';
const ALERTE = '#DE202E';
/** Temps d'un clignotement de Kaka invincible, en s. */
const CLIGNOTEMENT = 0.08;

/** `camera` est le coin supérieur gauche de la vue, en px du monde. */
export function dessiner(ecran: Ecran, partie: Partie, camera: Point, reglages: Reglages): void {
  const { monde, modele, kaka, temps } = partie;
  const rect: Pinceau = (x, y, l, h, couleur) => ecran.rectangle(x - camera.x, y - camera.y, l, h, couleur);
  const visible = (x: number, y: number): boolean =>
    Math.abs(x - camera.x - VUE_LARGEUR / 2) < VUE_LARGEUR / 2 + 40 && Math.abs(y - camera.y - VUE_HAUTEUR / 2) < VUE_HAUTEUR / 2 + 40;

  ecran.rectangle(0, 0, VUE_LARGEUR, VUE_HAUTEUR, FOND);

  const parTuile = (dessin: (col: number, lig: number, x: number, y: number) => void): void => {
    for (let lig = Math.floor(camera.y / TUILE); lig * TUILE < camera.y + VUE_HAUTEUR; lig++) {
      for (let col = Math.floor(camera.x / TUILE); col * TUILE < camera.x + VUE_LARGEUR; col++) {
        dessin(col, lig, col * TUILE, lig * TUILE);
      }
    }
  };
  parTuile((col, lig, x, y) => {
    // Une trame légère montre les tuiles : on compte les hauteurs d'un coup d'œil.
    rect(x, y, TUILE, 0.5, TRAME);
    rect(x, y, 0.5, TUILE, TRAME);
    dessinerTuile(rect, partie, col, lig, x, y);
  });

  // L'eau, derrière les personnages.
  const dessinerEau = (couleur: string, devant: boolean): void =>
    parTuile((col, lig, x, y) => {
      const tuile = tuileEn(monde, col, lig);
      const eau = profondeur(tuile, reglages);
      if (eau === 0) return;
      const surface = y + TUILE - eau;
      rect(x, surface, TUILE, eau, couleur);
      if (profondeur(tuileEn(monde, col, lig - 1), reglages) === 0) rect(x, surface, TUILE, 1, SURFACE);
      const sens = sensDuCourant(tuile);
      if (sens === 0 || devant) return;
      // Des flèches filent à la vitesse du courant.
      const demi = eau === TUILE ? 3 : 1;
      const avance = (((temps * reglages.courant * sens) % TUILE) + TUILE) % TUILE;
      for (let i = -demi; i <= demi; i++) {
        const pointe = (avance + (demi - Math.abs(i)) * sens + TUILE) % TUILE;
        rect(x + pointe, surface + eau / 2 + i, 2, 1, SURFACE);
      }
    });
  dessinerEau(EAU, false);

  // Les objets du décor.
  modele.objets.forEach((o, i) => {
    if (!visible(o.x, o.y)) return;
    const fait = partie.faits.has(i);
    if (o.type === 'grain' && !fait) {
      rect(o.x - 4, o.y - 13, 8, 10, CONTOUR);
      rect(o.x - 3, o.y - 12, 6, 6, MAIS);
      rect(o.x - 3, o.y - 6, 6, 2, PAPIER);
    } else if (o.type === 'passage') {
      const haut = o.y - 40;
      rect(o.x - 1, haut, 2, 40, CONTOUR);
      rect(o.x + 1, fait ? haut : o.y - 14, 14, 9, fait ? DRAPEAU_LEVE : MUR);
    } else if (o.type === 'source') {
      rect(o.x - 5, o.y - TUILE, 10, 5, CONTOUR);
      rect(o.x - 3, o.y - TUILE, 6, 4, JAVEL);
    } else if (o.type === 'kakette') {
      rect(o.x - 17, o.y - 2, 34, 4, NENUPHAR);
      dessinerCaca(rect, { x: o.x, y: o.y - 2 }, 'gros', reglages, true);
    }
  });

  if (partie.raoul && partie.arene) dessinerRaoul(rect, partie.raoul, partie.arene, temps, reglages);

  for (const rat of partie.rats) {
    if (!rat.vivant || !visible(rat.x, rat.y)) continue;
    const { largeur, hauteur } = reglages.rat;
    const [x, y] = [rat.x - largeur / 2, rat.y - hauteur];
    rect(x, y, largeur, hauteur, CONTOUR);
    rect(x + 1, y + 1, largeur - 2, hauteur - 2, RAT);
    rect(rat.sens > 0 ? x + 11 : x + 2, y + 3, 3, 3, PAPIER);
    rect(rat.sens > 0 ? x - 6 : x + largeur, rat.y - 4, 6, 2, RAT);
  }

  // Une lingette accrochée passe devant Kaka. Les autres flottent derrière, étiquette comprise.
  const dessinerLingettes = (etat: 'flotte' | 'accrochee'): void => {
    const { largeur, hauteur } = reglages.lingette;
    for (const lingette of partie.lingettes) {
      if (lingette.etat !== etat) continue;
      const accrochee = etat === 'accrochee';
      const [x, y] = accrochee ? [kaka.x, kaka.y] : [lingette.x, lingette.y + Math.sin(temps * 3 + lingette.x) * 0.7];
      if (!visible(x, y)) continue;
      const bas = accrochee ? y - 36 : y - 14;
      rect(x - 0.5, bas, 1, y - hauteur - bas, CONTOUR);
      rect(x - 24, bas - 10, 48, 10, CONTOUR);
      rect(x - 23, bas - 9, 46, 8, PAPIER);
      ecran.texte(ETIQUETTE_LINGETTE, x - camera.x, bas - 2.6 - camera.y, 6.4, CONTOUR, 'center');
      rect(x - largeur / 2, y - hauteur, largeur, hauteur, CONTOUR);
      rect(x - largeur / 2 + 1, y - hauteur + 1, largeur - 2, hauteur - 2, PAPIER);
    }
  };
  dessinerLingettes('flotte');

  // Kaka. Il clignote quand il est invincible.
  if (partie.etat !== 'mort' && Math.floor(kaka.invincible / CLIGNOTEMENT) % 2 === 0) {
    if (feuilleOuverte(partie)) {
      const haut = kaka.y - reglages.categories[categorieDe(kaka.taille, reglages)].hauteur;
      rect(kaka.x - 13, haut - 7, 1, 8, CONTOUR);
      rect(kaka.x + 12, haut - 7, 1, 8, CONTOUR);
      rect(kaka.x - 16, haut - 12, 32, 6, CONTOUR);
      rect(kaka.x - 15, haut - 11, 30, 4, PAPIER);
    }
    dessinerCaca(rect, kaka, categorieDe(kaka.taille, reglages), reglages);
  }

  dessinerLingettes('accrochee');
  dessinerEau(EAU_DEVANT, true);

  const gouttes = partie.sources.flatMap((s) => (visible(s.x, s.sol) ? (goutteDe(s, temps, reglages).goutte ?? []) : []));
  if (partie.raoul && partie.arene) gouttes.push(...gouttesDeRaoul(partie.raoul, partie.arene, reglages));
  for (const goutte of gouttes) dessinerGoutte(rect, goutte, reglages);

  dessinerCompteurs(ecran, partie, reglages);
}

function dessinerTuile(rect: Pinceau, partie: Partie, col: number, lig: number, x: number, y: number): void {
  switch (tuileEn(partie.monde, col, lig)) {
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
    case TUILES.SORTIE:
      for (let i = 1; i < TUILE; i += 6) rect(x + i, y, 3, TUILE, BARREAU);
      rect(x, y + 6, TUILE, 3, BARREAU);
      break;
    case TUILES.BOUCHON:
      rect(x, y, TUILE, TUILE, PAPIER_PLI);
      rect(x + 1, y + 1, TUILE - 2, TUILE - 5, PAPIER);
      break;
    case TUILES.PLATEFORME:
    case TUILES.MARCHE:
      rect(x, y, TUILE, 5, CONTOUR);
      rect(x, y + 1, TUILE, 3, PLATEFORME);
      break;
    case TUILES.MARCHE_BASCULEE:
      // La marche pend dans le vide : elle ne porte plus.
      rect(x + 5, y + 2, 5, 13, CONTOUR);
      rect(x + 6, y + 3, 3, 11, PLATEFORME);
      break;
    case TUILES.PORTE_OUVERTE:
      rect(x + 2, y, 3, TUILE, TRAME);
      rect(x + 11, y, 3, TUILE, TRAME);
      break;
  }
}

/** L'ombre d'abord, qui grandit, puis la goutte : pointue en haut, à ne pas confondre avec un grain. */
function dessinerGoutte(rect: Pinceau, { x, y, sol, annonce }: Goutte, reglages: Reglages): void {
  const ombre = 5 + 11 * annonce;
  rect(x - ombre / 2, sol - 2, ombre, 2, OMBRE);
  if (y === undefined) return;
  const { largeur, hauteur } = reglages.goutte;
  const haut = y - hauteur;
  for (const [bord, couleur] of [[1, CONTOUR], [0, JAVEL]] as const) {
    rect(x - 1 - bord, haut - 3 - bord, 2 + 2 * bord, 4 + bord, couleur);
    rect(x - 2 - bord, haut - bord, 4 + 2 * bord, 3 + bord, couleur);
    rect(x - largeur / 2 - bord, haut + 3 - bord, largeur + 2 * bord, hauteur - 3 + 2 * bord, couleur);
  }
}

/** En haut de l'écran : taille de Kaka, grains, temps restant. */
function dessinerCompteurs(ecran: Ecran, partie: Partie, reglages: Reglages): void {
  const { taille } = partie.kaka;
  const [x, y, h] = [8, 8, 7];
  // Barre de taille : pleine à 100, avec un repère à chaque changement de taille.
  const max = reglages.categories.gros.tailleMax;
  ecran.rectangle(x - 1, y - 1, max + 2, h + 2, CONTOUR);
  ecran.rectangle(x, y, taille, h, COULEURS_KAKA[categorieDe(taille, reglages)]);
  for (const categorie of CATEGORIES) {
    const debut = reglages.categories[categorie].tailleMin - 1;
    if (debut > 0) ecran.rectangle(x + debut, y, 1, h, PAPIER);
  }

  const cadre = (gauche: number, largeur: number): void => ecran.rectangle(gauche, 4, largeur, 15, CONTOUR);
  cadre(118, 34);
  ecran.rectangle(122, 7, 6, 9, MAIS);
  ecran.texte(String(partie.grains), 148, 15.5, 11, PAPIER, 'right');

  const secondes = secondesRestantes(partie);
  const urgent = secondes <= reglages.chrono.alerte && !(partie.raoul?.dents === 0);
  cadre(VUE_LARGEUR / 2 - 19, 38);
  if (urgent) ecran.rectangle(VUE_LARGEUR / 2 - 18, 5, 36, 13, ALERTE);
  const lisible = `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;
  ecran.texte(lisible, VUE_LARGEUR / 2, 15.8, 12, PAPIER, 'center');
}
