// Pour la page d'essai : commencer directement dans un quartier, sans marcher deux cents blocs.
import type { Quartier } from '../niveau/quartiers';
import { TUILE, type Reglages } from '../reglages';
import { creerKaka } from '../regles/kaka';
import { tuileEn, type Monde, type Zone } from '../regles/monde';
import { commencerZone, type Partie } from '../regles/partie';

/** Un bout de sol où se poser : un bloc plein, deux cases d'air au-dessus, et pareil juste à côté. */
function solFerme(monde: Monde, zone: Zone, col: number): number | undefined {
  for (let lig = zone.lig + 3; lig < zone.lig + zone.lignes; lig++) {
    if (tuileEn(monde, col, lig) === '.') continue;
    const libre = [col, col + 1].every((c) => tuileEn(monde, c, lig) === '#' && tuileEn(monde, c, lig - 1) === '.' && tuileEn(monde, c, lig - 2) === '.');
    return libre ? lig : undefined;
  }
  return undefined;
}

export function commencerQuartier(modele: Monde, reglages: Reglages, zone: Zone, { debut, fin }: Quartier, taille: number, graine?: number): Partie {
  const partie = commencerZone(modele, reglages, zone.numero, taille, graine);
  // Le premier quartier d'une zone commence là où commence la zone.
  for (let col = zone.col + debut + 3; debut && col < zone.col + fin - 1; col++) {
    const lig = solFerme(partie.monde, zone, col);
    if (lig === undefined) continue;
    const position = { x: (col + 1) * TUILE, y: lig * TUILE };
    partie.kaka = creerKaka(position, taille);
    partie.passage = { position, taille };
    break;
  }
  return partie;
}
