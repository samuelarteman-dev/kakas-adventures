// Les habitants des égouts : des rats debout, habillés, chacun son métier. Et les souris en blouse de la station.
// Ils vivent dans le décor. Rien à voir avec les rats qui mordent : ceux-là courent à quatre pattes.
import { Calque } from './calque';

/** Où ils regardent : à gauche, droit devant, à droite. */
export type Regard = -1 | 0 | 1;
/** Ce qu'ils pensent de Kaka. */
/** « soleil » : le même que d'habitude, avec des lunettes noires. */
export type Humeur = 'calme' | 'bravo' | 'peur' | 'miam' | 'soleil';
export type Tenue =
  | 'pêcheur' | 'marin' | 'accordéon' | 'épicier' | 'dame' | 'monsieur' | 'cartes' | 'enfant' | 'vendeur' | 'mamie' | 'amoureux' | 'amoureuse'
  | 'videur' | 'fêtard' | 'fêtarde' | 'boa' | 'balcon' | 'tuba' | 'facteur' | 'gardien' | 'barman' | 'blouse' | 'laborantine' | 'chef';

export const RAT_DEBOUT = { l: 64, h: 60, x: 32, sol: 58 } as const;

type Trio = readonly [string, string, string];
const PELAGES = {
  gris: ['#5E596C', '#8A8498', '#B4AEC0'], ardoise: ['#4A5566', '#6F7C90', '#9CA8BA'], mauve: ['#5C4A68', '#85708F', '#B09ABA'], noir: ['#2E2A38', '#4C4658', '#726A80'], blanc: ['#A8A4B4', '#D4D0DC', '#F0EEF4'],
} as const satisfies Record<string, Trio>;
const [ENCRE, ROSE, CHAIR] = ['#17131E', '#D890A0', '#B87484'];

interface Habit { poil: keyof typeof PELAGES; petit?: true; large?: true }
const HABITS: Record<Tenue, Habit> = {
  'pêcheur': { poil: 'gris' }, marin: { poil: 'ardoise' }, 'accordéon': { poil: 'mauve' }, 'épicier': { poil: 'gris', large: true }, dame: { poil: 'mauve' }, monsieur: { poil: 'noir' }, cartes: { poil: 'ardoise' },
  enfant: { poil: 'gris', petit: true }, vendeur: { poil: 'ardoise', large: true }, mamie: { poil: 'gris' }, amoureux: { poil: 'ardoise' }, amoureuse: { poil: 'mauve' }, videur: { poil: 'noir', large: true },
  'fêtard': { poil: 'gris' }, 'fêtarde': { poil: 'mauve' }, boa: { poil: 'ardoise' }, balcon: { poil: 'gris' }, tuba: { poil: 'noir', large: true }, facteur: { poil: 'gris' }, gardien: { poil: 'noir' }, barman: { poil: 'gris' },
  blouse: { poil: 'blanc' }, laborantine: { poil: 'blanc' }, chef: { poil: 'blanc', large: true },
};

/** Un rat debout. `vue` : 0 ou 1, il respire, il joue, il pêche. Les pieds sont en (32, 58). */
export function dessinerRatDebout(tenue: Tenue, vue: number, regard: Regard, humeur: Humeur = 'calme'): Calque {
  const { poil, petit, large } = HABITS[tenue];
  const [ombre, corps, clair]: Trio = PELAGES[poil];
  const c = new Calque(RAT_DEBOUT.l, RAT_DEBOUT.h);
  const x = RAT_DEBOUT.x;
  const sol = RAT_DEBOUT.sol;
  const [rx, ry] = petit ? [5.5, 6] : large ? [9.5, 10] : [7.5, 9.5];
  const cy = sol - 3 - ry;
  const ty = cy - ry - (petit ? 3 : 4) + (humeur === 'peur' ? 1 : vue % 2 ? 1 : 0);
  const cote = regard || 1;
  // La queue, derrière.
  for (let i = 0; i <= 16; i++) c.rect(x - cote * (rx - 1 + i), sol - 3 - Math.sin(i * 0.28 + vue) * 4 - i * 0.2, 2, 2, i % 4 === 3 ? CHAIR : ROSE);
  // Les pattes, puis le corps et son ventre clair.
  for (const p of [-1, 1]) c.rect(x + p * (rx * 0.5) - 3 + (p > 0 ? 1 : 0), sol - 2, 6, 2, ROSE).rect(x + p * (rx * 0.5) - 1, sol - 5, 3, 3, ombre);
  c.ovale(x, cy, rx, ry, corps).ovale(x - cote * rx * 0.5, cy + 2, rx * 0.5, ry * 0.8, ombre).ovale(x + cote * 1.5, cy + 2, rx * 0.6, ry * 0.7, clair);
  const epaule = cy - ry * 0.45;
  vetir(c, tenue, x, cy, rx, ry, cote, epaule);
  /** Un bras : de l'épaule à la main. */
  const manche = { marin: '#E8E4EC', 'épicier': corps, monsieur: '#3A3E52', videur: '#1C1C28', blouse: '#E4ECEC', laborantine: '#E4ECEC', chef: '#F0F0F0', facteur: '#4A5A7A', gardien: '#3A4A44', 'pêcheur': '#8A7A3E', 'fêtard': '#9A4A6A', tuba: '#7A3A44', 'accordéon': '#5A6A52', barman: '#E8E0E0' }[tenue as string] ?? corps;
  const bras = (dx: number, vx: number, vy: number): void => void c.trait(x + dx, epaule, x + vx, vy, manche, 3).rect(x + vx, vy, 3, 3, ROSE);
  if (humeur === 'bravo') {
    // Il applaudit, les mains au-dessus de la tête.
    const e = vue % 2 ? 1 : 5;
    for (const p of [-1, 1]) bras(p * (rx - 2) - 1, p * (e + 6) - 1, ty - 9 + (vue % 2));
  } else if (humeur === 'peur') for (const p of [-1, 1]) bras(p * (rx - 2) - 1, p * 8 - 1, ty + 3);
  else occuper(c, tenue, vue, x, epaule, cy, rx, sol, cote, bras);
  tete(c, x, ty, regard, humeur, [ombre, corps, clair], petit ? 0.82 : 1, tenue === 'videur' || tenue === 'fêtard' || humeur === 'soleil');
  coiffer(c, tenue, x, ty, cote, petit ? 0.82 : 1);
  return c.contour(ENCRE);
}

function tete(c: Calque, x: number, y: number, regard: Regard, humeur: Humeur, [ombre, corps, clair]: Trio, k: number, lunettes: boolean): void {
  const oreille = (dx: number, r: number, fond: string): void => void c.ovale(x + dx * k, y - 6 * k, r * k, r * k, fond).ovale(x + dx * k, y - 5.5 * k, (r - 1.8) * k, (r - 1.8) * k, ROSE);
  if (regard === 0) oreille(-7, 4.4, corps), oreille(7, 4.4, corps);
  else oreille(regard * 3, 3.8, ombre), oreille(-regard * 6, 4.6, corps);
  c.ovale(x, y, 7.6 * k, 6.6 * k, corps).ovale(x - (regard || 1) * 4, y + 1.5, 3 * k, 4.4 * k, ombre).ovale(x, y - 3.4 * k, 4.4 * k, 2 * k, clair);
  // Le museau : devant, ou de profil. C'est lui qui dit où il regarde.
  const mx = x + regard * 7 * k;
  const my = y + 2.4 * k;
  c.ovale(mx, my, (regard ? 5.2 : 4.6) * k, 3.4 * k, clair).rect(mx + regard * 4 - 1, my - 2.6, 3, 2, '#D8607A');
  if (humeur === 'peur') c.ovale(mx, my + 2.2, 1.6, 1.8, ENCRE);
  else if (humeur === 'bravo') c.ovale(mx - regard, my + 1.8, 3, 1.6, '#5A1C2C').rect(mx - 1, my + 0.6, 3, 1, '#FFFFFF');
  else {
    c.rect(mx - 2, my + 1, 4, 1, ombre).rect(mx - 1, my + 2, 3, 2, '#F4F0E4').point(mx, my + 2, ombre);
    if (humeur === 'miam') c.rect(mx + regard * 2 - 1, my + 2, 3, 3, '#E8607A');
  }
  // Ses moustaches.
  for (const dy of [-1, 1]) for (const p of regard ? [regard] : [-1, 1]) c.trait(mx + p * 3, my + dy, mx + p * 9, my + dy * 2.6, clair);
  const yeux = regard ? [regard * 1.2, regard * 5] : [-3, 3];
  for (const [i, dx] of yeux.entries()) {
    const ex = x + dx * k;
    const ey = y - 1.4 * k;
    if (lunettes) c.rect(ex - 2, ey - 1, 5, 3, '#0C0A12').point(ex - 1, ey - 1, '#8A90B0');
    else if (humeur === 'bravo') c.point(ex - 1, ey, ENCRE).point(ex, ey - 1, ENCRE).point(ex + 1, ey, ENCRE);
    else {
      const grand = humeur === 'peur' ? 1 : 0;
      c.rect(ex - 1, ey - 1 - grand, 3, 3 + grand, '#F8F6F0').rect(ex + (regard > 0 ? 0 : regard < 0 ? -1 : i ? -1 : 0), ey - (grand ? 0 : 1), 2, 2, ENCRE);
    }
  }
}

/** Ce qu'il porte. */
function vetir(c: Calque, tenue: Tenue, x: number, cy: number, rx: number, ry: number, cote: number, epaule: number): void {
  /** Habille le corps entre deux hauteurs, au plus près de sa forme. */
  const tissu = (haut: number, bas: number, teinte: (y: number, dx: number) => string | undefined, plus = 0): void => {
    for (let y = Math.round(haut); y <= bas; y++) {
      const demi = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / (ry + 0.6)) ** 2)) + plus * Math.max(0, (y - cy) / ry);
      for (let dx = -Math.round(demi); dx <= demi; dx++) {
        const t = teinte(y, dx);
        if (t) c.point(x + dx, y, t);
      }
    }
  };
  const bas = cy + ry;
  switch (tenue) {
    case 'pêcheur': return tissu(epaule - 2, bas, (_y, dx) => (dx === 0 ? '#5E5228' : Math.abs(dx) === 3 && _y % 4 === 0 ? '#E0D8B0' : dx * cote < -3 ? '#6E6230' : '#8A7A3E'), 3);
    case 'marin': return tissu(epaule - 2, bas - 3, (y) => (y % 4 < 2 ? '#E8E4EC' : '#33507A'));
    case 'accordéon': return tissu(epaule - 1, bas, (y, dx) => (Math.abs(dx) > 4 ? '#5A6A52' : y > cy + 3 ? '#3E4A3A' : undefined));
    case 'épicier': return tissu(epaule, bas + 1, (_y, dx) => (Math.abs(dx) < 7 ? (dx * cote > 4 ? '#A8B4A8' : '#CCD4C8') : undefined), 1);
    case 'vendeur': return tissu(epaule - 1, bas, (_y, dx) => (Math.abs(dx) > 7 ? undefined : (dx + 20) % 4 < 2 ? '#C8C0B4' : '#8A4450'), 1);
    case 'dame': return tissu(cy - 3, bas + 2, (y, dx) => ((y * 2 + dx * 3 + 90) % 11 < 2 ? '#E8D4DC' : '#7A3E62'), 6);
    case 'mamie': return tissu(epaule, bas + 2, (y, dx) => (y < cy - 1 ? '#6A7A94' : (dx + y + 60) % 6 < 1 ? '#8A94A8' : '#54607A'), 4);
    case 'amoureuse': return tissu(cy - 2, bas + 1, (y) => (y % 5 === 0 ? '#D8A0B4' : '#A05A74'), 5);
    case 'monsieur': return tissu(epaule - 2, bas - 1, (y, dx) => (Math.abs(dx) < 2 ? (y < cy ? '#E8E4EC' : '#3A3E52') : dx === 0 && y % 3 === 0 ? '#C8C4D0' : dx * cote < -3 ? '#2A2E40' : '#3A3E52'));
    case 'cartes': return tissu(epaule - 1, bas - 3, (_y, dx) => (Math.abs(dx) > 1 ? '#5E3E5A' : '#D8D0DC'));
    case 'enfant': return tissu(epaule, bas - 1, (y) => (y > cy ? '#4A6A7A' : (y & 3) < 2 ? '#B86A5A' : '#D8B8A8'));
    case 'amoureux': return tissu(epaule - 1, bas - 3, (y, dx) => ((dx + 30) % 5 === 0 || y % 5 === 0 ? '#8AA08A' : '#4E6A5A'));
    case 'videur': return tissu(epaule - 3, bas - 1, (y, dx) => (Math.abs(dx) < 2 && y < cy ? (dx === 0 ? '#14121C' : '#D8D8E4') : '#1C1C28'));
    case 'fêtard': return tissu(epaule - 2, bas - 3, (y, dx) => ((dx * 5 + y * 3 + 200) % 13 < 3 ? '#E8B0C8' : (dx * 3 + y * 7 + 200) % 17 < 2 ? '#6AB0A8' : '#9A4A6A'));
    case 'fêtarde': return tissu(epaule + 1, bas + 1, (y, dx) => ((dx * 7 + y * 5 + 300) % 9 < 2 ? '#F0E8FF' : (dx + y) % 2 ? '#7A6AB0' : '#5E5090'), 3);
    case 'boa':
      tissu(epaule, bas, () => '#2E2440', 3);
      for (let i = -9; i <= 9; i++) c.ovale(x + i, epaule - 1 + Math.abs(i) * 0.35 + (i & 1), 1.8, 1.8, i & 1 ? '#C86A94' : '#A04A74');
      return void c.rect(x + cote * 8, epaule + 2, 3, 12, '#A04A74');
    case 'balcon': return tissu(epaule - 1, bas, (_y, dx) => (Math.abs(dx) < 5 ? '#C8C4C0' : undefined));
    case 'tuba': return tissu(epaule - 2, bas - 1, (y, dx) => (Math.abs(dx) === 3 && y % 3 === 0 ? '#D0B080' : '#7A3A44'));
    case 'facteur': return tissu(epaule - 1, bas - 2, (y, dx) => (dx * cote === Math.round((y - cy) * 0.6) ? '#3A3040' : '#4A5A7A'));
    case 'gardien': return tissu(epaule - 1, bas - 1, (y, dx) => (dx === 0 && y % 3 === 0 ? '#B8C0A8' : '#3A4A44'));
    case 'barman': return tissu(epaule - 1, bas, (y, dx) => (y > cy + 1 ? '#24202E' : Math.abs(dx) > 4 ? '#8A2E3E' : '#E8E0E0'));
    case 'blouse': case 'laborantine': return tissu(epaule - 1, bas + 1, (y, dx) => (dx === 0 ? '#B4C4C4' : dx * cote === 4 && Math.abs(y - cy + 3) < 2 ? '#5AA08A' : dx * cote < -4 ? '#C4D0D0' : '#E4ECEC'), 2);
    case 'chef': return tissu(epaule - 1, bas, (y, dx) => (Math.abs(dx) === 2 && y % 4 === 0 ? '#5A6470' : dx * cote < -6 ? '#C8CCD0' : '#F0F0F0'), 1);
  }
}

/** Ce qu'il fait de ses mains quand rien ne se passe. */
function occuper(c: Calque, tenue: Tenue, vue: number, x: number, epaule: number, cy: number, rx: number, sol: number, cote: number, bras: (dx: number, vx: number, vy: number) => void): void {
  const v = vue % 2;
  switch (tenue) {
    case 'pêcheur':
      c.trait(x + cote * 8, cy + 2, x + cote * 28, epaule - 12 + v, '#8E7A5C').trait(x + cote * 28, epaule - 12 + v, x + cote * 28, sol - 6 - v * 2, '#C8D0D4');
      return bras(-1, cote * 7, cy + 1);
    case 'marin':
      // La perche.
      c.trait(x + cote * 12 - v, epaule - 26, x + cote * 9 + v, sol, '#8E7A5C', 2);
      bras(cote * 3 - 1, cote * 10 - 1, cy - 2 - v);
      return bras(-1, cote * 9, cy + 4 + v);
    case 'accordéon': {
      const e = v ? 13 : 9;
      for (let i = -e; i <= e; i++) c.rect(x + i, cy - 5 + (Math.abs(i) & 1), 1, 11 - (Math.abs(i) & 1) * 2, Math.abs(i) & 1 ? '#C8B8A8' : '#7A3040');
      for (const p of [-1, 1]) c.rect(x + p * (e + 2) - 2, cy - 7, 4, 14, '#3A2028').rect(x + p * (e + 2) - 1, cy - 5, 1, 10, '#E8E0D8'), bras(p * (rx - 2) - 1, p * (e + 4) - 1, cy - 1);
      return;
    }
    case 'cartes': case 'balcon':
      if (tenue === 'cartes') for (let i = -1; i <= 1; i++) c.forme([[x + cote * 7 + i * 3 - 1, cy - 7 + Math.abs(i)], [x + cote * 7 + i * 3 + 3, cy - 7 + Math.abs(i)], [x + cote * 7 + i * 2 + 2, cy], [x + cote * 7 + i * 2 - 1, cy]], i ? '#E8E4E0' : '#F8F6F0').rect(x + cote * 7 + i * 3, cy - 5, 2, 2, i ? '#B84A5A' : '#2A2434');
      return bras(-1, cote * 6, cy + 1 + v);
    case 'vendeur':
      // Il crie, une main en cornet.
      bras(cote * 4 - 1, cote * 11, epaule - 5 - v);
      return bras(-cote * 5 - 1, -cote * 11 - 1, cy + 2 - v * 3);
    case 'dame': c.rect(x + cote * 9, cy + 3 + v, 7, 6, '#C89AA8').rect(x + cote * 11, cy + v, 3, 3, '#8A4A62'); return bras(-1, cote * 9, cy + v);
    case 'mamie': c.forme([[x + cote * 7, cy + 4], [x + cote * 17, cy + 4], [x + cote * 15, cy + 12], [x + cote * 9, cy + 12]], '#8A6A78').rect(x + cote * 12 - 1, cy, 3, 5, '#5FAE6A'); return bras(-1, cote * 9, cy + 2);
    case 'monsieur': c.trait(x + cote * 11, cy, x + cote * 11, sol, '#2A2434', 1); return bras(-1, cote * 10 - 1, cy - 1);
    case 'enfant': c.trait(x + cote * 7, cy - 3, x + cote * 10, cy - 12, '#D8D0DC').ovale(x + cote * 10, cy - 15 - v, 3, 3.4, '#C86A7A'); return bras(-1, cote * 6, cy - 3);
    case 'videur':
      // Les bras croisés. Il t'a vu.
      c.rect(x - 8, cy - 3, 17, 4, '#14141E').rect(x - 9, cy - 3, 3, 3, ROSE).rect(x + 7, cy - 3, 3, 3, ROSE);
      return;
    case 'tuba':
      c.ovale(x + cote * 9, cy - 16, 7, 5, '#A8874A').ovale(x + cote * 9, cy - 17, 5, 3, '#3A2A1C').rect(x + cote * 7, cy - 12, 4, 16, '#A8874A').ovale(x + cote * 3, cy + 3, 7, 5, '#A8874A').ovale(x + cote * 3, cy + 3, 3, 2, '#5E3A34');
      return bras(-1, cote * 4, cy - 1 + v);
    case 'facteur': c.rect(x - cote * 10 - 4, cy, 9, 8, '#5A4A5A').rect(x + cote * 7, cy - 3 - v, 7, 5, '#E8E4DC').rect(x + cote * 9, cy - 2 - v, 2, 2, '#B84A5A'); return bras(-1, cote * 7, cy - 1 - v);
    case 'gardien': c.rect(x + cote * 8, cy - 2, 4, 8, '#3A3444').rect(x + cote * 8, cy, 4, 4, '#E8C89A'); return bras(-1, cote * 8, cy - 4);
    case 'barman': c.rect(x + cote * 7, cy - 6 - v * 3, 5, 8, '#A8B0B8').rect(x + cote * 7, cy - 8 - v * 3, 5, 2, '#D8E0E8'); return bras(-1, cote * 7, cy - 1 - v * 3);
    case 'fêtard': case 'fêtarde': case 'boa': bras(cote * 4 - 1, cote * (9 + v * 2), epaule - 4 + v * 5); return bras(-cote * 4 - 1, -cote * (8 + v * 2), cy + 2 - v * 4);
    case 'amoureux': bras(-cote * 3, -cote * 6 - 1, cy + 3); return bras(cote * 3, cote * 10, cy - 1);
    case 'amoureuse': c.rect(x + cote * 8, cy - 8, 1, 8, '#4E8A5A').ovale(x + cote * 8, cy - 9, 2, 2, '#D87A94'); return bras(cote * 3, cote * 8 - 1, cy - 2);
    case 'blouse': c.rect(x + cote * 8, cy - 7, 4, 9, '#9AC8C0').rect(x + cote * 8, cy - 3 + v, 4, 5 - v, '#5AB08A').rect(x + cote * 8 - 1, cy - 8, 6, 1, '#D8F0EC'); return bras(-1, cote * 8, cy - 1);
    case 'laborantine': c.forme([[x + cote * 5, cy - 5], [x + cote * 13, cy - 6], [x + cote * 14, cy + 5], [x + cote * 6, cy + 6]], '#8A98A4').rect(x + cote * 9 - 2, cy - 3, 5, 1, '#E8F0F0').rect(x + cote * 9 - 2, cy, 5, 1, '#E8F0F0'); return bras(-1, cote * 6, cy + 2 + v);
    case 'chef': c.trait(x + cote * 8, cy, x + cote * 14, cy - 10 - v, '#8A98A4', 2).ovale(x + cote * 15, cy - 12 - v, 3, 3, '#A8B4C0'); return bras(-1, cote * 8, cy - 1);
    default: for (const p of [-1, 1]) bras(p * (rx - 2) - 1, p * (rx + 1) - 1, cy + 3 + v);
  }
}

/** Ce qu'il a sur la tête. */
function coiffer(c: Calque, tenue: Tenue, x: number, y: number, cote: number, k: number): void {
  switch (tenue) {
    case 'pêcheur': return void c.ovale(x, y - 6, 7, 4, '#8A7A3E').rect(x - 10, y - 5, 20, 2, '#6E6230').rect(x - 4, y - 9, 6, 1, '#B0A060');
    case 'marin': return void c.ovale(x - 1, y - 7, 7, 3, '#33507A').rect(x - 6, y - 5, 12, 2, '#E8E4EC').ovale(x - 1, y - 11, 2, 2, '#B84A5A');
    case 'accordéon': case 'balcon': return void c.ovale(x - 1, y - 6, 7, 3.4, '#5A5A4E').rect(x + (cote > 0 ? 2 : -10), y - 5, 9, 2, '#46463C');
    case 'épicier': return void c.rect(x + cote * 4, y - 8, 7 * cote, 1, '#D8B8A0').rect(x + cote * 6 - (cote < 0 ? 4 : 0), y - 8, 5, 1, '#D8B8A0');
    case 'dame': return void c.ovale(x, y - 6, 11, 2, '#C89AA8').ovale(x, y - 8, 6, 3, '#C89AA8').rect(x - 6, y - 7, 12, 1, '#7A3E62').ovale(x - cote * 5, y - 9, 2.4, 2.4, '#E8D0D8');
    case 'monsieur': return void c.ovale(x, y - 8, 6, 4.4, '#24222E').rect(x - 9, y - 6, 18, 2, '#24222E').rect(x - 5, y - 7, 10, 1, '#6A4A5A').trait(x + cote * 4, y + 4, x + cote * 9, y + 3, '#24222E', 2);
    case 'cartes': return void c.rect(x - 7, y - 5, 14, 2, '#4A7A5A').ovale(x + cote * 5, y - 4, 6, 1.6, '#3A6248');
    case 'enfant': return void c.ovale(x, y - 5 * k, 6, 3, '#4A6A7A').rect(x - 6, y - 5, 4, 1, '#B86A5A').rect(x - 5, y - 10, 11, 1, '#D8C8A8').rect(x, y - 10, 1, 3, '#8A8498');
    case 'vendeur': return void c.rect(x - 6, y - 8, 12, 3, '#C8C0B4').ovale(x, y - 10, 7, 3.4, '#E0DCD4').ovale(x + 3, y - 10, 3, 2, '#C8C0B4');
    case 'mamie': return void c.ovale(x, y - 5, 8.4, 4.6, '#8A94A8').rect(x - 8, y - 4, 3, 9, '#8A94A8').rect(x + 6, y - 4, 3, 5, '#8A94A8').rect(x - 6, y - 7, 2, 1, '#C8D0DC').rect(x + 2, y - 8, 2, 1, '#C8D0DC');
    case 'videur': return void c.rect(x - cote * 7, y + 1, 1, 6, '#A8A8B8');
    case 'fêtarde': return void c.forme([[x - 6, y - 6], [x + 6, y - 6], [x + 1, y - 14]], '#7A6AB0').ovale(x + 1, y - 14, 1.6, 1.6, '#F0E8FF');
    case 'fêtard': return void c.ovale(x - cote, y - 7, 6, 2.4, '#2E2A38').ovale(x + cote * 3, y - 9, 4, 2, '#4C4658');
    case 'boa': return void c.ovale(x, y - 6, 7, 1.8, '#C86A94').trait(x + cote, y - 7, x - cote * 4, y - 15, '#E8A8C4', 2);
    case 'facteur': case 'gardien': return void c.rect(x - 6, y - 9, 12, 4, tenue === 'facteur' ? '#4A5A7A' : '#3A4A44').ovale(x, y - 9, 7, 2, tenue === 'facteur' ? '#5E7090' : '#4E625A').rect(x + (cote > 0 ? 0 : -8), y - 5, 8, 1, '#1C1A26').rect(x - 1, y - 8, 2, 2, '#D8D0B0');
    case 'tuba': return void c.rect(x - 6, y - 12, 12, 7, '#7A3A44').rect(x - 7, y - 6, 14, 2, '#1C1A26').rect(x - 1, y - 15, 2, 4, '#E8D8D0');
    case 'barman': return void c.ovale(x, y - 5, 6, 2, '#2A2434');
    case 'laborantine': return void c.ovale(x - cote * 4, y - 8, 3.4, 3, '#C8C4D0').rect(x - 6, y - 6, 12, 1, '#5AA08A');
    case 'blouse': return void c.trait(x - 7, y - 3, x + 7, y - 3, '#4A7A8A').ovale(x - 3, y - 4, 2.4, 1.6, '#9AC8D0').ovale(x + 3, y - 4, 2.4, 1.6, '#9AC8D0');
    case 'chef': return void c.rect(x - 5, y - 9, 10, 4, '#F0F0F0').ovale(x - 3, y - 11, 4, 3.6, '#FFFFFF').ovale(x + 4, y - 11, 4, 3.6, '#E4E6EA').ovale(x, y - 13, 4, 3.4, '#FFFFFF');
    default: return;
  }
}
