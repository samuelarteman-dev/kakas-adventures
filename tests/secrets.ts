// Les secrets des niveaux : les passages de petit, les murs à casser, les endroits où le lest aide, et les affaires de Kévin.
// Deux fichiers de tests s'en servent. On y joue avec les vraies règles. Kaka garde sa taille, et rien ne le dérange : c'est la carte qu'on vérifie.
import { EGOUTS } from '../src/niveau/egouts';
import { FESTIVAL } from '../src/niveau/festival';
import type { Fiche } from '../src/niveau/fiche';
import { STATION } from '../src/niveau/station';
import { copierReglages, type Reglages } from '../src/reglages';
import { creerKaka, type Commandes } from '../src/regles/kaka';
import type { Lest } from '../src/regles/lest';
import { piedsEn, zoneEn, type Affaire, type Zone } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, type Partie } from '../src/regles/partie';
import { RIEN } from './outils';

/** Une case, comptée dans sa zone. */
export type Case = readonly [col: number, lig: number];
type Cadre = readonly [col1: number, lig1: number, col2: number, lig2: number];
export interface Passage {
  nom: string;
  zone: number;
  /** Là où Kaka a les pieds, devant l'entrée et devant la sortie. */
  entree: Case;
  sortie: Case;
  /** Les rectangles qu'il ne quitte pas pendant l'essai, bords compris : la route principale n'y mène pas. */
  cadre: readonly Cadre[];
  /** On y monte, ou on y tombe : de l'autre bout, il entre et ressort par où il est venu. */
  sensUnique?: true;
  affaire?: Affaire;
}
export interface Plan {
  fiche: Fiche;
  petits: Passage[];
  murs: Passage[];
  /** Ce qu'on attrape grâce au lest : un grain hors de portée de Gros, ou l'affaire que personne n'a sans lui. */
  lests: { nom: string; zone: number; cible: Case; affaire?: Affaire }[];
}

export const PLANS: Plan[] = [
  {
    fiche: EGOUTS,
    petits: [
      { nom: 'au-dessus du coude noyé', zone: 1, entree: [31, 9], sortie: [39, 9], cadre: [[28, 4, 41, 9]] },
      { nom: 'la vieille gaine de la colonne', zone: 2, entree: [19, 13], sortie: [19, 33], cadre: [[17, 11, 23, 34]], sensUnique: true },
      { nom: 'sous la terrasse aux rats', zone: 3, entree: [91, 8], sortie: [105, 5], cadre: [[90, 8, 104, 8], [102, 1, 106, 8]], affaire: 'affaire1' },
      { nom: 'la butte aux deux grilles', zone: 4, entree: [52, 9], sortie: [64, 9], cadre: [[50, 8, 65, 10]] },
    ],
    murs: [
      { nom: 'le placard', zone: 3, entree: [125, 7], sortie: [146, 9], cadre: [[123, 6, 148, 10]] },
      { nom: 'la butte au bouchon', zone: 4, entree: [20, 9], sortie: [32, 9], cadre: [[18, 8, 34, 10]] },
      { nom: 'la remise', zone: 4, entree: [138, 9], sortie: [147, 9], cadre: [[136, 8, 149, 10]], affaire: 'affaire2' },
    ],
    lests: [
      { nom: 'au-dessus du bloc au rat', zone: 3, cible: [20, 4] },
      { nom: 'au-dessus de la flaque', zone: 3, cible: [176, 5] },
      { nom: 'le rebord de la fin', zone: 4, cible: [209, 4], affaire: 'affaire3' },
    ],
  },
  {
    fiche: STATION,
    petits: [
      { nom: 'la cloison du conduit', zone: 2, entree: [19, 4], sortie: [25, 4], cadre: [[17, 1, 24, 4], [24, 1, 28, 6]] },
      { nom: 'sous la première paillasse', zone: 3, entree: [16, 9], sortie: [30, 9], cadre: [[14, 9, 31, 9]], affaire: 'affaire1' },
      { nom: 'sous l’escalier', zone: 3, entree: [62, 9], sortie: [71, 8], cadre: [[60, 9, 70, 9], [70, 2, 73, 9]] },
      { nom: 'sous le dernier bac', zone: 4, entree: [190, 9], sortie: [196, 9], cadre: [[188, 9, 198, 9]] },
    ],
    murs: [
      { nom: 'le premier bac', zone: 4, entree: [34, 9], sortie: [42, 9], cadre: [[32, 8, 44, 9]] },
      { nom: 'le petit sas', zone: 4, entree: [127, 9], sortie: [133, 9], cadre: [[125, 8, 134, 9]], affaire: 'affaire2' },
      { nom: 'la longue paillasse', zone: 3, entree: [176, 9], sortie: [189, 9], cadre: [[174, 8, 190, 9]] },
    ],
    lests: [
      { nom: 'au plafond de la cabine', zone: 1, cible: [2, 3] },
      { nom: 'au-dessus de la bouée du labo', zone: 3, cible: [104, 2] },
      { nom: 'la cheminée de la serre', zone: 4, cible: [69, 3], affaire: 'affaire3' },
    ],
  },
  {
    fiche: FESTIVAL,
    petits: [{ nom: 'sous la pelouse', zone: 5, entree: [72, 11], sortie: [82, 9], cadre: [[71, 11, 80, 11], [78, 6, 84, 11]], sensUnique: true, affaire: 'affaire1' }],
    murs: [{ nom: 'dans le mur', zone: 3, entree: [4, 46], sortie: [7, 30], cadre: [[0, 27, 2, 44], [2, 42, 5, 46], [2, 25, 8, 30]], sensUnique: true, affaire: 'affaire2' }],
    lests: [{ nom: 'à la porte', zone: 7, cible: [3, 4], affaire: 'affaire3' }],
  },
];

export const zoneDe = ({ monde }: Fiche, n: number): Zone => monde.zones.find((z) => z.numero === n)!;
export const pieds = (fiche: Fiche, zone: number, [col, lig]: Case): { x: number; y: number } => piedsEn(zoneDe(fiche, zone).col + col, zoneDe(fiche, zone).lig + lig);

/** Les réglages du niveau, sauf ce qui change la taille de Kaka sans qu'il le veuille. */
export function calmer(fiche: Fiche): Reglages {
  const r = { ...copierReglages(fiche.reglages), trognon: { gain: 0 }, pertePieds: 0, perteCorps: 0, chrono: { duree: 1e9, alerte: 0 } };
  r.conduit.cout = 0;
  return r;
}
export function poser(fiche: Fiche, r: Reglages, { x, y }: { x: number; y: number }, taille: number): Partie {
  const p = creerPartie(fiche.monde, r, taille);
  Object.assign(p, { lancee: true, kaka: { ...creerKaka({ x, y }, taille), auSol: true }, rats: [], lingettes: [], sources: [], jets: [], mouches: [], nuages: [], fesses: undefined });
  return p;
}
export const crotte = (numero: number, { x, y }: { x: number; y: number }): Lest => ({ numero, x, y, vy: 0, posee: true, flotte: false, mangee: false, reste: undefined });

export const fois = (n: number, c: Commandes): Commandes[] => Array<Commandes>(n).fill(c);
const ESSAIS: Commandes[][] = [fois(1, RIEN)];
for (const sens of [-1, 1]) {
  const marche: Commandes = { gauche: sens < 0, droite: sens > 0, saut: false };
  const saut: Commandes = { ...marche, saut: true };
  ESSAIS.push(fois(3, marche), fois(12, marche), fois(30, marche));
  for (const elan of [0, 6, 14]) for (const tenue of [4, 90]) ESSAIS.push([...fois(elan, marche), ...fois(tenue, saut), ...fois(90 - tenue, marche)]);
  for (const attente of [10, 22, 34]) ESSAIS.push([...fois(attente, { ...RIEN, saut: true }), ...fois(60, saut)]);
}

/** Dans le conduit, rien ne le pose : on note où il flotte à la fin de chaque essai. */
const FLOTTANTS: Commandes[][] = [fois(14, RIEN), ...[3, 14, 40].flatMap((n) => [fois(n, { ...RIEN, gauche: true }), fois(n, { ...RIEN, droite: true })])];
for (const c of [RIEN, { ...RIEN, gauche: true }, { ...RIEN, droite: true }]) for (const n of [1, 2, 4]) FLOTTANTS.push(Array.from({ length: n }, () => [...fois(4, { ...c, saut: true }), ...fois(10, c)]).flat());

export interface Visite {
  /** Tous les endroits où il s'est posé, et d'où chacun vient. */
  places: Map<string, Partie>;
  venuDe: Map<string, Set<string>>;
  trouvees: Set<Affaire>;
  faits: Set<number>;
}
const cle = ({ kaka }: Partie): string => `${Math.round(kaka.x / 4)},${Math.round(kaka.y / 4)}`;
/** Sorti du cadre : il est de retour sur la route. */
export const DEHORS = 'dehors';
/** Tout ce qu'il peut atteindre sans sortir du cadre. */
export function visiter(depart: Partie, r: Reglages, dedans: (p: Partie) => boolean): Visite {
  const flotte = zoneEn(depart.modele, depart.kaka)?.role === 'conduit';
  const essais = flotte ? FLOTTANTS : ESSAIS;
  const v: Visite = { places: new Map([[cle(depart), depart]]), venuDe: new Map(), trouvees: new Set(), faits: new Set() };
  const noter = (la: string, ici: string): void => void (v.venuDe.get(la) ?? v.venuDe.set(la, new Set()).get(la)!).add(ici);
  const aVoir = [cle(depart)];
  for (let ici = aVoir.pop(); ici !== undefined; ici = aVoir.pop()) {
    for (const essai of essais) {
      const p = copierPartie(v.places.get(ici)!);
      let sorti = false;
      for (let pas = 0; pas < 400 && !sorti; pas++) {
        avancerPartie(p, essai[pas] ?? RIEN, r);
        sorti = !dedans(p);
        if (p.etat !== 'jeu') sorti = true;
        if (pas >= essai.length - 1 && (flotte || p.kaka.auSol)) break;
        if (pas > 24 && p.kaka.auSol && essai.length > 40 && !flotte) break;
      }
      if (sorti) {
        if (p.etat === 'jeu') noter(DEHORS, ici);
        continue;
      }
      for (const a of p.trouvees) v.trouvees.add(a);
      for (const i of p.faits) v.faits.add(i);
      Object.assign(p.kaka, { vx: 0, sautTenu: false, sautEnMemoire: 0 });
      const la = cle(p);
      noter(la, ici);
      if (!v.places.has(la)) v.places.set(la, p), aVoir.push(la);
    }
  }
  return v;
}
/** Les endroits d'où l'on ne rejoint aucun de ceux-là. */
export function sansIssue(v: Visite, issues: string[]): string[] {
  const sauves = new Set(issues);
  const pile = [...issues];
  for (let la = pile.pop(); la !== undefined; la = pile.pop()) for (const avant of v.venuDe.get(la) ?? []) if (!sauves.has(avant)) sauves.add(avant), pile.push(avant);
  return [...v.places.keys()].filter((k) => !sauves.has(k));
}
