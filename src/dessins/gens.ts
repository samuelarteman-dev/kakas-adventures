// Les humains des décors : les voisins de l'immeuble, l'équipage de la station. Que des adultes, tous inventés.
// Kévin, lui, n'a jamais de visage : on ne le voit que de dos, ou coupé par une porte.
import { Calque } from './calque';
import type { Humeur, Regard } from './rats';

export type Personne =
  | 'cuisinière' | 'régime' | 'voisine' | 'commandante' | 'mécano' | 'savante' | 'cantinier' | 'jardinière' | 'dormeur' | 'gourmand' | 'pilote';
export const GENS = { l: 60, h: 64, x: 30, sol: 62 } as const;

interface Allure { peau: readonly [string, string]; cheveux: string; coupe: 'chignon' | 'court' | 'long' | 'chauve' | 'afro' | 'toque' | 'bonnet' | 'queue'; habit: readonly [string, string]; barbe?: true; large?: true }
const ENCRE = '#17131E';
const ALLURES: Record<Personne, Allure> = {
  'cuisinière': { peau: ['#9A6A5A', '#C08E7A'], cheveux: '#2A2030', coupe: 'chignon', habit: ['#8A4A5A', '#B87480'], large: true },
  'régime': { peau: ['#C89A8E', '#E8C4B8'], cheveux: '#7A5A5A', coupe: 'chauve', habit: ['#5A7A8A', '#86A8B4'], large: true, barbe: true },
  voisine: { peau: ['#B88878', '#DCB4A4'], cheveux: '#8E8A98', coupe: 'chignon', habit: ['#5E5A86', '#8A86B4'] },
  commandante: { peau: ['#8A5E54', '#B48476'], cheveux: '#241C2A', coupe: 'afro', habit: ['#4A5E86', '#7A90B8'] },
  'mécano': { peau: ['#C89A8E', '#E8C4B8'], cheveux: '#8E5A4A', coupe: 'court', habit: ['#8A6A4E', '#B4947A'], barbe: true, large: true },
  savante: { peau: ['#B88E7A', '#DEBCA6'], cheveux: '#1E1C2C', coupe: 'long', habit: ['#B4C0C8', '#E4ECF0'] },
  cantinier: { peau: ['#A87A68', '#CEA490'], cheveux: '#F0F0F4', coupe: 'toque', habit: ['#B8B4BC', '#ECE8EC'], large: true },
  'jardinière': { peau: ['#7E564E', '#A67A6C'], cheveux: '#2E2230', coupe: 'queue', habit: ['#4E7A5E', '#7EAA88'] },
  dormeur: { peau: ['#C89A8E', '#E8C4B8'], cheveux: '#5A4A3E', coupe: 'bonnet', habit: ['#6A5A8E', '#9A8ABC'] },
  gourmand: { peau: ['#B88878', '#DCB4A4'], cheveux: '#4A3038', coupe: 'court', habit: ['#4A6E86', '#7A9EB4'], large: true },
  pilote: { peau: ['#A87A68', '#CEA490'], cheveux: '#6A3E3A', coupe: 'queue', habit: ['#5A5E7A', '#8A8EAE'] },
};

/** Quelqu'un, debout. Les pieds en (30, 62). `vue` : 0 ou 1. */
export function dessinerPersonne(qui: Personne, vue: number, regard: Regard, humeur: Humeur = 'calme'): Calque {
  const { peau: [ombre, peau], cheveux, coupe, habit: [tissu, clair], barbe, large } = ALLURES[qui];
  const c = new Calque(GENS.l, GENS.h);
  const [x, sol] = [GENS.x, GENS.sol];
  const v = vue % 2;
  const cote = regard || 1;
  const demi = large ? 10 : 8;
  const haut = sol - 36 + (humeur === 'calme' || humeur === 'soleil' ? v : 0);
  // Les jambes, le buste, le col.
  for (const p of [-1, 1]) c.rect(x + p * 4 - 3, sol - 16, 6, 14, tissu).rect(x + p * 4 - 3 + (p > 0 ? 1 : -1), sol - 3, 7, 3, '#2E2A38');
  c.rect(x - demi, haut + 3, demi * 2, 19, tissu).rect(x - demi + 1, haut + 2, demi * 2 - 2, 1, tissu).rect(x - demi + 2, haut + 4, demi, 16, clair).rect(x - demi, haut + 19, demi * 2, 2, ENCRE);
  c.rect(x - 2, haut - 1, 5, 4, ombre);
  const bras = (p: number, vx: number, vy: number): void => void c.trait(x + p * (demi - 2) - 1, haut + 4, x + vx, vy, tissu, 4).rect(x + vx, vy, 4, 4, peau);
  if (humeur === 'bravo') for (const p of [-1, 1]) bras(p, p * (13 - v * 3) - 2, haut - 14 + v * 2);
  else if (humeur === 'peur') bras(1, 1, haut - 3), bras(-1, -5, haut - 3);
  else occuperMains(c, qui, v, x, haut, cote, bras);
  if (qui === 'savante') c.rect(x - 1, haut + 3, 1, 16, '#8A98A4').rect(x + cote * 5 - 1, haut + 7, 3, 4, '#5AA08A');
  if (qui === 'cuisinière' || qui === 'cantinier') c.rect(x - demi + 2, haut + 8, demi * 2 - 4, 14, '#E8E0DC').rect(x - 5, haut + 12, 9, 1, '#B8A8A8');
  if (qui === 'jardinière') c.rect(x - 5, haut + 6, 10, 14, '#3E5E4A').rect(x - 5, haut + 2, 2, 5, '#3E5E4A').rect(x + 3, haut + 2, 2, 5, '#3E5E4A');
  if (['commandante', 'mécano', 'gourmand', 'pilote'].includes(qui)) c.rect(x - cote * 6 - 1, haut + 6, 4, 3, qui === 'commandante' ? '#D8B0C0' : '#A8C8C8').rect(x - demi, haut + 13, demi * 2, 1, ENCRE);
  tete(c, x, haut - 8, regard, humeur, ombre, peau, cheveux, coupe, barbe);
  return c.contour(ENCRE);
}

function tete(c: Calque, x: number, y: number, regard: Regard, humeur: Humeur, ombre: string, peau: string, cheveux: string, coupe: Allure['coupe'], barbe?: true): void {
  const cote = regard || 1;
  if (coupe === 'afro') c.ovale(x, y - 2, 10.5, 9.5, cheveux);
  if (coupe === 'long') c.rect(x - 8, y - 3, 16, 13, cheveux);
  if (coupe === 'queue') c.ovale(x - cote * 9, y - 1, 3, 5, cheveux);
  c.ovale(x, y, 7, 8, peau).ovale(x - cote * 4, y + 1, 3, 5, ombre).ovale(x - cote * (regard ? 5 : 7), y + 1, 1.6, 2, regard ? ombre : peau);
  if (!regard) c.ovale(x + 7, y + 1, 1.6, 2, peau);
  if (barbe) c.ovale(x + regard * 1.5, y + 5, 5.4, 3.6, cheveux);
  // Le nez dit où il regarde.
  c.rect(x + regard * 6 - 1, y + 1, 3, 3, ombre);
  const yeux = regard ? [regard * 1 - 1, regard * 5 - 1] : [-4, 3];
  yeux.forEach((dx, i) => {
    if (humeur === 'bravo') c.point(x + dx, y, ENCRE).point(x + dx + 1, y - 1, ENCRE).point(x + dx + 2, y, ENCRE);
    else c.rect(x + dx, y - 2, 3, humeur === 'peur' ? 4 : 3, '#F8F6F0').rect(x + dx + (regard > 0 ? 1 : regard < 0 ? 0 : i ? 0 : 1), y - 1, 2, 2, ENCRE).rect(x + dx, y - 4 - (humeur === 'peur' ? 1 : 0), 3, 1, cheveux === '#F0F0F4' ? ombre : cheveux);
  });
  // Le soleil entre : chacun met ses lunettes, même celui qui dort.
  if (humeur === 'soleil') {
    c.rect(x + (regard ? regard * 3 - 5 : -7), y - 2, regard ? 10 : 14, 1, ENCRE);
    for (const dx of yeux) c.rect(x + dx - 1, y - 2, 5, 4, ENCRE).rect(x + dx, y - 1, 2, 1, '#F0C878');
  }
  const bx = x + regard * 3;
  if (humeur === 'peur') c.ovale(bx, y + 6, 1.6, 2, '#5A1C2C');
  else if (humeur === 'bravo') c.ovale(bx, y + 5.4, 3, 2, '#5A1C2C').rect(bx - 2, y + 4, 4, 1, '#FFFFFF');
  else if (humeur === 'miam') c.rect(bx - 2, y + 5, 4, 1, '#5A1C2C').rect(bx, y + 6, 2, 2, '#D8607A');
  else c.rect(bx - 2, y + 5, 4, 1, '#7A3A44');
  switch (coupe) {
    case 'chignon': c.ovale(x, y - 6, 7.4, 3.6, cheveux).ovale(x - cote * 3, y - 11, 4, 3.4, cheveux).rect(x - cote * 7 - 1, y - 5, 2, 6, cheveux); break;
    case 'court': c.ovale(x, y - 6, 7.6, 3.6, cheveux).rect(x - cote * 7 - 1, y - 5, 3, 6, cheveux).rect(x + cote * 2, y - 10, 4, 2, cheveux); break;
    case 'long': c.ovale(x, y - 6, 8, 4, cheveux).rect(x - cote * 8 - (cote > 0 ? 0 : 1), y - 4, 3, 14, cheveux); break;
    case 'queue': c.ovale(x, y - 6, 7.4, 3.6, cheveux).rect(x - cote * 7 - 1, y - 4, 3, 4, cheveux); break;
    case 'chauve': c.rect(x - cote * 7 - 1, y - 2, 2, 5, cheveux).rect(x - 2, y - 6, 4, 1, '#FFF0E8'); break;
    case 'afro': c.ovale(x, y - 7, 9, 4, cheveux); break;
    case 'toque': c.rect(x - 7, y - 10, 14, 5, '#ECE8EC').ovale(x - 4, y - 13, 5, 4, '#FFFFFF').ovale(x + 4, y - 13, 5, 4, '#E0DCE4').ovale(x, y - 15, 5, 4, '#F4F2F6'); break;
    case 'bonnet': c.ovale(x, y - 6, 7.6, 4, '#6A5A8E').rect(x - 8, y - 4, 16, 2, '#C8C0DC').trait(x, y - 9, x - cote * 9, y - 6, '#6A5A8E', 3).ovale(x - cote * 10, y - 3, 2, 2, '#ECE8F4'); break;
  }
}

function occuperMains(c: Calque, qui: Personne, v: number, x: number, haut: number, cote: number, bras: (p: number, vx: number, vy: number) => void): void {
  switch (qui) {
    case 'cuisinière': case 'cantinier':
      // Elle touille. Ça sent jusqu'au sous-sol.
      c.trait(x + cote * (14 + v * 2), haut + 2, x + cote * 16, haut + 12, '#A8B4BC', 2);
      bras(cote, cote * (12 + v * 2) - 2, haut + 2);
      return bras(-cote, -cote * 12 - 2, haut + 15);
    case 'régime': c.ovale(x + cote * 14, haut + 8 + v, 3, 3, '#7AA06A').rect(x + cote * 14, haut + 4 + v, 1, 2, '#4A3A44'); bras(cote, cote * 11 - 2, haut + 9 + v); return bras(-cote, -cote * 6 - 2, haut + 12);
    case 'savante': c.rect(x + cote * 13 - 2, haut + 2, 5, 11, '#9AC8D0').rect(x + cote * 13 - 2, haut + 7 + v, 5, 6 - v, '#8A6AB8').rect(x + cote * 13 - 3, haut + 1, 7, 1, '#E4F4F8'); bras(cote, cote * 11 - 2, haut + 12); return bras(-cote, -cote * 9 - 2, haut + 15);
    case 'commandante': case 'pilote': c.rect(x + cote * 11 - 4, haut + 9, 9, 7, '#2E3A4E').rect(x + cote * 11 - 3, haut + 10, 7, 5, v ? '#7AC0B0' : '#5A9A92'); bras(cote, cote * 9 - 2, haut + 14); return bras(-cote, cote * 5 - 2, haut + 12);
    case 'mécano': c.trait(x + cote * 13, haut + 4 - v * 3, x + cote * 15, haut + 16, '#A8B4C0', 3).ovale(x + cote * 13, haut + 2 - v * 3, 3, 3, '#A8B4C0').rect(x + cote * 13, haut - 2 - v * 3, 2, 3, '#17131E'); bras(cote, cote * 13 - 2, haut + 12 - v * 2); return bras(-cote, -cote * 12 - 2, haut + 16);
    case 'jardinière': c.rect(x + cote * 14 - 4, haut + 10, 9, 8, '#7A94A4').trait(x + cote * 18, haut + 11, x + cote * 24, haut + 7 + v, '#7A94A4', 2); bras(cote, cote * 12 - 2, haut + 9); return bras(-cote, -cote * 10 - 2, haut + 15);
    case 'gourmand': c.trait(x + cote * 11, haut - 2 + v, x + cote * 13, haut + 8, '#C8D0D8').ovale(x + cote * 11, haut - 4 + v, 3, 2.4, '#D8C0A0'); bras(cote, cote * 11 - 2, haut + 7); return bras(-cote, -cote * 9 - 2, haut + 14);
    default: bras(1, 10, haut + 16 + v); return bras(-1, -13, haut + 16 + v);
  }
}
