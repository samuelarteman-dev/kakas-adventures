// Ce qu'on trouve sous le sol de la station : des plaques vitrées, et tout ce que l'équipage a perdu, ou caché.
import { Calque } from './calque';
import { dessinerMicrobe, type Microbe } from './betes-station';

const E = '#0E0C16';
const c = (l: number, h: number): Calque => new Calque(l, h);

/** Une plaque vitrée dans le plancher : on voit ce qui passe dessous. 40 × 24. */
function vitree(dedans: (k: Calque) => unknown): Calque {
  const k = c(40, 24).rect(0, 0, 40, 24, E).rect(1, 1, 38, 22, '#6E7C94').rect(1, 1, 38, 1, '#C4D0E0').rect(3, 3, 34, 18, E).rect(4, 4, 32, 16, '#1A1C30');
  dedans(k);
  for (const [x, y] of [[1, 1], [37, 1], [1, 21], [37, 21]] as const) k.rect(x, y, 2, 2, '#3A4458');
  return k.trait(8, 19, 17, 4, '#8AA0C0').trait(11, 19, 20, 4, '#56688A');
}
const ecrou = (r: number, t: string): Calque => {
  const k = c(r * 2 + 2, r * 2 + 2);
  for (let y = 0; y < k.h; y++) for (let x = 0; x < k.l; x++) { const [i, j] = [Math.abs(x - r - 0.5), Math.abs(y - r - 0.5)]; if (Math.max(i, i * 0.5 + j * 0.87) < r && Math.hypot(i, j) > r * 0.45) k.point(x, y, y < r ? '#D0D8E4' : t); }
  return k.contour(E);
};
const legume = (dessin: (k: Calque) => Calque): Calque => dessin(c(20, 24)).contour(E);
const germe = (qui: Microbe) => (): Calque => dessinerMicrobe(c(30, 30), qui, 14.5, 14.5, 8, 0, 0, 'calme').contour(E);

export const TROUVAILLES_STATION = {
  'plaque aux tuyaux': () => vitree((k) => k.rect(4, 6, 32, 5, '#4E6A8E').rect(4, 6, 32, 1, '#A8C4E0').rect(4, 14, 32, 4, '#8A5A66').rect(4, 14, 32, 1, '#C89AA4').rect(23, 4, 5, 16, '#5E7A6E').rect(23, 4, 1, 16, '#A8C8B8').rect(21, 8, 9, 2, E)),
  'plaque aux câbles': () => vitree((k) => { ['#B85A6E', '#4E9AAC', '#6A7AC8', '#8A9AAC', '#4EAA86'].forEach((t, i) => { for (let x = 4; x < 36; x++) k.rect(x, 6 + i * 2.6 + Math.sin(x * 0.24 + i) * 2, 1, 1, t); }); return k.rect(26, 5, 3, 14, '#C4D0E0'); }),
  'plaque à la souris': () => vitree((k) => k.rect(4, 17, 32, 3, '#4A4460').ovale(24, 13, 6, 4, '#8A84A0').ovale(17, 11, 3.6, 3.4, '#A49EB8').ovale(18, 7, 2.2, 2.4, '#C89AB0').point(15, 11, '#FFFFFF').point(14, 11, E).trait(29, 13, 34, 8, '#C89AB0').rect(9, 14, 4, 3, '#D0B8A0')),
  'plaque au saucisson': () => vitree((k) => { for (const [x, l] of [[7, 13], [22, 10], [31, 7]] as const) k.rect(x + 1, 4, 1, 3, '#D8CCBC').rect(x, 6, 4, l, '#A04A56').rect(x, 6, 1, l, '#D88A94').point(x + 2, 9, '#F0D0C8').point(x + 1, 13, '#F0D0C8').rect(x, 6 + l, 4, 1, '#D8CCBC'); return k.rect(12, 14, 9, 5, '#C8C0D0').rect(13, 16, 6, 1, E); }),
  // La cabine.
  chaussette: () => c(16, 20).rect(3, 1, 6, 12, '#7A98BE').rect(3, 1, 6, 3, '#E8E0D8').rect(3, 7, 6, 2, '#C8DCF0').ovale(9, 15, 6, 4, '#7A98BE').contour(E),
  pantoufle: () => c(24, 12).ovale(11.5, 7, 11, 4.4, '#A8607A').ovale(15, 5, 7, 4, '#C88AA0').ovale(5, 5, 4, 2, '#3A2430').ovale(17, 3, 2, 2, '#F0D8E0').contour(E),
  'carte à jouer': () => c(14, 20).rect(0, 0, 14, 20, '#E4DCD4').rect(2, 2, 3, 3, '#C8505E').rect(9, 15, 3, 3, '#C8505E').forme([[7, 6], [10, 10], [7, 14], [4, 10]], '#C8505E').contour(E),
  bouton: () => c(12, 12).ovale(5.5, 5.5, 5, 5, '#8E7AA8').ovale(5.5, 5.5, 3.6, 3.6, '#B4A0CC').point(4, 4, E).point(7, 4, E).point(4, 7, E).point(7, 7, E),
  // Le conduit.
  'petite trappe': () => { const k = c(28, 22).rect(0, 0, 28, 22, E).rect(1, 1, 26, 20, '#32427C').rect(1, 1, 26, 1, '#8FA6E0').rect(4, 4, 20, 14, '#1C2658'); for (let y = 6; y < 17; y += 3) k.rect(6, y, 16, 1, '#5A70B4'); return k; },
  voyants: () => { const k = c(30, 12).rect(0, 0, 30, 12, E).rect(1, 1, 28, 10, '#1C2658'); ['#4EC0A0', '#B85A66', '#6A7AC0', '#4EC0A0'].forEach((t, i) => k.rect(3 + i * 6.6, 4, 4, 4, t).point(3 + i * 6.6, 4, '#E4F0FF')); return k; },
  ventilo: () => { const k = c(22, 22).ovale(10.5, 10.5, 10.5, 10.5, '#5A70B4').ovale(10.5, 10.5, 9, 9, '#0A0F2A'); for (let i = 0; i < 4; i++) k.forme([[10.5, 10.5], [10.5 + Math.cos(i * 1.57) * 8, 10.5 + Math.sin(i * 1.57) * 8], [10.5 + Math.cos(i * 1.57 + 0.8) * 8, 10.5 + Math.sin(i * 1.57 + 0.8) * 8]], '#3E5298'); return k.ovale(10.5, 10.5, 2, 2, '#A4B4E4'); },
  'gros écrou': () => ecrou(7, '#7A88B0'),
  'petit écrou': () => ecrou(4, '#8A94A8'),
  fusible: () => c(20, 8).rect(0, 1, 5, 6, '#A8B4CC').rect(15, 1, 5, 6, '#A8B4CC').rect(5, 2, 10, 4, '#D8E4F4').rect(5, 4, 10, 1, '#B85A66').contour(E),
  prise: () => c(26, 12).rect(0, 3, 9, 6, '#4A5A8E').rect(9, 4, 3, 1, '#C8D0E4').rect(9, 7, 3, 1, '#C8D0E4').trait(16, 6, 25, 3, '#4A5A8E', 2).rect(13, 3, 5, 6, '#4A5A8E').contour(E),
  // Le labo.
  fiole: () => c(16, 20).rect(5, 0, 5, 7, '#C8E4E0').forme([[5, 6], [10, 6], [15, 18], [0, 18]], '#C8E4E0').forme([[4, 11], [11, 11], [14, 17], [1, 17]], '#4EB48A').ovale(7, 14, 1, 1, '#D8F8EC').contour(E),
  loupe: () => c(20, 20).trait(12, 12, 18, 18, '#8A6478', 3).ovale(7, 7, 7, 7, '#A8B4B4').ovale(7, 7, 5, 5, '#3E6A66').ovale(5, 5, 2, 1.6, '#C8F0E8').contour(E),
  aimant: () => c(18, 16).ovale(8.5, 7, 8, 7, '#B8505E').ovale(8.5, 8, 4, 4, 0).rect(5, 8, 8, 8, 0).rect(1, 7, 4, 8, '#B8505E').rect(13, 7, 4, 8, '#B8505E').rect(1, 12, 4, 3, '#D8E0E8').rect(13, 12, 4, 3, '#D8E0E8').contour(E),
  pipette: () => c(8, 24).ovale(3.5, 4, 3, 4, '#C8668E').rect(2, 7, 4, 2, '#A8B4B4').rect(3, 9, 2, 13, '#C8E4E0').rect(3, 16, 2, 5, '#8E66C4').contour(E),
  pile: () => c(10, 20).rect(3, 0, 4, 2, '#C8D0D8').rect(0, 2, 10, 17, '#4E7A74').rect(0, 2, 10, 5, '#C88A7A').rect(1, 2, 2, 17, '#A8D4CC').rect(4, 10, 3, 1, '#FFFFFF').rect(5, 9, 1, 3, '#FFFFFF').contour(E),
  engrenage: () => { const k = c(20, 20); for (let i = 0; i < 8; i++) k.rect(8.5 + Math.cos(i * 0.785) * 7.6, 8.5 + Math.sin(i * 0.785) * 7.6, 3, 3, '#6E8A8A'); return k.ovale(9.5, 9.5, 7, 7, '#6E8A8A').ovale(8.5, 8.5, 5, 5, '#A4C0BC').ovale(9.5, 9.5, 2.6, 2.6, '#16302E').contour(E); },
  'germe vert': germe('vert'),
  'germe violet': germe('violet'),
  'germe rose': germe('rose'),
  'germe bleu': germe('bleu'),
  bulles: () => { const k = c(20, 18); for (const [x, y, r] of [[5, 12, 4], [13, 7, 5], [16, 14, 2.6], [6, 3, 2.4]] as const) k.ovale(x, y, r, r, '#5E9A90').ovale(x, y, r - 1, r - 1, '#1E4440').point(x - r * 0.4, y - r * 0.4, '#D8F8F0'); return k; },
  // La cantine.
  fourchette: () => c(10, 24).rect(1, 0, 1, 8, '#C8D0E4').rect(4, 0, 2, 8, '#C8D0E4').rect(8, 0, 1, 8, '#C8D0E4').rect(1, 7, 8, 3, '#C8D0E4').rect(4, 10, 2, 13, '#C8D0E4').contour(E),
  'sachet repas': () => c(20, 22).rect(0, 0, 20, 22, '#7A8A9C').rect(0, 0, 20, 2, '#D8DCEC').rect(3, 6, 14, 9, '#D8D4C8').rect(6, 9, 8, 1, E).rect(6, 11, 5, 1, E).rect(1, 2, 1, 19, '#C8D4E4').contour(E),
  assiette: () => c(26, 10).ovale(12.5, 5, 12, 4, '#A8B0C8').ovale(12.5, 4, 11, 3, '#E4E8F4').ovale(12.5, 4, 6, 1.6, '#A8605A').contour(E),
  'glaçon': () => c(16, 16).rect(1, 1, 14, 14, '#7AA8C4').rect(2, 2, 12, 12, '#A8D0E4').rect(3, 3, 5, 3, '#F0FAFF').trait(4, 13, 12, 5, '#D8F0FA').contour(E),
  tasse: () => c(20, 14).rect(1, 1, 12, 12, '#D8D4DC').rect(2, 2, 10, 2, '#6A4A3E').rect(13, 3, 4, 2, '#D8D4DC').rect(16, 3, 2, 7, '#D8D4DC').rect(13, 8, 4, 2, '#D8D4DC').contour(E),
  saucisson: () => c(28, 12).ovale(13.5, 5.5, 13, 5, '#A04A56').ovale(12, 4, 10, 2, '#C87A84').rect(6, 6, 2, 2, '#F0D0C8').rect(13, 7, 2, 1, '#F0D0C8').rect(19, 5, 2, 2, '#F0D0C8').contour(E),
  nouille: () => { const k = c(26, 14); for (let i = 0; i < 48; i++) k.rect(1 + i * 0.5, 6 + Math.sin(i * 0.42) * 5, 2, 2, i % 4 ? '#D8B888' : '#F0D8B0'); return k; },
  // Les semis : le potager de l'espace.
  carotte: () => legume((k) => k.forme([[4, 8], [15, 8], [10, 23]], '#C8705A').rect(6, 11, 5, 1, '#A05040').rect(8, 15, 4, 1, '#A05040').trait(9, 8, 5, 1, '#3E8E66', 2).trait(10, 8, 14, 1, '#3E8E66', 2)),
  radis: () => legume((k) => k.ovale(9.5, 13, 6, 6, '#C85A92').ovale(7.5, 11, 2.4, 2.4, '#F0B4D0').trait(9, 18, 11, 23, '#E8D0DC').trait(9, 8, 5, 1, '#3E8E66', 2).trait(10, 8, 15, 2, '#3E8E66', 2)),
  navet: () => legume((k) => k.ovale(9.5, 13, 7, 6, '#D8C8E4').rect(3, 9, 14, 4, '#9A5AAE').trait(9, 18, 10, 23, '#D8C8E4').trait(9, 7, 6, 0, '#3E8E66', 2).trait(10, 7, 13, 0, '#3E8E66', 2)),
  'pomme de terre': () => c(20, 14).ovale(9.5, 6.5, 9, 6, '#A87E8A').ovale(7, 5, 5, 3, '#C89EA8').point(5, 9, E).point(12, 4, E).point(14, 9, E).contour(E),
  oignon: () => legume((k) => k.ovale(9.5, 14, 7, 6, '#A85A7A').forme([[6, 9], [13, 9], [10, 2]], '#A85A7A').trait(6, 11, 6, 18, '#D89AB4').trait(12, 11, 13, 18, '#7A3A5A').trait(9, 20, 8, 23, '#D8C8D0')),
  'étiquette': () => c(16, 24).rect(7, 9, 2, 14, '#8A7A9A').rect(0, 0, 16, 11, '#D8C8E4').rect(2, 3, 10, 1, E).rect(2, 6, 6, 1, E).contour(E),
  // La jungle.
  'gros noyau': () => c(16, 18).ovale(7.5, 9, 7, 8, '#6A3E4A').ovale(5.5, 6, 3, 3.6, '#A06A78').trait(9, 3, 11, 14, '#4A2632').contour(E),
  'scarabée': () => c(22, 18).ovale(10.5, 9, 8, 7, '#3E4A9A').ovale(8.5, 7, 4, 3, '#8A9AE0').rect(10, 3, 1, 13, E).ovale(18, 9, 3, 3.6, '#2A2A5E').trait(4, 3, 1, 0, E).trait(4, 14, 1, 17, E).trait(14, 2, 16, 0, E).trait(14, 15, 16, 17, E).contour(E),
  'petite fougère': () => { const k = c(18, 24); for (let i = 0; i < 9; i++) k.trait(9, 22 - i * 2, 9 - (9 - i), 19 - i * 2, '#3E8E66').trait(9, 22 - i * 2, 9 + (9 - i), 19 - i * 2, '#1C5A44'); return k.rect(9, 3, 1, 21, '#6AC094'); },
  // Le compost.
  'épluchure': () => { const k = c(26, 18); for (let i = 0; i < 40; i++) k.rect(4 + i * 0.44, 8 + Math.sin(i * 0.3) * 6, 3, 3, i % 3 ? '#A8686A' : '#D89A94'); return k.contour(E); },
  coquille: () => c(18, 14).ovale(8.5, 7, 8, 7, '#D8CCDC').rect(0, 0, 18, 6, 0).forme([[1, 7], [4, 3], [7, 7]], '#D8CCDC').forme([[7, 7], [10, 2], [13, 7]], '#D8CCDC').ovale(5, 9, 2, 1.4, '#FFFFFF').contour(E),
  'sachet de thé': () => c(18, 24).trait(9, 0, 9, 8, '#D8D0DC').rect(5, 0, 8, 5, '#C85A7A').rect(2, 8, 13, 15, '#B8A8A0').rect(4, 14, 9, 7, '#6A4A4A').rect(3, 9, 1, 13, '#E4D8D0').contour(E),
  chou: () => c(16, 20).rect(2, 12, 12, 7, '#7A8E5E').ovale(7.5, 8, 7, 7, '#5E7A4E').ovale(5, 6, 3, 2.6, '#9AB488').ovale(10, 8, 2, 2, '#9AB488').contour(E),
  'marc de café': () => c(22, 14).ovale(10.5, 8, 10, 5, '#2E1C2A').ovale(10.5, 6, 8, 3, '#4A303E').point(7, 5, '#8A6A7A').point(12, 6, '#8A6A7A').point(15, 8, '#8A6A7A').contour(E),
  // Chez ODILE. Rien ne dépasse, même dessous.
  'petit siphon': () => c(22, 22).ovale(10.5, 10.5, 10, 10, '#8AA4B4').ovale(10.5, 10.5, 8, 8, '#DCE8F0').rect(6, 6, 2, 2, '#5E7A8A').rect(13, 6, 2, 2, '#5E7A8A').rect(6, 13, 2, 2, '#5E7A8A').rect(13, 13, 2, 2, '#5E7A8A').rect(9, 9, 3, 3, '#5E7A8A'),
  'œil de verre': () => c(20, 14).ovale(9.5, 6.5, 9, 6, '#7E9AAC').ovale(9.5, 6.5, 7.6, 4.6, '#142430').ovale(9.5, 6.5, 3.6, 3.6, '#2EA87A').ovale(9.5, 6.5, 1.4, 1.8, '#04100C').point(8, 5, '#D8FFF0'),
  pastille: () => c(14, 14).ovale(6.5, 6.5, 6.4, 6.4, '#8AB4C0').ovale(6.5, 6.5, 4.6, 4.6, '#C8E4E8').rect(4, 6, 6, 1, '#FFFFFF'),
  'éponge à récurer': () => c(24, 14).rect(1, 1, 22, 12, '#C8A8B8').rect(1, 1, 22, 4, '#5E9A8A').point(6, 8, '#8A6478').point(12, 10, '#8A6478').point(17, 8, '#8A6478').contour('#5E7A8A'),
  vanne: () => { const k = c(20, 20); for (let a = 0; a < 6.3; a += 0.06) k.rect(9 + Math.cos(a) * 7.6, 9 + Math.sin(a) * 7.6, 2, 2, '#B85A66'); return k.trait(3, 10, 16, 10, '#B85A66', 2).trait(10, 3, 10, 16, '#B85A66', 2).ovale(9.5, 9.5, 2.4, 2.4, '#DCE8F0'); },
  'plaque aux écrous': () => c(28, 20).rect(0, 0, 28, 20, '#8AA4B4').rect(1, 1, 26, 18, '#C8DAE4').rect(3, 3, 3, 3, '#5E7A8A').rect(22, 3, 3, 3, '#5E7A8A').rect(3, 14, 3, 3, '#5E7A8A').rect(22, 14, 3, 3, '#5E7A8A').rect(9, 9, 10, 1, '#5E7A8A'),
  // Le cargo.
  cadenas: () => c(16, 20).ovale(7.5, 6, 5.4, 5.4, '#A88A50').ovale(7.5, 6, 3, 3.4, 0).rect(1, 8, 14, 11, '#8A6420').rect(1, 8, 14, 2, '#D8B478').rect(7, 12, 2, 4, '#120E08').contour('#120E08'),
  crochet: () => c(16, 24).rect(6, 0, 4, 9, '#8A6A3A').ovale(7.5, 15, 7, 7, '#8A6A3A').ovale(7.5, 15, 4, 4, 0).rect(0, 9, 5, 8, 0).rect(2, 14, 3, 3, '#C8A468').contour('#120E08'),
  'bobine de sangle': () => c(20, 18).rect(1, 0, 18, 3, '#5A441C').rect(1, 15, 18, 3, '#5A441C').rect(3, 3, 14, 12, '#8A5A4A').rect(3, 5, 14, 1, '#C89A84').rect(3, 9, 14, 1, '#C89A84').rect(3, 12, 14, 1, '#C89A84').contour('#120E08'),
} as const satisfies Record<string, () => Calque>;

