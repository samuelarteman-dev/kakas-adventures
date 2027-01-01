// La sauvegarde : reprendre, c'est revenir à la dernière bouée comme après une mort, mais sans perdre de vie. Sans navigateur, donc testable.
// Un objet se reconnaît à son type et à sa place sur la carte, un boss à son nom : jamais à un rang dans une liste.
import type { Reglages } from '../reglages';
import { OBJETS, type Monde, type Objet, type TypeObjet } from './monde';
import { antreSuivant, bossDuMoment, congedierLeBoss, coupsPortes, creerPartie, etatDuBoss, rendreLesCoups, revenir, type Aide, type Partie } from './partie';

/** À changer le jour où une vieille sauvegarde ne voudrait plus rien dire. Une autre version se lit comme une sauvegarde absente. */
export const VERSION = 1;

/** « 87.12 » : la colonne et la ligne sur la carte. */
type Place = string;
const placeDe = ({ col, lig }: Pick<Objet, 'col' | 'lig'>): Place => `${col}.${lig}`;

/** Tout ce qu'il faut pour remettre Kaka à sa bouée. */
export interface Retenu {
  /** Rien avant la première bouée : on reprend au début du niveau. */
  bouee: Place | null;
  /** La taille de Kaka à cette bouée. */
  taille: number;
  /** Les grains, les graines de vie, les bouées et les aides déjà passés, rangés par type. */
  objets: Partial<Record<TypeObjet, Place[]>>;
  vies: number;
  coeurs: number;
  chrono: number;
  /** Le temps de jeu écoulé : c'est lui qui garde les chutes du festival calées sur la musique. */
  temps: number;
  graine: number;
  /** Le boss du moment, et ceux d'avant, tous battus. */
  boss?: string;
  battus: string[];
  /** Les coups déjà portés au boss du moment, et l'enceinte que DJ ZONZON a perdue. */
  coups: number;
  panne: -1 | 0 | 1;
  /** Les premières fois déjà racontées. */
  vus: string[];
}

/** La bouée où Kaka reviendrait maintenant, ou rien s'il n'en a pas encore touché. */
export function derniereBouee({ modele, passage: { position } }: Pick<Partie, 'modele' | 'passage'>): Objet | undefined {
  return modele.objets.find((o) => o.type === 'passage' && o.x === position.x && o.y === position.y);
}

/** Ce boss est-il battu pour de bon ? Au troisième coup, il l'est : on ne le fait pas se relever. */
const battu = (partie: Partie): boolean => etatDuBoss(partie) === 'vaincu' || etatDuBoss(partie) === 'à terre';

/** Y a-t-il de quoi reprendre ? Une partie finie, ou une dernière vie perdue, ne se reprend pas. */
export const seReprend = ({ etat, vies }: Partie): boolean => etat !== 'fin' && vies > 0;

export function retenir(partie: Partie): Retenu {
  const { modele, passage, vies, coeurs, chrono, temps, graine, vus } = partie;
  const bouee = derniereBouee(partie);
  const objets: Retenu['objets'] = {};
  for (const i of partie.faits) {
    // Un trognon mangé depuis la bouée revient, comme après une mort.
    if (partie.aRendre.includes(i)) continue;
    const objet = modele.objets[i]!;
    (objets[objet.type] ??= []).push(placeDe(objet));
  }
  const boss = bossDuMoment(partie);
  const { boss: tous } = modele.regles;
  return {
    bouee: bouee ? placeDe(bouee) : null,
    taille: passage.taille,
    objets, vies, coeurs, chrono, temps, graine,
    ...(boss && { boss }),
    battus: tous.slice(0, partie.rang + (battu(partie) ? 1 : 0)),
    coups: coupsPortes(partie),
    panne: partie.zonzon?.panne ?? 0,
    vus: [...vus],
  };
}

/** Faut-il sauvegarder entre ces deux instants ? À chaque bouée, vie perdue ou gagnée, et coup porté à un boss. */
export function aRetenir(avant: Partie, apres: Partie): boolean {
  return avant.passage !== apres.passage || avant.vies !== apres.vies || avant.rang !== apres.rang || coupsPortes(avant) !== coupsPortes(apres) || battu(avant) !== battu(apres);
}

/**
 * Remet Kaka à sa bouée. Rien ne bouge avant la première touche.
 * Si la bouée n'existe plus sur la carte, le niveau a changé depuis : on le recommence, à neuf.
 */
export function reprendre(modele: Monde, reglages: Reglages, retenu: Retenu): Partie {
  const { bouee, objets } = retenu;
  const partie = creerPartie(modele, reglages, undefined, retenu.graine);
  const pris = new Map(modele.objets.map((o, i) => [`${o.type} ${placeDe(o)}`, i]));
  if (bouee !== null) {
    const o = modele.objets[pris.get(`passage ${bouee}`) ?? -1];
    if (!o) return partie;
    partie.passage = { position: { x: o.x, y: o.y }, taille: Math.min(retenu.taille, reglages.categories.gros.tailleMax) };
  }
  partie.faits = new Set(Object.entries(objets).flatMap(([type, places]) => places.flatMap((place) => pris.get(`${type} ${place}`) ?? [])));
  partie.grains = [...partie.faits].filter((i) => modele.objets[i]!.type === 'grain').length;
  partie.vies = Math.min(retenu.vies, reglages.vies.max);
  partie.coeurs = Math.max(partie.vies, Math.min(retenu.coeurs, reglages.vies.max));
  partie.chrono = Math.min(retenu.chrono, reglages.chrono.duree);
  partie.temps = retenu.temps;
  partie.vus = retenu.vus as Aide[];
  // Les boss battus sont partis. Celui du moment garde ses bosses.
  while (retenu.battus.includes(bossDuMoment(partie) ?? '')) {
    congedierLeBoss(partie);
    if (bossDuMoment(partie) === retenu.boss || partie.rang === modele.regles.boss.length - 1) break;
    antreSuivant(partie);
  }
  if (bossDuMoment(partie) === retenu.boss && retenu.coups > 0 && !battu(partie)) rendreLesCoups(partie, retenu.coups, retenu.panne);
  revenir(partie, { saut: false }, reglages);
  return partie;
}

const entierEntre = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const nombreEntre = (v: unknown, min: number, max: number): v is number => Number.isFinite(v) && (v as number) >= min && (v as number) <= max;
const textes = (v: unknown): v is string[] => Array.isArray(v) && v.every((t) => typeof t === 'string');
const TYPES = new Set<string>(Object.values(OBJETS));

/** Lit ce que la mémoire contient, sans jamais lui faire confiance. Abîmé, ou d'une autre époque : rien. */
export function verifier(lu: unknown): Retenu | undefined {
  if (typeof lu !== 'object' || lu === null) return undefined;
  const r = lu as Record<keyof Retenu, unknown>;
  const sain =
    (r.bouee === null || typeof r.bouee === 'string') &&
    nombreEntre(r.taille, 1, 100) &&
    typeof r.objets === 'object' && r.objets !== null && Object.entries(r.objets).every(([type, places]) => TYPES.has(type) && textes(places)) &&
    entierEntre(r.vies, 1, 99) && entierEntre(r.coeurs, 0, 99) &&
    nombreEntre(r.chrono, 1e-6, 1e5) && nombreEntre(r.temps, 0, 1e7) && nombreEntre(r.graine, 0, 2 ** 32) &&
    (r.boss === undefined || typeof r.boss === 'string') && textes(r.battus) &&
    entierEntre(r.coups, 0, 3) && entierEntre(r.panne, -1, 1) && textes(r.vus);
  return sain ? (lu as Retenu) : undefined;
}
