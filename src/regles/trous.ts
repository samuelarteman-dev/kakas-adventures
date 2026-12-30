// Les trous de cabine : libre, occupé, ça tombe, et la lumière revient. Tout leur hasard vient de la graine de la partie.
import { TUILE, type Reglages } from '../reglages';
import { prochainBattement } from './battement';
import { semer, tirer, tirerEntre, tirerParmi, type Fil } from './hasard';
import { arrete, tuileEn, type Monde, type Objet, type Zone } from './monde';

export type NomProjectile = 'pipi' | 'caca' | 'pq' | 'emballage';
export const PROJECTILES: readonly NomProjectile[] = ['pipi', 'caca', 'pq', 'emballage'];

/** Un trou ne change jamais sur place : on remplace sa fiche. Une partie se copie ainsi sans effort. */
export interface Trou extends Fil {
  readonly rang: number;
  /** Milieu du trou, plafond, et sol juste en dessous, en px. */
  readonly x: number;
  readonly haut: number;
  readonly sol: number;
  readonly zone: Zone;
  readonly sorte: 'hasard' | 'caca' | 'essai' | 'sifflé';
  /** Son rythme : palier 1, palier 2 ou ruée. */
  readonly palier: 0 | 1 | 2;
  /** Le trou d'avant et le trou d'après : ils ne blessent jamais ensemble. */
  readonly voisins: readonly number[];
  phase: 'repos' | 'libre' | 'occupé' | 'tombe';
  /** Début et fin de cette phase, en temps de jeu. */
  debut: number;
  fin: number;
  /** Ce qui tombera la prochaine fois. Il attend son tour si un voisin blesse. */
  prochain: NomProjectile | undefined;
  /** Les deux derniers tirages : jamais trois fois le même de suite. */
  avant: readonly (NomProjectile | undefined)[];
  /** Tout ce qui est déjà tombé d'ici. */
  tirages: number;
  /** De quand à quand ce qui tombe d'ici blesse. */
  danger: readonly [number, number];
}

/** Ce qui est tombé d'un trou. Sa place se calcule avec son âge : rien ne bouge « à la main ». */
export interface Projectile {
  readonly sorte: NomProjectile;
  /** Rang du trou, ou -1 s'il a été lancé autrement. */
  readonly trou: number;
  /** Axe de la chute, départ et sol, en px. */
  readonly x: number;
  readonly haut: number;
  readonly sol: number;
  /** L'instant où il quitte le trou. */
  readonly depart: number;
  /** Derrière la grille du trou d'essai, rien ne touche Kaka. */
  readonly inoffensif?: true;
  /** Dans la montée, tout finit dans le liquide : ni flaque, ni marche. */
  readonly coule?: true;
}
type Chute = Pick<Projectile, 'sorte' | 'haut' | 'sol' | 'coule'>;

const SORTES = { trou1: 'hasard', trou2: 'hasard', trou3: 'hasard', trouCaca: 'caca', trouEssai: 'essai', trouSiffle: 'sifflé' } as const;
const PALIERS = { trou1: 0, trou2: 1, trou3: 2, trouCaca: 0, trouEssai: 0, trouSiffle: 2 } as const;
type TypeTrou = keyof typeof SORTES;
const estTrou = (o: Objet): o is Objet & { type: TypeTrou } => o.type in SORTES;

/** Le premier vrai sol sous un point, en px. Les plateformes sont trop minces pour arrêter ce qui tombe. */
export function vraiSol(monde: Monde, col: number, lig: number): number {
  let l = lig;
  while (!arrete(tuileEn(monde, col, l), 'gros')) l++;
  return l * TUILE;
}

/** Les trous d'un niveau, une fois pour toutes. Seul leur fil de hasard dépend de la graine. */
const plans = new WeakMap<Monde, readonly Trou[]>();
function plan(modele: Monde): readonly Trou[] {
  let trous = plans.get(modele);
  if (trous) return trous;
  // Deux trous sont voisins quand rien ne les sépare : même couloir, ou même antre.
  const couloir = (z: Zone): number => {
    let i = modele.zones.indexOf(z);
    while (z.role === 'course' && modele.zones[i - 1]?.role === 'course') i--;
    return i;
  };
  const objets = modele.objets.filter(estTrou).sort((a, b) => a.x - b.x);
  const zones = objets.map((o) => modele.zones.find((z) => z.numero === o.zone)!);
  const libres = objets.map((o, i) => [i, o] as const).filter(([, o]) => o.type !== 'trouEssai');
  trous = objets.map((o, rang): Trou => {
    const ici = libres.findIndex(([i]) => i === rang);
    const voisins = ici < 0 ? [] : [libres[ici - 1], libres[ici + 1]].flatMap((v) => (v && couloir(zones[v[0]]!) === couloir(zones[rang]!) ? [v[0]] : []));
    return {
      rang, voisins, alea: 0,
      x: o.x, haut: o.lig * TUILE, sol: vraiSol(modele, o.col, o.lig),
      zone: zones[rang]!, sorte: SORTES[o.type], palier: PALIERS[o.type],
      phase: 'repos', debut: 0, fin: Infinity, prochain: undefined, avant: [], tirages: 0, danger: [0, 0],
    };
  });
  plans.set(modele, trous);
  return trous;
}

export function creerTrous(modele: Monde, graine: number): Trou[] {
  return plan(modele).map((t) => ({ ...t, alea: semer(graine, t.rang) }));
}

/** Temps de chute jusqu'au sol, en s. */
export function dureeDeChute({ sorte, haut, sol }: Chute, reglages: Reglages): number {
  return (sol - haut) / reglages[sorte].vitesse;
}

/** Temps pendant lequel ça blesse, compté depuis le départ. Une feuille colle et un emballage fait glisser : ils ne blessent pas. */
function dureeDuDanger(projectile: Chute, reglages: Reglages): number {
  const chute = dureeDeChute(projectile, reglages);
  if (projectile.sorte === 'caca') return chute;
  return projectile.sorte === 'pipi' ? chute + reglages.pipi.duree + (projectile.coule ? 0 : reglages.pipi.flaque) : 0;
}

/** Temps au bout duquel il n'en reste rien. */
export function dureeDeVie(projectile: Projectile, reglages: Reglages): number {
  const chute = dureeDeChute(projectile, reglages);
  if (projectile.sorte === 'caca') return chute + (projectile.coule ? 0 : reglages.caca.marche);
  return projectile.sorte === 'pipi' ? chute + reglages.pipi.duree + (projectile.coule ? 0 : reglages.pipi.flaque) : chute;
}

/** Temps d'obscurité pendant que ça tombe : la lumière revient quand c'est fini, sauf si c'est vraiment trop long. */
function dureeDuNoir(projectile: Chute, reglages: Reglages): number {
  return Math.min(reglages.trou.noirMax, dureeDeChute(projectile, reglages) + (projectile.sorte === 'pipi' ? reglages.pipi.duree : 0));
}

export interface Contexte {
  temps: number;
  /** Tous les trous passent au rythme de la ruée. */
  ruee: boolean;
  projectiles: readonly Projectile[];
  /** Kaka voit ce trou. */
  actif(trou: Trou): boolean;
  /** D'où ça tombe et où ça s'arrête. Dans la montée, Kaka ne voit pas le plafond : ça entre par le haut de l'image. */
  chute(trou: Trou): Pick<Projectile, 'haut' | 'sol' | 'coule'>;
}

/** Avance tous les trous d'un pas. Rend ce qui vient de tomber, et les loquets qui viennent de claquer. */
export function avancerTrous(trous: Trou[], contexte: Contexte, reglages: Reglages): { tombes: Projectile[]; loquets: number } {
  const { temps } = contexte;
  const tombes: Projectile[] = [];
  let loquets = 0;
  for (const trou of trous) {
    if (!contexte.actif(trou)) {
      // Sa flaque reste au sol : le trou se repose, mais ses voisins comptent encore avec elle.
      if (trou.phase !== 'repos') trous[trou.rang] = { ...trou, phase: 'repos', fin: Infinity, prochain: undefined };
      continue;
    }
    if (trou.phase === 'repos') {
      if (trou.sorte === 'sifflé') continue;
      // Il entre dans l'image : il n'attend pas un temps libre entier, sinon tous les trous partiraient ensemble.
      const neuf: Trou = { ...trou, phase: 'libre', debut: temps };
      neuf.fin = temps + tirer(neuf) * finDuLibre(neuf, contexte, reglages)[1];
      trous[trou.rang] = neuf;
      continue;
    }
    // La ruée presse ceux qui prenaient leur temps.
    if (trou.phase === 'libre' && contexte.ruee && trou.sorte === 'hasard' && trou.fin - temps > reglages.trou.libreMax[2]) {
      const presse: Trou = { ...trou };
      presse.fin = temps + tirer(presse) * reglages.trou.libreMax[2];
      trous[trou.rang] = presse;
      continue;
    }
    if (temps < trou.fin - 1e-6) continue;
    if (trou.phase === 'libre') {
      const occupe = occuper(trou, trous, contexte, reglages);
      if (occupe.phase === 'occupé') loquets++;
      trous[trou.rang] = occupe;
    } else if (trou.phase === 'occupé') {
      const projectile = lacher(trou, contexte);
      tombes.push(projectile);
      trous[trou.rang] = { ...trou, phase: 'tombe', debut: temps, fin: temps + dureeDuNoir(projectile, reglages), avant: [trou.prochain, trou.avant[0]], prochain: undefined, tirages: trou.tirages + 1 };
    } else if (trou.sorte === 'sifflé') {
      trous[trou.rang] = { ...trou, phase: 'repos', fin: Infinity };
    } else {
      const libre: Trou = { ...trou, phase: 'libre', debut: temps };
      const [min, max] = finDuLibre(libre, contexte, reglages);
      // Le trou réglé laisse à sa marche le temps de servir.
      libre.fin = temps + tirerEntre(libre, min, max) + (trou.sorte === 'caca' ? reglages.caca.marche : 0);
      trous[trou.rang] = libre;
    }
  }
  return { tombes, loquets };
}

const palierDe = (trou: Trou, { ruee }: Contexte): 0 | 1 | 2 => (ruee && trou.sorte === 'hasard' ? 2 : trou.palier);

function finDuLibre(trou: Trou, contexte: Contexte, { trou: t }: Reglages): readonly [number, number] {
  if (trou.sorte === 'essai') return [t.essai, t.essai];
  const palier = palierDe(trou, contexte);
  return [t.libreMin[palier], Math.max(t.libreMin[palier], t.libreMax[palier])];
}

/** Quelqu'un s'assoit, si les voisins le permettent. Sinon, le trou reste libre et retente au pas suivant. */
function occuper(trou: Trou, trous: readonly Trou[], contexte: Contexte, reglages: Reglages): Trou {
  const { temps, projectiles } = contexte;
  const essai: Trou = { ...trou };
  essai.prochain ??= tirage(essai, reglages);
  const depart = prochainBattement(temps + reglages.trou.avertissement[palierDe(trou, contexte)], reglages);
  const duree = trou.sorte === 'essai' ? 0 : dureeDuDanger({ sorte: essai.prochain, ...contexte.chute(trou) }, reglages);
  const danger: readonly [number, number] = [depart, depart + duree];
  for (const rang of trou.voisins) {
    const voisin = trous[rang]!;
    if (duree > 0 && voisin.danger[1] > danger[0] && voisin.danger[0] < danger[1]) return essai;
    // Dans la montée, jamais deux trous actifs ensemble.
    if (trou.zone.role === 'montee' && (voisin.phase === 'occupé' || voisin.phase === 'tombe')) return essai;
  }
  const enAttente = trous.filter((t) => t.phase === 'occupé').length;
  if (projectiles.length + enAttente >= reglages.trou.max) return essai;
  // Sa flaque d'avant blesse peut-être encore : elle compte aussi.
  const [debut, fin] = trou.danger[1] > temps ? trou.danger : danger;
  return { ...essai, phase: 'occupé', debut: temps, fin: depart, danger: duree > 0 ? [Math.min(debut, danger[0]), Math.max(fin, danger[1])] : trou.danger };
}

function tirage(trou: Trou, reglages: Reglages): NomProjectile {
  if (trou.sorte === 'caca') return 'caca';
  // Derrière la grille, les quatre défilent dans l'ordre.
  if (trou.sorte === 'essai') return (['caca', 'pipi', 'pq', 'emballage'] as const)[trou.tirages % 4]!;
  const { pipi, caca, pq, emballage } = reglages;
  const repete = trou.avant[0] !== undefined && trou.avant[0] === trou.avant[1] ? trou.avant[0] : undefined;
  return tirerParmi(trou, { pipi: pipi.chances, caca: caca.chances, pq: pq.chances, emballage: emballage.chances }, repete);
}

function lacher(trou: Trou, contexte: Contexte): Projectile {
  return {
    sorte: trou.prochain!, trou: trou.rang, x: trou.x, ...contexte.chute(trou), depart: trou.fin,
    ...(trou.sorte === 'essai' && { inoffensif: true }),
  };
}

/** Colombin siffle : quelqu'un s'assoit au-dessus de Kaka, tout de suite. */
export function siffler(trous: Trou[], x: number, zone: Zone, temps: number, projectiles: readonly Projectile[], reglages: Reglages): boolean {
  const [proche] = trous.filter((t) => t.sorte === 'sifflé' && t.zone === zone).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  if (!proche || proche.phase !== 'repos') return false;
  const contexte: Contexte = { temps, ruee: false, projectiles, actif: () => true, chute: ({ haut, sol }) => ({ haut, sol }) };
  let occupe = occuper({ ...proche, phase: 'libre' }, trous, contexte, reglages);
  if (occupe.phase !== 'occupé') {
    // L'autre rive blesse encore : ce sera un PQ ou un emballage, et jamais trois fois le même.
    const autre = { ...occupe };
    autre.prochain = autre.avant[0] === 'pq' || (autre.avant[0] !== 'emballage' && tirer(autre) < 0.5) ? 'emballage' : 'pq';
    occupe = occuper(autre, trous, contexte, reglages);
  }
  if (occupe.phase !== 'occupé') return false;
  trous[proche.rang] = occupe;
  return true;
}

/** Un rai de lumière descend-il de ce trou ? */
export const allume = ({ phase }: Trou): boolean => phase === 'libre' || phase === 'repos';
