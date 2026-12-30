// Raoul, rat d'égout mutant géant. Trois sauts sur la tête, pas un de moins.
import { PAS, TUILE, type Reglages } from '../reglages';
import { boiteGoutte, goutteA, seTouchent, tombeSur, type Boite, type Goutte } from './ennemis';
import { rebondir, type Kaka } from './kaka';
import { poserTuile, remplacerTuiles, TUILES, type Monde, type Zone } from './monde';

export type Phase =
  | 'absent' // Kaka n'est pas encore entré
  | 'entree' // il se présente
  | 'avertissement' // il gratte le sol
  | 'charge'
  | 'percute' // il vient de taper le mur
  | 'sonne' // sa tête est à portée
  | 'releve' // il se relève, invincible et inoffensif
  | 'vacille' // plus de dents, il recule vers la sortie
  | 'vaincu';

export type EvenementRaoul = 'raoulPercute' | 'dent' | 'raoulVaincu' | 'sortieOuverte';

export interface Raoul {
  phase: Phase;
  /** Temps restant dans cette phase, en s. */
  reste: number;
  /** Bord gauche du corps, en px. */
  x: number;
  /** Sens de la charge en cours ou de la prochaine. */
  sens: -1 | 1;
  dents: number;
  /** Charges encore à faire avant d'être sonné. */
  charges: number;
  /** Numéro de la charge : choisit la place des gouttes. */
  serie: number;
  gouttes: { x: number; age: number; tombee: boolean }[];
  /** Temps avant que chaque marche revienne en place, en s : gauche, droite. */
  bascule: readonly [number, number];
}

export interface Arene {
  gauche: number;
  droite: number;
  /** Hauteur du sol, du sommet et du plafond, en px. */
  sol: number;
  sommet: number;
  plafond: number;
  /** Bords du sommet, en px. */
  sommetGauche: number;
  sommetDroite: number;
  marches: readonly [Marche, Marche];
}
interface Marche {
  cols: readonly number[];
  lig: number;
}

/** Lit l'arène dans le décor : les marches, le sommet, le sol. */
export function lireArene(monde: Monde, zone: Zone): Arene {
  const cases = (tuile: string): { col: number; lig: number }[] => {
    const trouvees = [];
    for (let lig = zone.lig; lig < zone.lig + zone.lignes; lig++) {
      for (let col = zone.col; col < zone.col + zone.colonnes; col++) {
        if (monde.tuiles[lig]![col] === tuile) trouvees.push({ col, lig });
      }
    }
    return trouvees;
  };
  const sommet = cases(TUILES.PLATEFORME);
  const marches = cases(TUILES.MARCHE);
  const milieu = zone.col + zone.colonnes / 2;
  const marche = (gauche: boolean): Marche => {
    const siennes = marches.filter((m) => m.col < milieu === gauche);
    return { cols: siennes.map((m) => m.col), lig: siennes[0]!.lig };
  };
  let plafond = zone.lig;
  while (monde.tuiles[plafond]![Math.floor(milieu)] === TUILES.MUR) plafond++;
  let sol = zone.lig + zone.lignes - 1;
  while (monde.tuiles[sol - 1]![zone.col] === TUILES.MUR) sol--;
  return {
    gauche: zone.col * TUILE,
    droite: (zone.col + zone.colonnes) * TUILE,
    sol: sol * TUILE,
    sommet: sommet[0]!.lig * TUILE,
    plafond: plafond * TUILE,
    sommetGauche: sommet[0]!.col * TUILE,
    sommetDroite: (sommet.at(-1)!.col + 1) * TUILE,
    marches: [marche(true), marche(false)],
  };
}

export function creerRaoul(arene: Arene, reglages: Reglages): Raoul {
  return {
    phase: 'absent',
    reste: 0,
    x: arene.droite - reglages.raoul.largeur,
    sens: -1,
    dents: 3,
    charges: 0,
    serie: 0,
    gouttes: [],
    bascule: [0, 0],
  };
}

/** Le combat commence, ou recommence après une mort. Les dents perdues le restent. */
export function commencerCombat(raoul: Raoul, arene: Arene, reglages: Reglages): void {
  Object.assign(raoul, { ...creerRaoul(arene, reglages), dents: raoul.dents, serie: raoul.serie });
  entrer(raoul, 'entree', reglages.raoul.entree);
}

function entrer(raoul: Raoul, phase: Phase, duree = Infinity): void {
  raoul.phase = phase;
  raoul.reste = duree;
}

/** Rang de la dent à prendre : 0 pour la première, 2 pour la dernière. */
const rang = (raoul: Raoul): 0 | 1 | 2 => Math.min(2, Math.max(0, 3 - raoul.dents)) as 0 | 1 | 2;

/** Le corps qui blesse, ou rien quand Raoul est inoffensif. */
export function corpsDangereux(raoul: Raoul, arene: Arene, reglages: Reglages): Boite | undefined {
  const { largeur, hauteur, hauteurCharge } = reglages.raoul;
  const boite = (h: number): Boite => ({
    gauche: raoul.x,
    droite: raoul.x + largeur,
    haut: arene.sol - h,
    bas: arene.sol,
  });
  switch (raoul.phase) {
    case 'entree':
    case 'avertissement':
      return boite(hauteur);
    case 'charge':
    case 'percute':
      return boite(hauteurCharge);
    default:
      return undefined;
  }
}

/** Sa tête posée au sol, toujours du côté du centre. N'existe que quand il est sonné. */
export function teteSonnee(raoul: Raoul, arene: Arene, reglages: Reglages): Boite | undefined {
  if (raoul.phase !== 'sonne') return undefined;
  const { largeur, teteLargeur, teteHauteur } = reglages.raoul;
  const aDroite = raoul.x + largeur / 2 > (arene.gauche + arene.droite) / 2;
  const gauche = aDroite ? raoul.x : raoul.x + largeur - teteLargeur;
  return { gauche, droite: gauche + teteLargeur, haut: arene.sol - teteHauteur, bas: arene.sol };
}

/**
 * Places des gouttes sur un sommet de 64 px, en px depuis son bord gauche.
 * Chaque série laisse au moins 28 px libres d'affilée : à droite, à gauche ou au milieu.
 */
export const PLACES_GOUTTES: Readonly<Record<2 | 3, readonly (readonly number[])[]>> = {
  2: [[8, 22], [42, 56], [6, 58]],
  3: [[5, 17, 29], [35, 47, 59], [5, 14, 59]],
};

function lancerCharge(raoul: Raoul, arene: Arene, reglages: Reglages): void {
  entrer(raoul, 'charge');
  const nombre = reglages.raoul.gouttes[rang(raoul)];
  if (nombre === 2 || nombre === 3) {
    const series = PLACES_GOUTTES[nombre];
    raoul.gouttes = series[raoul.serie % series.length]!.map((place, i) => ({
      x: arene.sommetGauche + place,
      age: -i * reglages.raoul.decalageGouttes,
      tombee: false,
    }));
  }
  raoul.serie++;
}

export function gouttesDeRaoul(raoul: Raoul, arene: Arene, reglages: Reglages): Goutte[] {
  return raoul.gouttes.flatMap((g) =>
    g.tombee ? [] : (goutteA(g.x, arene.plafond, arene.sommet, g.age, reglages) ?? []),
  );
}

/** Avance Raoul d'un pas. Les blessures de Kaka passent par `blesser`. */
export function avancerRaoul(
  raoul: Raoul,
  arene: Arene,
  monde: Monde,
  kaka: Kaka,
  boite: Boite,
  piedsAvant: number,
  reglages: Reglages,
  blesser: (perte: number) => boolean,
): EvenementRaoul[] {
  const r = reglages.raoul;
  const evenements: EvenementRaoul[] = [];
  const [murGauche, murDroit] = [arene.gauche, arene.droite - r.largeur];

  // 1. Ce que fait Raoul.
  raoul.reste -= PAS;
  const fini = raoul.reste <= 1e-6;
  switch (raoul.phase) {
    case 'entree':
    case 'releve':
      if (!fini) break;
      raoul.charges = r.charges[rang(raoul)];
      entrer(raoul, 'avertissement', r.avertissement[rang(raoul)]);
      break;
    case 'avertissement':
      if (fini) lancerCharge(raoul, arene, reglages);
      break;
    case 'charge':
      raoul.x += raoul.sens * r.vitesse[rang(raoul)] * PAS;
      if (raoul.x > murGauche && raoul.x < murDroit) break;
      raoul.x = raoul.sens > 0 ? murDroit : murGauche;
      raoul.sens = raoul.sens > 0 ? -1 : 1;
      raoul.charges--;
      entrer(raoul, 'percute', r.percute);
      evenements.push('raoulPercute');
      break;
    case 'percute':
      if (!fini) break;
      if (raoul.charges > 0) lancerCharge(raoul, arene, reglages);
      else entrer(raoul, 'sonne', r.sonne[rang(raoul)]);
      break;
    case 'sonne':
      if (fini) entrer(raoul, 'releve', r.releve);
      break;
    case 'vacille':
      // Il recule jusqu'à la sortie, puis tombe en arrière sur la grille.
      if (raoul.x < murDroit) {
        raoul.x = Math.min(raoul.x + r.vitesse[0] * PAS, murDroit);
        raoul.reste = r.vacille;
      } else if (fini) {
        entrer(raoul, 'vaincu');
        remplacerTuiles(monde, TUILES.SORTIE, TUILES.VIDE);
        evenements.push('sortieOuverte');
      }
      break;
  }

  basculerMarches(raoul, arene, monde, reglages);

  // 2. Le saut sur la tête : seulement quand il est sonné.
  const tete = teteSonnee(raoul, arene, reglages);
  if (tete && tombeSur(kaka, boite, tete, piedsAvant, 2)) {
    raoul.dents--;
    kaka.y = tete.haut;
    rebondir(kaka, r.rebond);
    const versLeCentre = tete.gauche > (arene.gauche + arene.droite) / 2 ? -1 : 1;
    kaka.pousse = { vx: versLeCentre * r.rebondCote, reste: r.rebondDuree };
    evenements.push('dent');
    raoul.gouttes = [];
    if (raoul.dents > 0) {
      entrer(raoul, 'releve', r.releve);
    } else {
      entrer(raoul, 'vacille', r.vacille);
      evenements.push('raoulVaincu');
    }
    return evenements;
  }

  // 3. Les blessures.
  const corps = corpsDangereux(raoul, arene, reglages);
  if (corps && seTouchent(boite, corps)) blesser(reglages.choc.perteRaoul);
  for (const g of raoul.gouttes) {
    g.age += PAS;
    const goutte = g.tombee ? undefined : goutteA(g.x, arene.plafond, arene.sommet, g.age, reglages);
    if (goutte?.y !== undefined && seTouchent(boite, boiteGoutte(goutte.x, goutte.y, reglages))) {
      if (blesser(reglages.choc.perte)) g.tombee = true;
    }
  }
  return evenements;
}

/** Les deux marches basculent quand Raoul passe, et reviennent en place une seconde après. */
function basculerMarches(raoul: Raoul, arene: Arene, monde: Monde, reglages: Reglages): void {
  const { largeur, bascule } = reglages.raoul;
  raoul.bascule = arene.marches.map((marche, i) => {
    const [debut, fin] = [marche.cols[0]! * TUILE, (marche.cols.at(-1)! + 1) * TUILE];
    const dessus = raoul.phase === 'charge' && raoul.x < fin && raoul.x + largeur > debut;
    const avant = raoul.bascule[i]!;
    const apres = dessus ? bascule : Math.max(0, avant - PAS);
    if (avant > 0 !== apres > 0) {
      for (const col of marche.cols) {
        poserTuile(monde, col, marche.lig, apres > 0 ? TUILES.MARCHE_BASCULEE : TUILES.MARCHE);
      }
    }
    return apres;
  }) as unknown as [number, number];
}
