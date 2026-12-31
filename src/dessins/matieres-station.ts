// De quoi sont faits les murs et les blocs de la station : tôle, meubles, caissons vitrés, écorce. Une matière dit la couleur de chaque pixel.
import type { NomQuartier } from '../niveau/quartiers';
import { couleur, hasard } from './calque';
import type { Bloc } from './matieres';
import { appareil, mod, terre, type Matiere } from './textures';

type Quatre = readonly [joint: string, ombre: string, corps: string, clair: string];
const enCouleurs = (t: readonly string[]): number[] => t.map((v) => couleur(v));

/** Des panneaux de tôle rivetés. Certains ont une grille, d'autres une ligne de voyants. */
export function tole(palettes: readonly Quatre[], { l, h, graine, decale = 0, orne = 0.3, rivet }: { l: number; h: number; graine: number; decale?: number; orne?: number; rivet: string }): Matiere {
  const p = palettes.map(enCouleurs);
  const clou = couleur(rivet);
  return (x, y, prof) => {
    const rang = Math.floor(y / h);
    const bx = x + mod(rang, 2) * decale;
    const [i, j] = [mod(bx, l), mod(y, h)];
    const n = Math.floor(bx / l);
    const [joint, ombre, corps, clair] = p[Math.floor(hasard(n, rang, graine) * p.length)]! as [number, number, number, number];
    if (i === l - 1 || j === h - 1) return joint;
    if (prof > 46) return i < 2 || j < 2 ? ombre : joint;
    if (i === 0 || j === 0) return prof > 26 ? corps : clair;
    if ((i === 3 || i === l - 5) && (j === 3 || j === h - 5)) return clou;
    const v = hasard(n, rang, graine + 1);
    if (v < orne && i > 7 && i < l - 9 && j > 6 && j < h - 8) return j % 4 === 2 ? joint : j % 4 === 3 ? clair : ombre;
    if (prof > 24) return ombre;
    // Une éraflure, de loin en loin.
    return v > 0.86 && Math.abs(i - j * 1.4 - 4) < 0.7 ? clair : hasard(x, y >> 2, graine) > 0.985 ? ombre : corps;
  };
}

/** Des meubles bien rangés : casiers, tiroirs, frigos. `coussin` : un casier sur trois est rembourré, et sanglé. */
export function meubles(palettes: readonly Quatre[], { l, h, graine, decale = 0, poignee, coussin }: { l: number; h: number; graine: number; decale?: number; poignee: 'barre' | 'verticale'; coussin?: Quatre }): Matiere {
  const p = palettes.map(enCouleurs);
  const q = coussin && enCouleurs(coussin);
  return (x, y, prof) => {
    const rang = Math.floor(y / h);
    const bx = x + mod(rang, 2) * decale;
    const [i, j] = [mod(bx, l), mod(y, h)];
    const n = Math.floor(bx / l);
    if (q && hasard(n, rang, graine + 2) < 0.36) {
      const [creux, ombre, corps, clair] = q as [number, number, number, number];
      // Un coussin : bombé, piqué en losanges, tenu par une sangle.
      const bord = Math.min(i, l - 1 - i, j, h - 1 - j);
      if (bord < 1) return creux;
      if (prof > 40) return ombre;
      if (Math.abs(i - l / 2) < 2.5) return Math.abs(i - l / 2) < 1 ? clair : creux;
      const d = Math.abs((mod(i, 12) - 6)) + Math.abs(mod(j, 12) - 6);
      return bord < 3 ? ombre : Math.abs(d - 6) < 0.8 ? ombre : i + j < (l + h) * 0.4 && d < 4 ? clair : corps;
    }
    const [joint, ombre, corps, clair] = p[Math.floor(hasard(n, rang, graine) * p.length)]! as [number, number, number, number];
    if (i === l - 1 || j === h - 1) return joint;
    if (prof > 42) return i < 2 || j < 2 ? ombre : joint;
    if (i === 0 || j === 0) return clair;
    if (i === 2 || i === l - 4 || j === 2 || j === h - 4) return ombre;
    const tire = poignee === 'barre' ? Math.abs(i - l / 2) < l * 0.18 && Math.abs(j - h * 0.38) < 1.4 : Math.abs(i - l * 0.78) < 1.4 && Math.abs(j - h / 2) < h * 0.2;
    if (tire) return poignee === 'barre' ? (j > h * 0.38 ? joint : clair) : i > l * 0.78 ? joint : clair;
    return prof > 22 ? ombre : corps;
  };
}

/** Des caissons vitrés : un cadre d'acier, un liquide sombre, un reflet. Ce qui nage dedans est posé à part. */
export function caissons([joint, cadre, clair]: readonly [string, string, string], [fond, liquide, reflet]: readonly [string, string, string], { l, h }: { l: number; h: number }): Matiere {
  const [t0, t1, t2, f0, f1, f2] = enCouleurs([joint, cadre, clair, fond, liquide, reflet]) as [number, number, number, number, number, number];
  return (x, y, prof) => {
    const [i, j] = [mod(x, l), mod(y, h)];
    if (i === l - 1 || j === h - 1) return t0;
    if (i < 4 || i > l - 6 || j < 4 || j > h - 6) return i === 0 || j === 0 ? t2 : i === 3 || j === 3 ? t0 : prof > 40 ? t0 : t1;
    if (prof < 40 && (Math.abs(i - 12 + j * 0.5) < 1 || Math.abs(i - 16 + j * 0.5) < 0.6)) return f2;
    // Le liquide s'arrête un peu avant le couvercle.
    return j < 8 ? f0 : j === 8 ? f2 : hasard(x >> 1, y >> 1, 77) > 0.97 ? f2 : ((x + y) & 1) && j < 22 ? f1 : f0;
  };
}

/** De l'écorce : des fibres qui montent en ondulant, des nœuds, de la mousse dans les creux. */
export function ecorce(teintes: readonly [string, string, string, string, string], mousse: string, graine: number): Matiere {
  const t = enCouleurs(teintes);
  const vert = couleur(mousse);
  return (x, y, prof) => {
    const tronc = Math.floor(x / 58);
    const large = x + Math.sin(y * 0.06 + tronc * 1.7) * 4 + Math.sin(y * 0.021 + tronc) * 5;
    const i = mod(large, 58);
    if (i < 3) return t[0]!;
    if (i < 6 && hasard(x >> 1, y >> 2, graine) > 0.5) return vert;
    const [nx, ny] = [30 + (hasard(tronc, graine) - 0.5) * 20, mod(y + hasard(tronc, graine + 1) * 90, 90) - 45];
    const noeud = Math.hypot((i - nx) * 1.2, ny * 0.8);
    if (noeud < 9) return t[noeud < 2 ? 0 : noeud < 4 ? 2 : noeud < 5.4 ? 0 : noeud < 7.6 ? 3 : 1]!;
    const fibre = hasard(Math.floor(large / 3), Math.floor((y + mod(Math.floor(large / 3), 7) * 9) / 26), graine + 2);
    const ombre = prof > 40 ? 2 : prof > 20 ? 1 : 0;
    return t[Math.max(0, Math.min(4, (fibre < 0.16 ? 1 : fibre > 0.84 ? 4 : i < 14 ? 3 : 2) - ombre))]!;
  };
}

/** Des bacs pleins de terre : un rebord, la terre, et le bac suivant. */
function bacs([joint, ombre, corps, clair]: Quatre, sol: Matiere, l = 72, h = 48): Matiere {
  const [t0, t1, t2, t3] = enCouleurs([joint, ombre, corps, clair]) as [number, number, number, number];
  return (x, y, prof) => {
    const [i, j] = [mod(x, l), mod(y + 32, h)];
    if (i === 0 || j === 0) return t0;
    if (i < 5 || i > l - 5) return i === 1 ? t3 : prof > 36 ? t1 : t2;
    if (j > h - 8) return j === h - 7 ? t3 : prof > 36 ? t1 : t2;
    return sol(x, y, Math.min(prof, j * 0.7));
  };
}

const PLAQUES = ['plaque aux tuyaux', 'plaque à la souris', 'plaque aux câbles', 'plaque au saucisson'] as const;

export const BLOCS_STATION: Partial<Record<NomQuartier, Bloc>> = {
  cabine: {
    matiere: meubles([['#1E141C', '#3E2C36', '#5E4650', '#947480'], ['#1E141C', '#463436', '#6A5450', '#A88C80'], ['#1E141C', '#34303E', '#4E4A5E', '#84809A']], { l: 48, h: 32, decale: 24, graine: 21, poignee: 'verticale', coussin: ['#2E1A24', '#6A3E4A', '#96606A', '#D8A8A4'] }),
    contour: '#160E16', dessus: ['#FFE4C8', '#C08A78'], fond: '#463440', pas: 46,
    dedans: [PLAQUES[0], 'chaussette', 'livre', PLAQUES[1], 'pantoufle', 'carte à jouer', PLAQUES[3], 'réveil', 'bouton', PLAQUES[2], 'lunettes', 'tasse'],
  },
  conduit: {
    matiere: tole([['#0A0F2A', '#1C2658', '#2A3870', '#4A5EA8'], ['#0A0F2A', '#182250', '#24316A', '#4458A0'], ['#0A0F2A', '#222C5E', '#32407A', '#5A70B4']], { l: 48, h: 32, decale: 16, graine: 22, rivet: '#8FA6E0' }),
    contour: '#070B1E', dessus: ['#D8E4FF', '#5E7AD0'], fond: '#1C2658', pas: 44,
    dedans: [PLAQUES[2], 'petite trappe', 'voyants', PLAQUES[0], 'ventilo', 'gros écrou', 'fusible', PLAQUES[1], 'prise', 'clé', PLAQUES[3], 'voyants', 'petit écrou'],
  },
  paillasses: {
    matiere: meubles([['#0A1618', '#1C3638', '#2C5250', '#5E948A'], ['#0A1618', '#1A3034', '#28484C', '#54868C'], ['#0A1618', '#22363A', '#365054', '#6A9096']], { l: 40, h: 20, decale: 20, graine: 23, poignee: 'barre' }),
    contour: '#081214', dessus: ['#D4FCEC', '#58B094'], fond: '#1C3638', pas: 46,
    dedans: [PLAQUES[1], 'fiole', 'loupe', PLAQUES[0], 'aimant', 'pipette', 'engrenage', PLAQUES[2], 'pile', 'germe vert', PLAQUES[3], 'bulles'],
  },
  quarantaine: {
    matiere: caissons(['#080E12', '#34505A', '#86A8AC'], ['#0C2024', '#16403C', '#4E8A80'], { l: 48, h: 40 }),
    contour: '#070D10', dessus: ['#E4F4F4', '#7AA8AC'], fond: '#10282A', pas: 30,
    dedans: ['germe vert', 'germe rose', 'bulles', 'germe bleu', 'germe violet', PLAQUES[2], 'pipette', 'bulles', PLAQUES[1], 'pastille', 'loupe', PLAQUES[0], 'coton', PLAQUES[3]],
  },
  cantine: {
    matiere: meubles([['#0C101C', '#2A3248', '#424C68', '#8490B0'], ['#0C101C', '#323044', '#4E4A62', '#8E88A6'], ['#0C101C', '#263A48', '#3C5668', '#7A9CB0']], { l: 40, h: 32, graine: 24, poignee: 'verticale' }),
    contour: '#0A0D18', dessus: ['#E8ECFA', '#8490B0'], fond: '#2A3248', pas: 44,
    dedans: ['fourchette', 'sachet repas', PLAQUES[3], 'assiette', 'glaçon', 'nouille', PLAQUES[1], 'tasse', 'saucisson', PLAQUES[0], 'casserole', 'poisson', PLAQUES[2]],
  },
  semis: {
    matiere: bacs(['#120A1E', '#2A1E46', '#443468', '#8A74B8'], terre(['#180E1C', '#241628', '#34203A', '#4A304E', '#6E4A6C'], 25)),
    contour: '#0E0818', dessus: ['#F4DCFF', '#9A74C8'], fond: '#2A1A2E', pas: 40, moussu: true,
    dedans: ['carotte', 'radis', PLAQUES[0], 'étiquette', 'pomme de terre', 'navet', PLAQUES[1], 'oignon', 'ver', 'bulbe', PLAQUES[2], 'petite fougère', PLAQUES[3]],
  },
  jungle: {
    matiere: ecorce(['#120A18', '#2A1830', '#402844', '#5C3E5C', '#80607E'], '#1C5A44', 26),
    contour: '#0E0814', dessus: ['#C0F4D8', '#3E9A74'], fond: '#34203A', moussu: true, pas: 46, frange: (i) => (hasard(i, 8) > 0.82 ? 6 : Math.floor(hasard(i, 9) * 3)),
    dedans: ['racine', 'gros noyau', 'scarabée', PLAQUES[1], 'bulbe', 'petite fougère', 'escargot', PLAQUES[0], 'ver', 'os', PLAQUES[2], 'racine', PLAQUES[3]],
  },
  compost: {
    matiere: terre(['#0C080E', '#17101A', '#241826', '#342438', '#54405A'], 27),
    contour: '#080509', dessus: ['#E8C8DC', '#8A5A7C'], fond: '#1E1420', moussu: true, pas: 36, frange: (i) => Math.floor(hasard(i, 10) * 4),
    dedans: ['épluchure', 'coquille', 'arête', 'sachet de thé', PLAQUES[3], 'chou', 'os', 'marc de café', 'ver', PLAQUES[1], 'gros noyau', 'épluchure', 'botte', PLAQUES[0], 'tasse', PLAQUES[2]],
  },
  salleOdile: {
    matiere: appareil(['#6E8A9C', '#A4BCC8', '#C8DAE4', '#E4EEF4', '#FFFFFF'], { l: 16, h: 16, decale: 0, graine: 28, grain: 0 }),
    contour: '#3E5A6A', dessus: ['#FFFFFF', '#A8D0E0'], fond: '#C8DAE4', pas: 40,
    dedans: ['petit siphon', 'grille', 'œil de verre', 'pastille', 'plaque aux écrous', PLAQUES[2], 'éponge à récurer', 'vanne', 'bonde', PLAQUES[0], 'coton', 'savonnette', PLAQUES[1]],
  },
  cargo: {
    matiere: meubles([['#0E0B07', '#2A2010', '#3E301A', '#8A6A3A'], ['#0E0B07', '#33240F', '#4A381C', '#9A7844']], { l: 40, h: 28, decale: 20, graine: 29, poignee: 'barre', coussin: ['#120E08', '#33240F', '#4E3A20', '#B08A50'] }),
    contour: '#0A0805', dessus: ['#FFE0A8', '#A87A3C'], fond: '#33240F', pas: 34,
    dedans: ['cadenas', 'valise', 'crochet', 'bobine de sangle', 'ticket', PLAQUES[3], 'gros écrou', 'botte', 'cloche', 'montre', PLAQUES[1]],
  },
};
