// Les plateformes des niveaux 1 et 2 : des objets tombés d'en haut. Même place et même largeur qu'avant, dessus plat et clair.
// Le festival a les siennes, dans sol-festival.ts.
import type { NomQuartier } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import { Calque, hasard } from './calque';

const E = '#14101C';
export type ObjetTombe =
  | 'brosse à dents' | 'boîte de sardines' | 'balcon' | 'peigne' | 'chapeau de champignon' | 'rails' | 'boîte à musique' | 'enceinte' | 'caisse de soda' | 'comptoir' | 'étagère' | 'tapis roulé' | 'gouttière'
  | 'règle' | 'tiroir ouvert' | 'bonbonne couchée' | 'râteau' | 'sac d’engrais';

const CHOIX: Partial<Record<NomQuartier, readonly ObjetTombe[]>> = {
  siphon: ['brosse à dents'], quais: ['boîte de sardines'], villeDesRats: ['balcon', 'peigne'], marche: ['étagère'], champignons: ['chapeau de champignon'],
  jouets: ['rails', 'boîte à musique'], file: ['enceinte', 'caisse de soda'], club: ['comptoir'],
  paillasses: ['règle', 'tiroir ouvert'], semis: ['râteau'], compost: ['sac d’engrais'],
};
/** Quel objet sert de plateforme ici. Deux voisins ne se ressemblent pas. */
export function objetTombe(quartier: NomQuartier, col: number, lig: number): ObjetTombe {
  const liste = CHOIX[quartier] ?? ['étagère'];
  // Au labo, chacun a sa place : la règle d'abord, le tiroir plus loin.
  if (quartier === 'paillasses') return liste[col < 30 ? 0 : 1]!;
  return liste[Math.floor(hasard(col, lig, 71) * 97 + (col >> 2) + lig) % liste.length]!;
}
/** Les longs tuyaux couchés, qui portent tout leur poids : 16 px d'épaisseur. */
const POUTRES: Partial<Record<NomQuartier, ObjetTombe>> = { marche: 'tapis roulé', jouets: 'gouttière', file: 'gouttière', quarantaine: 'bonbonne couchée' };

/** L'objet, vu de côté. `l` en px. Il pend au plus une tuile. */
export function dessinerObjetTombe(quoi: ObjetTombe, l: number): Calque {
  const c = new Calque(l, TUILE + 2);
  const boite = (h: number, corps: string, clair: string, ombre: string): Calque => c.rect(1, 0, l - 2, h, E).rect(0, 1, l, h - 2, E).rect(1, 1, l - 2, h - 2, corps).rect(1, 1, l - 2, 2, clair).rect(1, h - 3, l - 2, 2, ombre);
  switch (quoi) {
    case 'brosse à dents': {
      // Le dos du manche est bien droit : on marche dessus. Les poils pendent.
      const tete = Math.min(20, l * 0.4);
      boite(6, l > 40 ? '#7AA89A' : '#C08AA8', '#F4FAFA', l > 40 ? '#5A8478' : '#9A6A86');
      for (let x = l - tete; x < l - 2; x += 3) c.rect(x, 6, 2, 6 - ((x >> 1) & 1), '#F0F4F4').rect(x, 9, 2, 3 - ((x >> 1) & 1), x % 2 ? '#8AB0C8' : '#D88AA0');
      return c.rect(l * 0.25, 3, l * 0.2, 1, '#E4F0EC');
    }
    case 'boîte de sardines': {
      boite(13, '#6E808C', '#E4F0F4', '#4A5A66').rect(1, 3, l - 2, 1, '#A4B6C0').rect(3, 5, l - 6, 5, '#A85A62');
      for (let x = 6; x < l - 14; x += 13) c.ovale(x + 5, 7, 5, 1.6, '#D8C8BC').forme([[x + 9, 7], [x + 12, 5], [x + 12, 9]], '#D8C8BC').point(x + 2, 7, E);
      // La clé, encore accrochée.
      return c.rect(l - 5, 2, 2, 9, '#C4D0D8').rect(l - 7, 12, 6, 2, '#C4D0D8');
    }
    case 'balcon':
      boite(7, '#7E6A86', '#F0DCE8', '#54445E');
      for (let x = 3; x < l - 2; x += 5) c.rect(x, 7, 1, 7, '#2A2234').rect(x + 1, 9, 2, 1, '#2A2234');
      return c.rect(1, 14, l - 2, 2, '#4A3E58').rect(1, 14, l - 2, 1, '#8A7A98').rect(0, 6, 3, 10, '#4A3E58').rect(l - 3, 6, 3, 10, '#4A3E58');
    case 'peigne':
      boite(6, '#5E8A94', '#D8F4F4', '#3E646E');
      for (let x = 2; x < l - 2; x += 3) c.rect(x, 6, 2, 9 - (hasard(x, l) > 0.9 ? 6 : 0), '#5E8A94').rect(x, 6, 1, 9 - (hasard(x, l) > 0.9 ? 6 : 0), '#8ABAC2');
      return c;
    case 'chapeau de champignon': {
      // Plat dessus, comme coupé au couteau. Des lamelles dessous, et elles luisent.
      for (let y = 0; y < 9; y++) {
        const r = Math.max(0, 3 - y) + Math.max(0, y - 5) * 2.2;
        c.rect(r, y, l - 2 * r, 1, y === 0 || y === 8 ? E : y < 3 ? '#C8F4EC' : y < 6 ? '#3E9A9E' : '#2A7078').point(r, y, E).point(l - 1 - r, y, E);
      }
      for (let x = 8; x < l - 8; x += 3) c.rect(x, 8, 1, 3, '#7ED6CC');
      for (const x of [l * 0.22, l * 0.6, l * 0.82]) c.ovale(x, 4.4, 2.4, 1.2, '#A8E8DC');
      return c.rect(l / 2 - 3, 9, 7, 9, '#5C7F98').rect(l / 2 - 3, 9, 2, 9, '#8AAEC0');
    }
    case 'rails':
      // Un bout de voie ferrée en bois, tombé avec ses traverses.
      boite(7, '#8A7296', '#F0DCF4', '#5E4A6C').rect(1, 3, l - 2, 1, '#6E5880');
      for (let x = 4; x < l - 4; x += 8) c.rect(x, 6, 4, 6, E).rect(x + 1, 6, 2, 5, '#6A8A9A');
      return c.rect(0, 2, 2, 3, '#C8B4D4').rect(l - 2, 2, 2, 3, E);
    case 'boîte à musique':
      boite(14, '#A06A8A', '#FCE0F0', '#6E4460').rect(1, 4, l - 2, 1, '#6E4460');
      for (let x = 6; x < l - 8; x += 10) c.ovale(x + 3, 9, 2.4, 2.4, '#D8B0C8').point(x + 3, 9, '#6E4460');
      return c.rect(l - 3, 8, 3, 2, '#C8C4D4').rect(l - 2, 8, 2, 5, '#C8C4D4');
    case 'enceinte': {
      boite(16, '#2C2438', '#E8C8F0', '#181220').rect(1, 3, l - 2, 1, '#4E4060');
      for (let i = 0; i < Math.floor(l / 16); i++) c.ovale(i * 16 + 7.5, 9.5, 5.2, 5.2, '#0C0812').ovale(i * 16 + 7.5, 9.5, 4, 4, '#54466A').ovale(i * 16 + 7.5, 9.5, 2.2, 2.2, '#2A2036').point(i * 16 + 6, 8, '#C8B4E0');
      return c;
    }
    case 'caisse de soda':
      boite(15, '#A04A5A', '#FFD8D8', '#6E2C3C');
      for (let x = 4; x < l - 8; x += 9) c.rect(x, 4, 7, 7, '#3A1622').rect(x + 2, 5, 3, 6, x % 2 ? '#5E8A78' : '#7A6A9A').rect(x + 2, 5, 1, 5, '#C8D8D0');
      return c;
    case 'comptoir':
      boite(16, '#5E2A24', '#FFDCA0', '#3A1614').rect(1, 3, l - 2, 1, '#8C4A3A');
      for (let x = 4; x < l - 10; x += 14) c.rect(x, 5, 11, 8, '#45201C').rect(x + 1, 6, 9, 6, '#7A3A30').rect(x + 1, 6, 9, 1, '#A85A48');
      return c;
    case 'étagère':
      boite(8, '#6E7E74', '#E4F4E4', '#4A584E');
      for (const x of [4, l - 7]) c.rect(x, 8, 3, 7, '#3E4A44');
      return c;
    case 'tapis roulé':
      // Seize pixels d'épaisseur, comme le tuyau qu'il remplace.
      c.rect(0, 0, l, 16, E).rect(1, 1, l - 2, 14, '#8A4A5E').rect(1, 1, l - 2, 2, '#F4D4D8').rect(1, 3, l - 2, 2, '#B87486').rect(1, 12, l - 2, 3, '#5E2C40');
      for (let x = 14; x < l - 12; x += 12) c.forme([[x, 8], [x + 4, 5], [x + 8, 8], [x + 4, 11]], '#D8B8A8').forme([[x + 2, 8], [x + 4, 6.5], [x + 6, 8], [x + 4, 9.5]], '#4E6A78');
      for (const x of [0, l - 10]) c.rect(x, 0, 10, 16, E).rect(x + 1, 1, 8, 14, '#C89AA0').ovale(x + 4.5, 8, 3, 5, '#6E3A4C').ovale(x + 4.5, 8, 1.4, 2.6, '#D8B8A8').rect(x + 1, 1, 8, 1, '#F4D4D8');
      for (const x of [l * 0.33, l * 0.66]) c.rect(x, 0, 4, 16, E).rect(x + 1, 0, 2, 16, '#C8BCA0');
      return c;
    case 'règle': {
      // Une règle de laborantin, graduée. Il manque un centimètre : personne ne sait où il est.
      boite(9, '#A8C8C0', '#F4FFFB', '#6E9A90').rect(1, 6, l - 2, 1, '#8AB0A6');
      for (let x = 3, n = 0; x < l - 3; x += 3, n++) c.rect(x, 3, 1, n % 5 ? 2 : 4, '#1E3A38');
      for (let x = 12; x < l - 8; x += 30) c.rect(x, 7, 3, 1, '#C85A7A');
      return c.ovale(l - 6, 5, 1.6, 1.6, '#1E3A38').rect(l * 0.4, 9, 2, 3, '#6E9A90');
    }
    case 'tiroir ouvert':
      // Resté ouvert depuis l'expérience 11. Il en dépasse des choses.
      boite(12, '#4E7A74', '#D4FCEC', '#2C5250').rect(1, 3, l - 2, 1, '#2C5250').rect(l / 2 - 8, 5, 16, 3, E).rect(l / 2 - 7, 5, 14, 1, '#A8D4CC');
      for (const x of [3, l - 5]) c.rect(x, 12, 2, 4, '#2C5250');
      return c.rect(8, 11, 6, 6, '#C8E4E0').rect(8, 14, 6, 3, '#C8668E').trait(l - 16, 12, l - 11, 17, '#8E66C4', 2);
    case 'bonbonne couchée':
      c.rect(0, 0, l, 16, E).rect(1, 1, l - 2, 14, '#4E7A8A').rect(1, 1, l - 2, 2, '#D8F0F8').rect(1, 3, l - 2, 2, '#7AA8B8').rect(1, 12, l - 2, 3, '#2E5262');
      for (let x = 20; x < l - 16; x += 40) c.rect(x, 1, 14, 14, '#C8D8D4').rect(x, 1, 14, 2, '#FFFFFF').rect(x + 3, 6, 8, 1, E).rect(x + 3, 9, 5, 1, E);
      for (const x of [0, l - 8]) c.rect(x, 0, 8, 16, E).rect(x + 1, 1, 6, 14, '#8A9AA4').rect(x + 1, 1, 6, 2, '#F0F8FC').rect(x + 2, 6, 4, 4, '#B85A66');
      return c;
    case 'râteau':
      // Le manche est couché, bien plat. Les dents pendent. On connaît la suite.
      boite(6, '#A07A8A', '#FCE4F4', '#6E4A5E');
      c.rect(l - 14, 0, 13, 7, E).rect(l - 13, 1, 11, 5, '#A4A8BC').rect(l - 13, 1, 11, 2, '#F4F0FF');
      for (let x = l - 13; x < l - 2; x += 4) c.rect(x, 7, 2, 7, '#A4A8BC').rect(x, 7, 1, 7, '#DCE0EC');
      return c.rect(6, 6, 4, 2, '#C85A6A').rect(2, 2, 7, 3, '#C85A6A');
    case 'sac d’engrais': {
      // Pleins à craquer, bien tassés dessus. L'étiquette dit « maison ». Elle ne dit pas quelle maison.
      boite(16, '#8A7A76', '#FFECE4', '#5A4C4C').rect(1, 3, l - 2, 2, '#B4A29C');
      const n = Math.max(1, Math.round(l / 32));
      for (let i = 0; i < n; i++) {
        const [a, b] = [Math.round((i * l) / n), Math.round(((i + 1) * l) / n)];
        if (i) c.rect(a - 1, 1, 2, 15, E);
        c.rect(a + 2, 1, 1, 14, '#D8C8C0').ovale((a + b) / 2, 9.5, 5, 4.4, '#D8CCC4').ovale((a + b) / 2, 8.6, 2, 2.4, '#2E7A56').rect((a + b) / 2, 9, 1, 4, '#1C5A44').rect(b - 5, 13, 3, 3, '#1E1420');
      }
      return c;
    }
    case 'gouttière':
      // Un vieux circuit de billes : l'eau y coule encore.
      c.rect(0, 0, l, 16, E).rect(0, 1, l, 14, '#5E6E8A').rect(0, 1, l, 2, '#D8E4F4').rect(0, 3, l, 1, '#8A9CB8').rect(0, 11, l, 4, '#3A4660');
      for (let x = 8; x < l; x += 24) c.rect(x, 0, 5, 16, E).rect(x + 1, 1, 3, 14, '#A06A8A').rect(x + 1, 1, 3, 2, '#FCE0F0').rect(x + 11, 6, 3, 3, '#2A344A');
      return c.rect(0, 0, 1, 16, E).rect(l - 1, 0, 1, 16, E);
  }
}

/** Un long objet qui porte de tout son poids, à la place des anciens tubes. */
export const dessinerPoutre = (quartier: NomQuartier, l: number): Calque => dessinerObjetTombe(POUTRES[quartier] ?? 'étagère', l);

/** Une petite table pliante, de 32 px. Elle bascule quand Kaka est trop gros. */
export function dessinerTable(): Calque {
  const c = new Calque(2 * TUILE, TUILE).rect(1, 0, 30, 5, E).rect(0, 1, 32, 3, E).rect(1, 1, 30, 3, '#A8605A').rect(1, 1, 30, 1, '#FFDCB8');
  return c.trait(5, 5, 14, 15, '#77757F', 2).trait(26, 5, 17, 15, '#77757F', 2).rect(12, 9, 8, 1, '#4A4852');
}
