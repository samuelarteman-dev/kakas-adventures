// Les fonds du festival. Étape 2 : des formes simples, et une seule ambiance de couleurs par zone.
import type { NomDecor } from '../regles/monde';
import { degrade, type Calque } from './calque';

export type DecorFestival = Extract<NomDecor, 'cuvette' | 'rangee' | 'paroi' | 'sousLeToit' | 'ruee' | 'carreVip' | 'porte'>;

/** Pour chaque zone : le ciel de haut en bas, la paroi du milieu (creux, bord éclairé), puis ce qui passe tout près. */
const TEINTES: Record<DecorFestival, { ciel: readonly string[]; paroi: readonly [string, string]; pres: readonly [string, string] }> = {
  cuvette: { ciel: ['#FBD9E8', '#F3C6DE', '#C9E9EA', '#A8E0DF'], paroi: ['#8FD6D6', '#E6FBFA'], pres: ['#F08FBC', '#FFC4DE'] },
  rangee: { ciel: ['#1F6A7C', '#2A8494', '#36A0AC'], paroi: ['#1C5C70', '#4FC0C8'], pres: ['#3E3884', '#7468C8'] },
  // La montée répète son fond de haut en bas : la dernière bande rejoint la première.
  paroi: { ciel: ['#C4F2EF', '#B0E9E6', '#A2E2DF', '#B0E9E6', '#C4F2EF'], paroi: ['#93D6D4', '#E8FFFD'], pres: ['#7CC6C6', '#D2F6F3'] },
  sousLeToit: { ciel: ['#050A08', '#0A1410', '#0F1F18'], paroi: ['#07100C', '#1F9A5C'], pres: ['#0C2A1C', '#38F08C'] },
  ruee: { ciel: ['#0B1236', '#131D50', '#1C2968'], paroi: ['#0A1030', '#3A4FA8'], pres: ['#5A1430', '#E8384A'] },
  carreVip: { ciel: ['#1E0A32', '#2F114C', '#421A66'], paroi: ['#1A082C', '#6E3A9A'], pres: ['#8A6A1C', '#FFD24A'] },
  porte: { ciel: ['#FFF0D2', '#FFE2B4', '#FFD093'], paroi: ['#FFC27E', '#FFF6E2'], pres: ['#F5A765', '#FFE4B8'] },
};

export const estFestival = (decor: NomDecor): decor is DecorFestival => decor in TEINTES;

/** Des parois de cabine en plastique : des panneaux de 64 px, avec leur rainure et leur porte. */
export function peindreFestival(decor: DecorFestival, [loin, milieu, pres]: readonly [Calque, Calque, Calque]): void {
  const { ciel, paroi: [creux, bord], pres: [ombre, clair] } = TEINTES[decor];
  degrade(loin, ciel, 0, decor === 'paroi' ? loin.h : 216);
  if (decor !== 'paroi') loin.rect(0, 216, loin.l, loin.h - 216, ciel.at(-1)!);
  for (let x = 0; x < milieu.l; x += 64) {
    milieu.rect(x, 0, 3, milieu.h, creux).rect(x + 3, 0, 1, milieu.h, bord);
    if (decor === 'paroi') continue;
    milieu.rect(x + 14, 58, 38, 1, creux).rect(x + 14, 58, 1, 130, creux).rect(x + 51, 58, 1, 130, bord).rect(x + 46, 116, 3, 6, bord);
  }
  for (let x = 40; x < pres.l; x += 128) {
    pres.rect(x, 0, 7, pres.h, ombre).rect(x + 1, 0, 2, pres.h, clair);
    if (decor === 'paroi') for (let y = 32; y < pres.h; y += 64) pres.rect(x - 2, y, 11, 6, ombre).rect(x - 1, y + 1, 9, 1, clair);
  }
}
