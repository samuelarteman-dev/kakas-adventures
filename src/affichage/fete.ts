// L'humeur de la fête, à chaque image : où en est la mesure, le drop, et ce que la foule pense de Kaka.
// Tout vient de l'heure de la partie : l'image et la musique ne se quittent jamais.
import { PAS, type Reglages } from '../reglages';
import { dropEn } from '../regles/battement';

export interface Fete {
  /** L'heure qui fait danser tout le monde, en s. */
  temps: number;
  /** Numéro du battement, et part déjà passée, de 0 à 1. */
  battement: number;
  phase: number;
  mesure: number;
  phaseDeMesure: number;
  /** La tension monte (0 à 1), puis un battement de silence, puis le drop. `drop` : temps écoulé depuis, en s. */
  montee: number;
  silence: boolean;
  drop: number;
  /** Depuis quand la foule crie de joie, et depuis quand elle a fait « ohhh », en s. */
  joie: number;
  frisson: number;
  /** Il reste moins de 30 secondes : elle scande. */
  scande: boolean;
}

export function feteA(temps: number, { battement: b }: Pick<Reglages, 'battement'>, reaction: Partial<Pick<Fete, 'joie' | 'frisson' | 'scande'>> = {}, demande?: number): Fete {
  const battements = (temps + PAS / 10) / b.duree;
  const battement = Math.floor(battements);
  const { montee, silence, depuis } = dropEn(temps, demande);
  return {
    temps, battement, phase: battements - battement, mesure: Math.floor(battement / b.mesure), phaseDeMesure: (battements / b.mesure) % 1,
    montee, silence, drop: depuis, joie: Infinity, frisson: Infinity, scande: false, ...reaction,
  };
}

/** De combien les plateformes sautent au drop, en px : 4 d'un coup, puis elles se calment. C'est une image : rien ne bouge dans les règles. */
export function rebondDuDrop({ drop }: Pick<Fete, 'drop'>): number {
  return drop > 0.6 ? 0 : -4 * Math.exp(-drop * 5) * Math.abs(Math.cos((drop / 0.3) * Math.PI));
}

/** La foule saute-t-elle, et de combien, en px ? */
export function sautDeFoule({ drop, joie, phase, montee, silence }: Fete, force = 12): number {
  if (silence) return 0;
  const elan = drop < 4 ? 1 : joie < 1.2 ? 0.9 : 0.2 + montee * 0.5;
  return -Math.sin(phase * Math.PI) * force * elan;
}

const lire = (h: string): readonly [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
/** Une couleur entre deux autres. */
export function meler(a: string, b: string, part: number): string {
  const [x, y] = [lire(a), lire(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * part)).join(',')})`;
}
/** La lumière du moment : une couleur par mesure, et un passage tout en douceur de l'une à l'autre. */
export function lumiereDe(teintes: readonly string[], { mesure, phaseDeMesure }: Pick<Fete, 'mesure' | 'phaseDeMesure'>): string {
  const n = teintes.length;
  const p = Math.min(1, phaseDeMesure * 1.6);
  return meler(teintes[(mesure + n - 1) % n]!, teintes[mesure % n]!, p * p * (3 - 2 * p));
}
