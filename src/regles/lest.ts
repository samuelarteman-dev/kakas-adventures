// Le lest : la crotte que Kaka lâche. Elle porte, elle bouche, elle appâte, elle flotte. Elle n'est jamais un mur.
import { PAS, TUILE, type Reglages } from '../reglages';
import { profondeur } from './eau';
import { seTouchent, type Boite } from './ennemis';
import { categorieDe, tientEn, type Kaka } from './kaka';
import { arrete, porteSeulement, tuileEn, TUILES, type Monde, type Point } from './monde';

export interface Lest {
  /** Pour la reconnaître d'un pas de calcul à l'autre. */
  readonly numero: number;
  /** Milieu et dessous, en px. */
  x: number;
  y: number;
  vy: number;
  /** Elle repose sur quelque chose, ou elle flotte : on tient dessus. En l'air, elle ne porte rien. */
  posee: boolean;
  flotte: boolean;
  /** Un gourmand est arrivé dessus. */
  mangee: boolean;
  /** Temps qu'il lui reste, en s. Sans rien : au sec et tranquille, une crotte ne s'use pas. */
  reste: number | undefined;
}

export type FinDuLest = 'lestFond' | 'lestMange' | 'lestEcrase';

/** Ce qui l'entoure à cet instant, et qu'elle ne peut pas savoir toute seule. */
export interface Alentour {
  /** Les marches qui ne sont pas dans le décor : les cacas secs du festival. */
  marches: readonly Boite[];
  /** La surface du liquide qui monte, s'il y en a un. */
  surface: number | undefined;
  /** Dans le conduit, elle descend à peine plus vite qu'une plume. */
  conduit: boolean;
}

const EPS = 1e-6;
const DEMI = TUILE / 2;

export const boiteLest = ({ x, y }: Point): Boite => ({ gauche: x - DEMI, droite: x + DEMI, haut: y - TUILE, bas: y });

/** Celles qui portent Kaka : des marches, qu'on traverse par en dessous et par les côtés. */
export const marchesDuLest = (lests: readonly Lest[]): Boite[] => lests.filter((l) => l.posee).map(boiteLest);

const colonnes = (x: number): readonly [number, number] => [Math.floor((x - DEMI + EPS) / TUILE), Math.floor((x + DEMI - EPS) / TUILE)];

/** Cette case la soutient-elle par-dessus ? Une grille couchée, oui. Le haut d'une autre grille, non : elle est dedans. */
function soutient(monde: Monde, col: number, lig: number): boolean {
  const tuile = tuileEn(monde, col, lig);
  if (tuile === TUILES.GRILLE) return tuileEn(monde, col, lig - 1) !== TUILES.GRILLE;
  return arrete(tuile, 'moyen') || porteSeulement(tuile);
}

/** La première surface qui l'arrête entre ces deux hauteurs, en px. */
function appui(monde: Monde, x: number, de: number, a: number, autres: readonly Boite[]): number | undefined {
  const [col1, col2] = colonnes(x);
  let haut: number | undefined;
  for (let lig = Math.ceil((de - EPS) / TUILE); lig * TUILE <= a + EPS; lig++) {
    for (let col = col1; col <= col2; col++) if (soutient(monde, col, lig)) haut ??= lig * TUILE;
    if (haut !== undefined) break;
  }
  for (const b of autres) {
    if (b.haut < de - EPS || b.haut > a + EPS || x + DEMI <= b.gauche || x - DEMI >= b.droite) continue;
    if (haut === undefined || b.haut < haut) haut = b.haut;
  }
  return haut;
}

/** Aucun mur dans sa place. Une grille la laisse passer, comme Kaka en petit. */
function libre(monde: Monde, x: number, y: number): boolean {
  const [col1, col2] = colonnes(x);
  for (let lig = Math.floor((y - TUILE + EPS) / TUILE); lig <= Math.floor((y - EPS) / TUILE); lig++) {
    for (let col = col1; col <= col2; col++) if (arrete(tuileEn(monde, col, lig), 'petit')) return false;
  }
  return true;
}

/** La surface d'une eau profonde, si ce point est dedans. Une flaque n'en est pas une. */
function surfaceEnLigne(monde: Monde, x: number, y: number, reglages: Reglages): number | undefined {
  const col = Math.floor(x / TUILE);
  const profond = (lig: number): boolean => profondeur(tuileEn(monde, col, lig), reglages) >= TUILE;
  let lig = Math.floor(y / TUILE);
  if (!profond(lig)) return undefined;
  while (profond(lig - 1)) lig--;
  return lig * TUILE;
}

/** De moins en moins de temps, jamais de plus en plus. */
const user = (lest: Lest, duree: number): void => void (lest.reste = Math.min(lest.reste ?? Infinity, duree));
/** Le liquide la touche : elle fond. */
export const mouiller = (lest: Lest, { lest: l }: Reglages): void => user(lest, l.fond);
/** Un gourmand s'y met : il lui faut le même temps, qu'il soit seul ou à trois. */
export function manger(lest: Lest, { lest: l }: Reglages): void {
  if (lest.mangee) return;
  lest.mangee = true;
  user(lest, l.mange);
}

/** Kaka est-il debout dessus ? */
const debout = (kaka: Kaka, demi: number, { x, y, posee }: Lest): boolean => posee && Math.abs(y - TUILE - kaka.y) < 1 && Math.abs(x - kaka.x) < demi + DEMI;

/**
 * La crotte sous ses pieds. Sous un plafond trop bas pour grimper, il est debout dedans : ça compte aussi.
 * S'il en touche deux, la plus proche.
 */
export function sousSesPieds(kaka: Kaka, lests: readonly Lest[], reglages: Reglages): Lest | undefined {
  if (!kaka.auSol) return undefined;
  const demi = reglages.categories[categorieDe(kaka.taille, reglages)].largeur / 2;
  const proche = (liste: Lest[]): Lest | undefined => liste.sort((a, b) => Math.abs(a.x - kaka.x) - Math.abs(b.x - kaka.x))[0];
  return proche(lests.filter((l) => debout(kaka, demi, l)))
    ?? proche(lests.filter((l) => l.posee && Math.abs(l.y - kaka.y) < 1 && Math.abs(l.x - kaka.x) <= DEMI));
}

/**
 * Une crotte de plus. Au sol, Kaka se retrouve debout dessus s'il a la place. En l'air, elle tombe, et ne le pousse pas.
 * Sa taille a déjà baissé : c'est le nouveau Kaka qui doit tenir.
 */
export function lacher(kaka: Kaka, monde: Monde, lests: readonly Lest[], alentour: Alentour, reglages: Reglages): Lest {
  const categorie = categorieDe(kaka.taille, reglages);
  const c = reglages.categories[categorie];
  const autres = [...alentour.marches, ...marchesDuLest(lests)];
  const numero = lests.reduce((n, l) => Math.max(n, l.numero), 0) + 1;
  // Contre un mur ou au bord d'un trou, elle se décale de quelques pixels : là où elle tient.
  const decalages = Array.from({ length: 21 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2));
  if (kaka.auSol) {
    const tient = (dx: number): boolean => libre(monde, kaka.x + dx, kaka.y) && appui(monde, kaka.x + dx, kaka.y, kaka.y, autres) !== undefined;
    const dx = decalages.find(tient) ?? decalages.find((d) => libre(monde, kaka.x + d, kaka.y)) ?? 0;
    const lest: Lest = { numero, x: kaka.x + dx, y: kaka.y, vy: 0, posee: true, flotte: false, mangee: false, reste: undefined };
    if (tientEn(monde, categorie, c, kaka.x, kaka.y - TUILE)) Object.assign(kaka, { y: kaka.y - TUILE, vy: 0 });
    return lest;
  }
  // Elle sort dans l'eau profonde : le radeau le prend sous les pieds, et le remonte.
  const pied = kaka.y + TUILE;
  if ((alentour.surface !== undefined && pied > alentour.surface) || surfaceEnLigne(monde, kaka.x, kaka.y - 1, reglages) !== undefined || surfaceEnLigne(monde, kaka.x, pied - 1, reglages) !== undefined) {
    for (let dy = TUILE; dy >= 0; dy--) {
      const dx = decalages.find((d) => libre(monde, kaka.x + d, kaka.y + dy));
      if (dx === undefined || !tientEn(monde, categorie, c, kaka.x, kaka.y + dy - TUILE)) continue;
      const lest: Lest = { numero, x: kaka.x + dx, y: kaka.y + dy, vy: 0, posee: true, flotte: true, mangee: false, reste: reglages.lest.flotte };
      Object.assign(kaka, { y: lest.y - TUILE, vy: 0, auSol: true });
      return lest;
    }
  }
  // Elle sort sous ses pieds, sans traverser ce qu'il y a dessous. Contre un mur ou sous un plafond bas, elle prend la place libre la plus proche.
  let place: Point = { x: kaka.x, y: kaka.y };
  recherche: for (let dy = TUILE; dy >= 0; dy--) {
    for (const dx of decalages) {
      const [x, y] = [kaka.x + dx, kaka.y + dy];
      if (!libre(monde, x, y) || (dy > 0 && (appui(monde, x, kaka.y, y, autres) ?? y) < y)) continue;
      place = { x, y };
      break recherche;
    }
  }
  // Elle part un peu plus vite que lui : elle touche le sol avant ses pieds.
  return { numero, ...place, vy: Math.max(0, kaka.vy) + (alentour.conduit ? 0 : reglages.lest.elan), posee: false, flotte: false, mangee: false, reste: undefined };
}

/**
 * Un pas de calcul : elles tombent, s'empilent, flottent, fondent. Celles du dessous d'abord, pour que la pile suive.
 * Un radeau qui remonte emmène Kaka s'il est dessus. Rend celles qui restent, et la fin des autres.
 */
export function avancerLests(lests: readonly Lest[], kaka: Kaka, monde: Monde, alentour: Alentour, reglages: Reglages): { lests: Lest[]; finies: { lest: Lest; fin: FinDuLest }[] } {
  const r = reglages.lest;
  const finies: { lest: Lest; fin: FinDuLest }[] = [];
  const restantes: Lest[] = [];
  const c = reglages.categories[categorieDe(kaka.taille, reglages)];
  const [gravite, chuteMax] = alentour.conduit ? [reglages.conduit.gravite, reglages.conduit.chuteMax] : [reglages.graviteDescente, reglages.chuteMax];
  for (const lest of [...lests].sort((a, b) => b.y - a.y)) {
    if (lest.reste !== undefined && (lest.reste -= PAS) <= EPS) {
      finies.push({ lest, fin: lest.mangee ? 'lestMange' : 'lestFond' });
      continue;
    }
    // Une porte vient de se fermer sur elle.
    if (arrete(tuileEn(monde, Math.floor(lest.x / TUILE), Math.floor((lest.y - DEMI) / TUILE)), 'petit')) {
      finies.push({ lest, fin: 'lestEcrase' });
      continue;
    }
    const porteKaka = kaka.auSol && debout(kaka, c.largeur / 2, lest);
    const avant = lest.y;
    const montee = alentour.surface !== undefined && lest.y > alentour.surface ? alentour.surface : undefined;
    const surface = montee ?? surfaceEnLigne(monde, lest.x, lest.y - 1, reglages);
    if (surface !== undefined) {
      // Dans l'eau profonde : un radeau, qui remonte à la surface.
      const pas = r.remonte * PAS;
      lest.y += Math.max(-pas, Math.min(pas, surface + r.enfonce - lest.y));
      Object.assign(lest, { vy: 0, posee: true, flotte: true });
      user(lest, r.flotte);
    } else {
      lest.flotte = false;
      lest.vy = Math.min(lest.vy + gravite * PAS, chuteMax);
      const bas = lest.y + lest.vy * PAS;
      const sol = appui(monde, lest.x, lest.y, bas, [...alentour.marches, ...marchesDuLest(restantes)]);
      Object.assign(lest, sol === undefined ? { y: bas, posee: false } : { y: sol, vy: 0, posee: true });
      // Sur une flaque, elle la couvre, et elle fond.
      if (lest.posee && profondeur(tuileEn(monde, Math.floor(lest.x / TUILE), Math.floor((lest.y - 1) / TUILE)), reglages) > 0) mouiller(lest, reglages);
    }
    if (porteKaka && lest.posee && lest.y < avant && tientEn(monde, categorieDe(kaka.taille, reglages), c, kaka.x, lest.y - TUILE)) kaka.y = lest.y - TUILE;
    restantes.push(lest);
  }
  return { lests: restantes.sort((a, b) => a.numero - b.numero), finies };
}

/** Jusqu'où tombe une goutte partie de `haut` : le dessus de la première crotte sur son chemin, ou le sol. Et la crotte qui la prend. */
export function sousLaGoutte(lests: readonly Lest[], x: number, haut: number, sol: number): { sol: number; lest?: Lest } {
  let arret: { sol: number; lest?: Lest } = { sol };
  for (const lest of lests) {
    const b = boiteLest(lest);
    if (lest.posee && x > b.gauche && x < b.droite && b.haut > haut && b.haut < arret.sol) arret = { sol: b.haut, lest };
  }
  return arret;
}

/** Jusqu'où va un jet de côté : le bord de la première crotte sur son chemin, ou le mur d'en face. */
export function devantLeJet(lests: readonly Lest[], { x, y }: Point, mur: number): { mur: number; lest?: Lest } {
  let arret: { mur: number; lest?: Lest } = { mur };
  for (const lest of lests) {
    const b = boiteLest(lest);
    if (!lest.posee || y <= b.haut || y >= b.bas) continue;
    if (mur > x && b.droite > x && b.gauche < arret.mur) arret = { mur: Math.max(x, b.gauche), lest };
    if (mur < x && b.gauche < x && b.droite > arret.mur) arret = { mur: Math.min(x, b.droite), lest };
  }
  return arret;
}

/** Celles qui bouchent : le liquide ne passe pas dessous. Un radeau ne bouche rien. */
export const bouchonsDuLest = (lests: readonly Lest[]): Boite[] => lests.filter((l) => l.posee && !l.flotte).map(boiteLest);

/** Un boss lui passe dessus : il l'écrase, et ne ralentit pas. */
export const ecrase = (boite: Boite, lest: Lest): boolean => seTouchent(boite, boiteLest(lest));

/** L'odeur porte à 4 tuiles. */
export function sentie({ x, y }: Point, lests: readonly Lest[], { lest: r }: Reglages, possible: (l: Lest) => boolean): Lest | undefined {
  const loin = (l: Lest): number => Math.hypot(l.x - x, l.y - DEMI - y);
  return lests.filter((l) => l.posee && loin(l) < r.portee && possible(l)).sort((a, b) => loin(a) - loin(b))[0];
}
