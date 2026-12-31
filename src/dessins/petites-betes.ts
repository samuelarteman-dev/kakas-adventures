// Les autres habitants des décors : poissons, araignées, chauves-souris, jouets qui tournent la tête quand on passe.
import { Calque } from './calque';
import type { Humeur, Regard } from './rats';

const E = '#14101C';
export type Bete = 'poisson rouge' | 'araignée' | 'chauve-souris' | 'grenouille' | 'escargot' | 'pigeon' | 'ours borgne' | 'poupée' | 'petit soldat' | 'libellule' | 'chouette' | 'yeux' | 'Raoul' | 'lucioles' | 'chat';

/** Un œil : le blanc, et la pupille qui suit Kaka. */
const oeil = (c: Calque, x: number, y: number, r: number, regard: Regard, humeur: Humeur, iris = E, blanc = '#F4F2EA'): void => {
  if (humeur === 'bravo') return void c.trait(x - r, y + 1, x, y - 1, iris).trait(x, y - 1, x + r, y + 1, iris);
  const g = humeur === 'peur' ? 0.8 : 0;
  c.ovale(x, y, r + g, r + g, blanc).ovale(x + regard * r * 0.45, y, Math.max(0.6, r * 0.5), Math.max(0.6, r * 0.5), iris);
};

/** (l, h) selon la bête. Ses pieds sont au milieu du bas. `vue` : 0 ou 1. */
export function dessinerBete(qui: Bete, vue: number, regard: Regard, humeur: Humeur = 'calme'): Calque {
  const v = vue % 2;
  const s = regard || 1;
  switch (qui) {
    case 'poisson rouge': {
      // Il a survécu. Son bocal aussi.
      const c = new Calque(34, 34).ovale(16.5, 19, 15, 13, '#A8C4D0').ovale(16.5, 20, 13.4, 11, '#C8DCE4').rect(7, 3, 20, 6, '#A8C4D0').rect(6, 2, 22, 2, '#F0F8FA').rect(5, 13, 2, 9, '#F0F8FA');
      const [x, y] = [16 + s * 1, 18 + v * 2];
      c.ovale(x, y, 6, 4.4, '#C86A5A').forme([[x - s * 5, y], [x - s * 11, y - 5 + v], [x - s * 11, y + 4 - v]], '#D88A74').ovale(x + s, y + 1.4, 4, 2, '#E8A890').forme([[x - 2, y - 4], [x + 3, y - 4], [x, y - 7]], '#D88A74');
      oeil(c, x + s * 3, y - 1, 1.6, regard, humeur);
      return c.rect(9, 28, 15, 2, '#98A8A0').ovale(26, 24, 1, 1, '#F0F8FA').ovale(24, 13 - v * 2, 1, 1, '#F0F8FA').contour('#6E8898');
    }
    case 'araignée': {
      const c = new Calque(24, 40 + v * 4);
      const y = 30 + v * 4;
      c.rect(11, 0, 1, y - 5, '#8A98B4').ovale(11.5, y, 5.4, 5, '#2A2A40').ovale(10, y - 2, 2, 1.6, '#5A5A78');
      for (const p of [-1, 1]) for (let i = 0; i < 4; i++) c.trait(11.5 + p * 4, y - 2 + i, 11.5 + p * (9 + (i % 2)), y - 6 + i * 4 + (humeur === 'bravo' ? -5 : v), '#2A2A40');
      for (const p of [-1, 1]) oeil(c, 11.5 + p * 2.2 + regard, y + 1, 1.7, regard, humeur);
      return c;
    }
    case 'chauve-souris': {
      const c = new Calque(40, 26);
      const a = v ? -5 : 3;
      for (const p of [-1, 1]) c.forme([[19.5 + p * 4, 9], [19.5 + p * 12, 7 + a], [19.5 + p * 19, 12 + a], [19.5 + p * 14, 14 + a * 0.5], [19.5 + p * 9, 18 + a * 0.4], [19.5 + p * 4, 16]], '#4A3A66').trait(19.5 + p * 4, 10, 19.5 + p * 18, 12 + a, '#7A6A9A');
      c.ovale(19.5, 12, 5, 6, '#5E4E7E').forme([[15, 8], [16, 1], [19, 6]], '#5E4E7E').forme([[24, 8], [23, 1], [20, 6]], '#5E4E7E');
      for (const p of [-1, 1]) oeil(c, 19.5 + p * 2.2, 10, 1.5, regard, humeur);
      return c.rect(18, 14, 1, 2, '#F0ECF4').rect(21, 14, 1, 2, '#F0ECF4').contour(E);
    }
    case 'grenouille': {
      const c = new Calque(30, 24).ovale(14.5, 16, 10, 6.6, '#5E8A6A').ovale(14.5, 18, 7, 4.4, '#A0BE9A').ovale(5, 20, 4.4, 2.6, '#4E765A').ovale(24, 20, 4.4, 2.6, '#4E765A').ovale(9.5, 8, 4, 4, '#5E8A6A').ovale(19.5, 8, 4, 4, '#5E8A6A');
      for (const x of [9.5, 19.5]) oeil(c, x, 7.4, 2.4, regard, humeur);
      c.rect(9 + regard, 13, 11, 1, '#2E4A3A');
      if (v) c.ovale(14.5, 19, 5, 3.4, '#C8DABE');
      return c.contour(E);
    }
    case 'escargot': {
      const c = new Calque(30, 24).rect(5, 19, 21, 4, '#B0A0AC');
      const x = 14.5 - s * 2;
      for (let a = 0; a < 15; a += 0.05) c.rect(x + Math.cos(a) * (1 + a * 0.55), 12 + Math.sin(a) * (1 + a * 0.55), 2, 2, Math.floor(a * 3) % 6 ? '#8A6A8A' : '#B894B4');
      c.trait(14.5 + s * 9, 19, 14.5 + s * 10, 10 - v, '#B0A0AC', 2).trait(14.5 + s * 11, 19, 14.5 + s * 13, 11 - v, '#B0A0AC', 1);
      oeil(c, 14.5 + s * 10, 9 - v, 1.8, regard, humeur);
      oeil(c, 14.5 + s * 13, 10 - v, 1.4, regard, humeur);
      return c.contour(E);
    }
    case 'pigeon': {
      const c = new Calque(28, 26).ovale(13.5, 15, 8, 6, '#7E8AA0').ovale(13.5 - s * 3, 14, 5, 4, '#5E6A80').ovale(13.5 + s * 6, 7 + v, 4, 4, '#6E7E9A').rect(13.5 + s * 6 - 2, 11, 5, 2, '#7A9A94').rect(s > 0 ? 23 : 2, 7 + v, 3, 2, '#D8B8A8').rect(10, 21, 1, 4, '#C88A8A').rect(16, 21, 1, 4, '#C88A8A');
      c.trait(13.5 - s * 7, 14, 13.5 - s * 12, 17, '#5E6A80', 3);
      oeil(c, 13.5 + s * 7, 6 + v, 1.5, regard, humeur);
      return c.contour(E);
    }
    case 'ours borgne': {
      // Un œil est resté dans une autre maison.
      const c = new Calque(40, 48).ovale(19.5, 34, 11, 11, '#8A7490').ovale(19.5, 36, 7, 7, '#B09AB4').ovale(8, 33, 4, 7, '#7A647F').ovale(31, 33 - v, 4, 7, '#7A647F').ovale(11, 44, 5.4, 3.6, '#7A647F').ovale(28, 44, 5.4, 3.6, '#7A647F').ovale(11, 44, 2.6, 1.8, '#B09AB4').ovale(28, 44, 2.6, 1.8, '#B09AB4');
      const x = 19.5 + regard * 1.5;
      c.ovale(x - 9, 7, 4.4, 4.4, '#8A7490').ovale(x + 9, 7, 4.4, 4.4, '#8A7490').ovale(x - 9, 7, 2.2, 2.2, '#B09AB4').ovale(x + 9, 7, 2.2, 2.2, '#B09AB4').ovale(x, 14, 11, 9.6, '#8A7490').ovale(x + regard * 3, 18, 5, 4, '#C4B0C6').ovale(x + regard * 3.4, 16, 2, 1.4, E);
      oeil(c, x - 4 + regard * 2, 12, 2.4, regard, humeur);
      c.trait(x + 2 + regard * 2, 10, x + 6 + regard * 2, 14, E).trait(x + 6 + regard * 2, 10, x + 2 + regard * 2, 14, E).trait(x + 5, 15, x + 7, 21, '#D8D0E0');
      if (humeur === 'peur') c.ovale(x + regard * 3, 20.4, 1.4, 1.4, E);
      else c.rect(x + regard * 3 - 2, 20, 5, 1, E);
      return c.forme([[14, 24], [25, 24], [19.5, 27]], '#A05A74').contour(E);
    }
    case 'poupée': {
      const c = new Calque(34, 48).forme([[11, 24], [23, 24], [29, 41], [5, 41]], '#8E5A84').rect(10, 41, 4, 5, '#D8BCB4').rect(20, 41, 4, 5, '#D8BCB4').rect(9, 45, 6, 2, E).rect(19, 45, 6, 2, E).trait(11, 26, 4, 34, '#D8BCB4', 2).trait(23, 26, 29, humeur === 'bravo' ? 18 : 34, '#D8BCB4', 2).rect(6, 37, 22, 1, '#D8C0DC').rect(5, 39, 24, 1, '#D8C0DC');
      const x = 16.5 + regard;
      c.ovale(x, 13, 10, 10, '#6A5A9A').rect(x - 10, 13, 4, 12, '#6A5A9A').rect(x + 7, 13, 4, 12, '#6A5A9A').ovale(x + regard, 15, 7.4, 7.6, '#E0C8C0').rect(x - 7, 8, 14, 3, '#6A5A9A');
      for (const p of [-1, 1]) oeil(c, x + p * 3.4 + regard * 1.6, 15, 2.2, regard, humeur, '#4A6A8A'), c.ovale(x + p * 5 + regard, 18.4, 1.4, 1, '#D8969C');
      c.rect(x - 1 + regard * 1.6, 20, 3, 1, '#A04A5E').trait(x - 7, 13, x - 4, 10, '#A89AAC');
      return c.forme([[x - 4, 3], [x + 4, 3], [x, 5]], '#C87A94').contour(E);
    }
    case 'petit soldat': {
      const c = new Calque(24, 44).rect(6, 1, 11, 10, '#24202E').rect(6, 9, 11, 1, '#A8A0B0').ovale(11.5, 14, 4.6, 4.4, '#D8BCB4').rect(6, 19, 11, 14, '#8E4056').rect(6, 19, 11, 1, '#C0808E').trait(7, 20, 16, 31, '#E0D8E0', 2).rect(6, 33, 4, 8, '#3A4A6E').rect(13, 33, 4, 8, '#3A4A6E').rect(3, 41, 17, 2, '#5A7A62').rect(3, 20, 3, 11, '#8E4056').rect(18, 14 - v, 2, 26, '#8A8498');
      for (const p of [-1, 1]) oeil(c, 11.5 + p * 2 + regard, 14, 1.2, regard, humeur);
      if (humeur === 'bravo') c.trait(5, 21, 4, 12, '#8E4056', 3).trait(4, 12, 8, 9, '#D8BCB4', 2);
      return c.rect(10 + regard, 17, 3, 1, '#4A2A34').contour(E);
    }
    case 'libellule': {
      const c = new Calque(34, 22);
      for (const p of [-1, 1]) c.ovale(16.5 + p * 7, v ? 5 : 11, 7, 2, '#D8C8DC').ovale(16.5 + p * 6, v ? 9 : 8, 6, 1.8, '#B8A8C8');
      c.trait(16.5 - s * 1, 10, 16.5 - s * 14, 13, '#6E8A94', 2).ovale(16.5, 9, 3, 2.6, '#8AA8AE').ovale(16.5 + s * 4, 8, 2.8, 2.6, '#5E7A84');
      oeil(c, 16.5 + s * 5, 7, 1.6, regard, humeur);
      return c;
    }
    case 'chouette': {
      const c = new Calque(30, 36).ovale(14.5, 21, 10, 13, '#6A5A84').ovale(14.5, 25, 6.4, 8, '#A492BA').forme([[5, 11], [6, 1], [13, 7]], '#6A5A84').forme([[24, 11], [23, 1], [16, 7]], '#6A5A84');
      for (const p of [-1, 1]) c.ovale(14.5 + p * 4.6, 13, 5, 5, '#C8B8D8'), oeil(c, 14.5 + p * 4.6, 13, 3.2, regard, humeur, E, '#F0E0C8');
      return c.forme([[13, 16], [16, 16], [14.5, 20]], '#D8A890').rect(9, 33, 4, 2, '#D8A890').rect(16, 33, 4, 2, '#D8A890').contour(E);
    }
    case 'yeux': {
      // Quelqu'un, là-dedans. On ne saura pas qui.
      const c = new Calque(20, 12);
      for (const x of [5, 14]) oeil(c, x, 6, 3, regard, humeur, E, '#E8E0D0');
      return c;
    }
    case 'Raoul': {
      const c = new Calque(46, 30);
      for (const x of [12, 33]) c.ovale(x, 8, 5, humeur === 'bravo' ? 3 : 5, '#E0803E').ovale(x + regard * 2, 8, 1.2, 4, '#1A0608').point(x - 2, 6, '#FFD8A8');
      return c.rect(16, 18, 6, 11, '#E8E0C4').rect(24, 18, 6, 11, '#E8E0C4').rect(16, 27, 6, 2, '#B8AC88').rect(24, 27, 6, 2, '#B8AC88');
    }
    case 'lucioles': {
      const c = new Calque(34, 28);
      for (const [x, y] of [[6, 8], [20, 4], [28, 16], [12, 20], [22, 24]] as const) c.ovale(x + (v ? s : -s), y + v, 1.4, 1.4, '#D8E8B0').point(x + s * 2, y + v, E);
      return c;
    }
    case 'chat': {
      const c = new Calque(40, 34).ovale(17, 24, 13, 8, '#4A4460').trait(5, 22, 1, 10 - v * 2, '#4A4460', 3).ovale(28, 14, 8, 7, '#5A5472').forme([[21, 10], [22, 2], [27, 8]], '#5A5472').forme([[35, 10], [34, 2], [29, 8]], '#5A5472');
      for (const p of [-1, 1]) oeil(c, 28 + p * 3.4 + regard, 13, 1.9, regard, humeur, E, '#D8E0A8');
      return c.rect(27 + regard, 16, 2, 1, '#D890A0').rect(10, 31, 5, 2, '#5A5472').rect(22, 31, 5, 2, '#5A5472').contour(E);
    }
  }
}
export const BETES: readonly Bete[] = ['poisson rouge', 'araignée', 'chauve-souris', 'grenouille', 'escargot', 'pigeon', 'ours borgne', 'poupée', 'petit soldat', 'libellule', 'chouette', 'yeux', 'Raoul', 'lucioles', 'chat'];
