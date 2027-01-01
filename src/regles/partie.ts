// Une partie entière : Kaka, l'eau, les ennemis, les points de passage, le chrono, les fins.
import { CATEGORIES, PAS, TUILE, VUE_HAUTEUR, type Reglages } from '../reglages';
import { contactEau, pertePar } from './eau';
import { coeurDeLaVague, houleEn, placeDeLaVague } from './chasse';
import { contactLiquide, lireFosse, surfaceDuLiquide } from './montee';
import {
  avancerRats,
  boiteGoutte,
  boiteJet,
  boiteKaka,
  boiteLingette,
  boiteRat,
  corpsRat,
  creerJets,
  creerLingettes,
  creerRats,
  creerSources,
  goutteDe,
  jetDe,
  seTouchent,
  tombeSur,
  type Boite,
  type Jet,
  type Lingette,
  type Rat,
  type Source,
} from './ennemis';
import {
  avancerKaka,
  categorieDe,
  creerKaka,
  imposerTaille,
  rebondir,
  tailleAffichee,
  tientEn,
  type Commandes,
  type EvenementKaka,
  type Kaka,
  type Milieu,
} from './kaka';
import { AFFAIRES, fermerLaPorte, ouvrirLaSortie, piedsEn, zoneEn, type Affaire, type Monde, type NomBoss, type Objet, type Point, type TypeFin, type TypeObjet, type Zone } from './monde';
import {
  avancerRaoul,
  commencerCombat,
  creerRaoul,
  lireArene,
  type Arene,
  type EvenementRaoul,
  corpsDangereux,
  type Raoul,
} from './raoul';
import { avancerOdile, bullesOdile, commencerOdile, corpsDOdile, creerOdile, lireSalle, type EvenementOdile, type Odile, type Salle } from './odile';
import { avancerLests, boiteLest, bouchonsDuLest, devantLeJet, ecrase, lacher, manger, marchesDuLest, mouiller, sentie, sousLaGoutte, sousSesPieds, type Alentour, type FinDuLest, type Lest } from './lest';
import { centreBulle, dansUneBulle, milieuDuCorps, souffleEn } from './station';
import { avancerColombin, commencerColombin, corpsDeColombin, creerColombin, lireFosseVIP, type Colombin, type EvenementColombin, type Fosse } from './colombin';
import { semer } from './hasard';
import { boiteMouche, boiteNuage, creerMouches, creerNuages, occupee, placeDeLaMouche, TRAJET, type Mouche, type Nuage } from './mouches';
import { avancerFesses, creerFesses, faireVenir, siffler, tirerLaChasse, type Contexte, type EvenementFesses, type Fesses, type Lieu, type Temperament } from './fesses';
import { boiteQuiTombe, etatDe, flaqueDe, marcheDe, dureeDeChute, solSous, vientDeTomber, type NomProjectile, type Projectile } from './projectiles';
import { avancerZonzon, commencerZonzon, corpsDeZonzon, creerZonzon, nuageDeZonzon, type EvenementZonzon, type Zonzon } from './zonzon';

export type Aide = 'aideAvance' | 'aideSaut' | 'aideEau' | 'aideFeuille' | 'aidePoussee' | 'aideRat' | 'aideLingette' | 'aideGlisse' | 'aideNuage' | 'aideFesses' | 'aideOmbre' | 'aideChasse' | 'aideLest' | 'aideLestPose' | 'aideLestRepris' | 'aideLestRat';
export type Evenement =
  | EvenementKaka
  | EvenementRaoul
  | EvenementOdile
  | EvenementZonzon
  | EvenementColombin
  | EvenementFesses
  | Aide
  | 'lest'
  | 'lestRepris'
  | 'lestRefuse'
  | 'lestPlouf'
  | 'lestAttire'
  | FinDuLest
  | 'passageMoyen'
  | 'passagePetit'
  | 'mortEau'
  | 'mortChoc'
  | 'retour'
  | 'choc'
  | 'grain'
  | 'trognon'
  | 'graineVie'
  | Affaire
  | 'derniereChance'
  | 'rat'
  | 'lingette'
  | 'lingettePartie'
  | 'passage'
  | 'pluieFaiblit'
  | 'raoulArrive'
  | 'odileArrive'
  | 'bulle'
  | 'montee'
  | 'ruee'
  | 'marcheEnCaca'
  | 'mouche'
  | 'nuage'
  | 'emballage'
  | 'zonzonArrive'
  | 'colombinArrive'
  | 'fin';

export type { TypeFin } from './monde';

export interface Fin {
  type: TypeFin;
  score: number;
  /** De quoi refaire le calcul du score. */
  grains: number;
  secondes: number;
  taille: number;
}

const AIDES: readonly TypeObjet[] = ['aideAvance', 'aideSaut', 'aideEau', 'aideFeuille', 'aidePoussee', 'aideRat', 'aideLest', 'ruee'];
const TRESORS: readonly TypeObjet[] = ['grain', 'trognon', 'graineVie', 'passage', ...AFFAIRES];

/** Les objets d'un niveau, triés une fois pour toutes, avec leur place dans `objets`. */
interface Rayons {
  aides: (readonly [number, Objet])[];
  /** Par tranche de 4 tuiles : Kaka ne regarde que ceux qui sont près de lui. */
  tresors: Map<number, (readonly [number, Objet])[]>;
  bulles: readonly Objet[];
  /** Les emballages déjà par terre. */
  emballages: readonly (readonly [number, Objet])[];
  /** Là où les fesses viennent, viennent à deux, ou laissent Kaka tranquille, de gauche à droite. */
  reperes: readonly Objet[];
  /** Le Régulier, et le rang de la graine de vie qu'il garde. */
  regulier: { x: number; graine: number } | undefined;
  lieux: Map<Zone, Lieu>;
  arrivee: Objet | undefined;
  /** Les antres du niveau, dans l'ordre. Chacun a son boss. */
  antres: readonly Zone[];
}
const REPERES: readonly TypeObjet[] = ['fesses', 'cohue', 'calme'];
/** Le Régulier garde la graine de vie la plus proche de lui. */
function gardeDe({ objets }: Monde): Rayons['regulier'] {
  const garde = objets.find((o) => o.type === 'regulier');
  if (!garde) return undefined;
  const [graine] = [...objets.keys()].filter((i) => objets[i]!.type === 'graineVie').sort((a, b) => Math.abs(objets[a]!.x - garde.x) - Math.abs(objets[b]!.x - garde.x));
  return graine === undefined ? undefined : { x: garde.x, graine };
}
const TRANCHE = 64;
const rayons = new WeakMap<Monde, Rayons>();
function rayonsDe(modele: Monde): Rayons {
  let r = rayons.get(modele);
  if (!r) {
    const tous = modele.objets.map((o, i) => [i, o] as const);
    const tresors: Rayons['tresors'] = new Map();
    for (const [i, o] of tous) {
      if (!TRESORS.includes(o.type)) continue;
      const t = Math.floor(o.x / TRANCHE);
      for (const voisine of [t - 1, t, t + 1]) tresors.set(voisine, [...(tresors.get(voisine) ?? []), [i, o]]);
    }
    r = {
      aides: tous.filter(([, o]) => AIDES.includes(o.type)),
      tresors,
      bulles: modele.objets.filter((o) => o.type === 'bulle'),
      emballages: tous.filter(([, o]) => o.type === 'emballage'),
      reperes: modele.objets.filter((o) => REPERES.includes(o.type)).sort((a, b) => a.x - b.x),
      regulier: gardeDe(modele),
      lieux: new Map(),
      arrivee: modele.objets.find((o) => o.type === 'arrivee'),
      antres: modele.zones.filter((z) => z.role === 'antre'),
    };
    rayons.set(modele, r);
  }
  return r;
}

export interface Partie {
  /** Le décor tel qu'il est écrit dans les fichiers, jamais modifié. */
  modele: Monde;
  monde: Monde;
  kaka: Kaka;
  /** Dernier point de passage, et la taille de Kaka à son premier passage. */
  passage: { position: Point; taille: number };
  etat: 'jeu' | 'mort' | 'fin';
  attenteRetour: number;
  /** Faux jusqu'au premier appui : le chrono n'attend pas un joueur absent. */
  lancee: boolean;
  /** Temps de jeu écoulé, et temps restant au chrono, en s. */
  temps: number;
  chrono: number;
  /** Places déjà traitées dans `modele.objets` : grains pris, aides lues, points passés. */
  faits: ReadonlySet<number>;
  /** Les affaires de Kévin déjà trouvées, dans cette partie ou dans une autre. Ni la mort ni un nouveau départ ne les reprennent. */
  trouvees: ReadonlySet<Affaire>;
  /** Trognons mangés depuis le dernier point de passage : ils reviennent si Kaka meurt. */
  aRendre: readonly number[];
  grains: number;
  /** Vies restantes, vie en cours comprise. */
  vies: number;
  /** Cœurs dessinés, pleins ou vides : jamais moins que les vies. */
  coeurs: number;
  rats: Rat[];
  lingettes: Lingette[];
  sources: Source[];
  jets: Jet[];
  /** D'où part le hasard de cette partie. Même graine et mêmes commandes : même partie. */
  graine: number;
  /** Le rang de l'antre qui vient, ou de celui que Kaka n'a pas encore quitté. */
  rang: number;
  /** L'instant où Kaka est entré dans la montée : le liquide part de là. */
  montee: number | undefined;
  /** La salle du boss de cet antre, quel qu'il soit. */
  salle: Salle | undefined;
  arene: Arene | undefined;
  raoul: Raoul | undefined;
  odile: Odile | undefined;
  /** Les fesses géantes, et ce qui en tombe. Il n'y en a qu'au festival. */
  fesses: Fesses | undefined;
  projectiles: readonly Projectile[];
  mouches: Mouche[];
  nuages: Nuage[];
  /** Le début de la dernière ruée, en temps de jeu : la foule gronde, puis tout le monde arrive. */
  ruee: number | undefined;
  /** Temps restant à planer, et à glisser, en s. */
  planer: number;
  glisse: number;
  /** Les premières fois déjà racontées : un message chacune, pas deux. */
  vus: readonly Aide[];
  zonzon: Zonzon | undefined;
  colombin: Colombin | undefined;
  /** Le lest posé, du plus ancien au plus récent. Rien n'en reste au retour à la bouée. */
  lests: Lest[];
  /** Temps avant que le prochain appui compte, et l'état du bouton au pas précédent. */
  attenteLest: number;
  lestTenu: boolean;
  fin?: Fin | undefined;
}

function peupler({ modele, graine, temps }: Pick<Partie, 'modele' | 'graine' | 'temps'>, reglages: Reglages): Pick<Partie, 'monde' | 'rats' | 'lingettes' | 'sources' | 'jets' | 'fesses' | 'projectiles' | 'mouches' | 'nuages' | 'ruee' | 'planer' | 'glisse' | 'lests' | 'attenteLest' | 'lestTenu'> {
  return {
    monde: { ...modele },
    rats: creerRats(modele, reglages),
    lingettes: creerLingettes(modele, reglages),
    sources: creerSources(modele, reglages),
    jets: creerJets(modele, reglages),
    // Après une mort, les tirages changent, mais ils restent écrits d'avance.
    fesses: rayonsDe(modele).reperes.length > 0 ? creerFesses(semer(graine, Math.round(temps / PAS)), temps) : undefined,
    projectiles: [],
    mouches: creerMouches(modele),
    nuages: creerNuages(modele),
    ruee: undefined,
    planer: 0,
    glisse: 0,
    lests: [],
    attenteLest: 0,
    // Un bouton gardé appuyé pendant la mort ne lâche rien au retour.
    lestTenu: true,
  };
}

type EtatDuBoss = 'absent' | 'combat' | 'à terre' | 'vaincu';

/** Le boss de l'antre qui vient, ou de celui que Kaka n'a pas encore quitté. */
export function bossDuMoment({ modele, rang }: Partie): NomBoss | undefined {
  return modele.regles.boss[rang];
}

/** Où en est ce combat. « à terre » : le boss a perdu, mais la sortie n'est pas encore ouverte. */
export function etatDuBoss(partie: Partie): EtatDuBoss {
  switch (bossDuMoment(partie)) {
    case 'odile': {
      const { odile } = partie;
      if (!odile || odile.phase === 'absente') return 'absent';
      return odile.phase === 'eteinte' ? 'vaincu' : odile.voyants > 0 ? 'combat' : 'à terre';
    }
    case 'raoul': {
      const { raoul } = partie;
      if (!raoul || raoul.phase === 'absent') return 'absent';
      return raoul.phase === 'vaincu' ? 'vaincu' : raoul.dents > 0 ? 'combat' : 'à terre';
    }
    case 'zonzon': {
      const { zonzon } = partie;
      if (!zonzon || zonzon.phase === 'absente') return 'absent';
      return zonzon.phase === 'partie' ? 'vaincu' : zonzon.diodes > 0 ? 'combat' : 'à terre';
    }
    case 'colombin': {
      const { colombin } = partie;
      if (!colombin || colombin.phase === 'absent') return 'absent';
      return colombin.phase === 'coule' ? 'vaincu' : colombin.bains < 3 ? 'combat' : 'à terre';
    }
    case undefined: return 'absent';
  }
}

const dernierAntre = ({ modele, rang }: Partie): boolean => rang >= modele.regles.boss.length - 1;

/** Le dernier boss a perdu : plus rien ne presse. */
export function combatGagne(partie: Partie): boolean {
  const etat = etatDuBoss(partie);
  return dernierAntre(partie) && (etat === 'à terre' || etat === 'vaincu');
}

/** Tous les boss sont partis, toutes les sorties sont ouvertes. */
export function plusDeBoss(partie: Partie): boolean {
  return dernierAntre(partie) && etatDuBoss(partie) === 'vaincu';
}

/** Cet antre a-t-il déjà livré sa sortie ? */
export function antreGagne(partie: Partie, zone: Zone): boolean {
  const rang = rayonsDe(partie.modele).antres.indexOf(zone);
  return rang < partie.rang || (rang === partie.rang && etatDuBoss(partie) === 'vaincu');
}

export function creerPartie(modele: Monde, reglages: Reglages, taille = reglages.tailleDepart, graine = 1): Partie {
  const { antres } = rayonsDe(modele);
  const { boss } = modele.regles;
  if (antres.length > boss.length) throw new Error('Il manque un boss.');
  const antreDe = (nom: NomBoss): Zone | undefined => antres[boss.indexOf(nom)];
  const [chezRaoul, chezOdile, chezZonzon, chezColombin] = [antreDe('raoul'), antreDe('odile'), antreDe('zonzon'), antreDe('colombin')];
  const arene = chezRaoul && lireArene(modele, chezRaoul);
  return {
    modele,
    ...peupler({ modele, graine, temps: 0 }, reglages),
    kaka: creerKaka(modele.depart, taille),
    passage: { position: modele.depart, taille },
    etat: 'jeu',
    attenteRetour: 0,
    lancee: false,
    temps: 0,
    chrono: reglages.chrono.duree,
    faits: new Set(),
    trouvees: new Set(),
    aRendre: [],
    grains: 0,
    vies: reglages.vies.depart,
    coeurs: reglages.vies.depart,
    graine,
    rang: 0,
    montee: undefined,
    vus: [],
    salle: antres[0] && salleDe(modele, antres[0], boss[0]!),
    arene,
    raoul: arene && creerRaoul(arene, reglages),
    odile: chezOdile && creerOdile(lireSalle(modele, chezOdile), reglages),
    zonzon: chezZonzon && creerZonzon(lireSalle(modele, chezZonzon), reglages, semer(graine, -1)),
    colombin: chezColombin && creerColombin(lireFosseVIP(modele, chezColombin), reglages),
  };
}

function salleDe(modele: Monde, antre: Zone, boss: NomBoss): Salle {
  return boss === 'raoul' ? lireArene(modele, antre) : boss === 'colombin' ? lireFosseVIP(modele, antre) : lireSalle(modele, antre);
}

/** Copie indépendante, pour le joueur robot des tests qui essaie plusieurs suites. */
export function copierPartie(p: Partie): Partie {
  return {
    ...p,
    monde: { ...p.monde },
    kaka: { ...p.kaka },
    rats: p.rats.map((r) => ({ ...r })),
    lingettes: p.lingettes.map((l) => ({ ...l })),
    sources: p.sources.map((s) => ({ ...s })),
    jets: p.jets.map((j) => ({ ...j })),
    raoul: p.raoul && { ...p.raoul, gouttes: p.raoul.gouttes.map((g) => ({ ...g })) },
    odile: p.odile && { ...p.odile, lingettes: [...p.odile.lingettes] },
    // Chaque paire, et chaque chose qui tombe, a une fiche qui ne change jamais sur place.
    fesses: p.fesses && { ...p.fesses },
    mouches: [...p.mouches],
    nuages: [...p.nuages],
    zonzon: p.zonzon && { ...p.zonzon },
    colombin: p.colombin && { ...p.colombin },
    lests: p.lests.map((l) => ({ ...l })),
  };
}

/** Commence directement au début d'une zone, avec la taille voulue. Pour les essais. */
export function commencerZone(modele: Monde, reglages: Reglages, numero: number, taille: number, graine = 1): Partie {
  const partie = creerPartie(modele, reglages, taille, graine);
  const zone = modele.zones.find((z) => z.numero === numero);
  if (!zone || zone === modele.zones[0]) return partie;
  const [entree] = modele.objets
    .filter((o) => o.zone === numero && (o.type === 'passage' || o.type === 'aideFeuille'))
    .sort((a, b) => a.col - b.col);
  const { x, y } = entree ?? piedsEn(zone.col + 1, zone.lig + 9);
  const position = { x, y };
  partie.kaka = creerKaka(position, taille);
  partie.passage = { position, taille };
  // Les boss des antres d'avant sont déjà partis.
  const passes = rayonsDe(modele).antres.filter((z) => modele.zones.indexOf(z) < modele.zones.indexOf(zone)).length;
  for (let i = 0; i < passes; i++) {
    congedierLeBoss(partie);
    if (!dernierAntre(partie)) antreSuivant(partie);
  }
  ouvrirLesAntresGagnes(partie);
  return partie;
}

/** Le boss du moment a perdu, et il est déjà parti. */
export function congedierLeBoss(partie: Partie): void {
  switch (bossDuMoment(partie)) {
    case 'raoul': Object.assign(partie.raoul!, { phase: 'vaincu', dents: 0 }); break;
    case 'odile': Object.assign(partie.odile!, { phase: 'eteinte', voyants: 0, lingettes: [] }); break;
    case 'zonzon': Object.assign(partie.zonzon!, { phase: 'partie', diodes: 0 }); break;
    case 'colombin': Object.assign(partie.colombin!, { phase: 'coule', bains: 3 }); break;
  }
}

/** Les coups que ce boss a déjà pris, de 0 à 3. */
export function coupsPortes(partie: Partie, boss = bossDuMoment(partie)): number {
  switch (boss) {
    case 'raoul': return 3 - partie.raoul!.dents;
    case 'odile': return 3 - partie.odile!.voyants;
    case 'zonzon': return 3 - partie.zonzon!.diodes;
    case 'colombin': return partie.colombin!.bains;
    case undefined: return 0;
  }
}

/** Le boss du moment a déjà pris ces coups : le combat est en cours. `panne` : l'enceinte que DJ ZONZON a perdue, s'il y en a une. */
export function rendreLesCoups(partie: Partie, coups: number, panne: -1 | 0 | 1 = 0): void {
  const combat = { phase: 'entree' } as const;
  switch (bossDuMoment(partie)) {
    case 'raoul': Object.assign(partie.raoul!, combat, { dents: 3 - coups }); break;
    case 'odile': Object.assign(partie.odile!, combat, { voyants: 3 - coups }); break;
    case 'zonzon': Object.assign(partie.zonzon!, combat, { diodes: 3 - coups, panne }); break;
    case 'colombin': Object.assign(partie.colombin!, combat, { bains: coups }); break;
  }
}

/** Kaka est sorti d'un antre : le suivant l'attend. */
export function antreSuivant(partie: Partie): void {
  partie.rang++;
  const antre = rayonsDe(partie.modele).antres[partie.rang]!;
  partie.salle = salleDe(partie.modele, antre, bossDuMoment(partie)!);
}

/** Un antre gagné reste ouvert, même après une mort. Sa porte d'entrée, elle, reste fermée. */
function ouvrirLesAntresGagnes(partie: Partie): void {
  for (const antre of rayonsDe(partie.modele).antres) {
    if (!antreGagne(partie, antre)) continue;
    fermerLaPorte(partie.monde, antre);
    ouvrirLaSortie(partie.monde, (antre.col + antre.colonnes) * TUILE);
  }
}

/** Une ligne de score par source, comme en section 8. */
export function calculerScore(grains: number, secondes: number, taille: number, reglages: Reglages): number {
  return grains * reglages.score.grain + secondes * reglages.score.seconde + taille * reglages.score.point;
}

/** Secondes affichées : la dernière seconde entamée compte encore. */
export function secondesRestantes(partie: Partie): number {
  return Math.max(0, Math.ceil(partie.chrono - 1e-6));
}

/** Ce que l'arrivée rapporterait à cet instant, en plus des grains : le temps qui reste, et la taille de Kaka. */
export function bonusMaintenant(partie: Partie, reglages: Reglages): number {
  return calculerScore(0, secondesRestantes(partie), tailleAffichee(partie.kaka.taille), reglages);
}

function finir(partie: Partie, type: TypeFin, reglages: Reglages): Evenement {
  // À l'épuration comme au game over, Kaka n'est jamais arrivé : seuls ses grains comptent.
  const arrive = type === 'entier' || type === 'grain';
  const secondes = arrive ? secondesRestantes(partie) : 0;
  const taille = arrive ? tailleAffichee(partie.kaka.taille) : 0;
  partie.etat = 'fin';
  partie.fin = {
    type,
    grains: partie.grains,
    secondes,
    taille,
    score: calculerScore(partie.grains, secondes, taille, reglages),
  };
  return 'fin';
}

/** Avance la partie d'un pas de 1/60 s et raconte ce qui vient de se passer. */
export function avancerPartie(partie: Partie, commandes: Commandes, reglages: Reglages): Evenement[] {
  if (partie.etat === 'fin') return [];
  const evenements: Evenement[] = [];

  if (!partie.lancee) {
    evenements.push(...declencherAides(partie));
    if (!commandes.gauche && !commandes.droite && !commandes.saut && !commandes.lest) {
      partie.lestTenu = false;
      return evenements;
    }
    partie.lancee = true;
  }
  partie.temps += PAS;

  // Le chrono tourne même pendant la mort. Il s'arrête quand le boss a perdu.
  if (!combatGagne(partie)) {
    const avant = partie.chrono;
    partie.chrono = Math.max(0, avant - PAS);
    const { alerte } = reglages.chrono;
    if (avant > alerte && partie.chrono <= alerte) evenements.push('pluieFaiblit');
    // Pendant la dernière disparition, le chrono ne vole pas la vedette : c'est un game over.
    if (partie.chrono <= 1e-6 && partie.vies > 0) {
      evenements.push(finir(partie, partie.modele.regles.rate.chrono, reglages));
      return evenements;
    }
  }

  if (partie.etat === 'mort') {
    partie.attenteRetour -= PAS;
    if (partie.attenteRetour > 0) return evenements;
    if (partie.vies <= 0) {
      evenements.push(finir(partie, partie.modele.regles.rate.vies, reglages));
      return evenements;
    }
    revenir(partie, commandes, reglages);
    evenements.push('retour');
    if (partie.vies === 1) evenements.push('derniereChance');
    return evenements;
  }

  const { kaka, monde } = partie;
  const trempait = dansUneBulle(milieuDuCorps(kaka, reglages), bullesEn(partie, reglages), reglages);
  const categorieAvant = categorieDe(kaka.taille, reglages);
  const piedsAvant = kaka.y;
  kaka.invincible = Math.max(0, kaka.invincible - PAS);
  partie.planer = Math.max(0, partie.planer - PAS);
  partie.glisse = Math.max(0, partie.glisse - PAS);

  // 0. Son lest : ce qui est posé vit sa vie, puis il en lâche, ou il en reprend.
  evenements.push(...vivreLeLest(partie, commandes, reglages));

  // 1. Kaka bouge, selon l'endroit où il est.
  secouerLingette(partie, commandes, evenements);
  evenements.push(...avancerKaka(kaka, monde, commandes, reglages, milieuDe(partie, commandes, reglages)));

  // 2. L'eau le ronge. Une bulle, comme un bassin quand il a le corps dessous.
  const trempe = dansUneBulle(milieuDuCorps(kaka, reglages), bullesEn(partie, reglages), reglages);
  if (trempe && !trempait) evenements.push('bulle');
  const surface = surfaceEn(partie, reglages);
  const liquide = surface === undefined ? 0 : pertePar(contactLiquide(kaka, surface, reglages), reglages);
  kaka.taille -= (trempe || dansLaVague(partie, reglages) ? reglages.perteCorps : Math.max(liquide, pertePar(contactEau(kaka, monde, reglages, bouchonsDuLest(partie.lests)), reglages), pertePipi(partie, reglages))) * PAS;
  if (kaka.taille <= 1e-6) {
    mourir(partie, reglages);
    evenements.push('mortEau');
    return evenements;
  }

  // 3. Ce qu'il ramasse et déclenche.
  evenements.push(...declencherAides(partie), ...ramasser(partie, reglages), ...commencerMontee(partie));

  // 4. Ce qui le blesse.
  const blesser = (perte: number): boolean => {
    if (kaka.invincible > 0 || partie.etat !== 'jeu') return false;
    if (categorieDe(kaka.taille, reglages) === 'petit' || kaka.taille <= perte) {
      mourir(partie, reglages);
      evenements.push('mortChoc');
    } else {
      kaka.taille -= perte;
      kaka.invincible = reglages.choc.invincible;
      evenements.push('choc');
    }
    return true;
  };
  affronter(partie, piedsAvant, commandes, reglages, blesser, evenements);
  if (partie.etat !== 'jeu') return evenements;

  const categorie = categorieDe(kaka.taille, reglages);
  // Un message quand il rétrécit, jamais quand il regrossit.
  if (CATEGORIES.indexOf(categorie) > CATEGORIES.indexOf(categorieAvant)) evenements.push(categorie === 'moyen' ? 'passageMoyen' : 'passagePetit');

  // 5. L'arrivée.
  const { arrivee } = rayonsDe(partie.modele);
  if (arrivee && kaka.x >= arrivee.x && zoneEn(monde, kaka)?.numero === arrivee.zone) {
    const entier = tailleAffichee(kaka.taille) >= reglages.tailleFinEntier;
    evenements.push(finir(partie, entier ? 'entier' : 'grain', reglages));
  }
  return evenements;
}

function mourir(partie: Partie, reglages: Reglages): void {
  partie.kaka.taille = 0;
  partie.vies--;
  partie.etat = 'mort';
  partie.attenteRetour = reglages.dureeMort;
}

/** Retour au dernier point de passage. Grains, graines de vie et dents tombées le restent. Les trognons, non. Une sauvegarde reprend par ici elle aussi. */
export function revenir(partie: Partie, commandes: Pick<Commandes, 'saut'>, reglages: Reglages): void {
  const taille = Math.max(partie.passage.taille, reglages.tailleMinRetour);
  Object.assign(partie, peupler(partie, reglages));
  partie.faits = new Set([...partie.faits].filter((i) => !partie.aRendre.includes(i)));
  partie.aRendre = [];
  partie.kaka = creerKaka(partie.passage.position, taille);
  // Un bouton gardé appuyé pendant la mort ne fait pas sauter Kaka au retour.
  partie.kaka.sautTenu = commandes.saut;
  partie.etat = 'jeu';
  partie.montee = undefined;
  // Le chemin est à refaire : la ruée aussi.
  if (partie.fesses) partie.faits = new Set([...partie.faits].filter((i) => partie.modele.objets[i]!.type !== 'ruee'));
  ouvrirLesAntresGagnes(partie);
  const etat = etatDuBoss(partie);
  if (etat === 'combat' || etat === 'à terre') ouvrirCombat(partie, reglages);
}

/** Au pied de la montée, une fois le point de passage franchi : la porte se ferme, et le liquide commence à monter. */
function commencerMontee(partie: Partie): Evenement[] {
  if (partie.montee !== undefined) return [];
  const zone = zoneEn(partie.modele, partie.kaka);
  if (zone?.role !== 'montee' || zoneEn(partie.modele, partie.passage.position) !== zone) return [];
  partie.montee = partie.temps;
  fermerLaPorte(partie.monde, zone);
  return ['montee'];
}

/** La surface du liquide autour de Kaka, en px, s'il est dans la montée. */
export function surfaceEn(partie: Partie, reglages: Reglages): number | undefined {
  if (partie.montee === undefined) return undefined;
  const zone = zoneEn(partie.modele, partie.kaka);
  if (zone?.role !== 'montee') return undefined;
  const houle = partie.fesses?.houle;
  return surfaceDuLiquide(lireFosse(partie.modele, zone, reglages), partie.temps - partie.montee, reglages) - (houle === undefined ? 0 : houleEn(partie.temps - houle, reglages));
}

/** La porte se ferme derrière Kaka, et le boss se présente. */
function ouvrirCombat(partie: Partie, reglages: Reglages): void {
  fermerLaPorte(partie.monde, rayonsDe(partie.modele).antres[partie.rang]!);
  switch (bossDuMoment(partie)) {
    case 'raoul': return commencerCombat(partie.raoul!, partie.arene!, reglages);
    case 'odile': return commencerOdile(partie.odile!, partie.salle!, reglages);
    case 'zonzon': return commencerZonzon(partie.zonzon!, partie.salle!, partie.monde, rayonsDe(partie.modele).antres[partie.rang]!, reglages);
    case 'colombin': return commencerColombin(partie.colombin!, partie.salle as Fosse, reglages);
  }
}

/** L'événement de son entrée en scène. */
const ARRIVEES = { raoul: 'raoulArrive', odile: 'odileArrive', zonzon: 'zonzonArrive', colombin: 'colombinArrive' } as const satisfies Record<NomBoss, Evenement>;

const lingetteAccrochee = (partie: Partie): Lingette | undefined =>
  partie.lingettes.find((l) => l.etat === 'accrochee');

/** Les bulles d'eau autour de Kaka, à cet instant : celles du décor, et celles de la salle d'ODILE. */
export function bullesEn(partie: Partie, reglages: Reglages, portee = 60): Point[] {
  const { kaka, modele, odile, salle, temps } = partie;
  const { bulles } = rayonsDe(modele);
  if (bulles.length === 0 && !odile) return [];
  const proches = bulles.filter((o) => Math.abs(o.x - kaka.x) < portee).map((o) => centreBulle(o, temps, reglages));
  return odile && salle && bossDuMoment(partie) === 'odile' ? [...proches, ...bullesOdile(odile, salle, temps, reglages)] : proches;
}

function milieuDe(partie: Partie, commandes: Commandes, reglages: Reglages): Milieu {
  const { kaka, monde } = partie;
  const { colonne, courant, lingette } = reglages;
  const role = zoneEn(monde, kaka)?.role;
  const feuille = commandes.saut && kaka.vy > 0;
  const corps = milieuDuCorps(kaka, reglages);
  const souffle = souffleEn(corps, monde, reglages);
  const bulle = dansUneBulle(corps, bullesEn(partie, reglages), reglages);
  return {
    chuteMax:
      role === 'chute' ? (feuille ? colonne.chuteFeuille : colonne.chuteLibre)
      : bulle ? reglages.bulle.chute
      : role === 'conduit' ? reglages.conduit.chuteMax
      : reglages.chuteMax,
    courant: contactEau(kaka, monde, reglages, bouchonsDuLest(partie.lests)).sens * courant + souffle.cote + (dansLaVague(partie, reglages) ? partie.fesses!.vague!.sens * reglages.chasse.pousse : 0),
    allure: lingetteAccrochee(partie) ? lingette.ralenti : 1,
    conduit: role === 'conduit',
    bulle,
    porte: souffle.porte,
    ...(partie.planer > 0 && { gravite: reglages.nuage.gravite }),
    ...(partie.glisse > 0 && { glisse: reglages.emballage.freinage }),
    ...((partie.projectiles.length > 0 || partie.lests.length > 0) && { marches: [...marchesEn(partie, reglages), ...marchesDuLest(partie.lests)] }),
  };
}

/** Les cacas au sol, qui portent Kaka. */
export function marchesEn({ projectiles, temps }: Partie, reglages: Reglages): Boite[] {
  return projectiles.flatMap((p) => marcheDe(p, temps, reglages) ?? []);
}

/** Kaka est-il dans la vague ? Au-dessus, ou perché, elle ne lui fait rien. */
export function dansLaVague({ fesses, kaka, temps }: Partie, reglages: Reglages): boolean {
  return fesses?.vague !== undefined && seTouchent(boiteKaka(kaka, reglages), coeurDeLaVague(fesses.vague, temps, reglages));
}

/** Ce que le pipi lui coûte : le jet comme le corps sous l'eau, la flaque comme les pieds dedans. */
function pertePipi({ kaka, projectiles, temps, lests }: Partie, reglages: Reglages): number {
  let perte = 0;
  for (const p of projectiles) {
    if (p.sorte !== 'pipi' || p.inoffensif || Math.abs(p.x - kaka.x) > 90) continue;
    const boite = boiteKaka(kaka, reglages);
    const [jet, flaque] = [boiteQuiTombe(p, temps, reglages), flaqueDe(p, temps, reglages)];
    // Une crotte sous le jet l'arrête : rien ne passe dessous.
    if (jet && seTouchent(boite, { ...jet, bas: sousLaGoutte(lests, etatDe(p, temps, reglages).x, jet.haut, jet.bas).sol })) return reglages.perteCorps;
    if (flaque && seTouchent(boite, flaque) && !bouchonsDuLest(lests).some((b) => b.gauche <= Math.max(boite.gauche, flaque.gauche) && b.droite >= Math.min(boite.droite, flaque.droite) && Math.abs(b.bas - flaque.bas) < 1)) perte = reglages.pertePieds;
  }
  return perte;
}

/** Ce qui entoure le lest à cet instant. */
function alentourDe(partie: Partie, reglages: Reglages): Alentour {
  return { marches: marchesEn(partie, reglages), surface: surfaceEn(partie, reglages), conduit: zoneEn(partie.monde, partie.kaka)?.role === 'conduit' };
}

/** Le bouton d'abord : reprendre celle qu'il a sous les pieds, ou en lâcher une. Puis toutes tombent, flottent, fondent. */
function vivreLeLest(partie: Partie, commandes: Commandes, reglages: Reglages): Evenement[] {
  const appui = Boolean(commandes.lest) && !partie.lestTenu;
  partie.lestTenu = Boolean(commandes.lest);
  partie.attenteLest = Math.max(0, partie.attenteLest - PAS);
  const evenements = appui && partie.attenteLest <= 1e-6 ? appuyerSurLeLest(partie, reglages) : [];
  if (partie.lests.length === 0) return evenements;
  const flottaient = partie.lests.filter((l) => l.flotte).length;
  const { lests, finies } = avancerLests(partie.lests, partie.kaka, partie.monde, alentourDe(partie, reglages), reglages);
  partie.lests = lests;
  evenements.push(...finies.map(({ fin }) => fin));
  if (lests.filter((l) => l.flotte).length > flottaient) evenements.push('lestPlouf');
  return evenements;
}

function appuyerSurLeLest(partie: Partie, reglages: Reglages): Evenement[] {
  const { kaka, monde } = partie;
  const r = reglages.lest;
  partie.attenteLest = r.attente;
  const dessous = sousSesPieds(kaka, partie.lests, reglages);
  if (dessous) {
    partie.lests = partie.lests.filter((l) => l !== dessous);
    regrossir(kaka, monde, Math.min(reglages.categories.gros.tailleMax, kaka.taille + r.rendu), reglages);
    return ['lestRepris', ...premiereFois(partie, 'aideLestRepris')];
  }
  if (tailleAffichee(kaka.taille) < r.tailleMin) return ['lestRefuse'];
  kaka.taille -= r.prix;
  // La quatrième fait disparaître la plus ancienne. Si Kaka était dessus, il tombe avec le reste de la pile.
  const gardees = partie.lests.slice(Math.max(0, partie.lests.length - r.max + 1));
  const evenements: Evenement[] = gardees.length < partie.lests.length ? ['lestFond'] : [];
  partie.lests = [...gardees, lacher(kaka, monde, gardees, alentourDe(partie, reglages), reglages)];
  return [...evenements, 'lest', ...premiereFois(partie, 'aideLestPose')];
}

/** Il reprend de la matière, mais seulement ce que l'endroit permet : il ne change de gabarit que s'il y tient déjà. */
function regrossir(kaka: Kaka, monde: Monde, taille: number, reglages: Reglages): void {
  const [avant, apres] = [categorieDe(kaka.taille, reglages), categorieDe(taille, reglages)];
  const tient = avant === apres || tientEn(monde, apres, reglages.categories[apres], kaka.x, kaka.y);
  kaka.taille = tient ? taille : Math.max(kaka.taille, reglages.categories[avant].tailleMax);
}

/** Gouttes et jets s'arrêtent sur la première crotte, et la font fondre. Sans lest, ils retrouvent leur chemin d'origine. */
function detournerLesLiquides({ sources, jets, lests, temps }: Partie, reglages: Reglages): void {
  for (const s of sources) {
    if (lests.length === 0 && s.sol === s.fond) continue;
    const { sol, lest } = sousLaGoutte(lests, s.x, s.haut, s.fond);
    const touche = goutteDe(s, temps - PAS, reglages).goutte?.y !== undefined;
    s.sol = sol;
    if (lest && touche && goutteDe(s, temps, reglages).goutte?.y === undefined) mouiller(lest, reglages);
  }
  for (const j of jets) {
    if (lests.length === 0 && j.mur === j.fond) continue;
    const { mur, lest } = devantLeJet(lests, j, j.fond);
    const touche = jetDe(j, temps - PAS, reglages).x !== undefined;
    j.mur = mur;
    if (lest && touche && jetDe(j, temps, reglages).x === undefined) mouiller(lest, reglages);
  }
}

/** Chaque mouche qui sent une crotte y va. Quand la crotte n'est plus là, elle retourne danser. */
function appaterLesMouches(partie: Partie, reglages: Reglages, evenements: Evenement[]): void {
  const { lests, mouches, temps } = partie;
  if (lests.length === 0 && !mouches.some((m) => occupee(m, temps))) return;
  partie.mouches = mouches.map((m) => {
    if (occupee(m, temps)) {
      const lest = lests.find((l) => l.numero === m.appat!.lest);
      if (!lest) return { ...m, appat: { ...m.appat!, fin: temps } };
      if (temps >= m.appat!.debut + TRAJET) manger(lest, reglages);
      return m;
    }
    if (m.appat && temps < m.appat.fin + TRAJET) return m;
    const place = placeDeLaMouche(m, temps, reglages);
    const lest = sentie({ x: place.x, y: place.y - reglages.mouche.hauteur / 2 }, lests, reglages, () => true);
    if (!lest) return m;
    evenements.push('lestAttire');
    return { ...m, appat: { lest: lest.numero, x: lest.x, y: boiteLest(lest).haut + 2, debut: temps, fin: Infinity } };
  });
}

/** Tout ce qui lui passe dessus l'écrase. */
function ecraserLeLest(partie: Partie, boites: readonly Boite[], evenements: Evenement[]): void {
  const restantes = partie.lests.filter((l) => !boites.some((b) => ecrase(b, l)));
  if (restantes.length === partie.lests.length) return;
  partie.lests = restantes;
  evenements.push('lestEcrase');
}

/** Le corps du boss du moment, là où il écraserait quelque chose. */
function corpsDuBoss(partie: Partie, salle: Salle, reglages: Reglages): Boite[] {
  const corps = ((): Boite | undefined => {
    switch (bossDuMoment(partie)) {
      case 'raoul': return corpsDangereux(partie.raoul!, partie.arene!, reglages);
      case 'odile': return corpsDOdile(partie.odile!, salle, reglages);
      case 'zonzon': return corpsDeZonzon(partie.zonzon!, salle, reglages);
      case 'colombin': return corpsDeColombin(partie.colombin!, salle as Fosse, reglages);
      case undefined: return undefined;
    }
  })();
  return corps ? [corps] : [];
}

/** La foule gronde, puis tout le monde arrive en même temps. */
export function phaseDeRuee({ ruee, temps }: Pick<Partie, 'ruee' | 'temps'>, reglages: Reglages): 'aucune' | 'gronde' | 'ruée' {
  if (ruee === undefined) return 'aucune';
  const age = temps - ruee;
  const { grondement, duree } = reglages.ruee;
  return age < grondement ? 'gronde' : age < grondement + duree ? 'ruée' : 'aucune';
}

/** « Fin du concert ! » */
export function lancerRuee(partie: Partie): Evenement {
  partie.ruee = partie.temps;
  return 'ruee';
}

/** L'endroit où se trouve Kaka : un couloir fait de zones qui se suivent, le mur, ou un antre sans personne au-dessus. */
function lieuDe(modele: Monde, zone: Zone): Lieu {
  const { lieux } = rayonsDe(modele);
  let lieu = lieux.get(zone);
  if (!lieu) {
    const { zones } = modele;
    let [debut, fin] = [zones.indexOf(zone), zones.indexOf(zone)];
    if (zone.role === 'course') {
      while (zones[debut - 1]?.role === 'course') debut--;
      while (zones[fin + 1]?.role === 'course') fin++;
    }
    const [premiere, derniere, avant, apres] = [zones[debut]!, zones[fin]!, zones[debut - 1], zones[fin + 1]];
    const bas = (z: Zone): number => (z.lig + z.lignes) * TUILE - VUE_HAUTEUR;
    const [gauche, droite] = [premiere.col * TUILE, (derniere.col + derniere.colonnes) * TUILE];
    lieu = {
      numero: premiere.numero,
      genre: zone.role === 'course' ? 'couloir' : zone.role === 'montee' ? 'mur' : 'rien',
      gauche, droite,
      // Un antre déjà gagné n'est plus qu'un bout de chemin : l'écran le montre encore.
      vue: [zone.role === 'course' && avant?.role === 'antre' ? avant.col * TUILE : gauche, droite],
      haut: bas(zone.role === 'montee' && apres ? apres : zone), bas: bas(zone),
    };
    lieux.set(zone, lieu);
  }
  return lieu;
}

/** Ce que les fesses savent de la partie. */
function contexteDesFesses(partie: Partie, reglages: Reglages): Contexte | undefined {
  const { kaka, modele, monde, temps, projectiles, faits } = partie;
  const zone = zoneEn(modele, kaka);
  if (!zone) return undefined;
  const { reperes, regulier } = rayonsDe(modele);
  const lieu = lieuDe(modele, zone);
  const repere = lieu.genre === 'couloir' ? reperes.filter((o) => o.x <= kaka.x && o.x >= lieu.gauche).at(-1) : undefined;
  return {
    temps, kaka, monde, projectiles, lieu,
    boite: boiteKaka(kaka, reglages),
    calme: lieu.genre === 'couloir' && (!repere || repere.type === 'calme'),
    cohue: repere?.type === 'cohue' || phaseDeRuee(partie, reglages) === 'ruée',
    regulier: lieu.genre === 'couloir' && regulier !== undefined && !faits.has(regulier.graine) && Math.abs(kaka.x - regulier.x) < reglages.fesses.regulier.portee,
    surface: surfaceEn(partie, reglages),
  };
}

/** Fait tomber un projectile droit sur Kaka, avec son ombre. Pour les essais. */
export function lacherSur(partie: Partie, sorte: NomProjectile, reglages: Reglages): void {
  const { kaka, monde, temps, fesses } = partie;
  const { sol, coule } = solSous(monde, kaka.x, kaka.y - 1);
  const surface = surfaceEn(partie, reglages);
  const autres = partie.projectiles.slice(partie.projectiles.length >= reglages.fesses.max ? 1 : 0);
  partie.projectiles = [...autres, {
    sorte, de: 0, x: kaka.x, haut: Math.min(kaka.y - 60, Math.max((fesses?.haut ?? 0) + reglages.fesses.hauteur, kaka.y - 128)),
    sol: surface ?? sol, depart: temps + 0.5, annonce: temps, ...((coule || surface !== undefined) && { coule: true }),
  }];
}

/** Fait venir une paire de fesses tout de suite. Pour les essais. */
export function inviter(partie: Partie, nom: Temperament, reglages: Reglages): Evenement[] {
  const contexte = contexteDesFesses(partie, reglages);
  if (!partie.fesses || !contexte) return [];
  partie.projectiles = faireVenir(partie.fesses, nom, contexte, reglages);
  return ['fesses'];
}

/** Clonk, tout de suite. Pour les essais. */
export function lancerLaChasse({ fesses, temps }: Partie): Evenement[] {
  return !fesses || fesses.chasse || fesses.vague || fesses.houle !== undefined ? [] : [tirerLaChasse(fesses, temps)];
}

/** Une première fois se raconte une seule fois. */
function premiereFois(partie: Partie, aide: Aide): Aide[] {
  if (partie.vus.includes(aide)) return [];
  partie.vus = [...partie.vus, aide];
  return [aide];
}

/** Les fesses, ce qui en tombe, la vague, les mouches et les nuages. */
function vivreLeFestival(partie: Partie, piedsAvant: number, commandes: Commandes, reglages: Reglages, blesser: (perte: number) => boolean, evenements: Evenement[]): void {
  const { kaka, modele, temps, fesses } = partie;
  const boite = boiteKaka(kaka, reglages);

  const contexte = fesses && contexteDesFesses(partie, reglages);
  if (fesses && contexte) {
    const { evenements: vus, projectiles } = avancerFesses(fesses, contexte, reglages);
    partie.projectiles = projectiles;
    for (const e of vus) {
      evenements.push(e);
      if (e === 'cri') kaka.vy = Math.max(kaka.vy, 0);
      if (e === 'fesses' || e === 'contraction' || e === 'chasse') evenements.push(...premiereFois(partie, e === 'fesses' ? 'aideFesses' : e === 'contraction' ? 'aideOmbre' : 'aideChasse'));
    }
    // La vague emporte tout ce qui est par terre, une fois passée dessus : Kaka garde son perchoir jusque-là.
    if (fesses.vague) {
      const { sens } = fesses.vague;
      const arriere = placeDeLaVague(fesses.vague, temps, reglages) - (sens * reglages.chasse.largeur) / 2;
      const passee = (x: number, demi: number): boolean => { const d = sens * (arriere - x) - demi; return d >= 0 && d < 24; };
      partie.projectiles = partie.projectiles.filter((p) => p.inoffensif || !(passee(p.x, 20) && etatDe(p, temps, reglages).phase === 'au sol'));
      const emportes = rayonsDe(modele).emballages.filter(([i, o]) => !fesses.laves.has(i) && passee(o.x, 4)).map(([i]) => i);
      if (emportes.length > 0) fesses.laves = new Set([...fesses.laves, ...emportes]);
      const parties = partie.lests.filter((l) => !l.flotte && Math.abs(l.y - fesses.vague!.sol) < 40 && passee(l.x, 8));
      if (parties.length > 0) partie.lests = partie.lests.filter((l) => !parties.includes(l)), evenements.push('lestFond');
    }
  }

  if (partie.projectiles.length > 0) {
    // Un caca qui s'écrase sur un autre prend sa place.
    const nouvelles = partie.projectiles.filter((p) => p.sorte === 'caca' && !p.inoffensif && vientDeTomber(p, temps, reglages));
    if (nouvelles.length > 0) evenements.push('marcheEnCaca');
    // Il en tombe un gros sur le lest : il n'en reste rien.
    ecraserLeLest(partie, nouvelles.flatMap((p) => { const m = marcheDe(p, temps, reglages); return m ? [{ ...m, gauche: m.gauche + 4, droite: m.droite - 4 }] : []; }), evenements);
    const restants = partie.projectiles.filter((p) => {
      if ((p.sorte !== 'paillettes' && etatDe(p, temps, reglages).phase === 'fini') || Math.abs(p.x - kaka.x) > 2 * reglages.fesses.portee) return false;
      if (nouvelles.some((n) => n !== p && n.x === p.x && p.sorte === 'caca' && p.depart < n.depart)) return false;
      if (p.sorte === 'paillettes') {
        // Arrivées à sa hauteur, les paillettes flottent, et font planer comme le nuage d'une mouche.
        if (temps < p.depart + dureeDeChute(p, reglages)) return true;
        partie.nuages = [...partie.nuages, { x: p.x, y: p.sol, fin: temps + reglages.nuage.duree, paillettes: true }];
        return false;
      }
      if (p.inoffensif || p.sorte === 'pipi' || Math.abs(p.x - kaka.x) > 70) return true;
      const danger = boiteQuiTombe(p, temps, reglages);
      if (!danger || !seTouchent(boite, danger)) return true;
      if (p.sorte === 'caca') {
        blesser(reglages.caca.perte);
        return true;
      }
      if (p.sorte === 'emballage') {
        glisser(partie, reglages, evenements);
        return false;
      }
      if (lingetteAccrochee(partie)) return true;
      const { duree, appuis } = reglages.lingette;
      partie.lingettes = [...partie.lingettes.filter((l) => l.etat !== 'partie'), { x: kaka.x, y: kaka.y, etat: 'accrochee', reste: duree, appuis }];
      evenements.push('lingette', ...premiereFois(partie, 'aideLingette'));
      return false;
    });
    partie.projectiles = restants;
  }
  for (const [i, { x, y }] of rayonsDe(modele).emballages) {
    if (!fesses?.laves.has(i) && Math.abs(x - kaka.x) < 20 && kaka.y <= y && kaka.y > y - 6) glisser(partie, reglages, evenements);
  }

  let ecrase = false;
  let touche = false;
  appaterLesMouches(partie, reglages, evenements);
  partie.mouches = partie.mouches.filter((m) => {
    if (Math.abs(m.x - kaka.x) > 90 || Math.abs(m.y - kaka.y) > 90) return true;
    const place = placeDeLaMouche(m, temps, reglages);
    const corps = boiteMouche(place, reglages);
    if (tombeSur(kaka, boite, corps, piedsAvant, reglages.rat.marge)) {
      ecrase = true;
      partie.nuages = [...partie.nuages, { x: place.x, y: place.y - reglages.mouche.hauteur / 2, fin: temps + reglages.nuage.duree }];
      return false;
    }
    const { indulgence } = reglages.rat;
    if (seTouchent(boite, { gauche: corps.gauche + indulgence, droite: corps.droite - indulgence, haut: corps.haut + indulgence, bas: corps.bas - indulgence }) && !occupee(m, temps)) touche = true;
    return true;
  });
  if (ecrase) {
    evenements.push('mouche');
    rebondirSurUneTete(kaka, commandes, reglages);
  } else if (touche) blesser(reglages.choc.perte);

  partie.nuages = partie.nuages.filter((n) => n.fin > temps);
  if (nuagesEn(partie, reglages).some((n) => Math.abs(n.x - kaka.x) < 60 && seTouchent(boite, boiteNuage(n, reglages)))) {
    if (partie.planer === 0) evenements.push('nuage', ...premiereFois(partie, 'aideNuage'));
    partie.planer = reglages.nuage.planer;
  }
}

/** Tous les nuages verts du moment, celui de DJ ZONZON compris. */
export function nuagesEn(partie: Partie, reglages: Reglages): Point[] {
  const { nuages, zonzon, salle } = partie;
  const sien = zonzon && salle && bossDuMoment(partie) === 'zonzon' ? nuageDeZonzon(zonzon, salle, reglages) : undefined;
  return sien ? [...nuages, sien] : nuages;
}

function glisser(partie: Partie, reglages: Reglages, evenements: Evenement[]): void {
  if (partie.glisse === 0) evenements.push('emballage', ...premiereFois(partie, 'aideGlisse'));
  partie.glisse = reglages.emballage.glisse;
}

/** Bouton tenu, ou appuyé juste avant : saut complet. Juste après : il est encore temps, voir `avancerKaka`. */
function rebondirSurUneTete(kaka: Kaka, commandes: Commandes, reglages: Reglages): void {
  const { vitesseSaut } = reglages.categories[categorieDe(kaka.taille, reglages)];
  const complet = commandes.saut || kaka.sautEnMemoire > 0;
  rebondir(kaka, vitesseSaut * (complet ? 1 : reglages.rat.rebond));
  kaka.sautEnMemoire = 0;
  kaka.rebondRattrapable = complet ? 0 : reglages.rat.rattrapage;
}

/** Kaka a-t-il sa feuille de papier ouverte ? Pour l'affichage. */
export function feuilleOuverte(partie: Partie): boolean {
  const { kaka, monde } = partie;
  return !kaka.auSol && kaka.vy > 0 && kaka.sautTenu && zoneEn(monde, kaka)?.role === 'chute';
}

/** Trois appuis sur le saut, ou deux secondes, et la lingette lâche prise. */
function secouerLingette(partie: Partie, commandes: Commandes, evenements: Evenement[]): void {
  const lingette = lingetteAccrochee(partie);
  if (!lingette) return;
  lingette.reste -= PAS;
  if (commandes.saut && !partie.kaka.sautTenu) lingette.appuis--;
  if (lingette.appuis > 0 && lingette.reste > 1e-6) return;
  lingette.etat = 'partie';
  evenements.push('lingettePartie');
}

/** Les aides se lisent une fois, quand Kaka arrive à leur hauteur. */
function declencherAides(partie: Partie): Evenement[] {
  const { kaka, modele, faits } = partie;
  const evenements: Evenement[] = [];
  const zone = zoneEn(modele, kaka);
  for (const [i, o] of rayonsDe(modele).aides) {
    if (o.zone !== zone?.numero || faits.has(i)) continue;
    if (zone.role === 'chute' ? kaka.y < o.y : kaka.x < o.x) continue;
    marquer(partie, i);
    evenements.push(o.type === 'ruee' ? lancerRuee(partie) : (o.type as Aide));
  }
  return evenements;
}

function marquer(partie: Partie, i: number): void {
  partie.faits = new Set(partie.faits).add(i);
}

/** Un grain fait 8 × 10 px, au milieu de sa case. */
function boiteGrain({ x, y }: Point): Boite {
  return { gauche: x - 4, droite: x + 4, haut: y - 13, bas: y - 3 };
}

/** Un trognon fait 16 × 16 px, une graine de vie 16 × 20 : on prend ce qui se voit, sans les coins vides. */
function boiteTresor({ x, y }: Point, hauteur: number): Boite {
  return { gauche: x - 7, droite: x + 7, haut: y - hauteur, bas: y };
}

/** Une affaire de Kévin : 12 × 10 px. Elle flotte à 4 px du bas de sa case. */
export function boiteAffaire({ x, y }: Point): Boite {
  return { gauche: x - 6, droite: x + 6, haut: y - 14, bas: y - 4 };
}
const estAffaire = (type: TypeObjet): type is Affaire => (AFFAIRES as readonly TypeObjet[]).includes(type);

/** Une vie de plus ou de moins, entre 0 et le maximum. Elle remplit un cœur vide, ou en ajoute un. */
export function changerVies(partie: Partie, combien: number, reglages: Reglages): void {
  partie.vies = Math.max(0, Math.min(reglages.vies.max, partie.vies + combien));
  partie.coeurs = Math.max(partie.coeurs, partie.vies);
}

function ramasser(partie: Partie, reglages: Reglages): Evenement[] {
  const { kaka, modele } = partie;
  const evenements: Evenement[] = [];
  const proches = rayonsDe(modele).tresors.get(Math.floor(kaka.x / TRANCHE));
  if (!proches) return evenements;
  const boite = boiteKaka(kaka, reglages);
  for (const [i, o] of proches) {
    if (Math.abs(o.x - kaka.x) > 40 || Math.abs(o.y - kaka.y) > (o.type === 'passage' ? reglages.hauteurPassage : 60) || partie.faits.has(i)) continue;
    if (o.type === 'grain' && seTouchent(boite, boiteGrain(o))) {
      marquer(partie, i);
      partie.grains++;
      evenements.push('grain');
    } else if (o.type === 'trognon' && tailleAffichee(kaka.taille) < reglages.categories.gros.tailleMax && seTouchent(boite, boiteTresor(o, 15))) {
      marquer(partie, i);
      partie.aRendre = [...partie.aRendre, i];
      imposerTaille(kaka, partie.monde, Math.min(reglages.categories.gros.tailleMax, kaka.taille + reglages.trognon.gain), reglages);
      evenements.push('trognon');
    } else if (o.type === 'graineVie' && partie.vies < reglages.vies.max && seTouchent(boite, boiteTresor(o, 19))) {
      marquer(partie, i);
      changerVies(partie, 1, reglages);
      evenements.push('graineVie');
    } else if (estAffaire(o.type) && !partie.trouvees.has(o.type) && seTouchent(boite, boiteAffaire(o))) {
      partie.trouvees = new Set(partie.trouvees).add(o.type);
      evenements.push(o.type);
    } else if (o.type === 'passage' && kaka.x >= o.x - 2 && zoneEn(modele, kaka)?.numero === o.zone) {
      marquer(partie, i);
      partie.passage = { position: { x: o.x, y: o.y }, taille: tailleAffichee(kaka.taille) };
      partie.aRendre = [];
      evenements.push('passage');
    }
  }
  return evenements;
}

/** Rats, lingettes, gouttes, jets et boss. */
function affronter(
  partie: Partie,
  piedsAvant: number,
  commandes: Commandes,
  reglages: Reglages,
  blesser: (perte: number) => boolean,
  evenements: Evenement[],
): void {
  const { kaka, monde, salle } = partie;
  const boite = boiteKaka(kaka, reglages);

  let ecrase = false;
  const contacts: Rat[] = [];
  const gourmands = partie.lests.length > 0 || partie.rats.some((r) => r.occupe);
  // Elle doit être au même étage, et à portée de museau de sa promenade.
  const sentir = (rat: Rat): Lest | undefined => sentie({ x: rat.x, y: rat.y - reglages.rat.hauteur / 2 }, partie.lests, reglages, (l) => Math.abs(l.y - rat.y) < 4 && l.x > rat.min - 24 && l.x < rat.max + 24);
  const dejaOccupes = gourmands && partie.rats.some((r) => r.vivant && r.occupe);
  for (const atteinte of avancerRats(partie.rats, reglages, gourmands ? sentir : undefined)) manger(atteinte, reglages);
  if (gourmands && !dejaOccupes && partie.rats.some((r) => r.vivant && r.occupe)) evenements.push('lestAttire', ...premiereFois(partie, 'aideLestRat'));
  for (const rat of partie.rats) {
    if (!rat.vivant) continue;
    if (Math.abs(rat.x - kaka.x) > 60) continue;
    const corps = boiteRat(rat, reglages);
    if (tombeSur(kaka, boite, corps, piedsAvant, reglages.rat.marge)) {
      rat.vivant = false;
      ecrase = true;
      evenements.push('rat');
    } else if (!rat.occupe && seTouchent(boite, corpsRat(rat, reglages))) {
      contacts.push(rat);
    }
  }
  if (ecrase) {
    rebondirSurUneTete(kaka, commandes, reglages);
  } else if (contacts.length > 0) {
    blesser(reglages.choc.perte);
  }

  if (!lingetteAccrochee(partie)) {
    const lingette = partie.lingettes.find(
      (l) => l.etat === 'flotte' && seTouchent(boite, boiteLingette(l, reglages)),
    );
    if (lingette) {
      lingette.etat = 'accrochee';
      evenements.push('lingette', 'aideLingette');
    }
  }

  detournerLesLiquides(partie, reglages);
  for (const source of partie.sources) {
    if (Math.abs(source.x - kaka.x) > 40) continue;
    const { numero, goutte } = goutteDe(source, partie.temps, reglages);
    if (goutte?.y === undefined) continue;
    if (seTouchent(boite, boiteGoutte(goutte.x, goutte.y, reglages)) && blesser(reglages.choc.perte)) {
      source.touchee = numero;
    }
  }

  for (const jet of partie.jets) {
    if (Math.abs(jet.y - kaka.y) > 40 || (jet.x - kaka.x) * (jet.mur - kaka.x) > 0) continue;
    const { numero, x } = jetDe(jet, partie.temps, reglages);
    if (x !== undefined && seTouchent(boite, boiteJet(jet, x, reglages)) && blesser(reglages.choc.perte)) jet.touchee = numero;
  }

  // Rien de tout ça n'existe dans les deux premiers niveaux.
  if (partie.fesses || partie.projectiles.length > 0 || partie.mouches.length > 0 || partie.nuages.length > 0) {
    vivreLeFestival(partie, piedsAvant, commandes, reglages, blesser, evenements);
  }

  if (!salle || partie.etat !== 'jeu') return;
  const nom = bossDuMoment(partie)!;
  // Il passe dessus sans ralentir.
  if (partie.lests.length > 0) ecraserLeLest(partie, corpsDuBoss(partie, salle, reglages), evenements);
  switch (etatDuBoss(partie)) {
    case 'absent': {
      // Il attend que Kaka ait franchi le point de passage : la porte se ferme alors derrière lui.
      const antre = rayonsDe(partie.modele).antres[partie.rang];
      if (zoneEn(monde, kaka) !== antre || zoneEn(monde, partie.passage.position) !== antre) return;
      ouvrirCombat(partie, reglages);
      evenements.push(ARRIVEES[nom]);
      return;
    }
    case 'vaincu':
      if (kaka.x > salle.droite && !dernierAntre(partie)) return antreSuivant(partie);
      break;
  }
  switch (nom) {
    case 'raoul':
      evenements.push(...avancerRaoul(partie.raoul!, partie.arene!, monde, kaka, boite, piedsAvant, reglages, blesser));
      break;
    case 'odile':
      evenements.push(...avancerOdile(partie.odile!, salle, monde, kaka, boite, piedsAvant, reglages, blesser));
      break;
    case 'zonzon': {
      const lances: Projectile[] = [];
      evenements.push(...avancerZonzon(partie.zonzon!, salle, rayonsDe(partie.modele).antres[partie.rang]!, monde, kaka, boite, piedsAvant, partie.temps, reglages, blesser, lances));
      if (lances.length > 0 && partie.projectiles.length < reglages.fesses.max) partie.projectiles = [...partie.projectiles, ...lances];
      break;
    }
    case 'colombin': {
      const sifflet = (): boolean => {
        const contexte = contexteDesFesses(partie, reglages);
        const projectiles = partie.fesses && contexte && siffler(partie.fesses, contexte, reglages);
        if (projectiles) partie.projectiles = projectiles;
        return projectiles !== undefined;
      };
      evenements.push(...avancerColombin(partie.colombin!, salle as Fosse, monde, kaka, boite, piedsAvant, reglages, blesser, sifflet));
      break;
    }
  }
}
