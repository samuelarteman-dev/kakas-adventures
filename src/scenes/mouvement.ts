// Les courbes de mouvement, sans navigateur : les règles et les dessins s'en servent.

/** Avancement de 0 à 1 entre deux moments. */
export const part = (t: number, debut: number, fin: number): number => Math.min(1, Math.max(0, (t - debut) / (fin - debut)));
export const doux = (p: number): number => p * p * (3 - 2 * p);
export const entre = (a: number, b: number, p: number): number => a + (b - a) * p;
