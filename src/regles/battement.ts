// Le battement : l'horloge du jeu bat la mesure, son coupé ou pas. La musique se cale dessus, jamais l'inverse.
import { PAS, type Reglages } from '../reglages';

/** Marge contre les erreurs d'arrondi : bien moins qu'un pas de calcul. */
const EPS = PAS / 10;

/** Numéro du battement en cours : 0 au départ, 1 après le premier, et ainsi de suite. */
export function numeroDuBattement(temps: number, { battement }: Pick<Reglages, 'battement'>): number {
  return Math.floor((temps + EPS) / battement.duree);
}

/** L'instant du premier battement qui tombe à cet instant ou après, en s. */
export function prochainBattement(temps: number, { battement }: Pick<Reglages, 'battement'>): number {
  return Math.max(0, Math.ceil((temps - EPS) / battement.duree)) * battement.duree;
}

/** Une mesure commence-t-elle à ce pas de calcul ? */
export function debutDeMesure(temps: number, reglages: Pick<Reglages, 'battement'>): boolean {
  const numero = numeroDuBattement(temps, reglages);
  return numero !== numeroDuBattement(temps - PAS, reglages) && numero % reglages.battement.mesure === 0;
}

/** Le drop : le premier à 8 secondes de jeu, puis toutes les 16 secondes. La musique monte, se tait un battement, et tout éclate. En s. */
export const DROP = { premier: 8, tous: 16, montee: 2, silence: 0.5 } as const;

export interface EtatDuDrop {
  /** De 0 à 1 : la tension monte. */
  montee: number;
  /** Le battement muet, juste avant. */
  silence: boolean;
  /** Depuis combien de temps il a eu lieu, en s. L'infini avant le premier. */
  depuis: number;
}
/** Où en est le drop à cet instant de la partie. L'image et la musique lisent la même réponse : elles restent ensemble. `demande` : l'heure d'un drop commandé. */
export function dropEn(temps: number, demande?: number): EtatDuDrop {
  const { premier, tous, montee, silence } = DROP;
  // La page d'essai en veut un tout de suite : il passe devant les autres.
  if (demande !== undefined && temps > demande - montee - silence && temps < demande + 6) {
    const avant = demande - temps;
    return { montee: avant < 0 ? 0 : Math.min(1, Math.max(0, 1 - (avant - silence) / montee)), silence: avant > EPS && avant <= silence + EPS, depuis: avant < EPS ? EPS - avant : Infinity };
  }
  const depuis = temps < premier - EPS ? Infinity : (temps - premier + EPS) % tous;
  const avant = temps < premier - EPS ? premier - temps : tous - depuis;
  return { montee: Math.min(1, Math.max(0, 1 - (avant - silence) / montee)), silence: avant <= silence + EPS, depuis };
}
