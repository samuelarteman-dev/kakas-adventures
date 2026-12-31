// Petits personnages et objets du niveau, en pixels.
import { Calque, couleur, depuisTexte } from './calque';
import { blocDeTexte } from './police';

/** Le liseré clair de tout ce qui blesse. Celui de Kaka est ambré ou brun : on ne les confond pas. */
export const DANGER = '#FFF8DC';

const RAT = { K: '#17181F', B: '#77708A', L: '#A69DB5', D: '#514A62', R: '#D98A8A', W: '#F5F5E0', E: '#E8433A' };

/** Petit rat, 22 × 13 : 16 px de corps, la queue en plus. Il regarde à droite. */
const RATS = [
  [
    '...............KKK....',
    '..............KRRBK...',
    '......KKKKKKK.KRBBK...',
    '.....KBLLLLLBKKBBBBK..',
    '....KBLLBBBBBBBBWEBBK.',
    '...KBBBBBBBBBBBBWEBBKK',
    '...KBBBBBBBBBBBBBBBBRK',
    'KK.KBBBBBBBBBDDBBBBKK.',
    '.RKDBBBBBBBBDDDDBWWK..',
    '..RRDDBBBBBDDDDDKKK...',
    '....KDDDDDDDDDDK......',
    '.....KRK....KRK.......',
    '.....KRRK...KRRK......',
  ],
  [
    '......................',
    '...............KKK....',
    '......KKKKKKK.KRRBK...',
    '.....KBLLLLLBKKRBBK...',
    '....KBLLBBBBBBBBBBBK..',
    '...KBBBBBBBBBBBBWEBBK.',
    '...KBBBBBBBBBBBBWEBBKK',
    'KK.KBBBBBBBBBDDBBBBBRK',
    '.RKDBBBBBBBBDDDDBBBKK.',
    '..RRDDBBBBBDDDDDKWWK..',
    '....KDDDDDDDDDDKK.....',
    '......KRK.KRK.........',
    '......KRRKKRRK........',
  ],
];
export const dessinerRat = (temps: number): Calque => depuisTexte(RATS[temps % 2]!, RAT);
/** Celui qui mord porte le liseré du danger, 24 × 15. Les rats du décor n'en ont jamais. */
export function dessinerRatEnnemi(temps: number): Calque {
  const nu = dessinerRat(temps);
  return new Calque(nu.l + 2, nu.h + 2).coller(nu, 1, 1).contour(DANGER);
}

/** Grain de maïs, 8 × 10. */
export const dessinerGrain = (): Calque =>
  depuisTexte(
    ['..KKKK..', '.KJJJJK.', 'KJWJJJOK', 'KJWJJJOK', 'KJJJJJOK', 'KJJJJJOK', '.KJJJOK.', '.KCCCCK.', '..KCCK..', '...KK...'],
    { K: '#6A3E00', J: '#FFC61A', O: '#E08E00', W: '#FFF3A8', C: '#FFF2CF' },
  );

/** Les couleurs du trognon et de la graine de vie, lettre par lettre. */
export const PALETTE_TRESORS = {
  K: '#3B1F0E', T: '#7A4A22', F: '#5FAE3A', f: '#3E7F2A', R: '#D8323A', r: '#9C1826', H: '#FF8A7A', C: '#FFF1C9', c: '#E8CE93',
  N: '#4A2410', k: '#6A3E00', J: '#FFC61A', O: '#E08E00', W: '#FFF3A8', E: '#FFF2CF', Q: '#F0304A', q: '#B81A34', w: '#FFC2CC',
};

/** Trognon de pomme, 16 × 16. */
export const TROGNON = [
  '......KK..KKK...',
  '......KTKKFFFK..',
  '.......KTKfFK...',
  '...KKKKKTKKKKK..',
  '..KRHRRRTRRRRrK.',
  '..KRHRRRRRRRRrK.',
  '...KRRCCCCCRrK..',
  '....KKCCCCcKK...',
  '.....KCNCNcK....',
  '.....KCCNCcK....',
  '.....KCCCCcK....',
  '....KKCCCCcKK...',
  '...KRRCCCCCRrK..',
  '..KRHRRRRRRRRrK.',
  '..KRRRRRRRRRrrK.',
  '...KKKK.KK.KKK..',
];
export const dessinerTrognon = (): Calque => depuisTexte(TROGNON, PALETTE_TRESORS);

/** Graine de vie, 16 × 20 : deux fois un grain de maïs, avec un cœur dessus. */
export const GRAINE_DE_VIE = [
  '.....kkkkkk.....',
  '...kkJJJJJJkk...',
  '..kJWWJJJJJJOk..',
  '.kJWWJJJJJJJJOk.',
  '.kJWJJJJJJJJJOk.',
  'kJWWJQQJJQQJJJOk',
  'kJWJQwQQQQQQJJOk',
  'kJWJQQQQQQQqJJOk',
  'kJJJQQQQQQQqJJOk',
  'kJJJJQQQQQqJJJOk',
  'kJJJJJQQQqJJJJOk',
  '.kJJJJJQqJJJJOk.',
  '.kJJJJJJJJJJJOk.',
  '..kJJJJJJJJJOk..',
  '..kOJJJJJJJOOk..',
  '...kkEEEEEEkk...',
  '....kEEEEEEk....',
  '.....kEEEEk.....',
  '......kEEk......',
  '.......kk.......',
];
export const dessinerGraineDeVie = (): Calque => depuisTexte(GRAINE_DE_VIE, PALETTE_TRESORS);

/** Goutte de javel, 8 × 11. */
export const dessinerGoutte = (): Calque =>
  depuisTexte(
    ['...KK...', '...KK...', '..KJJK..', '..KJJK..', '.KJJJJK.', '.KWJJJK.', 'KJWJJJVK', 'KJWJJJVK', 'KJJJJVVK', '.KJJVVK.', '..KKKK..'],
    { K: '#4B5200', J: '#EEFF2E', V: '#B8CC00', W: '#FFFFFF' },
  );

/** Lingette, 20 × 7, et son étiquette. */
export function dessinerLingette(temps: number): Calque {
  const c = new Calque(22, 9);
  for (let x = 1; x < 21; x++) {
    const y = 3 + Math.round(Math.sin((x + temps * 5) * 0.55));
    c.rect(x, y, 1, 4, '#F4F7F2').point(x, y + 3, '#C5D3CC');
    if (x % 3 === 0) c.point(x, y + 1, '#DCE6E0');
  }
  return c.contour('#4E6660');
}
export function dessinerEtiquette(texte: string): Calque {
  const mots = blocDeTexte(texte, 200, '#1F5B34');
  const c = new Calque(mots.l + 6, 14);
  c.rect(0, 0, c.l, 14, '#1E3A2A').rect(1, 1, c.l - 2, 12, '#EFFBE6').rect(1, 11, c.l - 2, 2, '#CBE6B8');
  return c.coller(mots, 3, 1);
}

/** Bouée de sauvetage sur son poteau : le point de passage. Allumée quand Kaka est passé. */
export function dessinerBouee(allumee: boolean): Calque {
  const c = new Calque(24, 42);
  c.rect(10, 4, 4, 38, '#2C3338').rect(11, 5, 1, 36, '#8D9AA2').rect(7, 39, 10, 3, '#2C3338');
  const [fonce, vif, blanc] = allumee ? ['#A3141F', '#F0303C', '#FFFFFF'] : ['#4A4F55', '#767D84', '#A9B0B5'];
  c.ovale(12, 14, 11, 11, '#1C2024').ovale(12, 14, 10, 10, vif!);
  for (let y = 4; y <= 24; y++) {
    for (let x = 2; x <= 22; x++) {
      const [dx, dy] = [x - 12, y - 14];
      if (dx * dx + dy * dy > 104) continue;
      const quart = Math.abs(Math.abs(dx) - Math.abs(dy)) < 4.2;
      if (quart) c.point(x, y, blanc!);
      if (dy > 5 && !quart) c.point(x, y, fonce!);
    }
  }
  c.ovale(12, 14, 5, 5, '#1C2024');
  for (let y = 10; y <= 18; y++) for (let x = 8; x <= 16; x++) if ((x - 12) ** 2 + (y - 14) ** 2 <= 17) c.point(x, y, 0);
  return c.rect(10, 11, 4, 7, '#2C3338').rect(11, 11, 1, 7, '#8D9AA2');
}

/** La feuille de papier, ouverte en parachute, 40 × 22. Kaka s'accroche en bas. */
export function dessinerFeuille(temps: number): Calque {
  const c = new Calque(40, 24);
  const souffle = temps % 2;
  for (let x = 0; x < 38; x++) {
    const creux = Math.round(7 * ((x - 18.5) / 19) ** 2) + (souffle && x % 9 < 4 ? 1 : 0);
    c.rect(x + 1, 1 + creux, 1, 7, '#FFFFFF').rect(x + 1, 6 + creux, 1, 2, '#D3DFEA');
    if (x % 3 === 0) c.point(x + 1, 4 + creux, '#C3D2E0');
  }
  c.contour('#5D7186');
  c.trait(3, 15, 14, 23, '#5D7186').trait(36, 15, 25, 23, '#5D7186');
  return c;
}

/** Nénuphar : 46 px de large pour Kakette seule, plus grand quand ils sont deux. */
export function dessinerNenuphar(largeur = 46): Calque {
  const c = new Calque(largeur, 9);
  const m = largeur / 2;
  c.ovale(m, 4, m - 2, 3, '#2F7A4A').ovale(m - 1, 3, m - 4, 2, '#57A85C').trait(m, 4, largeur - 6, 2, '#2F7A4A').trait(m, 4, 8, 2, '#3E8F50');
  return c.contour('#143E2C');
}

/** Un tournesol de face : cœur brun de rayon `r`, pétales autour. `yeux` : ceux de Kaka. */
export function dessinerTournesol(r: number, yeux?: 'ouverts' | 'fermes'): Calque {
  const cote = Math.round(r * 4.2) | 1;
  const c = new Calque(cote, cote);
  const m = (cote - 1) / 2;
  for (const [n, dist, long, teinte] of [[16, 1.42, 0.62, '#D98A12'], [16, 1.32, 0.56, '#FFC22E']] as const) {
    for (let i = 0; i < n; i++) {
      const a = ((i + (dist > 1.4 ? 0.5 : 0)) / n) * Math.PI * 2;
      for (let k = -long; k <= long; k += 0.08) c.ovale(m + Math.cos(a) * r * (dist + k), m + Math.sin(a) * r * (dist + k), r * 0.16 * (1.25 - Math.abs(k)), r * 0.16 * (1.25 - Math.abs(k)), teinte);
    }
  }
  c.contour('#7A4A08');
  c.ovale(m, m, r, r, '#3B1F0E').ovale(m, m, r - 1, r - 1, '#6B3716').ovale(m - r * 0.12, m - r * 0.12, r * 0.74, r * 0.74, '#8A4B20');
  for (let y = 0; y < cote; y++) for (let x = 0; x < cote; x++) if ((x - m) ** 2 + (y - m) ** 2 < (r - 1) ** 2 && x % 3 === 0 && (y + x) % 2 === 0) c.point(x, y, '#6B3716');
  if (yeux) {
    // Les yeux du dessin de Kaka, au pixel près.
    for (const x of [m - 4, m + 2]) {
      if (yeux === 'fermes') c.rect(x, m, 3, 1, '#3B1F0E');
      else c.rect(x, m - 2, 3, 4, '#FFFFFF').rect(x + 1, m, 2, 2, '#141414');
    }
  }
  return c;
}

const PETIT_COEUR = ['.KK.KK.', 'KRRKRRK', 'KRWRRRK', 'KRRRRDK', '.KRRDK.', '..KDK..', '...K...'];
/** Une vie perdue : le contour du petit cœur, et rien dedans. Éclairci, pour se lire sur le cadre sombre. */
export const dessinerCoeurVide = (): Calque => depuisTexte(PETIT_COEUR.map((r) => r.replace(/[^K.]/g, '.')), { K: '#A84C5E' });

/** Un cœur, de 7 ou 11 px de large. */
export function dessinerCoeur(grand = false): Calque {
  return depuisTexte(
    grand
      ? ['..KKK...KKK..', '.KRRRK.KRRRK.', 'KRWWRRKRRRRRK', 'KRWRRRRRRRRRK', 'KRRRRRRRRRRRK', '.KRRRRRRRRDK.', '..KRRRRRRDK..', '...KRRRRDK...', '....KRRDK....', '.....KDK.....', '......K......']
      : PETIT_COEUR,
    { K: '#6A0C1C', R: '#F0304A', W: '#FFC2CC', D: '#B81A34' },
  );
}

/** Bulle, de rayon 1 à 6. */
export function dessinerBulle(r: number): Calque {
  const c = new Calque(2 * r + 3, 2 * r + 3);
  c.ovale(r + 1, r + 1, r, r, couleur('#FFFFFF', 0.85));
  if (r > 1) c.ovale(r + 1, r + 1, r - 1, r - 1, couleur('#BFE6FF', 0.45)).point(r, r, '#FFFFFF');
  return c;
}
