// La montée : Kaka grimpe, et un liquide monte derrière lui. Il ronge comme une eau profonde, il ne tue pas d'un coup.
import { TUILE, type Reglages } from '../reglages';
import type { Contact } from './eau';
import type { Kaka } from './kaka';
import { milieuDuCorps } from './station';
import { TUILES, tuileEn, type Monde, type Zone } from './monde';

/** Là où le liquide commence, et là où il s'arrête, en px. */
export interface Fosse {
  fond: number;
  bord: number;
}

const fosses = new WeakMap<Zone, Fosse>();

/** Lit la fosse dans le décor : son fond est le sol de l'entrée, son bord reste quelques tuiles sous la sortie. */
export function lireFosse(modele: Monde, zone: Zone, reglages: Reglages): Fosse {
  let fosse = fosses.get(zone);
  if (!fosse) {
    const [gauche, droite] = [zone.col, zone.col + zone.colonnes - 1];
    const sol = (col: number): number => {
      let lig = zone.lig + zone.lignes - 1;
      while (lig > zone.lig && tuileEn(modele, col, lig) === TUILES.MUR) lig--;
      return (lig + 1) * TUILE;
    };
    fosses.set(zone, (fosse = { fond: sol(gauche), bord: sol(droite) }));
  }
  return { fond: fosse.fond, bord: fosse.bord + reglages.montee.marge * TUILE };
}

/** La surface du liquide `age` secondes après l'arrivée de Kaka, en px. */
export function surfaceDuLiquide(fosse: Fosse, age: number, { montee }: Reglages): number {
  return Math.max(fosse.bord, fosse.fond - Math.max(0, age - montee.delai) * montee.vitesse);
}

/** Même règle que l'eau : les pieds dedans, ou le milieu du corps dessous. */
export function contactLiquide(kaka: Kaka, surface: number, reglages: Reglages): Contact {
  return { niveau: milieuDuCorps(kaka, reglages).y > surface ? 'corps' : kaka.y > surface ? 'pieds' : 'aucun', sens: 0 };
}
