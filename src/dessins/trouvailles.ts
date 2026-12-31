// Ce qu'on trouve enfoui sous les pieds de Kaka, dans les niveaux 1 et 2. Celles de la station sont dans trouvailles-station.ts, celles du festival dans sol-festival.ts.
import { Calque, couleur } from './calque';
import { TROUVAILLES_STATION } from './trouvailles-station';

const E = '#14101C';
type Dessin = () => Calque;
const c = (l: number, h: number): Calque => new Calque(l, h);
const rond = (k: Calque, x: number, y: number, r: number, t: string, ry = r): Calque => {
  for (let a = 0; a < 6.3; a += 0.4 / r) k.point(x + Math.cos(a) * r, y + Math.sin(a) * ry, t);
  return k;
};
const cube = (dessus: (k: Calque) => Calque): Calque => dessus(c(20, 20));
const lettre = (rangees: readonly string[], teinte: string): Calque => {
  const k = c(rangees[0]!.length * 3, rangees.length * 3);
  rangees.forEach((r, y) => [...r].forEach((p, x) => p === '#' && k.rect(x * 3, y * 3, 3, 3, teinte)));
  return k;
};
const vinyle = (coeur: string): Calque => rond(rond(c(20, 20).ovale(9.5, 9.5, 9, 9, '#0A0810'), 9.5, 9.5, 7, '#3A3448'), 9.5, 9.5, 5.4, '#2A2438').ovale(9.5, 9.5, 3, 3, coeur).point(9, 9, '#0A0810').trait(3, 5, 6, 3, '#6A6478');
const valise = (corps: string, sangle: string, motif?: string): Calque => {
  const k = c(26, 20).rect(9, 0, 8, 1, sangle).rect(9, 0, 1, 4, sangle).rect(16, 0, 1, 4, sangle).rect(1, 4, 24, 15, corps).rect(1, 4, 24, 1, '#D8D0E0');
  if (motif) for (let i = 0; i < 8; i++) k.rect(4 + ((i * 7) % 19), 7 + ((i * 5) % 9), 2, 2, motif);
  return k.rect(6, 4, 2, 15, sangle).rect(18, 4, 2, 15, sangle).rect(11, 9, 4, 2, '#E8E0D0').contour(E);
};

const DESSINS = {
  ...TROUVAILLES_STATION,
  // Dans la porcelaine.
  fleur: () => { const k = c(14, 14); for (const [x, y] of [[7, 3], [11, 7], [7, 11], [3, 7]] as const) k.ovale(x, y, 2.4, 2.4, '#D8A0B8'); return k.rect(6, 6, 3, 3, '#F4EFD8'); },
  'fleur bleue': () => { const k = c(14, 14); for (let i = 0; i < 6; i++) k.ovale(6.5 + Math.cos(i * 1.047) * 4, 6.5 + Math.sin(i * 1.047) * 4, 1.8, 1.8, '#7C94BC'); return k.ovale(6.5, 6.5, 1.6, 1.6, '#F0F4FA'); },
  chaine: () => { const k = c(30, 12); for (let i = 0; i < 6; i++) rond(k, 4 + i * 4.4, 4 + Math.sin(i) * 2, 1.8, '#6E8898'); return k.ovale(27, 8, 2.4, 3.4, '#4E6878'); },
  savonnette: () => c(20, 12).ovale(9.5, 6, 9, 5, '#D89AB4').ovale(8.5, 5, 7, 3, '#EEBCD0').rect(6, 5, 7, 1, '#B87A94').contour('#7A5A70'),
  bague: () => rond(rond(c(12, 14), 5.5, 9, 4, '#8A98A8'), 5.5, 9, 3.2, '#B8C4D0').forme([[3, 4], [8, 4], [5.5, 7]], '#C88AC0').rect(3, 2, 5, 2, '#E8C0E4'),
  peigne: () => { const k = c(24, 9).rect(0, 0, 24, 4, '#8A7AAE').rect(0, 0, 24, 1, '#BCAEDA'); for (let i = 0; i < 24; i += 2) k.rect(i, 4, 1, i % 6 ? 5 : 3, '#8A7AAE'); return k; },
  lentille: () => c(10, 8).ovale(4.5, 4, 4, 3, '#B4D0D8').ovale(4.5, 3.6, 2.4, 1.6, '#E4F2F4'),
  cheveux: () => { const k = c(28, 14); for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) k.point(i + 1, 7 + Math.sin(i * 0.34 + j) * (3 + j * 0.8), j % 2 ? '#5A5468' : '#7A7488'); return k; },
  'dent de lait': () => c(8, 9).rect(1, 0, 6, 5, '#FAF8EE').rect(1, 5, 2, 3, '#FAF8EE').rect(5, 5, 2, 3, '#FAF8EE').rect(5, 1, 1, 3, '#D8D0C0').contour('#8A9AA8'),
  coton: () => c(22, 5).rect(3, 2, 16, 1, '#9AB4C4').ovale(2, 2, 2, 2, '#F8FAFC').ovale(19, 2, 2, 2, '#F8FAFC').contour('#8AA2B2'),
  bonde: () => { const k = c(17, 17).ovale(8, 8, 8, 8, '#7E98A8').ovale(8, 8, 6.4, 6.4, '#B4C8D4'); for (let i = 0; i < 6; i++) k.ovale(8 + Math.cos(i * 1.047) * 3.8, 8 + Math.sin(i * 1.047) * 3.8, 1.2, 1.2, '#4A6070'); return k.ovale(8, 8, 1.2, 1.2, '#4A6070'); },
  // Dans la brique de la colonne.
  grille: () => { const k = c(20, 14).rect(0, 0, 20, 14, '#0E1422').rect(0, 0, 20, 1, '#7C90B0'); for (let i = 2; i < 13; i += 3) k.rect(2, i, 16, 1, '#5F759A'); return k; },
  collier: () => c(26, 12).rect(0, 2, 26, 8, '#3E4C64').rect(0, 3, 26, 2, '#7488A4').rect(0, 8, 26, 2, '#26324A').rect(9, 0, 7, 12, '#7A4A44').rect(9, 0, 7, 1, '#A8706A').rect(11, 5, 3, 3, '#4A2A2C'),
  fonte: () => { const k = c(12, 34).rect(1, 0, 10, 34, '#3E4C64').rect(3, 0, 2, 34, '#7488A4').rect(9, 0, 2, 34, '#26324A'); for (const y of [2, 26]) k.rect(0, y, 12, 5, '#5A6C88').rect(0, y, 12, 1, '#93A8C4').rect(0, y + 4, 12, 1, '#26324A'); return k; },
  compteur: () => { const k = c(18, 20).rect(0, 2, 18, 18, '#26324A').rect(1, 3, 16, 16, '#5A6C88').ovale(8.5, 9, 6, 6, '#D8E0EA').trait(8, 9, 12, 6, '#A83A44').rect(4, 16, 10, 2, '#141C2B'); return k.rect(5, 16, 2, 2, '#D8E0EA').rect(9, 16, 2, 2, '#D8E0EA'); },
  nid: () => { const k = c(22, 12); for (let i = 0; i < 30; i++) k.trait((i * 7) % 18, 6 + (i % 5), ((i * 7) % 18) + 5, 5 + ((i * 3) % 6), i % 2 ? '#7A7088' : '#5A5268'); return k.ovale(8, 5, 2.4, 3, '#D8D4E0').ovale(13, 5, 2.4, 3, '#C8C4D4'); },
  journal: () => { const k = c(20, 16).rect(0, 0, 20, 16, '#B8B4BC').rect(1, 1, 18, 3, '#4A4654').rect(10, 6, 8, 6, '#7A7684'); for (let y = 6; y < 15; y += 2) k.rect(2, y, 7, 1, '#7A7684'); return k; },
  robinet: () => c(18, 16).rect(4, 0, 10, 2, '#A85A5A').rect(8, 2, 2, 4, '#7488A4').rect(0, 6, 14, 5, '#7488A4').rect(0, 6, 14, 1, '#C6D4E6').rect(11, 9, 5, 5, '#7488A4').rect(11, 13, 5, 1, '#26324A').contour('#141C2B'),
  'araignée': () => { const k = c(18, 12).ovale(8, 6, 3.4, 3, '#0C101A').ovale(12, 6, 2, 1.8, '#0C101A'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.trait(8 + i, 6, 3 + i * 4, 6 + s * 5, '#0C101A'); return k.point(13, 5, '#C8D4E8'); },
  // Sous les quais.
  anneau: () => rond(rond(c(14, 18).rect(4, 0, 6, 5, '#4E6E6C').rect(4, 0, 6, 1, '#9AC0B8'), 6.5, 11, 5.4, '#7E9A96'), 6.5, 11, 4.6, '#4E6E6C'),
  cordage: () => { const k = c(24, 14); for (const [r, t] of [[10, '#8E8A6E'], [7, '#B4AE8C'], [4, '#8E8A6E']] as const) k.ovale(11.5, 7, r + 1.4, r * 0.55 + 1, '#4E4C40').ovale(11.5, 7, r, r * 0.55, t); return k.ovale(11.5, 7, 2, 1, '#2A2A26'); },
  ancre: () => rond(c(22, 26).rect(10, 5, 2, 18, '#8AA0A0').rect(5, 8, 12, 2, '#8AA0A0'), 10.5, 3, 2.4, '#8AA0A0').trait(2, 16, 10, 23, '#8AA0A0', 2).trait(18, 16, 11, 23, '#8AA0A0', 2).rect(1, 14, 4, 3, '#8AA0A0').rect(17, 14, 4, 3, '#8AA0A0').contour(E),
  amphore: () => c(18, 26).ovale(8.5, 13, 7, 8.5, '#A87A6C').rect(6, 1, 6, 6, '#A87A6C').rect(5, 0, 8, 2, '#C89A88').rect(7, 21, 4, 5, '#8A5E54').trait(5, 3, 1, 9, '#8A5E54', 1).trait(12, 3, 16, 9, '#8A5E54', 1).rect(3, 11, 12, 2, '#5A3A3C').ovale(6, 10, 1.6, 4, '#D0A494').contour(E),
  'arête': () => { const k = c(28, 12).trait(4, 6, 22, 6, '#D8DCD0').ovale(23, 6, 4, 4, '#D8DCD0').point(24, 5, E).forme([[0, 1], [5, 6], [0, 11]], '#D8DCD0'); for (let i = 7; i < 20; i += 3) k.trait(i, 2, i + 1, 10, '#D8DCD0'); return k; },
  botte: () => c(20, 20).rect(3, 0, 9, 13, '#4A7A5A').rect(3, 10, 15, 7, '#4A7A5A').ovale(15, 13, 4, 3.6, '#4A7A5A').rect(2, 17, 18, 2, '#28402E').rect(3, 0, 9, 2, '#8AB89A').contour(E),
  bouteille: () => c(28, 11).rect(1, 1, 17, 9, '#3E6E5E').rect(18, 3, 7, 5, '#3E6E5E').rect(25, 3, 2, 5, '#B09A80').rect(5, 3, 9, 5, '#D8D0B8').rect(6, 5, 7, 1, '#8A8068').rect(2, 2, 14, 1, '#8AC0A8').contour(E),
  'clé': () => rond(rond(c(24, 10), 4, 4.5, 3.6, '#A8A8B8'), 4, 4.5, 2.8, '#A8A8B8').rect(8, 4, 14, 2, '#A8A8B8').rect(17, 6, 2, 3, '#A8A8B8').rect(20, 6, 2, 4, '#A8A8B8').contour(E),
  'pièce': () => rond(c(13, 13).ovale(6, 6, 6, 6, '#8E98A4'), 6, 6, 4.6, '#C4CCD4').rect(5, 3, 2, 7, '#5A6470').rect(4, 4, 1, 1, '#5A6470').contour(E),
  coquillage: () => { const k = c(18, 15); for (let i = -4; i <= 4; i++) k.trait(8.5, 13, 8.5 + i * 1.9, 3 + Math.abs(i) * 0.9, i & 1 ? '#D8B0B8' : '#B08A98', 2); return k.rect(6, 12, 6, 2, '#8A6878').contour(E); },
  montre: () => rond(c(16, 24).ovale(7.5, 9, 7, 7, '#98A2AE'), 7.5, 9, 5.8, '#5A6470').ovale(7.5, 9, 4.8, 4.8, '#E8ECE8').trait(7, 9, 7, 6, E).trait(7, 9, 10, 9, E).rect(6, 0, 4, 2, '#98A2AE').trait(8, 17, 12, 23, '#98A2AE').contour(E),
  // Dans les maisons des rats.
  'réveil': () => c(18, 18).ovale(4, 3, 3, 2.4, '#B07C78').ovale(13, 3, 3, 2.4, '#B07C78').ovale(8.5, 9.5, 7, 7, '#7A5A6A').ovale(8.5, 9.5, 5.2, 5.2, '#EAE8DC').trait(8, 10, 8, 6, E).trait(8, 10, 11, 11, E).rect(3, 16, 2, 2, '#7A5A6A').rect(12, 16, 2, 2, '#7A5A6A').contour(E),
  'théière': () => c(26, 18).ovale(12, 10, 8, 6.5, '#7E8EAE').rect(8, 2, 8, 2, '#A8B4CE').ovale(12, 1, 1.4, 1.4, '#C86A7A').trait(20, 11, 25, 5, '#7E8EAE', 2).trait(4, 7, 1, 10, '#7E8EAE', 1).trait(1, 10, 4, 13, '#7E8EAE', 1).ovale(9, 8, 2, 3, '#B8C4DC').contour(E),
  fromage: () => c(24, 16).forme([[1, 14], [22, 14], [22, 6], [14, 1]], '#C8C09A').forme([[1, 14], [22, 14], [22, 9]], '#B0A880').ovale(9, 11, 2, 1.6, '#8E8766').ovale(17, 8, 2.4, 2, '#8E8766').ovale(18, 12, 1.2, 1.2, '#8E8766').contour(E),
  cadre: () => c(18, 20).rect(0, 0, 18, 20, '#8A7090').rect(1, 1, 16, 1, '#B8A0BE').rect(3, 3, 12, 14, '#5A7E7C').ovale(9, 9, 3, 3, '#A8A2B4').ovale(6, 6, 1.6, 1.6, '#D890A0').ovale(12, 6, 1.6, 1.6, '#D890A0').rect(5, 13, 8, 4, '#3A4A5E'),
  lit: () => c(34, 16).rect(0, 0, 3, 16, '#7A6488').rect(31, 5, 3, 11, '#7A6488').rect(3, 8, 28, 5, '#A86A7C').rect(3, 8, 28, 1, '#D09AA8').ovale(7, 7, 3.6, 2.4, '#E4E0E8').ovale(11, 6, 3, 2.4, '#8A8498').rect(12, 6, 17, 3, '#A86A7C').contour(E),
  bougie: () => c(12, 20).rect(3, 7, 5, 10, '#E8E0D0').rect(3, 7, 1, 10, '#FFFFFF').rect(5, 5, 1, 2, E).ovale(5.4, 3, 1.4, 2.4, '#F0B070').rect(0, 17, 12, 2, '#8A8498').contour(E),
  livre: () => c(20, 14).rect(1, 1, 18, 12, '#6A4E72').rect(3, 3, 16, 8, '#E4E0D4').rect(1, 1, 18, 2, '#8E6E98').rect(5, 6, 9, 1, '#8A8498').rect(5, 8, 6, 1, '#8A8498').contour(E),
  bobine: () => { const k = c(16, 18).rect(1, 1, 14, 3, '#A8A0B0').rect(1, 14, 14, 3, '#A8A0B0').rect(3, 4, 10, 10, '#A05A78'); for (let y = 5; y < 14; y += 2) k.rect(3, y, 10, 1, '#C88AA4'); return k.contour(E); },
  lunettes: () => rond(rond(c(24, 11).ovale(6, 5, 4, 4, '#A8C4C8').ovale(17, 5, 4, 4, '#A8C4C8'), 6, 5, 4.6, '#4A3A54'), 17, 5, 4.6, '#4A3A54').rect(10, 4, 4, 1, '#4A3A54').point(5, 3, '#FFFFFF').point(16, 3, '#FFFFFF'),
  sardines: () => c(26, 13).rect(1, 1, 24, 11, '#8898A4').rect(1, 1, 24, 1, '#D0DCE4').rect(3, 3, 20, 7, '#4A5A66').ovale(9, 5, 5, 1.4, '#A8B8C0').ovale(16, 8, 5, 1.4, '#A8B8C0').contour(E),
  // Dans les caisses du marché.
  valise: () => valise('#5A6A86', '#38445C'),
  'valise à fleurs': () => valise('#7A5678', '#4E3450', '#D0A8C4'),
  savons: () => c(24, 20).rect(2, 13, 20, 6, '#C8A0B4').rect(5, 7, 16, 6, '#A0B8B0').rect(3, 1, 15, 6, '#C0B4CC').rect(2, 13, 20, 1, '#EAC8D8').rect(5, 7, 16, 1, '#CCE0D8').rect(3, 1, 15, 1, '#E4DAEE').rect(8, 16, 8, 1, '#A07A90').contour(E),
  dentier: () => { const k = c(20, 14).ovale(9.5, 4, 9, 4, '#C87A8A').ovale(9.5, 10, 9, 4, '#C87A8A').rect(1, 5, 18, 4, '#7A3A4C'); for (let i = 2; i < 18; i += 3) k.rect(i, 4, 2, 3, '#F2EEE0').rect(i, 8, 2, 3, '#F2EEE0'); return k.contour(E); },
  poisson: () => c(26, 13).ovale(11, 6, 9, 5, '#7E98A4').forme([[18, 6], [25, 1], [25, 11]], '#7E98A4').ovale(10, 8, 7, 2.4, '#B4C6CC').ovale(5, 5, 1.6, 1.6, '#F0F0E8').point(5, 5, E).contour(E),
  chapeau: () => c(24, 14).ovale(11.5, 11, 11, 2, '#4A4258').rect(5, 2, 14, 9, '#4A4258').ovale(11.5, 2.4, 6.6, 1.8, '#665C78').rect(5, 8, 14, 2, '#A05A6A').contour(E),
  cloche: () => c(16, 18).ovale(7.5, 7, 5, 6, '#8E9AA0').rect(2, 7, 12, 7, '#8E9AA0').rect(0, 14, 16, 2, '#B4C0C4').ovale(7.5, 16.4, 1.8, 1.4, '#5A666C').rect(4, 4, 2, 8, '#C8D4D8').contour(E),
  casserole: () => c(30, 13).rect(1, 2, 17, 10, '#7A8894').rect(1, 2, 17, 2, '#B8C4CE').rect(18, 4, 11, 2, '#3A3444').rect(3, 5, 2, 5, '#A4B0BA').contour(E),
  // Dans la terre du vieux réseau.
  racine: () => { const k = c(30, 20); for (const [a, b, d] of [[0, 2, 1], [4, 14, 0.6], [2, 8, 1.3]] as const) for (let i = 0; i < 28; i++) k.rect(i, a + b * 0.2 + Math.sin(i * 0.3 * d + b) * 3 + i * 0.3 * d, i < 14 ? 2 : 1, 2, '#8A6E94'); return k; },
  ammonite: () => { const k = c(18, 18); for (let a = 0; a < 19; a += 0.06) k.rect(8.5 + Math.cos(a) * (1 + a * 0.42), 8.5 + Math.sin(a) * (1 + a * 0.42), 1, 1, Math.floor(a * 4) % 5 === 0 ? '#5A4488' : '#B09AD0'); return k; },
  'poisson fossile': () => { const k = c(30, 13).trait(3, 6, 24, 6, '#B09AD0').ovale(25, 6, 4, 4, '#B09AD0').point(26, 5, '#251A3E').forme([[0, 1], [5, 6], [0, 11]], '#B09AD0'); for (let i = 7; i < 21; i += 2) k.trait(i, 6 - 4 + (i % 4), i + 1, 10 - (i % 4), '#8A74B4'); return k; },
  bulbe: () => c(16, 22).ovale(7.5, 13, 6.4, 6, '#9A80B4').ovale(6, 12, 2.4, 3.6, '#C4AED8').rect(7, 2, 2, 6, '#6AA88A').trait(8, 3, 12, 0, '#6AA88A').trait(5, 18, 3, 21, '#7A6494').trait(8, 19, 8, 21, '#7A6494').trait(10, 18, 13, 21, '#7A6494'),
  'crâne': () => c(20, 14).ovale(8, 6, 7.4, 6, '#D0C8DC').forme([[12, 4], [19, 8], [12, 11]], '#D0C8DC').ovale(9, 6, 2, 2.2, '#251A3E').rect(14, 9, 1, 3, '#F0EAF4').rect(16, 8, 1, 3, '#F0EAF4').point(17, 7, '#251A3E').contour('#251A3E'),
  ver: () => { const k = c(24, 9); for (let i = 0; i < 22; i++) k.rect(i, 4 + Math.sin(i * 0.5) * 2.6, 2, 3, i % 5 ? '#C88AA0' : '#A86A84'); return k.point(21, 4, '#251A3E'); },
  os: () => c(26, 10).rect(4, 3, 18, 4, '#D8D0E0').ovale(3, 2.4, 2.6, 2.6, '#D8D0E0').ovale(3, 7, 2.6, 2.6, '#D8D0E0').ovale(22, 2.4, 2.6, 2.6, '#D8D0E0').ovale(22, 7, 2.6, 2.6, '#D8D0E0'),
  // Sur les cubes et dans le coffre à jouets.
  'lettre A': () => lettre(['.##.', '#..#', '####', '#..#', '#..#'], '#D8A8C4'),
  'lettre B': () => lettre(['###.', '#..#', '###.', '#..#', '###.'], '#A8C4D8'),
  'lettre K': () => lettre(['#..#', '#.#.', '##..', '#.#.', '#..#'], '#C8C4A8'),
  'étoile': () => cube((k) => k.forme(Array.from({ length: 10 }, (_, i) => [9.5 + Math.sin(i * 0.628) * (i % 2 ? 4 : 9), 9.5 - Math.cos(i * 0.628) * (i % 2 ? 4 : 9)] as const), '#C8BE98')),
  lune: () => cube((k) => k.ovale(9, 9.5, 8, 8, '#B4C0D8').ovale(12.5, 7.5, 7, 7, '#34305A').teinter(0, (_x, _y, v) => v === couleur('#34305A'))),
  'cœur': () => cube((k) => k.ovale(6, 7, 4.4, 4.4, '#C87A90').ovale(13, 7, 4.4, 4.4, '#C87A90').forme([[1.6, 8], [17.4, 8], [9.5, 17]], '#C87A90')),
  bille: () => c(13, 13).ovale(6, 6, 6, 6, '#6E9AAC').ovale(6, 7, 3, 4.4, '#C87A90').ovale(4, 3.4, 1.6, 1.2, '#F0F4F8').contour(E),
  'dé': () => { const k = c(16, 16).rect(1, 1, 14, 14, '#E4DEE8').rect(1, 13, 14, 2, '#B4AABC'); for (const [x, y] of [[4, 4], [10, 4], [7, 7], [4, 10], [10, 10]] as const) k.rect(x, y, 2, 2, '#4A3A5A'); return k.contour(E); },
  toupie: () => c(18, 20).rect(8, 0, 2, 5, '#C8C4D4').ovale(8.5, 9, 8, 4, '#A86A84').ovale(8.5, 8, 8, 2, '#D8A8BC').rect(1, 9, 16, 2, '#6E9AAC').forme([[3, 11], [14, 11], [8.5, 19]], '#7A4A66').contour(E),
  soldat: () => c(12, 24).rect(3, 0, 6, 6, '#24202E').ovale(6, 8, 2.6, 2.4, '#D8B4A8').rect(3, 10, 7, 8, '#A04A5A').rect(6, 10, 1, 8, '#E8DCE0').rect(3, 18, 3, 5, '#3A4A6A').rect(7, 18, 3, 5, '#3A4A6A').rect(10, 6, 1, 13, '#8A8498').rect(1, 22, 10, 2, '#4E6A5A').contour(E),
  domino: () => { const k = c(26, 14).rect(1, 1, 24, 12, '#2C2838').rect(1, 1, 24, 1, '#5A5468').rect(12, 2, 2, 10, '#5A5468'); for (const [x, y] of [[4, 4], [8, 8], [16, 3], [21, 3], [16, 9], [21, 9]] as const) k.rect(x, y, 2, 2, '#F0ECF4'); return k.contour(E); },
  patte: () => c(18, 14).ovale(8, 7, 7.5, 5.5, '#8E7A92').ovale(13, 7, 3.4, 3.4, '#C4B0C4').rect(0, 4, 4, 7, '#6E5C76').rect(5, 3, 1, 3, '#5A4A62').rect(8, 3, 1, 3, '#5A4A62').contour(E),
  // Perdu dans la file, un samedi soir.
  talon: () => c(24, 18).forme([[1, 2], [5, 1], [13, 10], [23, 13], [23, 16], [11, 15], [4, 7]], '#B84A72').rect(2, 4, 2, 13, '#7A2A4C').rect(3, 1, 3, 2, '#E89AB4').contour(E),
  vinyle: () => vinyle('#B84A72'),
  micro: () => c(26, 10).ovale(5, 4.5, 4.6, 4.4, '#8A8498').ovale(4, 3.4, 2, 1.6, '#C4C0D0').rect(9, 2, 3, 5, '#5A5468').rect(12, 3, 13, 3, '#3A3448').rect(16, 3, 2, 1, '#C86A7A').contour(E),
  coupe: () => c(14, 22).forme([[1, 1], [12, 1], [9, 10], [4, 10]], '#B8A8C4').forme([[2, 4], [11, 4], [9, 9], [4, 9]], '#D8A0A8').rect(6, 10, 1, 9, '#B8A8C4').rect(3, 19, 8, 2, '#B8A8C4').contour(E),
  ticket: () => c(24, 12).rect(0, 0, 24, 12, '#C8A8B8').rect(16, 0, 1, 12, '#6A4A5E').rect(3, 3, 9, 1, '#6A4A5E').rect(3, 6, 10, 1, '#6A4A5E').rect(3, 8, 6, 1, '#6A4A5E').ovale(0, 6, 1.6, 1.6, 0).ovale(23, 6, 1.6, 1.6, 0),
  cravate: () => { const k = c(12, 26).forme([[3, 0], [9, 0], [8, 5], [4, 5]], '#7A5A9A').forme([[4, 5], [8, 5], [11, 20], [6, 25], [1, 20]], '#7A5A9A'); for (let y = 8; y < 22; y += 5) k.trait(2, y + 2, 9, y - 1, '#C8B0DC'); return k.contour(E); },
  'rouge à lèvres': () => c(10, 20).rect(2, 9, 6, 10, '#3A3448').rect(2, 7, 6, 3, '#A8A0B4').rect(3, 2, 4, 5, '#C8405A').forme([[3, 2], [6, 2], [6, 0]], '#C8405A').contour(E),
  boule: () => { const k = c(17, 17).ovale(8, 8, 8, 8, '#7A7288'); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) if (k.lire(x, y) !== 0 && (x % 4 === 0 || y % 4 === 0)) k.point(x, y, '#4A4258'); return k.rect(5, 5, 3, 3, '#E8E0F0').rect(9, 9, 3, 3, '#B8AEC8').contour(E); },
  'éventail': () => { const k = c(28, 15); for (let i = 0; i <= 14; i++) k.trait(13.5, 14, 13.5 + Math.cos(Math.PI + (i / 14) * Math.PI) * 13, 14 + Math.sin(Math.PI + (i / 14) * Math.PI) * 13, i % 2 ? '#A04A6A' : '#D88AA4', 2); return k.ovale(13.5, 13, 2, 1.6, '#3A3448'); },
  // Au bord de l'eau.
  galet: () => c(16, 10).ovale(7.5, 5, 7, 4, '#8A5A70').ovale(6, 3.6, 4, 1.8, '#B8849A').contour('#3C1D3E'),
  escargot: () => rond(c(20, 13).rect(2, 9, 15, 3, '#D8A89A').rect(15, 4, 2, 6, '#D8A89A').point(14, 3, '#D8A89A').point(18, 3, '#D8A89A').ovale(8, 6, 5, 5, '#A06A7C'), 8, 6, 2.6, '#6A3854').contour('#3C1D3E'),
} as const satisfies Record<string, Dessin>;

export type Trouvaille = keyof typeof DESSINS;
export const TROUVAILLES = Object.keys(DESSINS) as Trouvaille[];
const faits = new Map<Trouvaille, Calque>();
export function trouvaille(quoi: Trouvaille): Calque {
  let d = faits.get(quoi);
  if (!d) faits.set(quoi, (d = DESSINS[quoi]()));
  return d;
}
