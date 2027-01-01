// Kaka et Kakette en vedettes : 48 px de haut, les mêmes proportions et les mêmes couleurs qu'en jeu. Le nœud rouge reste la seule différence.
import { DESSINS, NOEUD, PALETTE_CACA as P, PLACE_NOEUD } from './caca';
import { Calque, couleur } from './calque';

/** Leurs yeux. « regard » : les pupilles suivent quelque chose. */
type Yeux = 'regard' | 'dort' | 'joie' | 'coeurs' | 'plisses' | 'immenses' | 'spirales' | 'lourds' | 'clin' | 'fache';
type Bouche = 'sourire' | 'rire' | 'moue' | 'rond' | 'cri' | 'vague' | 'langue' | 'souffle' | 'baille' | 'ouf' | 'parle' | 'malin' | 'bisou';
type Sourcils = 'fache' | 'inquiet' | undefined;

/** Ce qu'ils ressentent, et la tête que ça leur fait. */
export const HUMEURS = {
  content: ['regard', 'sourire', undefined],
  amoureux: ['coeurs', 'sourire', undefined],
  tendre: ['joie', 'sourire', undefined],
  bisou: ['dort', 'bisou', undefined],
  fache: ['fache', 'moue', 'fache'],
  crie: ['fache', 'parle', 'fache'],
  boude: ['dort', 'moue', 'fache'],
  effort: ['plisses', 'cri', 'fache'],
  essouffle: ['lourds', 'souffle', 'inquiet'],
  terrorise: ['immenses', 'cri', 'inquiet'],
  inquiet: ['regard', 'vague', 'inquiet'],
  soulage: ['dort', 'ouf', 'inquiet'],
  surpris: ['immenses', 'rond', undefined],
  rit: ['joie', 'rire', undefined],
  chatouille: ['plisses', 'rire', undefined],
  malin: ['regard', 'malin', 'fache'],
  moque: ['clin', 'langue', undefined],
  coquette: ['lourds', 'sourire', undefined],
  baille: ['dort', 'baille', undefined],
  sommeil: ['lourds', 'vague', undefined],
  dort: ['dort', 'rond', undefined],
  tournis: ['spirales', 'vague', 'inquiet'],
} as const satisfies Record<string, readonly [Yeux, Bouche, Sourcils]>;
export type Humeur = keyof typeof HUMEURS;

export interface Tete {
  noeud: boolean;
  humeur: Humeur;
  /** Où vont les pupilles : -1, 0 ou 1, à l'horizontale puis à la verticale. Sans consigne, comme en jeu : vers la droite et vers le bas. */
  regard?: readonly [number, number];
  /** Il clignait juste à ce moment-là. */
  cligne?: boolean;
  /** Le visage glisse vers là où il va : de -4 à 4 px. */
  tourne?: number;
  /** De dos : plus de visage. */
  dos?: boolean;
  /** Pied levé : aucun, gauche ou droit. */
  pied?: 0 | 1 | 2;
  /** En px : tassé s'il est positif, étiré s'il est négatif. De -4 à 8. */
  tasse?: number;
  /** De combien le sommet penche, en px. */
  penche?: number;
  /** Assis par terre : les pieds devant. */
  assis?: boolean;
  /** Il fond : de 0 (debout) à 4 (une flaque avec des yeux). */
  flaque?: number;
  /** Le nœud qu'on redresse : son décalage. */
  noeudDe?: readonly [number, number];
}

/** La place du dessin : les pieds sont en bas, au milieu. */
export const COUPLE = { l: 84, h: 62, milieu: 42, bas: 58 } as const;

/** Agrandit un dessin deux fois, et arrondit ses marches d'escalier. */
function doubler(rangees: readonly string[]): string[][] {
  const lire = (x: number, y: number): string => rangees[y]?.[x] ?? '.';
  const grand = Array.from({ length: rangees.length * 2 }, () => Array<string>(rangees[0]!.length * 2).fill('.'));
  rangees.forEach((rangee, y) => [...rangee].forEach((c, x) => {
    const [h, b, g, d] = [lire(x, y - 1), lire(x, y + 1), lire(x - 1, y), lire(x + 1, y)];
    grand[y * 2]![x * 2] = g === h && g !== b && h !== d ? g : c;
    grand[y * 2]![x * 2 + 1] = h === d && h !== g && d !== b ? d : c;
    grand[y * 2 + 1]![x * 2] = g === b && g !== h && b !== d ? g : c;
    grand[y * 2 + 1]![x * 2 + 1] = b === d && b !== g && d !== h ? d : c;
  }));
  return grand;
}

/** La chair, sans visage, sans pieds et sans contour : 48 sur 44. */
let chair: Calque | undefined;
function corps(): Calque {
  if (chair) return chair;
  // Le modèle du jeu, visage effacé.
  const nu = DESSINS.gros.slice(0, 22).map((r, y) => (y >= 11 && y <= 17 ? r.replace(/(?<=.K.*)[WP](?=.*K)/g, 'B') : r)).map((r, y) => (y === 16 ? '...KLLBBBBBBBBBBBBBBBBK.' : y === 17 ? '..KLLBBBBBBBBBBBBBBBBBDK' : r));
  const g = doubler(nu);
  const c = new Calque(48, 44);
  const estChair = (x: number, y: number): boolean => 'BLD'.includes(g[y]?.[x] ?? '.');
  for (let y = 0; y < 44; y++) for (let x = 0; x < 48; x++) {
    const lettre = g[y]![x]!;
    if (estChair(x, y)) c.point(x, y, P[lettre as 'B' | 'L' | 'D']);
    // La moitié intérieure de l'ancien contour redevient de la chair : le trait est deux fois plus fin, la silhouette ne bouge pas.
    else if (lettre === 'K' && (estChair(x - 1, y) || estChair(x + 1, y) || estChair(x, y - 1) || estChair(x, y + 1))) c.point(x, y, estChair(x + 1, y) || estChair(x, y + 1) ? P.L : P.D);
  }
  // Du volume : la lumière vient d'en haut à gauche, l'ombre se pose à droite et sous chaque étage, avec un tramage entre les deux.
  const [L, B, D] = [couleur(P.L), couleur(P.B), couleur(P.D)];
  const avant = c.copie();
  const pres = (x: number, y: number, t: number, r: number): boolean => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (avant.lire(x + i, y + j) === t) return true; return false; };
  for (let y = 0; y < 44; y++) for (let x = 0; x < 48; x++) {
    if (avant.lire(x, y) !== B) continue;
    if (pres(x, y, L, 1) && (x + y) % 2 === 0) c.point(x, y, L);
    else if (pres(x, y, D, 1) && (x + y) % 2 === 0) c.point(x, y, D);
  }
  // Les reflets de chaque étage : longs, et cassés au bout.
  for (const [x, y, l] of [[23, 9, 3], [20, 13, 4], [17, 14, 5], [13, 21, 5], [11, 23, 3], [9, 33, 6], [7, 35, 4]] as const) c.rect(x, y, l, 1, L).point(x + l + 1, y, L);
  return (chair = c);
}

/** Le nœud en grand : ses plis, et son cœur rond. De dos, ses deux rubans pendent. */
function noeudEnGrand(dos: boolean): Calque {
  const g = doubler(NOEUD);
  const c = new Calque(20, 20);
  g.forEach((r, y) => r.forEach((l, x) => l !== '.' && c.point(x + 1, y + 1, l === 'R' ? P.R : P.r)));
  for (const [x, y] of [[5, 4], [4, 5], [5, 8], [4, 7], [14, 4], [15, 5], [14, 8], [15, 7]] as const) c.point(x, y, P.r);
  c.rect(9, 4, 2, 1, P.R);
  if (dos) c.forme([[8, 10], [5, 18], [9, 17], [10, 10]], P.R).forme([[10, 10], [11, 17], [15, 18], [12, 10]], P.R).trait(8, 11, 7, 16, P.r).trait(12, 11, 13, 16, P.r);
  return c;
}

const SPIRALE = ['.KKKKK..', 'K.....K.', 'K.KKK..K', 'K.K..K.K', 'K.KK.K.K', 'K....K.K', '.KKKK..K', '......K.'];
const COEUR = ['.RR.RR.', 'RWRRRRR', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'];

/** Un œil, dans son carré de 6 sur 8. `cote` : -1 à gauche, 1 à droite. */
function oeil(c: Calque, x: number, y: number, cote: -1 | 1, yeux: Yeux, [gx, gy]: readonly [number, number]): void {
  const blanc = (l = 6, h = 8): void => void c.rect(x, y + 8 - h, l, h, P.W);
  const pupille = (l: number, px: number, py: number): void => void c.rect(x + px, y + py, l, l, P.P).point(x + px, y + py, P.W);
  const motif = (lignes: readonly string[], dx: number, dy: number): void => lignes.forEach((r, j) => [...r].forEach((l, i) => l !== '.' && c.point(x + dx + i, y + dy + j, P[l as 'K'])));
  switch (yeux) {
    case 'regard':
      blanc();
      pupille(4, 1 + Math.round(gx), 2 + Math.round(gy * 2));
      break;
    case 'fache':
      blanc(6, 6);
      pupille(3, 1.5 + Math.round(gx * 1.4), 4);
      // La paupière tombe vers le milieu.
      for (let i = 0; i < 6; i++) { const h = cote < 0 ? i : 5 - i; c.rect(x + i, y + 1, 1, 1 + Math.floor(h / 1.8), P.D).point(x + i, y + 1 + Math.floor(h / 1.8), P.K); }
      break;
    case 'immenses':
      c.rect(x - 1, y - 2, 8, 11, P.W).point(x - 1, y - 2, P.B).point(x + 6, y - 2, P.B).point(x - 1, y + 8, P.B).point(x + 6, y + 8, P.B);
      c.rect(x + 2 + Math.round(gx * 2), y + 2 + Math.round(gy * 3), 2, 3, P.P);
      break;
    case 'lourds':
      blanc(6, 5);
      pupille(3, 1.5 + Math.round(gx * 1.4), 4);
      c.rect(x, y + 1, 6, 2, P.D).rect(x - (cote < 0 ? 1 : 0), y + 3, 7, 1, P.K);
      break;
    case 'dort':
      c.rect(x - 1, y + 3, 2, 2, P.K).rect(x, y + 5, 6, 2, P.K).rect(x + 5, y + 3, 2, 2, P.K);
      break;
    case 'joie':
      c.trait(x - 1, y + 5, x + 2, y + 2, P.K).trait(x + 3, y + 2, x + 6, y + 5, P.K).trait(x - 1, y + 6, x + 2, y + 3, P.K).trait(x + 3, y + 3, x + 6, y + 6, P.K);
      break;
    case 'plisses':
      for (const dy of [0, 1]) if (cote < 0) c.trait(x, y + 1 + dy, x + 5, y + 4 + dy, P.K).trait(x, y + 7 + dy - 1, x + 5, y + 4 + dy, P.K); else c.trait(x + 5, y + 1 + dy, x, y + 4 + dy, P.K).trait(x + 5, y + 7 + dy - 1, x, y + 4 + dy, P.K);
      break;
    case 'clin':
      if (cote < 0) { blanc(); pupille(4, 1 + Math.round(gx), 2); } else c.trait(x - 1, y + 5, x + 2, y + 3, P.K).trait(x + 3, y + 3, x + 6, y + 5, P.K).rect(x + 1, y + 4, 4, 1, P.K);
      break;
    case 'coeurs': motif(COEUR, -0.5 + (cote < 0 ? 0 : 0), 0); break;
    case 'spirales':
      c.rect(x - 1, y, 8, 8, P.W);
      motif(SPIRALE, -1, 0);
  }
}

/** Le visage : deux yeux, une bouche, parfois des sourcils. (x, y) : le coin du modèle, visage tourné compris. */
function visage(c: Calque, x: number, y: number, { humeur, regard = [1, 1], cligne }: Tete): void {
  const [yeux, bouche, sourcils] = HUMEURS[humeur];
  const vus: Yeux = cligne && (yeux === 'regard' || yeux === 'fache' || yeux === 'immenses') ? 'dort' : yeux;
  oeil(c, x + 16, y + 22, -1, vus, regard);
  oeil(c, x + 28, y + 22, 1, vus, regard);
  if (sourcils === 'fache') for (const dy of [0, 1]) c.trait(x + 14, y + 18 + dy, x + 21, y + 21 + dy, P.K).trait(x + 35, y + 18 + dy, x + 28, y + 21 + dy, P.K);
  if (sourcils === 'inquiet') for (const dy of [0, 1]) c.trait(x + 14, y + 20 + dy, x + 20, y + 17 + dy, P.K).trait(x + 35, y + 20 + dy, x + 29, y + 17 + dy, P.K);
  const [bx, by] = [x + 25, y + 32];
  switch (bouche) {
    case 'sourire': c.rect(bx - 7, by, 2, 2, P.K).rect(bx - 6, by + 2, 2, 1, P.K).rect(bx - 5, by + 2, 10, 2, P.K).rect(bx + 4, by + 2, 2, 1, P.K).rect(bx + 5, by, 2, 2, P.K); break;
    case 'malin': c.rect(bx - 6, by + 3, 8, 2, P.K).rect(bx + 2, by + 2, 3, 2, P.K).rect(bx + 5, by, 2, 3, P.K); break;
    case 'rire':
      c.forme([[bx - 8, by - 1], [bx + 7, by - 1], [bx + 5, by + 6], [bx + 2, by + 8], [bx - 3, by + 8], [bx - 6, by + 6]], P.K).forme([[bx - 6, by], [bx + 5, by], [bx + 3, by + 5], [bx - 4, by + 5]], P.r);
      c.rect(bx - 6, by, 12, 2, P.W).rect(bx - 3, by + 4, 6, 3, P.R);
      break;
    case 'parle': c.forme([[bx - 6, by + 1], [bx + 5, by + 1], [bx + 6, by + 7], [bx - 7, by + 7]], P.K).rect(bx - 4, by + 4, 8, 2, P.r).rect(bx - 4, by + 2, 8, 1, P.W); break;
    case 'cri': {
      c.rect(bx - 7, by - 1, 14, 9, P.K).rect(bx - 6, by, 12, 7, P.r);
      for (let i = 0; i < 6; i++) c.rect(bx - 6 + i * 2, by, 1, 2, P.W).rect(bx - 5 + i * 2, by, 1, 3, P.W).rect(bx - 6 + i * 2, by + 5, 1, 2, P.W).rect(bx - 5 + i * 2, by + 6, 1, 1, P.W);
      break;
    }
    case 'moue': c.rect(bx - 5, by + 2, 10, 2, P.K).rect(bx - 7, by + 4, 2, 2, P.K).rect(bx + 5, by + 4, 2, 2, P.K).rect(bx - 2, by + 6, 4, 1, P.D); break;
    case 'rond': c.rect(bx - 2, by + 1, 4, 6, P.K).rect(bx - 3, by + 2, 6, 4, P.K).rect(bx - 1, by + 3, 2, 2, P.r); break;
    case 'baille': c.ovale(bx - 0.5, by + 3, 5, 5.5, P.K).ovale(bx - 0.5, by + 3.5, 3.5, 4, P.r).rect(bx - 3, by + 5, 5, 2, P.R); break;
    case 'vague': for (let i = -7; i < 7; i++) c.rect(bx + i, by + 3 + Math.round(Math.sin(i * 1.1) * 1.2), 1, 2, P.K); break;
    case 'langue': c.rect(bx - 7, by, 2, 2, P.K).rect(bx - 6, by + 2, 12, 2, P.K).rect(bx + 5, by, 2, 2, P.K).rect(bx - 2, by + 3, 6, 5, P.K).rect(bx - 1, by + 3, 4, 4, P.R).rect(bx, by + 3, 1, 3, P.r); break;
    case 'souffle': c.ovale(bx - 0.5, by + 3, 5, 4, P.K).ovale(bx - 0.5, by + 3, 3.5, 2.5, P.r).rect(bx - 3, by + 4, 5, 6, P.K).rect(bx - 2, by + 4, 3, 5, P.R); break;
    case 'ouf': c.rect(bx + 1, by + 1, 4, 5, P.K).rect(bx + 2, by + 2, 2, 3, P.r).rect(bx - 5, by + 3, 5, 1, P.K); break;
    case 'bisou': c.ovale(bx, by + 2, 3, 2.4, P.K).ovale(bx, by + 5.4, 2.6, 2, P.K).rect(bx - 1, by + 1, 3, 2, P.R).rect(bx - 1, by + 5, 2, 1, P.R);
  }
}

/** Un pied : 8 sur 4, posé au ras du sol. */
function pied(c: Calque, x: number, y: number): void {
  c.rect(x, y, 8, 3, P.D).rect(x, y, 7, 1, P.B).rect(x + 1, y + 3, 6, 1, P.D);
}

/** Les rangées qu'on enlève pour le tasser, qu'on double pour l'étirer : jamais celles du visage. */
const PLIS = [40, 17, 41, 38, 15, 13, 9, 39] as const;

export function dessinerVedette(tete: Tete): Calque {
  const { noeud, tourne = 0, dos = false, pied: leve = 0, tasse = 0, penche = 0, assis = false, flaque = 0, noeudDe = [0, 0] } = tete;
  const c = new Calque(COUPLE.l, COUPLE.h);
  const nu = corps();
  if (flaque > 0) return fondre(c, tete, flaque);
  // Chaque rangée du corps, sa place, et son décalage quand il penche.
  // Debout, une rangée de plus que le modèle : 48 px tout rond, contour et liseré compris.
  const plis = new Set<number>(PLIS.slice(0, Math.max(0, tasse - 1)));
  const doubles = new Set<number>(PLIS.slice(0, Math.max(0, 1 - tasse)));
  const rangees: number[] = [];
  for (let y = 0; y < 44; y++) if (!plis.has(y)) rangees.push(y), doubles.has(y) && rangees.push(y);
  const bas = COUPLE.bas - (assis ? 1 : 4);
  const x0 = COUPLE.milieu - 24;
  const place = (y: number): number => bas - (rangees.length - rangees.indexOf(y));
  const glisse = (y: number): number => Math.round(penche * ((bas - y) / 44) ** 1.3);
  // Les pieds d'abord : le ventre passe devant, sauf quand il est assis.
  if (!assis) for (const [i, x] of [[1, 12], [2, 32]] as const) pied(c, x0 + x, COUPLE.bas - 4 - (leve === i ? 3 : 0));
  rangees.forEach((y, i) => {
    const py = bas - rangees.length + i;
    for (let x = 0; x < 48; x++) { const t = nu.lire(x, y); if (t) c.point(x0 + x + glisse(py), py, t); }
  });
  // Tassé, il déborde sur les côtés.
  if (tasse > 1) for (const [y, l] of [[33, 1], [35, 1], [36, 2], [37, 2], [34, 1]] as const) if (!plis.has(y)) { const py = place(y); c.rect(x0 + 5 - l, py, l + 1, 1, P.L).rect(x0 + 43, py, l + 2, 1, P.D); }
  c.contour(P.K);
  // Assis : on voit la plante de ses pieds.
  if (assis) for (const x of [8, 30]) c.coller(new Calque(13, 9).ovale(6, 4, 5, 3.2, P.B).ovale(6, 4, 2.6, 1.6, P.L).contour(P.K), x0 + x, COUPLE.bas - 8);
  const yv = place(22) - 22;
  const ruban = (): void => void (noeud && c.coller(noeudEnGrand(dos), x0 + PLACE_NOEUD[0] * 2 - 1 + glisse(yv + 10) + noeudDe[0], yv + PLACE_NOEUD[1] * 2 - 1 + noeudDe[1]));
  if (dos) {
    // Le dos : chaque étage s'enroule.
    for (const [y, a, b] of [[19, 17, 33], [30, 10, 40]] as const) c.trait(x0 + a + 4, place(y) - 2, x0 + b, place(y), P.D);
    c.trait(x0 + 22, place(33), x0 + 27, place(37), P.D).trait(x0 + 27, place(37), x0 + 22, place(38) + 1, P.D);
    ruban();
  } else {
    visage(c, x0 + Math.round(tourne) + glisse(yv + 30), yv, tete);
    ruban();
  }
  return c;
}

/** Il fond : de plus en plus large, de plus en plus plat. Ses yeux flottent dessus. */
function fondre(c: Calque, tete: Tete, n: number): Calque {
  const [l, h] = ([[50, 34], [56, 23], [62, 15], [66, 10]] as const)[Math.min(3, Math.round(n) - 1)]!;
  const nu = corps();
  const [x0, y0] = [Math.round(COUPLE.milieu - l / 2), COUPLE.bas - h];
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const t = nu.lire(Math.floor((x / l) * 48), Math.floor(((y + 0.5) / h) * 44));
    if (t) c.point(x0 + x, y0 + y, t);
  }
  // Ça s'étale par terre.
  const large = l / 2 + 2;
  c.ovale(COUPLE.milieu, COUPLE.bas - 3, large, n > 2 ? 3.6 : 2.6, P.B).ovale(COUPLE.milieu, COUPLE.bas - 1.4, large - 3, 1.2, P.D).ovale(COUPLE.milieu - 6, COUPLE.bas - 4, large * 0.6, 0.8, P.L);
  for (const [x, r] of [[-large - 3, 2], [large + 4, 1.4]] as const) if (n > 2) c.ovale(COUPLE.milieu + x, COUPLE.bas - 2, r, 1, P.B);
  c.contour(P.K);
  const yv = y0 + Math.round(h * 0.5) - 27 - (n > 2 ? 3 : 0);
  // Tout plat, il ne reste que les yeux.
  if (n > 2) for (const [x, cote] of [[16, -1], [28, 1]] as const) oeil(c, COUPLE.milieu - 24 + x, yv + 22, cote, tete.cligne ? 'dort' : 'regard', tete.regard ?? [0, -1]), !tete.cligne && c.coller(new Calque(8, 10).rect(1, 1, 6, 8, P.W).contour(P.K).teinter(0, (i, j) => i > 0 && j > 0 && i < 7 && j < 9), COUPLE.milieu - 25 + x, yv + 21);
  else visage(c, COUPLE.milieu - 24, yv, tete);
  if (tete.noeud) c.coller(noeudEnGrand(false), COUPLE.milieu - 11, yv + 5);
  return c;
}
