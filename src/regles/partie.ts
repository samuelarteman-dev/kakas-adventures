// Une partie entière : Kaka, l'eau, les ennemis, les points de passage, le chrono, les fins.
import { CATEGORIES, PAS, TUILE, type Reglages } from '../reglages';
import { contactEau, pertePar } from './eau';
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
  type Commandes,
  type EvenementKaka,
  type Kaka,
  type Milieu,
} from './kaka';
import { arrete, fermerLaPorte, ouvrirLaSortie, piedsEn, tuileEn, zoneEn, type Monde, type NomBoss, type Objet, type Point, type TypeFin, type TypeObjet, type Zone } from './monde';
import {
  avancerRaoul,
  commencerCombat,
  creerRaoul,
  lireArene,
  type Arene,
  type EvenementRaoul,
  type Raoul,
} from './raoul';
import { avancerOdile, bullesOdile, commencerOdile, creerOdile, lireSalle, type EvenementOdile, type Odile, type Salle } from './odile';
import { centreBulle, dansUneBulle, milieuDuCorps, souffleEn } from './station';
import { avancerColombin, commencerColombin, creerColombin, lireFosseVIP, type Colombin, type EvenementColombin, type Fosse } from './colombin';
import { semer } from './hasard';
import { boiteMouche, boiteNuage, creerMouches, creerNuages, placeDeLaMouche, type Mouche, type Nuage } from './mouches';
import { boiteQuiTombe, etatDe, flaqueDe, marcheDe, vientDeTomber } from './projectiles';
import { avancerTrous, creerTrous, siffler, vraiSol, type NomProjectile, type Projectile, type Trou } from './trous';
import { avancerZonzon, commencerZonzon, creerZonzon, nuageDeZonzon, type EvenementZonzon, type Zonzon } from './zonzon';

export type Aide = 'aideAvance' | 'aideSaut' | 'aideEau' | 'aideFeuille' | 'aidePoussee' | 'aideRat' | 'aideLingette' | 'aideGlisse' | 'aideNuage';
export type Evenement =
  | EvenementKaka
  | EvenementRaoul
  | EvenementOdile
  | EvenementZonzon
  | EvenementColombin
  | Aide
  | 'passageMoyen'
  | 'passagePetit'
  | 'mortEau'
  | 'mortChoc'
  | 'retour'
  | 'choc'
  | 'grain'
  | 'trognon'
  | 'graineVie'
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
  | 'loquet'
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

const AIDES: readonly TypeObjet[] = ['aideAvance', 'aideSaut', 'aideEau', 'aideFeuille', 'aidePoussee', 'aideRat', 'ruee'];
const TRESORS: readonly TypeObjet[] = ['grain', 'trognon', 'graineVie', 'passage'];

/** Les objets d'un niveau, triés une fois pour toutes, avec leur place dans `objets`. */
interface Rayons {
  aides: (readonly [number, Objet])[];
  /** Par tranche de 4 tuiles : Kaka ne regarde que ceux qui sont près de lui. */
  tresors: Map<number, (readonly [number, Objet])[]>;
  bulles: readonly Objet[];
  /** Les emballages déjà par terre. */
  emballages: readonly Objet[];
  arrivee: Objet | undefined;
  /** Les antres du niveau, dans l'ordre. Chacun a son boss. */
  antres: readonly Zone[];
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
      emballages: modele.objets.filter((o) => o.type === 'emballage'),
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
  /** Les trous de cabine, et ce qui en est tombé. */
  trous: Trou[];
  projectiles: Projectile[];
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
  fin?: Fin | undefined;
}

function peupler({ modele, graine, temps }: Pick<Partie, 'modele' | 'graine' | 'temps'>, reglages: Reglages): Pick<Partie, 'monde' | 'rats' | 'lingettes' | 'sources' | 'jets' | 'trous' | 'projectiles' | 'mouches' | 'nuages' | 'ruee' | 'planer' | 'glisse'> {
  return {
    monde: { ...modele },
    rats: creerRats(modele, reglages),
    lingettes: creerLingettes(modele, reglages),
    sources: creerSources(modele, reglages),
    jets: creerJets(modele, reglages),
    // Après une mort, les tirages changent, mais ils restent écrits d'avance.
    trous: creerTrous(modele, semer(graine, Math.round(temps / PAS))),
    projectiles: [],
    mouches: creerMouches(modele),
    nuages: creerNuages(modele),
    ruee: undefined,
    planer: 0,
    glisse: 0,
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
    // Les trous et ce qui en tombe ne changent jamais sur place : copier la liste suffit.
    trous: [...p.trous],
    projectiles: [...p.projectiles],
    mouches: [...p.mouches],
    nuages: [...p.nuages],
    zonzon: p.zonzon && { ...p.zonzon },
    colombin: p.colombin && { ...p.colombin },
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
    switch (bossDuMoment(partie)) {
      case 'raoul': Object.assign(partie.raoul!, { phase: 'vaincu', dents: 0 }); break;
      case 'odile': Object.assign(partie.odile!, { phase: 'eteinte', voyants: 0, lingettes: [] }); break;
      case 'zonzon': Object.assign(partie.zonzon!, { phase: 'partie', diodes: 0 }); break;
      case 'colombin': Object.assign(partie.colombin!, { phase: 'coule', bains: 3 }); break;
    }
    if (!dernierAntre(partie)) antreSuivant(partie);
  }
  ouvrirLesAntresGagnes(partie);
  return partie;
}

/** Kaka est sorti d'un antre : le suivant l'attend. */
function antreSuivant(partie: Partie): void {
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
    if (!commandes.gauche && !commandes.droite && !commandes.saut) return evenements;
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

  // 1. Kaka bouge, selon l'endroit où il est.
  secouerLingette(partie, commandes, evenements);
  evenements.push(...avancerKaka(kaka, monde, commandes, reglages, milieuDe(partie, commandes, reglages)));

  // 2. L'eau le ronge. Une bulle, comme un bassin quand il a le corps dessous.
  const trempe = dansUneBulle(milieuDuCorps(kaka, reglages), bullesEn(partie, reglages), reglages);
  if (trempe && !trempait) evenements.push('bulle');
  const surface = surfaceEn(partie, reglages);
  const liquide = surface === undefined ? 0 : pertePar(contactLiquide(kaka, surface, reglages), reglages);
  kaka.taille -= (trempe ? reglages.perteCorps : Math.max(liquide, pertePar(contactEau(kaka, monde, reglages), reglages), pertePipi(partie, reglages))) * PAS;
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

/** Retour au dernier point de passage. Grains, graines de vie et dents tombées le restent. Les trognons, non. */
function revenir(partie: Partie, commandes: Commandes, reglages: Reglages): void {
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
  if (partie.trous.length > 0) partie.faits = new Set([...partie.faits].filter((i) => partie.modele.objets[i]!.type !== 'ruee'));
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
  return surfaceDuLiquide(lireFosse(partie.modele, zone, reglages), partie.temps - partie.montee, reglages);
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
    courant: contactEau(kaka, monde, reglages).sens * courant + souffle.cote,
    allure: lingetteAccrochee(partie) ? lingette.ralenti : 1,
    conduit: role === 'conduit',
    bulle,
    porte: souffle.porte,
    ...(partie.planer > 0 && { gravite: reglages.nuage.gravite }),
    ...(partie.glisse > 0 && { glisse: reglages.emballage.freinage }),
    ...(partie.projectiles.length > 0 && { marches: marchesEn(partie, reglages) }),
  };
}

/** Les cacas au sol, qui portent Kaka. */
export function marchesEn({ projectiles, temps }: Partie, reglages: Reglages): Boite[] {
  return projectiles.flatMap((p) => marcheDe(p, temps, reglages) ?? []);
}

/** Ce que le pipi lui coûte : le jet comme le corps sous l'eau, la flaque comme les pieds dedans. */
function pertePipi({ kaka, projectiles, temps }: Partie, reglages: Reglages): number {
  let perte = 0;
  for (const p of projectiles) {
    if (p.sorte !== 'pipi' || p.inoffensif || Math.abs(p.x - kaka.x) > 60) continue;
    const boite = boiteKaka(kaka, reglages);
    const [jet, flaque] = [boiteQuiTombe(p, temps, reglages), flaqueDe(p, temps, reglages)];
    if (jet && seTouchent(boite, jet)) return reglages.perteCorps;
    if (flaque && seTouchent(boite, flaque)) perte = reglages.pertePieds;
  }
  return perte;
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

/** Fait tomber un projectile droit sur Kaka. Pour les essais. */
export function lacherSur(partie: Partie, sorte: NomProjectile, reglages: Reglages): void {
  const { kaka, monde, temps } = partie;
  let lig = Math.floor((kaka.y - 1) / TUILE);
  while (lig > 0 && !arrete(tuileEn(monde, Math.floor(kaka.x / TUILE), lig - 1), 'gros') && kaka.y - lig * TUILE < 128) lig--;
  const autres = partie.projectiles.slice(partie.projectiles.length >= reglages.trou.max ? 1 : 0);
  partie.projectiles = [...autres, { sorte, trou: -1, x: kaka.x, haut: lig * TUILE, sol: vraiSol(monde, Math.floor(kaka.x / TUILE), Math.floor((kaka.y - 1) / TUILE)), depart: temps }];
}

/** Une première fois se raconte une seule fois. */
function premiereFois(partie: Partie, aide: Aide): Aide[] {
  if (partie.vus.includes(aide)) return [];
  partie.vus = [...partie.vus, aide];
  return [aide];
}

/** Dans la montée, ce qui tombe entre dans l'image à cette hauteur au-dessus de Kaka, en px. */
const AU_DESSUS = 200;

/** Les trous, ce qui en tombe, les mouches et les nuages. */
function vivreLeFestival(partie: Partie, piedsAvant: number, commandes: Commandes, reglages: Reglages, blesser: (perte: number) => boolean, evenements: Evenement[]): void {
  const { kaka, modele, temps } = partie;
  const boite = boiteKaka(kaka, reglages);

  if (partie.trous.length > 0) {
    const zone = zoneEn(modele, kaka);
    const surface = surfaceEn(partie, reglages);
    // Un boss à terre, et plus personne ne tire : Kaka savoure.
    const calme = zone?.role === 'antre' && etatDuBoss(partie) === 'à terre';
    const { tombes, loquets } = avancerTrous(partie.trous, {
      temps,
      ruee: phaseDeRuee(partie, reglages) === 'ruée',
      projectiles: partie.projectiles,
      actif: (t) => !calme && (t.zone === zone || (t.zone.role === 'course' && zone?.role === 'course' && t.zone.lig === zone.lig)) && (zone?.role === 'montee' || Math.abs(t.x - kaka.x) < reglages.trou.portee),
      chute: ({ haut, sol }) => (surface === undefined ? { haut, sol } : { haut: Math.max(haut, kaka.y - AU_DESSUS), sol: Math.min(sol, surface), coule: true }),
    }, reglages);
    if (tombes.length > 0) partie.projectiles = [...partie.projectiles, ...tombes];
    if (loquets > 0) evenements.push('loquet');
  }

  if (partie.projectiles.length > 0) {
    // Un caca qui s'écrase sur un autre prend sa place.
    const nouvelles = partie.projectiles.filter((p) => p.sorte === 'caca' && !p.inoffensif && vientDeTomber(p, temps, reglages));
    if (nouvelles.length > 0) evenements.push('marcheEnCaca');
    const restants = partie.projectiles.filter((p) => {
      if (etatDe(p, temps, reglages).phase === 'fini' || Math.abs(p.x - kaka.x) > 2 * reglages.trou.portee) return false;
      if (nouvelles.some((n) => n !== p && n.x === p.x && p.sorte === 'caca' && p.depart < n.depart)) return false;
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
  for (const { x, y } of rayonsDe(modele).emballages) {
    if (Math.abs(x - kaka.x) < 20 && kaka.y <= y && kaka.y > y - 6) glisser(partie, reglages, evenements);
  }

  let ecrase = false;
  let touche = false;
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
    if (seTouchent(boite, { gauche: corps.gauche + indulgence, droite: corps.droite - indulgence, haut: corps.haut + indulgence, bas: corps.bas - indulgence })) touche = true;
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
  avancerRats(partie.rats, reglages);
  for (const rat of partie.rats) {
    if (!rat.vivant) continue;
    if (Math.abs(rat.x - kaka.x) > 60) continue;
    const corps = boiteRat(rat, reglages);
    if (tombeSur(kaka, boite, corps, piedsAvant, reglages.rat.marge)) {
      rat.vivant = false;
      ecrase = true;
      evenements.push('rat');
    } else if (seTouchent(boite, corpsRat(rat, reglages))) {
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
  if (partie.trous.length > 0 || partie.projectiles.length > 0 || partie.mouches.length > 0 || partie.nuages.length > 0) {
    vivreLeFestival(partie, piedsAvant, commandes, reglages, blesser, evenements);
  }

  if (!salle || partie.etat !== 'jeu') return;
  const nom = bossDuMoment(partie)!;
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
      if (lances.length > 0 && partie.projectiles.length < reglages.trou.max) partie.projectiles = [...partie.projectiles, ...lances];
      break;
    }
    case 'colombin': {
      const sifflet = (): boolean => siffler(partie.trous, kaka.x, rayonsDe(partie.modele).antres[partie.rang]!, partie.temps, partie.projectiles, reglages);
      evenements.push(...avancerColombin(partie.colombin!, salle as Fosse, monde, kaka, boite, piedsAvant, reglages, blesser, sifflet));
      break;
    }
  }
}
