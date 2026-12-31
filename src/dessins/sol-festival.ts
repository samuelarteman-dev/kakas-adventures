// Le sol du festival raconte trois jours de fête, et les plateformes sont des objets perdus.
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type Zone } from '../regles/monde';
import { Calque, couleur, eteindre, hasard } from './calque';
import type { DecorFestival } from './fonds-festival';
import { smileyCaca } from './graffitis';

const ENCRE = '#0E0A1A';

/** Du bruit tout doux : la terre fait des vagues, pas des briques. */
function vagues(x: number, y: number, g: number): number {
  return Math.sin(x * 0.031 + g) * 5 + Math.sin(x * 0.083 + y * 0.05 + g * 2) * 3 + Math.sin(y * 0.11 - x * 0.02) * 2;
}

/** `d` : distance à l'air libre, en demi-px. `lire(x, y)` prend des px de la zone. */
export function peindreTerre(c: Calque, zone: Zone, mur: readonly string[], contour: string, lire: (x: number, y: number) => number): void {
  const rampe = mur.map((m) => couleur(m));
  const trait = couleur(contour);
  const [ox, oy] = [zone.col * TUILE, zone.lig * TUILE];
  const plat = zone.decor === 'paroi' || zone.decor === 'sousLeToit' || zone.decor === 'carreVip';
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) {
    const v = lire(x, y);
    if (v === 0) continue;
    const [mx, my] = [x + ox, y + oy];
    if (v <= 2) {
      c.pixels[y * c.l + x] = trait;
      continue;
    }
    if (plat) {
      // Des caisses de matériel : coins renforcés, rainures, un liseré clair en haut.
      const [ix, iy] = [mx % 48, my % 32];
      const bord = ix === 0 || iy === 0;
      const ton = v < 7 ? 3 : bord ? 0 : iy === 1 || ix === 1 ? 2 : (ix < 6 || ix > 42) && (iy < 6 || iy > 26) ? 2 : 1;
      c.pixels[y * c.l + x] = rampe[ton]!;
      continue;
    }
    const prof = v / 2 + vagues(mx, my, zone.numero) * 0.8 + (hasard(mx >> 1, my >> 1, 7) - 0.5) * 4;
    let ton = prof < 7 ? 3 : prof < 19 ? 2 : prof < 36 ? 1 : 0;
    // Des cailloux, avec leur face éclairée.
    const [cx, cy] = [Math.floor(mx / 11), Math.floor(my / 9)];
    if (ton > 0 && hasard(cx, cy, 91) > 0.86) {
      const r = Math.hypot((mx % 11) - 5, ((my % 9) - 4) * 1.3);
      if (r < 3.4) ton = Math.min(4, r < 2.2 && my % 9 < 4 ? ton + 1 : ton);
      else if (r < 4.4) ton--;
    }
    c.pixels[y * c.l + x] = rampe[ton]!;
  }
}

export const TROUVAILLES = ['bracelet', 'lunettes', 'botte', 'programme', 'canette', 'gobelet', 'tong', 'badge', 'bouchons', 'chaussette'] as const;
export function dessinerTrouvaille(quoi: (typeof TROUVAILLES)[number], v: number): Calque {
  const c = new Calque(26, 22);
  const vif = ['#5AE8D8', '#FF6AB8', '#FFE05A', '#8AF06A'][v % 4]!;
  switch (quoi) {
    case 'bracelet':
      // Un bracelet lumineux, encore un peu allumé.
      for (let a = 0.6; a < 6.1; a += 0.05) c.point(12 + Math.cos(a) * 8, 10 + Math.sin(a) * 5, vif).point(12 + Math.cos(a) * 7, 10 + Math.sin(a) * 4.4, couleur(vif, 0.4));
      return c;
    case 'lunettes':
      c.ovale(6, 10, 5, 4, '#2A1C40').ovale(17, 13, 5, 4, '#2A1C40').ovale(6, 10, 3.4, 2.6, '#E05A90').ovale(17, 13, 3.4, 2.6, '#E05A90');
      return c.trait(10, 9, 13, 12, '#2A1C40').trait(21, 12, 25, 6, '#2A1C40').point(4, 9, '#FFD0E4').point(15, 12, '#FFD0E4');
    case 'botte':
      return c.rect(7, 1, 8, 14, '#3E9A5C').rect(7, 11, 16, 7, '#3E9A5C').ovale(20, 14, 4, 3.5, '#3E9A5C').rect(6, 18, 19, 2, '#1E4A30').rect(7, 1, 8, 2, '#9AE0A8').rect(8, 4, 1, 9, '#7CCF90').contour(ENCRE);
    case 'programme':
      c.forme([[2, 5], [21, 2], [23, 17], [5, 19]], '#C8C0DC').trait(5, 8, 18, 6, '#6A5A90').trait(6, 11, 15, 10, '#6A5A90').trait(6, 14, 19, 12, '#6A5A90');
      return c.forme([[16, 13], [24, 9], [24, 19]], 0).coller(smileyCaca(7, '#D8B040', '#4A3010'), 12, 11);
    case 'canette':
      return c.rect(3, 6, 18, 10, vif).rect(3, 7, 18, 1, '#FFFFFF').rect(3, 14, 18, 2, couleur('#1A1030', 0.35)).rect(1, 7, 2, 8, '#B8B8C8').rect(21, 7, 2, 8, '#B8B8C8').rect(10, 6, 3, 10, couleur('#1A1030', 0.25)).contour(ENCRE);
    case 'gobelet':
      return c.forme([[4, 4], [20, 6], [18, 18], [7, 17]], '#D05A5A').trait(4, 4, 20, 6, '#FFD0D0').forme([[6, 9], [19, 10], [18, 13], [7, 12]], '#F0E8F0').contour(ENCRE);
    case 'tong':
      return c.ovale(12, 12, 11, 4.5, '#E0A03A').ovale(12, 11, 10, 3.6, '#F0C86A').trait(14, 11, 7, 6, '#B03A6A', 2).trait(14, 11, 10, 14, '#B03A6A', 2).contour(ENCRE);
    case 'badge':
      return c.coller(smileyCaca(17, '#E8C23A', '#4A3010', ENCRE), 3, 2);
    case 'bouchons':
      return c.ovale(7, 12, 4, 3, '#F08A3A').ovale(16, 9, 4, 3, '#F08A3A').rect(8, 10, 5, 5, '#F8B070').rect(17, 7, 5, 5, '#F8B070').contour(ENCRE);
    case 'chaussette':
      return c.rect(8, 2, 7, 12, '#D8D0E8').rect(8, 11, 14, 6, '#D8D0E8').rect(8, 3, 7, 2, '#5A8AE0').rect(8, 7, 7, 1, '#5A8AE0').ovale(20, 14, 3, 3, '#5A8AE0').contour(ENCRE);
  }
}

/** Enfouis dans la boue, sous les pieds de Kaka. Et de l'herbe piétinée au bord. */
export function habillerTerre(c: Calque, monde: Monde, zone: Zone, dessus: readonly [string, string], mur: readonly string[]): void {
  const decor = zone.decor as DecorFestival;
  if (decor === 'paroi' || decor === 'sousLeToit' || decor === 'carreVip') return;
  const plein = (col: number, lig: number): boolean => tuileEn(monde, zone.col + col, zone.lig + lig) === TUILES.MUR;
  for (let col = 0; col < zone.colonnes; col++) for (let lig = 0; lig < zone.lignes; lig++) {
    if (!plein(col, lig) || lig === 0 || plein(col, lig - 1) || tuileEn(monde, zone.col + col, zone.lig + lig - 1) === TUILES.EAU) continue;
    // Des touffes d'herbe qui n'ont pas tenu trois jours.
    for (let i = 0; i < TUILE; i++) {
      const h = hasard(col * 16 + i, zone.numero, 61);
      if (h > 0.72) c.rect(col * TUILE + i, lig * TUILE - (h > 0.93 ? 2 : 1), 1, 2, h > 0.86 ? dessus[0] : dessus[1]);
    }
  }
  // Un objet tous les 40 à 60 px, jamais deux fois de suite le même.
  let dernier = -1;
  for (let x = 14, i = 0; x < c.l - 30; x += 34 + hasard(i, zone.numero, 62) * 24, i++) {
    let n = Math.floor(hasard(i, zone.numero, 63) * TROUVAILLES.length);
    if (n === dernier) n = (n + 1) % TROUVAILLES.length;
    dernier = n;
    const y = SOUS_TERRE + hasard(i, zone.numero, 64) * 18;
    if (!plein(Math.floor(x / TUILE), Math.floor(y / TUILE)) || !plein(Math.floor((x + 26) / TUILE), Math.floor((y + 20) / TUILE)) || !plein(Math.floor(x / TUILE), Math.floor((y + 20) / TUILE)) || !plein(Math.floor((x + 26) / TUILE), Math.floor(y / TUILE))) continue;
    c.coller(eteindre(dessinerTrouvaille(TROUVAILLES[n]!, i), mur[1]!, decor === 'porte' ? 0.2 : 0.3), Math.round(x), Math.round(y));
  }
}
/** Une tuile sous le bord du sol : la boue recouvre tout le reste. */
const SOUS_TERRE = 10 * TUILE + 8;

export type ObjetPerdu = 'matelas' | 'glacière' | 'enceinte' | 'tapis' | 'téléphone' | 'tongs' | 'bouchons' | 'bracelet' | 'gobelet' | 'caisson' | 'flycase';
const LARGES: readonly ObjetPerdu[] = ['matelas', 'glacière', 'enceinte', 'téléphone', 'tapis'];
const ETROITS: readonly ObjetPerdu[] = ['tongs', 'bouchons', 'téléphone', 'glacière', 'gobelet', 'bracelet'];
/** Quel objet sert de plateforme ici. Deux voisins ne se ressemblent pas. */
export function objetPerdu(decor: DecorFestival, col: number, lig: number, tuiles: number): ObjetPerdu {
  if (decor === 'paroi') return tuiles % 2 || (col + lig) % 3 === 0 ? 'enceinte' : 'caisson';
  if (decor === 'sousLeToit' || decor === 'carreVip') return 'flycase';
  const liste = tuiles >= 3 ? LARGES : ETROITS;
  return liste[Math.floor(hasard(col, lig, 71) * 97 + col) % liste.length]!;
}

/** L'objet, vu de côté : son dessus est plat et clair, c'est là qu'on marche. `l` en px, 18 px de haut. */
export function dessinerObjetPerdu(quoi: ObjetPerdu, l: number): Calque {
  const c = new Calque(l, 18);
  const boite = (h: number, corps: string, clair: string, ombre: string): Calque => c.rect(1, 0, l - 2, h, ENCRE).rect(0, 1, l, h - 2, ENCRE).rect(1, 1, l - 2, h - 2, corps).rect(1, 1, l - 2, 2, clair).rect(1, h - 3, l - 2, 2, ombre);
  switch (quoi) {
    case 'matelas':
      boite(11, '#3E8AD8', '#C8E8FF', '#2A5EA0');
      for (let x = 7; x < l - 4; x += 8) c.rect(x, 1, 1, 9, '#2A5EA0').rect(x + 1, 3, 2, 5, '#5AA4E8');
      return c.rect(1, 0, 9, 1, ENCRE).rect(2, 1, 8, 3, '#E8F6FF').rect(l - 3, 8, 3, 3, '#F0D040');
    case 'glacière':
      boite(17, '#D84A5A', '#FFFFFF', '#8E2A3C').rect(1, 1, l - 2, 5, '#F0F0F8').rect(1, 5, l - 2, 1, '#A8A8C0').rect(l / 2 - 7, 7, 14, 2, '#F0F0F8');
      // La pastille du festival.
      return c.coller(smileyCaca(8, '#FFD23A', '#4A3010'), 3, 7);
    case 'enceinte': case 'caisson': {
      boite(17, '#2C2E4C', '#B8C4F0', '#181A30').rect(1, 3, l - 2, 1, '#4A5080');
      const n = quoi === 'caisson' ? 1 : Math.floor(l / 16);
      for (let i = 0; i < n; i++) {
        const cx = quoi === 'caisson' ? l / 2 - 0.5 : 8 + i * 16 - 0.5;
        c.ovale(cx, 10, 5.4, 5.4, '#0A0C1C').ovale(cx, 10, 4.2, 4.2, '#4A5288').ovale(cx, 10, 2.6, 2.6, '#262C54').point(cx, 9.5, '#C8D4FF');
      }
      if (quoi === 'caisson') for (const x of [3, l - 9]) c.rect(x, 7, 6, 6, '#0A0C1C').rect(x + 1, 8, 4, 1, '#4A5080').rect(x + 1, 10, 4, 1, '#4A5080');
      return c;
    }
    case 'tapis':
      // Un tapis de sol roulé, avec ses deux sangles.
      boite(12, '#4A9A7A', '#C0F0D8', '#2A6250').ovale(4, 6, 3, 4.4, '#2A6250').ovale(4, 6, 1.6, 2.6, '#9AE0C0');
      return c.rect(l * 0.35, 0, 3, 12, '#F0A03A').rect(l * 0.7, 0, 3, 12, '#F0A03A');
    case 'téléphone':
      // Quelqu'un l'a perdu écran allumé. Quarante-trois appels en absence.
      boite(10, '#3A3658', '#D8D4F8', '#221E3C').rect(4, 3, l - 11, 5, '#6AE0F0').rect(5, 4, 5, 3, '#FF5A6A');
      return c.rect(l - 6, 4, 3, 3, '#12101E').rect(12, 4, l * 0.3, 1, '#F0FFFF').rect(12, 6, l * 0.2, 1, '#F0FFFF');
    case 'tongs':
      boite(8, '#F0A83A', '#FFF0B8', '#B06A1C').rect(l / 2 - 1, 0, 2, 8, ENCRE);
      for (const x of [l * 0.22, l * 0.72]) c.trait(x, 1, x + 5, 5, '#C83A7A', 2).trait(x + 10, 1, x + 5, 5, '#C83A7A', 2);
      return c;
    case 'bouchons':
      boite(12, '#E8E0F4', '#FFFFFF', '#A898C4').rect(3, 4, 9, 5, '#F08A3A').rect(3, 4, 9, 1, '#FFC890');
      return c.rect(15, 5, l - 19, 1, '#6A5A90').rect(15, 7, l - 22, 1, '#6A5A90');
    case 'bracelet':
      // Un bracelet d'entrée, tout neuf. Il a dû glisser.
      boite(8, '#E0408A', '#FFB8DC', '#8E2058').coller(smileyCaca(6, '#FFD23A', '#4A3010'), 3, 1);
      for (let x = 13; x < l - 5; x += 5) c.rect(x, 4, 3, 1, '#FFE4F2');
      return c.rect(l - 4, 1, 3, 6, '#F4E8F8');
    case 'gobelet':
      // Une pile de gobelets, couchée.
      boite(12, '#D85A4A', '#FFD8C8', '#8E342A');
      for (let x = 5; x < l - 8; x += 5) c.rect(x, 1, 1, 10, '#8E342A').rect(x + 1, 1, 1, 10, '#F49A8A');
      return c.rect(l - 8, 1, 7, 10, '#F4E4E0').rect(l - 8, 9, 7, 2, '#B89A98');
    case 'flycase':
      boite(12, '#22382E', '#B8F0D0', '#0E1A14');
      for (const x of [1, l - 5]) c.rect(x, 1, 4, 4, '#8AA89A').rect(x, 7, 4, 4, '#8AA89A');
      return c;
  }
}
