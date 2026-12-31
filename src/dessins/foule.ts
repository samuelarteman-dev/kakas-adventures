// La foule du festival, en ombres chinoises : jamais un visage. Chaque personnage a quatre poses, calées sur la musique.
import { Calque } from './calque';
import { smileyCaca } from './graffitis';

/** Deux pas de danse, un saut les bras en l'air, et les mains sur la tête. */
export type Pas = 0 | 1 | 2 | 3;
export type Danseur =
  | 'bras' | 'épaules' | 'drapeau' | 'parapluie' | 'totem' | 'lapin' | 'girafe' | 'bob' | 'crête' | 'téléphone' | 'chignon' | 'sac'
  | 'pogo' | 'poing' | 'guitare' | 'blasé' | 'blasée' | 'coupe';

/** L'image d'un danseur : les pieds en bas, au milieu. */
export const DANSEUR = { l: 110, h: 176 } as const;

type Point = readonly [number, number];
/** Un membre en trois points, bien rond aux articulations. */
function membre(c: Calque, [x1, y1]: Point, [x2, y2]: Point, [x3, y3]: Point, gros: number, teinte: string): void {
  const demi = gros / 2;
  for (const [a, b] of [[[x1, y1], [x2, y2]], [[x2, y2], [x3, y3]]] as const) {
    const pas = Math.max(1, Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) / 1.5);
    for (let i = 0; i <= pas; i++) c.ovale(a[0]! + ((b[0]! - a[0]!) * i) / pas, a[1]! + ((b[1]! - a[1]!) * i) / pas, demi, demi, teinte);
  }
}

export interface Silhouette {
  /** De combien il se penche, en px. */
  penche: number;
  /** Les mains, depuis les épaules : à gauche, puis à droite. */
  mains: readonly [Point, Point];
  coudes: readonly [Point, Point];
  /** Jambes pliées ou écartées. */
  jambes: number;
}
const POSES: Record<Pas, Silhouette> = {
  0: { penche: -5, mains: [[-20, -34], [16, -46]], coudes: [[-20, -10], [16, -20]], jambes: 5 },
  1: { penche: 5, mains: [[-16, -46], [20, -34]], coudes: [[-16, -20], [20, -10]], jambes: 9 },
  2: { penche: 0, mains: [[-14, -54], [14, -54]], coudes: [[-17, -26], [17, -26]], jambes: 13 },
  3: { penche: 0, mains: [[-8, -30], [8, -30]], coudes: [[-22, -14], [22, -14]], jambes: 6 },
};

/** Un corps, les pieds en (x, sol). Rend la place du cou et des mains. */
export function corps(c: Calque, x: number, sol: number, haut: number, pose: Silhouette, teinte: string, large = 1): { tete: Point; mains: readonly [Point, Point] } {
  const u = haut / 118;
  const [hanche, epaule] = [sol - 52 * u, sol - 92 * u];
  const px = (v: number): number => x + v * u;
  const cou = px(pose.penche);
  for (const cote of [-1, 1]) membre(c, [px(cote * 6), hanche], [px(cote * (pose.jambes + 3)), sol - 27 * u], [px(cote * pose.jambes), sol], 11 * u * large, teinte);
  c.forme([[cou - 17 * u * large, epaule], [cou + 17 * u * large, epaule], [px(12 * large), hanche + 4 * u], [px(-12 * large), hanche + 4 * u]], teinte);
  c.ovale(cou, epaule + 2 * u, 17 * u * large, 6 * u, teinte).rect(cou - 4 * u, epaule - 9 * u, 8 * u, 10 * u, teinte);
  const tete: Point = [cou + pose.penche * 0.4 * u, epaule - 17 * u];
  c.ovale(tete[0], tete[1], 9.5 * u, 11 * u, teinte);
  const mains = ([0, 1] as const).map((i) => {
    const debut: Point = [cou + (i ? 15 : -15) * u, epaule + 3 * u];
    const [coude, main] = [pose.coudes[i], pose.mains[i]];
    const fin: Point = [debut[0] + main[0] * u, debut[1] + main[1] * u];
    membre(c, debut, [debut[0] + coude[0] * u, debut[1] + coude[1] * u], fin, 7 * u * large, teinte);
    c.ovale(fin[0], fin[1], 4.4 * u, 4.8 * u, teinte);
    return fin;
  }) as unknown as readonly [Point, Point];
  return { tete, mains };
}

/** `lueur` : la couleur des petites lumières (téléphones, bracelets, yeux des totems). */
export function dessinerDanseur(qui: Danseur, pas: Pas, teinte: string, lueur: string): Calque {
  const c = new Calque(DANSEUR.l, DANSEUR.h);
  const [x, sol] = [DANSEUR.l / 2, DANSEUR.h - 1];
  const pose = POSES[pas];
  const balance = pas === 0 ? -1 : pas === 1 ? 1 : 0;
  /** Un bras tient quelque chose, bien droit. */
  const tenir = (main: Point, coude: Point): Silhouette => ({ ...pose, mains: [pose.mains[0], main], coudes: [pose.coudes[0], coude] });
  const chapeau = ([tx, ty]: Point, quoi: 'bob' | 'lapin' | 'crête' | 'chignon' | 'cheveux'): void => {
    if (quoi === 'bob') c.rect(tx - 9, ty - 13, 18, 8, teinte).rect(tx - 14, ty - 6, 28, 3, teinte);
    if (quoi === 'chignon') c.ovale(tx, ty - 14, 5, 5, teinte);
    if (quoi === 'cheveux') c.ovale(tx - 8, ty + 6, 5, 12, teinte).ovale(tx + 8, ty + 6, 5, 12, teinte);
    if (quoi === 'crête') for (let i = -4; i <= 4; i++) c.trait(tx + i * 1.6, ty - 8, tx + i * 3, ty - 22 + Math.abs(i) * 2, teinte, 2);
    if (quoi === 'lapin') for (const cote of [-1, 1]) c.trait(tx + cote * 4, ty - 9, tx + cote * 7 + balance * 3, ty - 28, teinte, 5).trait(tx + cote * 5, ty - 12, tx + cote * 7 + balance * 3, ty - 25, lueur, 1);
  };
  switch (qui) {
    case 'bras': {
      const { mains } = corps(c, x, sol, 118, pose, teinte);
      // Deux bracelets lumineux.
      for (const [mx, my] of mains) c.rect(mx - 4, my + 7, 8, 1, lueur);
      break;
    }
    case 'bob': chapeau(corps(c, x, sol, 112, pose, teinte, 1.1).tete, 'bob'); break;
    case 'lapin': chapeau(corps(c, x, sol, 114, pose, teinte, 0.9).tete, 'lapin'); break;
    case 'crête': chapeau(corps(c, x, sol, 116, pose, teinte).tete, 'crête'); break;
    case 'chignon': {
      const { tete } = corps(c, x, sol, 110, pose, teinte, 0.88);
      chapeau(tete, 'chignon');
      chapeau(tete, 'cheveux');
      break;
    }
    case 'sac': {
      // Il arrive à peine : son sac dépasse de partout, le tapis de sol roulé par-dessus.
      const { tete } = corps(c, x, sol, 112, { ...pose, mains: [[-8, 22], pose.mains[1]], coudes: [[-12, 14], pose.coudes[1]] }, teinte);
      c.ovale(x - 18, sol - 74, 15, 24, teinte).rect(x - 38, sol - 104, 34, 9, teinte).ovale(x - 38, sol - 100, 3, 5, teinte).ovale(x - 5, sol - 100, 3, 5, teinte);
      chapeau(tete, 'bob');
      break;
    }
    case 'épaules': {
      // Une personne assise sur les épaules d'une autre.
      corps(c, x, sol, 88, { ...pose, mains: [[-6, -8], [6, -8]], coudes: [[-14, 6], [14, 6]] }, teinte, 1.15);
      const { tete, mains } = corps(c, x + balance * 2, sol - 58, 88, { ...pose, jambes: 7 }, teinte, 0.85);
      chapeau(tete, 'cheveux');
      for (const [mx, my] of mains) c.rect(mx - 3, my + 6, 6, 1, lueur);
      break;
    }
    case 'drapeau': {
      const { mains: [, [mx, my]] } = corps(c, x - 14, sol, 108, tenir([20, -34], [20, -8]), teinte);
      c.rect(mx - 1, my - 40, 2, 58, teinte);
      // Le drapeau claque, avec le caca-smiley au milieu.
      for (let i = 0; i < 32; i++) c.rect(mx + 1 + i, my - 40 + Math.round(Math.sin(i * 0.28 + pas * 1.6) * 2.5), 1, 24, teinte);
      c.coller(smileyCaca(14, lueur, teinte), mx + 9, my - 35);
      break;
    }
    case 'parapluie': {
      const { mains: [, [mx, my]] } = corps(c, x - 10, sol, 106, tenir([12, -30], [16, -8]), teinte, 0.9);
      c.rect(mx - 1, my - 30, 2, 34, teinte);
      for (let i = -24; i <= 24; i++) {
        const h = Math.round(Math.sqrt(1 - (i / 25) ** 2) * 15);
        c.rect(mx + i, my - 28 - h, 1, h + (Math.abs(i) % 12 > 8 ? 1 : 3), teinte);
      }
      break;
    }
    case 'totem': {
      const { mains: [, [mx, my]] } = corps(c, x - 8, sol, 104, tenir([12, -30], [16, -8]), teinte);
      c.rect(mx - 1, my - 26, 2, 40, teinte).ovale(mx, my - 36, 17, 17, teinte).coller(smileyCaca(26, lueur, teinte), mx - 13, my - 49);
      break;
    }
    case 'girafe': {
      // Une girafe gonflable, tenue à bout de bras.
      const { mains: [, [mx, my]] } = corps(c, x - 18, sol, 104, tenir([14, -22], [16, -4]), teinte);
      const px = mx + 6 + balance * 3;
      c.ovale(mx + 6, my + 4, 14, 9, teinte);
      membre(c, [mx + 10, my], [px + 5, my - 26], [px + 5, my - 46], 9, teinte);
      c.ovale(px + 9, my - 50, 10, 5.5, teinte).ovale(px + 1, my - 53, 4, 3, teinte).rect(px + 2, my - 62, 2, 8, teinte).rect(px + 7, my - 62, 2, 8, teinte).ovale(px + 3, my - 63, 2, 2, teinte).ovale(px + 8, my - 63, 2, 2, teinte);
      for (let i = 0; i < 5; i++) c.rect(px + 2 + (i % 2) * 4, my - 42 + i * 8, 3, 3, lueur);
      break;
    }
    case 'téléphone': {
      const { tete, mains: [, [mx, my]] } = corps(c, x, sol, 110, tenir([6, -40], [14, -16]), teinte, 0.92);
      c.rect(mx - 4, my - 10, 9, 14, teinte).rect(mx - 3, my - 9, 7, 11, lueur);
      chapeau(tete, 'cheveux');
      break;
    }
    case 'pogo': {
      // Il saute à pieds joints, et il donne des coudes.
      const saute = pas === 2 ? 14 : pas === 3 ? 0 : pas === 0 ? 10 : 0;
      chapeau(corps(c, x, sol - saute, 112, { ...pose, jambes: saute ? 3 : 14, mains: [[-24, -16], [24, -20]], coudes: [[-24, 4], [24, 0]] }, teinte, 1.15).tete, pas % 2 ? 'cheveux' : 'crête');
      break;
    }
    case 'poing': {
      const { tete } = corps(c, x, sol, 116, { ...pose, mains: [[-6, 26], pas === 1 ? [10, -26] : [6, -48]], coudes: [[-12, 14], [14, -18]] }, teinte, 1.1);
      chapeau(tete, 'cheveux');
      break;
    }
    case 'guitare': {
      // Assis sur une chaise pliante, il gratte. Mal.
      const y = sol - 34;
      c.trait(x - 22, y, x + 16, y, teinte, 4).trait(x - 20, y, x + 10, sol, teinte, 3).trait(x + 12, y, x - 18, sol, teinte, 3).trait(x - 24, y, x - 30, y - 38, teinte, 4);
      membre(c, [x - 8, y - 4], [x + 18, y - 6], [x + 20, sol], 11, teinte);
      membre(c, [x - 6, y - 6], [x - 8, y - 24], [x - 6 + balance, y - 44], 24, teinte);
      c.ovale(x - 3 + balance * 2, y - 66, 10, 12, teinte);
      chapeau([x - 3 + balance * 2, y - 66], 'bob');
      c.ovale(x + 6, y - 24, 14, 11, teinte).ovale(x + 16, y - 26, 9, 8, teinte).ovale(x + 9, y - 25, 3.6, 3.6, lueur);
      c.trait(x + 20, y - 28, x + 46, y - 44, teinte, 4).rect(x + 44, y - 50, 8, 8, teinte);
      membre(c, [x + 2, y - 46], [x + 22, y - 38], [x + 36, y - 38], 7, teinte);
      membre(c, [x - 14, y - 44], [x - 12, y - 24], [x + 6 + balance * 3, y - 22 + balance * 3], 7, teinte);
      break;
    }
    case 'blasé': {
      // Une main sur la hanche, l'autre sur son téléphone. Il attend que ça passe.
      const { mains: [, [mx, my]] } = corps(c, x, sol, 116, { penche: 0, jambes: 6, mains: [[2, 34], [8, 2]], coudes: [[-18, 20], [10, 22]] }, teinte);
      c.rect(mx - 2, my - 9, 6, 9, lueur);
      break;
    }
    case 'blasée': {
      const { tete } = corps(c, x, sol, 112, { penche: -2, jambes: 4, mains: [[20, 14], [-20, 18]], coudes: [[2, 22], [-2, 22]] }, teinte, 0.86);
      chapeau(tete, 'chignon');
      break;
    }
    case 'coupe': {
      const { mains: [, [mx, my]] } = corps(c, x, sol, 114, { penche: 2, jambes: 6, mains: [[-2, 34], [14, -4]], coudes: [[-14, 18], [14, 14]] }, teinte, 1.05);
      c.forme([[mx - 4, my - 13], [mx + 5, my - 13], [mx + 1, my - 6], [mx, my - 6]], lueur).rect(mx, my - 6, 1, 6, lueur);
    }
  }
  return c;
}

/** Quelqu'un porté par la foule, à plat dos. 100 × 40. */
export function dessinerSlameur(vue: number, teinte: string): Calque {
  const c = new Calque(100, 44);
  const v = vue % 2 ? 3 : -3;
  membre(c, [30, 22], [52, 20], [66, 22], 15, teinte);
  c.ovale(18, 20, 9, 8, teinte);
  membre(c, [32, 18], [26, 8], [14 + v, 3], 6, teinte);
  membre(c, [36, 18], [42, 7], [50 - v, 2], 6, teinte);
  membre(c, [66, 22], [80, 16 + v], [94, 20 - v], 9, teinte);
  membre(c, [64, 24], [78, 28 - v], [92, 30 + v], 9, teinte);
  return c;
}

/** Une petite foule vue de loin : des têtes et des bras, sur un tapis de `l` px. Elle se répète bord à bord. */
export function dessinerMaree(l: number, h: number, pas: Pas, teinte: string, graine: number, serre = 7): Calque {
  const c = new Calque(l, h);
  const n = Math.floor(l / serre);
  for (let i = 0; i < n; i++) {
    const x = i * (l / n);
    const s = Math.sin(i * 12.9 + graine) * 43758.5;
    const r = s - Math.floor(s);
    const saut = pas === 2 ? 4 : (i + pas) % 2 ? 2 : 0;
    const y = h * 0.5 + r * h * 0.22 - saut;
    for (const dx of [0, -l, l]) {
      c.ovale(x + dx, y, 2.6, 3, teinte).rect(x + dx - 4, y + 3, 8, h - y, teinte);
      if (r > 0.35 || pas === 2) {
        const cote = (i + (pas === 1 ? 1 : 0)) % 2 ? 1 : -1;
        c.trait(x + dx + cote * 3, y + 5, x + dx + cote * (4 + r * 2), y - 6 - r * 5, teinte, 2);
        if (r > 0.7 || pas === 2) c.trait(x + dx - cote * 3, y + 5, x + dx - cote * 5, y - 5, teinte, 2);
      }
    }
  }
  return c;
}
