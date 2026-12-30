// Les objets et les machines de la station : aspirobot, débouche-toilettes, désinfectant, bulle d'eau, ODILE.
import { dessinerGoutte } from './bestiaire';
import { Calque, couleur } from './calque';

const ENCRE = '#17121C';

/** Robot aspirateur, 22 × 14 : tout rond, un œil lumineux, deux brosses qui tournent. */
export function dessinerAspirobot(pas: number): Calque {
  const c = new Calque(22, 14);
  c.ovale(10.5, 8, 9.5, 4, '#6E7686').ovale(10.5, 7, 9.5, 4, '#AEB7C4').ovale(10.5, 5.8, 8.6, 3.2, '#E4E9EF').ovale(9, 4.6, 5, 1.4, '#FFFFFF');
  c.rect(2, 8, 17, 1, '#5FC8E0').ovale(8, 4, 2.6, 1.2, '#8E97A6').rect(7, 3, 2, 1, '#C9D2DC');
  // L'œil, à l'avant.
  c.rect(14, 5, 5, 4, '#1B2230').rect(15, 6, 3, 2, '#58F0C0').point(17, 6, '#E8FFF6');
  c.rect(3 + pas, 11, 4, 1, '#3A404C').rect(14 - pas, 11, 4, 1, '#3A404C').point(pas ? 1 : 2, 11, '#D8A93A').point(pas ? 20 : 19, 11, '#D8A93A');
  return c.contour(ENCRE);
}

export const VUES_RENVERSE = 12;
/** Le même, sur le dos : on voit son ventre, ses roues et son œil passer. `vue` : où il en est de son tour. */
export function dessinerRenverse(vue: number, oeil: 'allumé' | 'pâle' | 'éteint'): Calque {
  const c = new Calque(24, 15);
  const a = (vue / VUES_RENVERSE) * Math.PI * 2;
  // Il repose sur son capot bombé.
  c.ovale(11.5, 9, 9.5, 4, '#AEB7C4').ovale(11.5, 10, 7, 3, '#E4E9EF').ovale(11.5, 7, 9.5, 3.4, '#5E6675').ovale(11.5, 6.6, 8.4, 2.7, '#7C8595');
  c.ovale(11.5, 6.6, 2.4, 1, '#3A404C');
  for (const roue of [0, Math.PI]) c.rect(11 + Math.cos(a + roue + 0.8) * 6 - 1, 5 + Math.sin(a + roue + 0.8) * 1.6, 3, 2, '#2A303A').point(11 + Math.cos(a + roue + 0.8) * 6, 5 + Math.sin(a + roue + 0.8) * 1.6, '#C9D2DC');
  if (Math.sin(a) > -0.25) {
    const x = 11 + Math.cos(a) * 8;
    c.rect(x - 2, 8, 4, 3, '#1B2230');
    if (oeil !== 'éteint') c.rect(x - 1, 9, 2, 1, oeil === 'allumé' ? '#58F0C0' : '#2E7A66');
  }
  return c.contour(ENCRE);
}

/** Débouche-toilettes planté par sa ventouse, 24 × 42. Le manche s'allume au passage de Kaka. */
export function dessinerDebouche(allume: boolean): Calque {
  const [ombre, bois, clair] = allume ? ['#E08A10', '#FFC61A', '#FFF3A8'] : ['#6B4E30', '#8A6A44', '#B08E62'];
  const c = new Calque(24, 42);
  c.rect(10, 1, 4, 30, bois!).rect(11, 1, 1, 30, clair!).rect(13, 2, 1, 29, ombre!).ovale(12, 1.5, 2.6, 1.4, clair!);
  // Des bagues, comme sur une balise.
  for (const y of [9, 17, 25]) c.rect(10, y, 4, 2, allume ? '#FFFFFF' : ombre!);
  for (let i = 0; i < 9; i++) {
    const demi = 3 + Math.round(6 * Math.sqrt(i / 8));
    c.rect(12 - demi, 31 + i, 2 * demi, 1, i < 2 ? '#F06A5A' : i < 6 ? '#D23E34' : '#B02A26').rect(12 - demi + 1, 31 + i, 2, 1, '#FF9A88');
  }
  return c.rect(3, 40, 18, 1, '#7E1A1A').contour(ENCRE);
}

/** Les gouttes de désinfectant ont la forme des gouttes de javel, en bleu vert. */
export function dessinerDesinfectant(): Calque {
  const modele = dessinerGoutte();
  const c = new Calque(modele.l, modele.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) if (modele.lire(x, y)) c.point(x, y, y > 8 ? '#0C9AAE' : y > 6 ? '#22C6D4' : '#5AF0F0');
  return c.point(2, 6, '#FFFFFF').point(2, 7, '#FFFFFF').contour('#0A4A58');
}

/** Une boule d'eau qui flotte. Derrière Kaka, sa matière ; devant, un voile : on le voit au travers. */
export function dessinerBulleDEau(rayon: number, devant: boolean): Calque {
  const c = new Calque(2 * rayon + 3, 2 * rayon + 3);
  const m = rayon + 1;
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const [nx, ny] = [(x - m) / rayon, (y - m) / rayon];
      const d = Math.hypot(nx, ny);
      if (d > 1 + 0.4 / rayon) continue;
      const bord = d > 1 - 1.2 / rayon;
      if (devant) c.point(x, y, bord ? '#F4FDFF' : couleur(ny > 0.3 ? '#2E86D8' : '#7CC6F2', d > 0.82 ? 0.42 : 0.2));
      else {
        // Plus sombre en bas, un croissant clair remonté du fond : c'est rond.
        const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 - 0.4;
        const ton = ny * 0.9 + d * 0.5 + trame * 0.35;
        const reflet = d > 0.72 && d < 0.88 && ny > 0.25 && nx > -0.2;
        c.point(x, y, reflet ? '#A8E4FF' : ton > 0.75 ? '#2A72C4' : ton > 0.25 ? '#3E9BDC' : '#6CBEEE');
      }
    }
  }
  if (devant) c.ovale(m - rayon * 0.42, m - rayon * 0.5, rayon * 0.2, rayon * 0.12, '#FFFFFF').rect(m - rayon * 0.68, m - rayon * 0.26, 2, 3, '#FFFFFF').rect(m + rayon * 0.5, m + rayon * 0.55, 2, 1, '#E8FAFF');
  return c;
}

export type MineOdile = 'polie' | 'touchée' | 'éteinte';
export const TETE = { l: 66, h: 30 } as const;
/** La tête d'ODILE, sans son bouton ni son suceur : coque blanche, hublot noir, pupitre des trois voyants. */
export function dessinerTeteOdile(mine: MineOdile): Calque {
  const c = new Calque(TETE.l, TETE.h);
  const [coque, ombre, clair, bande] = mine === 'touchée' ? ['#FFFFFF', '#E8F0F6', '#FFFFFF', '#FFD0C8'] : mine === 'éteinte' ? ['#B4C2CC', '#8C9CA8', '#CBD6DE', '#6E828E'] : ['#EDF4F8', '#BFD0DA', '#FFFFFF', '#6FC3DE'];
  // Une coque aux épaules rondes : elle a été pensée pour rassurer.
  c.rect(5, 1, 56, 28, coque!).rect(3, 3, 60, 26, coque!).rect(1, 7, 64, 21, coque!);
  c.rect(5, 1, 56, 1, clair!).rect(3, 3, 2, 2, clair!).rect(1, 7, 1, 20, clair!).rect(1, 26, 64, 3, ombre!).rect(63, 7, 2, 20, ombre!);
  c.rect(1, 22, 64, 2, bande!);
  // Ses ouïes, de chaque côté.
  for (const x of [5, 53]) for (let i = 0; i < 4; i++) c.rect(x, 8 + i * 3, 8, 1, ombre!).rect(x, 9 + i * 3, 8, 1, clair!);
  // Le hublot de son œil.
  c.ovale(33, 11, 15, 8, '#5E7C8E').ovale(33, 11, 14, 7, '#141C26').ovale(33, 10, 13, 5.4, '#1E2A38');
  // Le pupitre des voyants, sous l'œil.
  c.rect(20, 20, 26, 8, '#5E7C8E').rect(21, 21, 24, 6, '#26323C');
  return c.contour(ENCRE);
}

/** Un voyant de sa barre de vie, 5 × 4. */
export const dessinerVoyant = (vert: boolean): Calque =>
  new Calque(5, 4).rect(0, 0, 5, 4, vert ? '#1E9A4C' : '#3A2A30').rect(0, 0, 4, 3, vert ? '#3AF07A' : '#54363E').rect(1, 0, 2, 1, vert ? '#D8FFE4' : '#7A4A54');
