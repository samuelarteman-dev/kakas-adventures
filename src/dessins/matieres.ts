// De quoi sont faits les blocs, quartier par quartier, dans les niveaux 1 et 2 : leur matière, leur bord, et ce qui est enfoui dedans.
// La forme des blocs ne bouge pas d'un pixel : c'est la carte qui la donne.
import { quartierEn, type NomQuartier } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type Zone } from '../regles/monde';
import { couleur, eteindre, hasard, type Calque } from './calque';
import { BLOCS_STATION } from './matieres-station';
import { TROUVAILLES, trouvaille, type Trouvaille } from './trouvailles';
import { appareil, mod, terre, type Matiere } from './textures';

export interface Bloc {
  matiere: Matiere;
  contour: string;
  /** Le dessus : un filet clair et plat, puis sa matière. On voit tout de suite où marcher. */
  dessus: readonly [string, string];
  /** Ce qui dépasse sous le bord : mousse, franges, tuiles. */
  frange?: (i: number) => number;
  /** De la mousse au plafond, des touffes par terre. */
  moussu?: true;
  /** Ce qui est enfoui dedans, et vers quelle couleur on l'éteint. */
  dedans: readonly Trouvaille[];
  fond: string;
  /** Un objet tous les combien de px. */
  pas?: number;
}

/** Des caisses en bois peint, cerclées, avec leur poignée. Jamais brunes : le brun, c'est Kaka. */
function caisses(palettes: readonly (readonly string[])[], graine: number, l = 32, h = 24): Matiere {
  const p = palettes.map((t) => t.map((v) => couleur(v)));
  return (x, y, prof) => {
    const rang = Math.floor(y / h);
    const bx = x + (rang & 1) * 12;
    const [i, j] = [mod(bx, l), mod(y, h)];
    const [joint, ombre, corps, clair] = p[Math.floor(hasard(Math.floor(bx / l), rang, graine) * p.length)]! as [number, number, number, number];
    if (i === l - 1 || j === h - 1) return joint;
    if (prof > 34) return i < 2 || j < 2 ? ombre : joint;
    if (i < 3 || i > l - 5 || j < 3 || j > h - 5) return i === 0 || j === 0 ? clair : corps;
    if (j % 6 === 2) return joint;
    if (Math.abs(i - l / 2) < 4 && Math.abs(j - h / 2) < 2) return joint;
    return prof > 18 ? ombre : j % 6 === 3 ? corps : ombre;
  };
}

/** Des façades de maisons, serrées les unes contre les autres. Leurs fenêtres sont posées à part. */
function facades(murs: readonly (readonly string[])[], toit: readonly string[], graine: number): Matiere {
  const p = murs.map((t) => t.map((v) => couleur(v)));
  const t = toit.map((v) => couleur(v));
  return (x, y, prof) => {
    if (prof < 9) return t[(mod(x + (Math.floor(y / 4) & 1) * 3, 6) === 0 || mod(y, 4) === 3) ? 0 : hasard(Math.floor(x / 6), y >> 2, graine) > 0.7 ? 2 : 1]!;
    const n = Math.floor(x / MAISON);
    const i = mod(x, MAISON);
    const [joint, ombre, corps, clair] = p[Math.floor(hasard(n, graine) * p.length)]! as [number, number, number, number];
    if (i === 0 || i === MAISON - 1) return joint;
    if (prof < 11) return joint;
    if (i === 1) return clair;
    if (prof > 44) return hasard(x >> 1, y >> 1, graine) > 0.6 ? joint : ombre;
    if (hasard(Math.floor(x / 9), Math.floor(y / 5), graine + 3) > 0.9) return ombre;
    return prof > 26 ? ombre : corps;
  };
}
export const MAISON = 56;

/** Des cubes de bois peints, comme on en empile à trois ans. */
function cubes(palettes: readonly (readonly string[])[], graine: number): Matiere {
  const p = palettes.map((t) => t.map((v) => couleur(v)));
  return (x, y, prof) => {
    const [n, r] = [Math.floor(x / 32), Math.floor(y / 32)];
    const [i, j] = [mod(x, 32), mod(y, 32)];
    const [joint, ombre, corps, clair] = p[Math.floor(hasard(n, r, graine) * p.length)]! as [number, number, number, number];
    if (i === 31 || j === 31) return joint;
    if (prof > 40) return i < 4 || j < 4 || i > 26 || j > 26 ? ombre : joint;
    if (i === 0 || j === 0) return clair;
    if (i < 4 || j < 4 || i > 26 || j > 26) return corps;
    if (i === 4 || j === 4 || i === 26 || j === 26) return joint;
    return ombre;
  };
}

/** Du velours capitonné en surface, du carrelage noir dessous. */
function velours([creux, corps, clair]: readonly [string, string, string], [noir, dalle, reflet]: readonly [string, string, string], epais = 20): Matiere {
  const [v0, v1, v2, n0, n1, n2] = [creux, corps, clair, noir, dalle, reflet].map((v) => couleur(v)) as [number, number, number, number, number, number];
  const bouton = couleur('#C89A6A');
  return (x, y, prof) => {
    if (prof < epais) {
      const [i, j] = [mod(x, 16) - 8, mod(prof + (mod(Math.floor(x / 16), 2) ? 8 : 0), 16) - 8];
      if (Math.abs(i) < 1.5 && Math.abs(j) < 1.5) return bouton;
      const d = Math.abs(Math.abs(i) + Math.abs(j) - 8);
      return d < 1 ? v0 : i + j < -2 && i + j > -7 ? v2 : v1;
    }
    if (prof < epais + 2) return bouton;
    const [i, j] = [mod(x, 16), mod(y, 16)];
    if (i === 0 || j === 0) return n0;
    if (prof > 52) return n0;
    return (Math.floor(x / 16) + Math.floor(y / 16)) & 1 ? (i + j === 9 || i + j === 11 ? n2 : n1) : i + j === 7 ? n1 : n0;
  };
}

const mousse = (i: number): number => Math.floor(hasard(i, 5) * 4);

export const BLOCS: Partial<Record<NomQuartier, Bloc>> = {
  ...BLOCS_STATION,
  siphon: {
    matiere: appareil(['#86A4B6', '#A9C2D0', '#C6D9E3', '#DEEAF0', '#FFFFFF'], { l: 24, h: 16, decale: 12, graine: 1, grain: 0.03 }), contour: '#46677D', dessus: ['#FFFFFF', '#C6DEEA'],
    dedans: ['fleur', 'chaine', 'fleur bleue', 'savonnette', 'bague', 'peigne', 'lentille', 'cheveux', 'dent de lait', 'coton', 'bonde'], fond: '#A9C2D0', pas: 58,
  },
  colonne: {
    matiere: appareil(['#1C2638', '#28354A', '#36465F', '#48597A', '#6A80A0'], { l: 16, h: 8, decale: 8, graine: 2 }), contour: '#141C2B', dessus: ['#D3E0EE', '#8297B4'],
    dedans: ['grille', 'collier', 'fonte', 'compteur', 'nid', 'fonte', 'clé', 'collier', 'journal', 'robinet', 'dentier', 'araignée'], fond: '#28354A', pas: 40,
  },
  quais: {
    matiere: appareil(['#0A2529', '#143B3E', '#1E5150', '#2C6A66', '#4A918A'], { l: 32, h: 16, decale: 16, graine: 3 }), contour: '#06191D', dessus: ['#C4E86A', '#6FA83C'], moussu: true, frange: mousse,
    dedans: ['anneau', 'cordage', 'ancre', 'amphore', 'arête', 'botte', 'bouteille', 'anneau', 'clé', 'pièce', 'coquillage', 'montre'], fond: '#143B3E',
  },
  villeDesRats: {
    matiere: facades([['#14302F', '#23504C', '#356E66', '#5C988C'], ['#20283C', '#35405C', '#4C5A7A', '#7C8CAC'], ['#2C2436', '#463A54', '#625274', '#9080A2'], ['#2C3426', '#455238', '#61704E', '#8E9E78']], ['#3A2630', '#6A4452', '#8A5C68'], 4), contour: '#0A1A1E', dessus: ['#E8C8B0', '#B07C78'],
    dedans: ['réveil', 'théière', 'fromage', 'cadre', 'lit', 'bougie', 'livre', 'bobine', 'lunettes', 'sardines'], fond: '#23403F',
  },
  marche: {
    matiere: caisses([['#12262A', '#2C4A48', '#446A62', '#76A08E'], ['#1C2030', '#38405A', '#525E7C', '#8896B4'], ['#281E2E', '#4A3A52', '#6A5674', '#9C88A6'], ['#262A1C', '#48502F', '#666F48', '#9CA67C']], 5), contour: '#0A1A1E', dessus: ['#F0DCC0', '#B4938A'],
    dedans: ['valise', 'savons', 'dentier', 'valise à fleurs', 'montre', 'poisson', 'chapeau', 'savons', 'bouteille', 'lunettes', 'cloche', 'casserole'], fond: '#26403F', pas: 44,
  },
  champignons: {
    matiere: terre(['#1E1534', '#2C2048', '#402F64', '#5C4682', '#8066A8'], 6), contour: '#120B22', dessus: ['#A8F0E0', '#4E9A9A'], moussu: true, frange: (i) => (hasard(i, 6) > 0.8 ? 5 : Math.floor(hasard(i, 7) * 3)),
    dedans: ['racine', 'ammonite', 'poisson fossile', 'bulbe', 'racine', 'amphore', 'crâne', 'ver', 'escargot', 'pièce', 'os', 'bouteille'], fond: '#2C2048',
  },
  jouets: {
    matiere: cubes([['#1C1A34', '#34305A', '#4C467C', '#7A72AE'], ['#2A1A30', '#4C3050', '#6C466E', '#9C749C'], ['#162A38', '#2A4A5C', '#3E667A', '#6E9AAC'], ['#2A2A22', '#4A4A3C', '#68685A', '#98988A']], 7), contour: '#120B22', dessus: ['#F0D8E8', '#A888B4'],
    dedans: ['lettre A', 'étoile', 'bille', 'lettre K', 'dé', 'cœur', 'toupie', 'lettre B', 'soldat', 'lune', 'domino', 'patte'], fond: '#34305A', pas: 32,
  },
  file: {
    matiere: velours(['#3A0E22', '#6A1C38', '#8E2E4C'], ['#0E0A16', '#1C1626', '#3A3048']), contour: '#0A0610', dessus: ['#FFC8D0', '#B84A66'],
    dedans: ['talon', 'vinyle', 'micro', 'coupe', 'ticket', 'cravate', 'rouge à lèvres', 'vinyle', 'clé', 'boule', 'éventail'], fond: '#1C1626', pas: 46,
  },
  club: {
    matiere: velours(['#2C0B11', '#5A1822', '#7E2A34'], ['#0C0408', '#1C0C12', '#40222A'], 14), contour: '#14040A', dessus: ['#FFCB7A', '#B8702F'],
    dedans: ['vinyle', 'coupe', 'talon', 'micro', 'cravate', 'ticket', 'boule', 'rouge à lèvres', 'bouteille', 'clé'], fond: '#1C0C12', pas: 40,
  },
  riviere: {
    matiere: appareil(['#3C1D3E', '#532A4C', '#733C58', '#985468', '#C07A78'], { l: 22, h: 14, decale: 11, graine: 6 }), contour: '#280F2B', dessus: ['#FFD27A', '#C46A4E'], moussu: true, frange: mousse,
    dedans: ['coquillage', 'bouteille', 'galet', 'escargot', 'botte', 'galet', 'arête', 'pièce'], fond: '#532A4C', pas: 34,
  },
};

export const blocEn = (zone: Zone, x: number): Bloc | undefined => {
  const q = quartierEn(zone, { x });
  return q && BLOCS[q.cle];
};

/** Le dessus d'un bloc : clair, plat, avec ce qui déborde dessous. */
export function border(c: Calque, { contour, dessus: [clair, matiere], frange }: Bloc, x: number, y: number, graine: number): void {
  c.rect(x, y, TUILE, 1, contour).rect(x, y + 1, TUILE, 1, clair).rect(x, y + 2, TUILE, 2, matiere);
  if (frange) for (let i = 0; i < TUILE; i++) c.rect(x + i, y + 4, 1, frange(graine * TUILE + i), matiere);
}

/** Enfouit des objets sous les pieds de Kaka, jamais deux fois le même de suite. */
export function enfouir(c: Calque, monde: Monde, zone: Zone): void {
  const plein = (x: number, y: number): boolean => tuileEn(monde, zone.col + Math.floor(x / TUILE), zone.lig + Math.floor(y / TUILE)) === TUILES.MUR;
  const montee = zone.role === 'chute' || zone.role === 'montee';
  let n = 0;
  for (let rang = 0; rang * 40 < c.h; rang++) for (let x = 6 + (rang & 1) * 20; x < c.l - 12;) {
    const bloc = blocEn(zone, zone.col * TUILE + x);
    if (!bloc) return;
    const quoi = bloc.dedans[n % bloc.dedans.length]!;
    const dessin = trouvaille(quoi);
    // Dans une chute, les murs sont étroits : on en pose sur toute la hauteur. Ailleurs, juste sous le sol.
    const y = Math.round(montee ? rang * 40 + hasard(x, rang, 62) * 16 : premierSol(plein, x + dessin.l / 2, rang * 40, c.h) + 9 + hasard(n, zone.numero, 64) * 14);
    /** De la matière tout autour et partout dessous : une gaine étroite se glisse entre deux coins. */
    const enfoui = (): boolean => {
      for (let b = y - 2; b < y + dessin.h + 2 + TUILE; b += TUILE) for (let a = x - 2; a < x + dessin.l + 2 + TUILE; a += TUILE) {
        if (!plein(Math.min(a, x + dessin.l + 1), Math.min(b, y + dessin.h + 1))) return false;
      }
      return true;
    };
    if (y < rang * 40 || y >= rang * 40 + 40 || y + dessin.h > c.h - 2 || !enfoui()) {
      x += 12;
      continue;
    }
    c.coller(eteindre(dessin, bloc.fond, 0.28), Math.round(x), y);
    n++;
    x += Math.max(dessin.l + 10, (bloc.pas ?? 50) * (0.8 + hasard(n, zone.numero, 65) * 0.5));
  }
}
/** Le premier dessus de bloc entre ces deux hauteurs. */
function premierSol(plein: (x: number, y: number) => boolean, x: number, haut: number, bas: number): number {
  for (let y = Math.floor(haut / TUILE) * TUILE; y < Math.min(bas, haut + 40); y += TUILE) if (plein(x, y) && !plein(x, y - 1)) return y;
  return -99;
}

export { TROUVAILLES };
