// DJ ZONZON, tête d'affiche. Elle plane, au sens propre. Trois sauts sur le casque, et seulement quand elle pique.
import { PAS, TUILE, type ParCoup, type Reglages } from '../reglages';
import { debutDeMesure } from './battement';
import { tombeSur, type Boite } from './ennemis';
import { tirer, type Fil } from './hasard';
import { rebondir, type Kaka } from './kaka';
import { ouvrirLaSortie, poserTuile, TUILES, type Monde, type Point, type Zone } from './monde';
import type { Salle } from './odile';
import type { Projectile } from './projectiles';

export type PhaseZonzon =
  | 'absente' // Kaka n'est pas encore entré
  | 'entree' // elle se présente
  | 'mixe' // sous le plafond, hors d'atteinte, elle lance ce qui lui tombe sous la patte
  | 'previent' // elle file d'un côté, ses yeux s'allument
  | 'pique' // elle descend
  | 'rase' // elle traverse la salle au ras du sol
  | 'freine' // de l'autre côté, le casque encore à portée
  | 'remonte' // ratée : elle recommence
  | 'touchee' // invincible
  | 'pleure' // elle entend enfin le concert
  | 'partie'; // la grille d'aération est ouverte

export type EvenementZonzon = 'zonzonCombat' | 'zonzonPrevient' | 'zonzonPique' | 'diode' | 'enceinteEnPanne' | 'zonzonVaincue' | 'sortieOuverte';

export interface Zonzon extends Fil {
  phase: PhaseZonzon;
  /** Temps restant dans cette phase, en s. */
  reste: number;
  /** Milieu du corps, en px, et hauteur du dos au-dessus du sol. */
  x: number;
  dos: number;
  /** Sens de sa traversée. */
  sens: -1 | 1;
  /** Diodes encore allumées sur son casque : sa barre de vie. */
  diodes: number;
  /** D'où elle part quand elle change de place. */
  depuis: { x: number; dos: number };
  /** L'enceinte tombée en panne : à gauche, à droite, ou aucune. */
  panne: -1 | 0 | 1;
}

/** Hauteur de vol, dos sous le plafond, en px au-dessus du sol. */
const vol = (salle: Salle): number => salle.sol - salle.plafond - 8;
const bord = (salle: Salle, cote: -1 | 1, { zonzon: z }: Reglages): number => (cote < 0 ? salle.gauche + z.largeur / 2 + 2 : salle.droite - z.largeur / 2 - 2);
const pourCeCoup = (z: Zonzon, valeurs: ParCoup): number => valeurs[Math.min(2, Math.max(0, 3 - z.diodes)) as 0 | 1 | 2];

export function creerZonzon(salle: Salle, reglages: Reglages, alea: number): Zonzon {
  const x = salle.droite - reglages.zonzon.largeur;
  return { phase: 'absente', reste: 0, x, dos: vol(salle), sens: -1, diodes: 3, depuis: { x, dos: vol(salle) }, panne: 0, alea };
}

/** Le combat commence, ou recommence après une mort. Les diodes éteintes le restent, l'enceinte en panne aussi. */
export function commencerZonzon(z: Zonzon, salle: Salle, monde: Monde, zone: Zone, reglages: Reglages): void {
  Object.assign(z, { ...creerZonzon(salle, reglages, z.alea), diodes: z.diodes, panne: z.panne });
  if (z.panne) eteindreEnceinte(z.panne, monde, zone);
  entrer(z, 'entree', reglages.zonzon.entree);
}

function entrer(z: Zonzon, phase: PhaseZonzon, reste = Infinity): void {
  Object.assign(z, { phase, reste, depuis: { x: z.x, dos: z.dos } });
}

/** Une enceinte en panne disparaît : ses plateformes s'en vont avec elle. */
function eteindreEnceinte(cote: -1 | 1, monde: Monde, zone: Zone): void {
  const milieu = zone.col + zone.colonnes / 2;
  for (let lig = zone.lig; lig < zone.lig + zone.lignes; lig++) {
    for (let col = zone.col; col < zone.col + zone.colonnes; col++) {
      if (monde.tuiles[lig]![col] === TUILES.PLATEFORME && Math.sign(col + 0.5 - milieu) === cote) poserTuile(monde, col, lig, TUILES.VIDE);
    }
  }
}

/** Le dessus de son casque. On ne peut lui sauter dessus que quand elle pique ou qu'elle freine. */
export function casque(z: Zonzon, salle: Salle, { zonzon: r }: Reglages): Boite | undefined {
  if (z.phase !== 'pique' && z.phase !== 'rase' && z.phase !== 'freine') return undefined;
  const haut = salle.sol - z.dos;
  return { gauche: z.x - r.largeurDos / 2, droite: z.x + r.largeurDos / 2, haut, bas: Math.min(salle.sol, haut + r.hauteur) };
}

/** Ce qui blesse quand elle pique : un peu moins que ce qu'on voit. */
export function corpsDeZonzon(z: Zonzon, salle: Salle, reglages: Reglages): Boite | undefined {
  const dessus = z.phase === 'freine' ? undefined : casque(z, salle, reglages);
  const { indulgence } = reglages.zonzon;
  return dessus && { gauche: dessus.gauche + indulgence, droite: dessus.droite - indulgence, haut: dessus.haut + indulgence, bas: dessus.bas };
}

/** Au troisième coup, un nuage vert flotte au milieu de la salle. */
export function nuageDeZonzon(z: Zonzon, salle: Salle, { zonzon: r }: Reglages): Point | undefined {
  if (z.diodes !== 1 || z.phase === 'absente' || z.phase === 'entree') return undefined;
  return { x: (salle.gauche + salle.droite) / 2, y: salle.sol - r.nuage };
}

/** Avance DJ ZONZON d'un pas. Ce qu'elle lance rejoint `lances`. */
export function avancerZonzon(
  z: Zonzon,
  salle: Salle,
  zone: Zone,
  monde: Monde,
  kaka: Kaka,
  boite: Boite,
  piedsAvant: number,
  temps: number,
  reglages: Reglages,
  blesser: (perte: number) => boolean,
  lances: Projectile[],
): EvenementZonzon[] {
  const r = reglages.zonzon;
  const evenements: EvenementZonzon[] = [];
  const [milieu, haut] = [(salle.gauche + salle.droite) / 2, vol(salle)];
  z.reste -= PAS;
  const fini = z.reste <= 1e-6;
  /** Elle danse sous le plafond, en rythme. */
  const flotter = (cible = milieu + r.balade * Math.sin((temps / r.tour) * Math.PI * 2)): void => {
    z.x += Math.max(-220 * PAS, Math.min(220 * PAS, cible - z.x));
    z.dos += (haut + 4 * Math.sin((temps / reglages.battement.duree) * Math.PI) - z.dos) * 0.12;
  };

  switch (z.phase) {
    case 'entree':
      // Le temps de sa réplique, elle danse sur place.
      flotter(z.depuis.x);
      if (!fini) break;
      entrer(z, 'mixe', pourCeCoup(z, r.mixe));
      evenements.push('zonzonCombat');
      break;
    case 'mixe':
      flotter();
      if (debutDeMesure(temps, reglages)) {
        const sorte = tirer(z) < 0.5 ? 'pq' : 'emballage';
        lances.push({ sorte, de: 0, x: z.x, haut: salle.sol - z.dos + r.hauteur, sol: salle.sol, depart: temps });
      }
      if (!fini) break;
      // Elle part du côté où Kaka n'est pas : il la voit venir de loin.
      z.sens = kaka.x > milieu ? 1 : -1;
      entrer(z, 'previent', pourCeCoup(z, r.previent));
      evenements.push('zonzonPrevient');
      break;
    case 'previent': {
      const part = Math.min(1, 1 - z.reste / pourCeCoup(z, r.previent));
      z.x = z.depuis.x + (bord(salle, z.sens > 0 ? -1 : 1, reglages) - z.depuis.x) * part * part * (3 - 2 * part);
      if (!fini) break;
      entrer(z, 'pique', r.descente);
      evenements.push('zonzonPique');
      break;
    }
    case 'pique':
      z.dos = z.depuis.dos + (r.dos - z.depuis.dos) * Math.min(1, 1 - z.reste / r.descente);
      if (!fini) break;
      z.dos = r.dos;
      entrer(z, 'rase');
      break;
    case 'rase': {
      const but = bord(salle, z.sens, reglages);
      z.x += z.sens * pourCeCoup(z, r.vitesse) * PAS;
      if (z.sens * (but - z.x) > 0) break;
      z.x = but;
      entrer(z, 'freine', r.freine);
      break;
    }
    case 'freine':
      if (fini) entrer(z, 'remonte', r.remonte);
      break;
    case 'remonte':
    case 'touchee': {
      const part = Math.min(1, ((z.phase === 'remonte' ? r.remonte : r.touchee) - z.reste) / r.remonte);
      z.dos = z.depuis.dos + (haut - z.depuis.dos) * part;
      if (fini) entrer(z, 'mixe', pourCeCoup(z, r.mixe));
      break;
    }
    case 'pleure':
      z.dos = Math.min(haut, z.dos + 30 * PAS);
      if (!fini) break;
      entrer(z, 'partie');
      ouvrirLaSortie(monde, salle.droite);
      evenements.push('sortieOuverte');
      break;
    case 'partie':
      z.dos += 60 * PAS;
      break;
  }

  const dessus = casque(z, salle, reglages);
  if (dessus && tombeSur(kaka, boite, dessus, piedsAvant, 5)) {
    z.diodes--;
    kaka.y = dessus.haut;
    rebondir(kaka, r.rebond);
    evenements.push('diode');
    if (z.diodes === 2) {
      // L'enceinte la plus loin de Kaka : elle ne se dérobe pas sous ses pieds.
      z.panne = kaka.x > milieu ? -1 : 1;
      eteindreEnceinte(z.panne, monde, zone);
      evenements.push('enceinteEnPanne');
    }
    if (z.diodes > 0) entrer(z, 'touchee', r.touchee);
    else {
      entrer(z, 'pleure', r.pleure);
      evenements.push('zonzonVaincue');
    }
    return evenements;
  }
  const corps = corpsDeZonzon(z, salle, reglages);
  if (corps && boite.gauche < corps.droite && corps.gauche < boite.droite && boite.haut < corps.bas && corps.haut < boite.bas) blesser(r.perte);
  return evenements;
}

/** Largeur d'une enceinte, en px : pour l'affichage. */
export const LARGEUR_ENCEINTE = 3 * TUILE;
