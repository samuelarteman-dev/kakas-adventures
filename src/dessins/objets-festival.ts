// Ce qui peuple le festival. Étape 2 : des formes simples et lisibles, l'habillage viendra après.
// Règle du niveau : ce qui blesse a un contour clair, ce qui ne blesse pas n'en a pas.
import { Calque, couleur } from './calque';

const DANGER = '#FFF8DC';
const ENCRE = '#17121C';
const OLIVE = ['#2C3614', '#465420', '#66782E'] as const;

/** Un caca qui n'est pas Kaka : vert olive foncé. Il tombe avec un contour clair, il porte avec un contour épais. */
export function dessinerCacaOlive(tombe: boolean): Calque {
  const [ombre, corps, clair] = OLIVE;
  if (tombe) {
    const c = new Calque(28, 28);
    c.ovale(13.5, 20, 10.5, 5, corps).ovale(13.5, 13, 7.5, 4, corps).ovale(13.5, 7, 4, 3.5, corps);
    c.rect(5, 23, 17, 2, ombre).rect(8, 15, 11, 1, ombre).ovale(9, 18.5, 3.5, 1, clair).ovale(10.5, 11.5, 2.5, 1, clair).ovale(12, 5.5, 1.5, 1, clair);
    return c.contour(ENCRE).contour(DANGER);
  }
  // Posé, il est plat dessus : on voit qu'on peut y monter.
  const c = new Calque(36, 26);
  c.rect(5, 2, 26, 9, corps).rect(3, 9, 30, 9, corps).rect(2, 16, 32, 9, corps).rect(5, 2, 26, 2, clair).rect(3, 10, 30, 1, clair).rect(2, 17, 32, 1, clair);
  c.rect(5, 8, 26, 1, ombre).rect(3, 15, 30, 1, ombre).rect(2, 23, 32, 2, ombre);
  return c.contour(ENCRE);
}

/** Une feuille de PQ, avec ses pointillés. `onde` : comment elle se plie, de -1 à 1. */
export function dessinerPQ(onde: number): Calque {
  const c = new Calque(18, 12);
  for (let x = 0; x < 16; x++) {
    const y = 4 + Math.round(Math.sin((x / 15) * Math.PI * 1.5 + onde) * 2 * onde);
    c.rect(1 + x, y, 1, 5, '#FFFFFF').rect(1 + x, y + 4, 1, 1, '#B8C4D6');
    if (x === 5 || x === 10) c.rect(1 + x, y + 1, 1, 3, '#B8C4D6');
  }
  return c;
}

/** Un petit carré brillant, fermé. Il ne blesse pas. */
export function dessinerEmballage(brille: boolean): Calque {
  const c = new Calque(10, 10).rect(0, 0, 10, 10, '#6A3FD0').rect(1, 1, 8, 8, brille ? '#D9C8FF' : '#A98BFF');
  c.ovale(4.5, 4.5, 2.6, 2.6, brille ? '#FFFFFF' : '#CDBBFF').rect(0, 2, 10, 1, '#8A63E8').rect(0, 7, 10, 1, '#8A63E8');
  return brille ? c.rect(1, 1, 2, 2, '#FFFFFF') : c;
}

/** Une mouche mélomane, 16 × 12 : casque sur les oreilles, yeux rouges, sourire béat. */
export function dessinerMouche(aile: number): Calque {
  const c = new Calque(20, 18);
  c.ovale(5, 6 - aile, 4, 2, '#D8F4FF').ovale(14, 6 - aile, 4, 2, '#D8F4FF');
  c.ovale(9.5, 11, 7, 4.5, '#3A3450').ovale(9.5, 10, 6, 3, '#544C74');
  c.rect(5, 9, 4, 3, '#FF3B3B').rect(11, 9, 4, 3, '#FF3B3B').rect(6, 9, 1, 1, '#FFC4C4').rect(12, 9, 1, 1, '#FFC4C4');
  c.rect(7, 13, 6, 1, '#FFFFFF').point(6, 12, '#FFFFFF').point(13, 12, '#FFFFFF');
  // Le casque : c'est là qu'il faut sauter.
  c.rect(4, 4, 12, 2, '#FFC61A').rect(2, 7, 3, 5, '#FFC61A').rect(15, 7, 3, 5, '#FFC61A').rect(5, 4, 10, 1, '#FFF3A8');
  return c.contour(ENCRE).contour(DANGER);
}

/** Un nuage vert, un peu transparent. Il ne blesse pas : pas de contour. */
export function dessinerNuageVert(l: number, h: number): Calque {
  const c = new Calque(l, h);
  const pose = (x: number, y: number, rx: number, ry: number, teinte: string, opacite: number): void => void c.ovale(l * x, h * y, l * rx, h * ry, couleur(teinte, opacite));
  pose(0.27, 0.62, 0.25, 0.32, '#6FE07A', 0.6);
  pose(0.72, 0.6, 0.26, 0.34, '#6FE07A', 0.6);
  pose(0.5, 0.42, 0.28, 0.38, '#8CF29A', 0.65);
  pose(0.42, 0.34, 0.13, 0.14, '#D2FFD8', 0.7);
  return c;
}

/** Un rouleau de PQ neuf sur son support, 24 × 42. Il se met à briller au passage de Kaka. */
export function dessinerRouleau(allume: boolean): Calque {
  const c = new Calque(24, 42);
  const [papier, ombre] = allume ? ['#FFFFFF', '#FFE27A'] : ['#D5DAE4', '#9AA3B4'];
  c.rect(10, 20, 4, 20, '#7E8AA0').rect(11, 20, 1, 20, '#C6D0E0').rect(5, 38, 14, 3, '#7E8AA0').rect(5, 38, 14, 1, '#C6D0E0');
  c.rect(2, 4, 20, 16, papier!).rect(2, 17, 20, 3, ombre!).rect(18, 4, 4, 16, ombre!).ovale(5, 11.5, 3, 7.5, papier!).ovale(5, 11.5, 1.4, 3, '#5A6478');
  // La feuille qui dépasse.
  c.rect(15, 18, 7, 9, papier!).rect(15, 26, 7, 1, ombre!);
  return c.contour(ENCRE);
}

/** Un trou de cabine vu d'en dessous, 52 × 12. Occupé, une ombre ronde le bouche. */
export function dessinerTrou(libre: boolean): Calque {
  const c = new Calque(52, 14).rect(0, 0, 52, 9, '#E9EEF4').rect(0, 8, 52, 1, '#8794A8').rect(2, 0, 48, 9, libre ? '#FFF3B0' : '#0D0816');
  if (libre) return c.rect(2, 0, 48, 3, '#FFFFFF');
  return c.ovale(16, 5, 12, 7, '#0D0816').ovale(35, 5, 12, 7, '#0D0816').rect(25, 0, 2, 11, '#30244A');
}

export type RegardZonzon = 'tourne' | 'vise' | 'pleure';
/** DJ ZONZON, 72 × 48 en vol, 72 × 28 couchée au ras du sol. Une diode allumée par coup encore à porter. */
export function dessinerZonzon(couchee: boolean, diodes: number, regard: RegardZonzon, vue: number, blesse: boolean): Calque {
  const [l, h] = [72, couchee ? 28 : 48];
  const c = new Calque(l + 4, h + 4);
  const [cx, cy] = [l / 2 + 1.5, couchee ? 18 : 28];
  const aile = vue % 2 ? 3 : 0;
  c.ovale(cx - 24, cy - (couchee ? 5 : 10) + aile, 11, couchee ? 4 : 8, '#BDE8D2').ovale(cx + 24, cy - (couchee ? 5 : 10) + aile, 11, couchee ? 4 : 8, '#BDE8D2');
  c.ovale(cx, cy, 25, couchee ? 10 : 19, '#2B2540').ovale(cx, cy - 2, 22, couchee ? 7 : 15, '#443B62');
  // Le casque, énorme. Son dessus est la cible.
  c.rect(cx - 22, 3, 44, 6, '#1FC46C').rect(cx - 22, 3, 44, 2, '#C8FFDC');
  for (const cote of [-1, 1]) c.ovale(cx + cote * 25, cy - 1, 6, couchee ? 8 : 12, '#1FC46C').ovale(cx + cote * 25, cy - 1, 3, couchee ? 5 : 8, '#0F5A36');
  for (let i = 0; i < 3; i++) c.rect(cx - 13 + i * 10, 5, 6, 3, i < diodes ? '#FF3B3B' : '#0A2416');
  // Les yeux : ils tournent, visent, ou pleurent.
  for (const cote of [-1, 1]) {
    const [ox, oy, r] = [cx + cote * 10, cy - (couchee ? 1 : 3), couchee ? 5 : 7];
    c.ovale(ox, oy, r + 1, r, '#8C1020').ovale(ox, oy, r, r - 1, regard === 'vise' ? '#FFD84A' : '#FF3B3B');
    if (regard === 'pleure') c.rect(ox - 1, oy + r - 1, 3, h - oy - r - 2, '#7CC6F2');
    else {
      const a = (vue / 8) * Math.PI * 2;
      const [dx, dy] = regard === 'vise' ? [0, 0] : [Math.cos(a) * (r - 3), Math.sin(a) * (r - 3)];
      c.ovale(ox + dx, oy + dy, 2, 2, '#2A0208');
    }
  }
  if (!couchee) c.rect(cx - 7, cy + 9, 14, 2, '#FFFFFF').rect(cx - 9, cy + 7, 2, 2, '#FFFFFF').rect(cx + 7, cy + 7, 2, 2, '#FFFFFF');
  c.contour(ENCRE);
  return blesse ? c.contour(DANGER) : c;
}

export type PoseColombin = 'debout' | 'bras levés' | 'allongé';
const BRUN = ['#6B3716', '#8A4B20', '#B86C34'] as const;
/** Colombin : jogging, banane en bandoulière, claquettes, lunettes de soleil. Tourné vers la droite. `l` et `h` : son corps, en px. */
export function dessinerColombin(l: number, h: number, pose: PoseColombin, blesse: boolean): Calque {
  const c = new Calque(l + 4, h + 4);
  const [ombre, corps, clair] = BRUN;
  const lunettes = (x: number, y: number, large: number): void => {
    c.rect(x, y, large, 2, ENCRE).rect(x + 1, y + 1, large * 0.4, 4, '#101018').rect(x + large * 0.55, y + 1, large * 0.42, 4, '#101018').rect(x + 2, y + 2, 2, 1, '#9AD4FF');
  };
  if (pose === 'allongé') {
    // Il bascule vers l'avant : ses trois étages se suivent, de plus en plus petits, et sa pointe part devant. Ses bras aussi.
    const [bas, haut] = [h + 1, 2];
    const etage = (x: number, rx: number, y1: number, y2: number): void => {
      c.ovale(2 + x, (y1 + y2) / 2, rx, (y2 - y1) / 2, corps).ovale(2 + x - rx * 0.2, y1 + 4, rx * 0.5, 1.5, clair);
    };
    c.trait(l * 0.7, h * 0.78, l - 1, h * 0.86, corps, 4).trait(l * 0.74, h * 0.66, l - 1, h * 0.62, corps, 4);
    etage(l * 0.25, l * 0.24, haut, bas - 2);
    etage(l * 0.52, l * 0.2, haut, bas - 5);
    etage(l * 0.76, l * 0.15, haut, bas - 8);
    c.ovale(l * 0.93, h * 0.32, l * 0.06, h * 0.12, corps);
    c.trait(2 + l * 0.38, h * 0.3, 2 + l * 0.38, h * 0.72, ombre).trait(2 + l * 0.65, h * 0.26, 2 + l * 0.65, h * 0.62, ombre);
    // Le jogging et une claquette, restés sur la rive.
    c.rect(2 + l * 0.05, 2 + h * 0.52, l * 0.3, h * 0.36, '#2A5BD0').rect(2 + l * 0.05, 2 + h * 0.6, l * 0.3, 2, '#FFFFFF').rect(2 + l * 0.08, 2 + h * 0.88, l * 0.2, h * 0.12, '#D8323A');
    c.rect(2 + l * 0.46, 2 + h * 0.4, l * 0.12, h * 0.2, '#F0C020');
    lunettes(l * 0.7, h * 0.3, l * 0.17);
    c.rect(l * 0.78, h * 0.56, l * 0.08, 2, '#FFFFFF');
  } else {
    const cx = l / 2 + 1.5;
    c.ovale(cx, 2 + h * 0.76, l * 0.48, h * 0.22, corps).ovale(cx, 2 + h * 0.46, l * 0.38, h * 0.2, corps).ovale(cx, 2 + h * 0.2, l * 0.24, h * 0.17, corps).ovale(cx + l * 0.05, 2 + h * 0.06, l * 0.08, h * 0.06, corps);
    c.ovale(cx - l * 0.2, 2 + h * 0.4, l * 0.1, h * 0.06, clair).ovale(cx - l * 0.1, 2 + h * 0.14, l * 0.07, h * 0.05, clair).rect(cx - l * 0.32, 2 + h * 0.6, l * 0.64, 2, ombre);
    // Le jogging, avec sa bande, et les claquettes sur les chaussettes.
    c.rect(cx - l * 0.44, 2 + h * 0.7, l * 0.88, h * 0.22, '#2A5BD0').rect(cx - l * 0.44, 2 + h * 0.76, l * 0.88, 2, '#FFFFFF').rect(cx - 2, 2 + h * 0.84, 4, h * 0.08, ombre);
    for (const cote of [-1, 1]) c.rect(cx + cote * l * 0.24 - l * 0.13, 2 + h * 0.91, l * 0.26, h * 0.05, '#FFFFFF').rect(cx + cote * l * 0.24 - l * 0.15, 2 + h * 0.95, l * 0.32, h * 0.05, '#D8323A');
    // La banane en bandoulière.
    c.trait(cx - l * 0.3, 2 + h * 0.36, cx + l * 0.3, 2 + h * 0.62, '#E8E0F4', 2).rect(cx + l * 0.05, 2 + h * 0.5, l * 0.24, h * 0.11, '#F0C020');
    lunettes(cx - l * 0.12, 2 + h * 0.18, l * 0.38);
    c.rect(cx + l * 0.02, 2 + h * 0.31, l * 0.18, 2, '#FFFFFF');
    if (pose === 'bras levés') for (const cote of [-1, 1]) c.trait(cx + cote * l * 0.34, 2 + h * 0.42, cx + cote * l * 0.42, 2 + h * 0.04, corps, 4);
  }
  c.contour(ENCRE);
  return blesse ? c.contour(DANGER) : c;
}

/** Tout ce qu'il reste de lui : le jogging, qui flotte. */
export const dessinerJogging = (): Calque =>
  new Calque(26, 10).rect(1, 3, 24, 6, '#2A5BD0').rect(1, 5, 24, 1, '#FFFFFF').rect(1, 1, 7, 4, '#2A5BD0').rect(18, 1, 7, 4, '#2A5BD0').contour(ENCRE);

/** Le tabouret VIP de Kakette, 20 × 22. */
export const dessinerTabouret = (): Calque =>
  new Calque(20, 22).rect(1, 1, 18, 5, '#D8323A').rect(1, 1, 18, 1, '#FF9A9A').rect(9, 6, 3, 13, '#E0AC2C').rect(4, 18, 13, 3, '#E0AC2C').contour(ENCRE);
