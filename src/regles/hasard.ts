// Le hasard à graine : mêmes graines, mêmes tirages, au même instant. Le jeu se rejoue au pixel près.

/** Ce qui tire au sort garde son propre fil de hasard : personne ne dérange le tirage du voisin. */
export interface Fil {
  /** Un entier de 32 bits. Il avance à chaque tirage. */
  alea: number;
}

function melanger(entier: number): number {
  let t = Math.imul(entier ^ (entier >>> 15), 1 | entier);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (t ^ (t >>> 14)) >>> 0;
}

/** Un nombre entre 0 compris et 1 non compris. Le fil avance d'un cran. */
export function tirer(fil: Fil): number {
  fil.alea = (fil.alea + 0x6d2b79f5) >>> 0;
  return melanger(fil.alea) / 2 ** 32;
}

/** Un nombre entre deux bornes. */
export function tirerEntre(fil: Fil, min: number, max: number): number {
  return min + tirer(fil) * (max - min);
}

/** Tire un nom, chacun selon son poids. Les poids n'ont pas besoin de faire 100. */
export function tirerParmi<T extends string>(fil: Fil, poids: Readonly<Record<T, number>>, interdit?: T): T {
  const choix = (Object.entries(poids) as [T, number][]).filter(([nom, p]) => p > 0 && nom !== interdit);
  let reste = tirer(fil) * choix.reduce((somme, [, p]) => somme + p, 0);
  for (const [nom, p] of choix) if ((reste -= p) < 0) return nom;
  return choix.at(-1)![0];
}

/** Le départ d'un fil : la graine de la partie, et un numéro propre à celui qui tire. */
export function semer(graine: number, rang: number): number {
  return melanger((graine ^ Math.imul(rang + 1, 0x9e3779b1)) >>> 0);
}

/** Une graine toute neuve. `source` : un tirage du navigateur, entre 0 et 1. */
export function nouvelleGraine(source: number): number {
  return Math.floor(source * 2 ** 32);
}
