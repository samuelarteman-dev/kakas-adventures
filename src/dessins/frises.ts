// Les écrans de pause et de score, aux couleurs de leur niveau : une frise en haut, une frise en bas, et une palette.
import { Calque, hasard } from './calque';

/** Une robe par niveau. Les boutons et le voile sont dans « apparence.css », sous le même nom. */
export const ROBES = [
  { nom: 'egouts', titre: '#D6F2C4', contour: '#12363A', accent: '#FFC46A', encre: '#2C1A0C' },
  { nom: 'station', titre: '#D8EEFF', contour: '#141C44', accent: '#8CF0C0', encre: '#0C2038' },
  { nom: 'festival', titre: '#FFE9A0', contour: '#5A1F3E', accent: '#FFD84A', encre: '#3B0E2C' },
] as const;

/** La largeur d'un motif, en px du jeu : il se répète tout le long. */
export const FRISE = { l: 96, h: 22 } as const;

/** La frise du haut, puis celle du bas. */
export function dessinerFrise(niveau: number, bas: boolean): Calque {
  const c = new Calque(FRISE.l, FRISE.h);
  if (niveau === 0) return bas ? quai(c) : voute(c);
  if (niveau === 1) return bas ? plancher(c) : plafond(c);
  return bas ? assistance(c) : guirlande(c);
}

/** De la brique mouillée, un tuyau, et ce qui en goutte. */
function voute(c: Calque): Calque {
  c.rect(0, 0, 96, 12, '#0E2426');
  for (let y = 0; y < 2; y++) for (let x = -1; x < 6; x++) {
    const bx = x * 16 + (y % 2) * 8;
    c.rect(bx + 1, y * 6, 14, 5, hasard(x + 6, y, 2201) > 0.5 ? '#2A5450' : '#234A48').rect(bx + 1, y * 6, 14, 1, '#3E726A');
  }
  c.rect(0, 12, 96, 1, '#081416').rect(0, 13, 96, 5, '#4A7E7C').rect(0, 13, 96, 1, '#9AD0BC').rect(0, 16, 96, 2, '#2A5450').rect(0, 18, 96, 1, '#081416');
  for (const x of [20, 68]) c.rect(x, 12, 6, 7, '#081416').rect(x + 1, 12, 4, 6, '#C88A4A').rect(x + 1, 12, 4, 1, '#FFC46A');
  for (const [x, h] of [[8, 3], [40, 2], [44, 3], [84, 3]] as const) c.rect(x, 19, 1, h, '#6FA45A').rect(x + 1, 19, 1, h - 1, '#8CC46E');
  return c;
}
/** Le bord du quai, et l'eau où un canard attend son heure. */
function quai(c: Calque): Calque {
  c.rect(0, 13, 96, 9, '#1E4E4A');
  for (let x = 0; x < 96; x++) c.point(x, 12 + Math.round(Math.sin((x / 96) * Math.PI * 8) * 0.7), '#9AD0BC');
  for (const [x, y, l] of [[6, 17, 12], [30, 19, 8], [52, 16, 10], [76, 19, 14]] as const) c.rect(x, y, l, 1, '#4A8E7C');
  // Un canard de bain, dessiné pour l'occasion.
  return c.ovale(48, 10, 7, 4, '#D8A83A').ovale(53, 5, 4, 4, '#E8BC50').rect(56, 5, 4, 2, '#D8703A').point(54, 4, '#2A1810').rect(41, 6, 3, 3, '#D8A83A').rect(44, 9, 6, 2, '#B8862A').rect(40, 13, 17, 1, '#D6F2C4');
}
/** La coque, ses rivets, et une rampe de veilleuses. */
function plafond(c: Calque): Calque {
  c.rect(0, 0, 96, 13, '#26346A').rect(0, 0, 96, 1, '#0C1230').rect(0, 11, 96, 2, '#141C44');
  for (const x of [0, 48]) c.rect(x, 0, 1, 13, '#141C44').rect(x + 1, 0, 1, 12, '#4A62A8');
  for (const x of [5, 42, 53, 90]) c.rect(x, 3, 2, 2, '#8CA4DC').rect(x + 1, 4, 1, 1, '#141C44');
  c.rect(14, 3, 22, 6, '#141C44').rect(15, 4, 20, 4, '#1C2856').rect(62, 3, 22, 6, '#141C44');
  for (let i = 0; i < 5; i++) c.rect(64 + i * 4, 4, 2, 4, '#4A62A8');
  c.ovale(25, 6, 5, 2.4, '#0E3A30').ovale(25, 6, 1.6, 1.6, '#8CF0C0');
  c.rect(0, 13, 96, 2, '#5C74B8').rect(0, 13, 96, 1, '#A8C0F0');
  for (let x = 8; x < 96; x += 16) c.rect(x, 15, 6, 2, '#0C1230').rect(x + 1, 15, 4, 1, '#D8EEFF');
  return c;
}
/** Le plancher technique : les bandes de danger, les câbles. */
function plancher(c: Calque): Calque {
  for (let y = 6; y < 11; y++) for (let x = 0; x < 96; x++) c.point(x, y, (x + y) % 12 < 6 ? '#E0B040' : '#1A1A2C');
  c.rect(0, 5, 96, 1, '#0C1230').rect(0, 11, 96, 11, '#1C2856').rect(0, 11, 96, 1, '#5C74B8');
  for (const x of [0, 32, 64]) c.rect(x, 12, 1, 10, '#0C1230').rect(x + 1, 12, 1, 10, '#34488A');
  for (const [y, teinte] of [[15, '#8CF0C0'], [17, '#C86A8A'], [19, '#4A62A8']] as const) for (let x = 0; x < 96; x++) c.point(x, y + Math.round(Math.sin(((x + y * 7) / 96) * Math.PI * 4) * 1.2), teinte);
  return c;
}
/** Une guirlande de fanions et d'ampoules, entre deux poteaux qu'on ne voit pas. */
function guirlande(c: Calque): Calque {
  const pend = (x: number): number => 3 + Math.round(Math.sin(((x % 48) / 48) * Math.PI) * 6);
  for (let x = 0; x < 96; x++) c.rect(x, pend(x), 1, 2, '#1C0C1E');
  const teintes = ['#FF5A9A', '#FFD84A', '#6AD8E8', '#B07AF0'];
  for (let i = 0; i < 8; i++) {
    const [x, teinte] = [i * 12 + 6, teintes[i % 4]!];
    const y = pend(x) + 2;
    if (i % 2) for (let k = 0; k < 8; k++) c.rect(x - 4 + k / 2, y + k, 8 - k, 1, teinte);
    else c.rect(x - 1, y, 3, 2, '#1C0C1E').ovale(x, y + 4, 2.4, 2.8, '#FFE9A0').rect(x - 1, y + 3, 1, 2, '#FFFFFF');
  }
  return c.rect(0, 0, 96, 3, '#3A1236').rect(0, 2, 96, 1, '#FF5A9A');
}
/** Le premier rang, de dos : des têtes, et quelques bras en l'air. */
function assistance(c: Calque): Calque {
  const nuit = '#2A0C28';
  for (let i = 0; i < 9; i++) {
    const [x, y] = [i * 11 + 4, 13 + Math.round(hasard(i, 2211) * 3)];
    for (const d of [-96, 0, 96]) c.ovale(x + d, y, 4, 4.4, nuit).ovale(x + d, y + 9, 7, 7, nuit);
    if (i % 3 === 1) c.rect(x - 6, y - 8, 2, 14, nuit).rect(x + 5, y - 10, 2, 15, nuit).rect(x - 7, y - 10, 4, 3, nuit);
    if (i % 4 === 0) c.rect(x - 1, y - 7, 2, 4, nuit).rect(x + 1, y - 7, 2, 2, nuit);
  }
  return c.teinter('#8A2A6A', (x, y, avant) => avant !== 0 && c.lire(x, y - 1) === 0);
}
