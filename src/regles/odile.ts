// ODILE, service hygiène. Elle aspire tout, sauf ce qui la bouche : trois lingettes, trois coups sur son bouton rouge.
import { PAS, TUILE, type ParCoup, type Reglages } from '../reglages';
import { tombeSur, type Boite } from './ennemis';
import { rebondir, type Kaka } from './kaka';
import { ouvrirLaSortie, TUILES, type Monde, type Point, type Zone } from './monde';
import { flottement } from './station';

export type PhaseOdile =
  | 'absente' // Kaka n'est pas encore entré
  | 'entree' // elle se présente
  | 'cherche' // la tête glisse au plafond vers Kaka
  | 'vise' // œil orange, cône de lumière au sol
  | 'aspire'
  | 'tombe' // une lingette la bouche : la tête descend, sans blesser
  | 'sonnee' // le bouton rouge est à portée
  | 'remonte' // touchée : invincible
  | 'recrache' // ratée : elle rend la lingette et recommence
  | 's’éteint' // plus de voyant
  | 'eteinte'; // le sas est ouvert

export type EvenementOdile =
  | 'odileCombat' | 'odileVise' | 'odileAspire' | 'odileEtouffe' | 'odileTombe' | 'odileRecrache' | 'bouton' | 'odileVaincue' | 'sortieOuverte';

export interface Odile {
  phase: PhaseOdile;
  /** Temps restant dans cette phase, en s. */
  reste: number;
  /** Milieu de la tête, en px. */
  x: number;
  /** Voyants encore verts : sa barre de vie. */
  voyants: number;
  /** Temps passé au-dessus de Kaka, en s. */
  dessus: number;
  lingettes: ('posée' | 'avalée' | 'usée')[];
}

/** Une salle toute simple : quatre murs, un sol plat. */
export interface Salle {
  gauche: number;
  droite: number;
  sol: number;
  plafond: number;
}

export function lireSalle(monde: Monde, zone: Zone): Salle {
  const milieu = zone.col + Math.floor(zone.colonnes / 2);
  let plafond = zone.lig;
  while (monde.tuiles[plafond]![milieu] === TUILES.MUR) plafond++;
  let sol = plafond;
  while (monde.tuiles[sol]![milieu] !== TUILES.MUR) sol++;
  return { gauche: zone.col * TUILE, droite: (zone.col + zone.colonnes) * TUILE, sol: sol * TUILE, plafond: plafond * TUILE };
}

export function creerOdile(salle: Salle, reglages: Reglages): Odile {
  return {
    phase: 'absente',
    reste: 0,
    x: salle.droite - reglages.odile.largeur,
    voyants: 3,
    dessus: 0,
    lingettes: reglages.odile.lingettes.map(() => 'posée'),
  };
}

/** Le combat commence, ou recommence après une mort. Les voyants éteints le restent, les lingettes reviennent. */
export function commencerOdile(odile: Odile, salle: Salle, reglages: Reglages): void {
  Object.assign(odile, { ...creerOdile(salle, reglages), voyants: odile.voyants });
  entrer(odile, 'entree', reglages.odile.entree);
}

function entrer(odile: Odile, phase: PhaseOdile, duree = Infinity): void {
  odile.phase = phase;
  odile.reste = duree;
}

/** La valeur pour le coup à porter maintenant : le 1er, le 2e ou le 3e. */
const pourCeCoup = (odile: Odile, valeurs: ParCoup): number => valeurs[Math.min(2, Math.max(0, 3 - odile.voyants)) as 0 | 1 | 2];

function chercher(odile: Odile, reglages: Reglages): void {
  odile.dessus = 0;
  entrer(odile, 'cherche', reglages.odile.chercheMax);
}

/** Descente de la tête : 0 au plafond, 1 au sol. */
export function descente(odile: Odile, reglages: Reglages): number {
  const { tombe, remonte, rate } = reglages.odile;
  switch (odile.phase) {
    case 'tombe': return (1 - odile.reste / tombe) ** 2;
    case 'sonnee':
    case 's’éteint':
    case 'eteinte': return 1;
    case 'remonte': return Math.min(1, Math.max(0, odile.reste / remonte));
    case 'recrache': return Math.min(1, Math.max(0, odile.reste / rate));
    default: return 0;
  }
}

/** La tête quand elle descend, pour ce qu'elle écrase : du plafond jusqu'à son bord d'aspiration. */
export function corpsDOdile(odile: Odile, { sol }: Salle, reglages: Reglages): Boite | undefined {
  const bas = descente(odile, reglages);
  const { largeur } = reglages.odile;
  return bas < 0.5 || odile.phase === 'eteinte' ? undefined : { gauche: odile.x - largeur / 2, droite: odile.x + largeur / 2, haut: sol - 56, bas: sol - (1 - bas) * 72 };
}

/** Le bouton d'arrêt d'urgence. On ne peut appuyer dessus que quand elle est sonnée. */
export function boutonRouge(odile: Odile, salle: Salle, reglages: Reglages): Boite | undefined {
  if (odile.phase !== 'sonnee') return undefined;
  const { largeurBouton, hauteurBouton } = reglages.odile;
  return { gauche: odile.x - largeurBouton / 2, droite: odile.x + largeurBouton / 2, haut: salle.sol - hauteurBouton, bas: salle.sol };
}

/** Les bulles d'eau de la salle à cet instant : une de plus après chaque coup. */
export function bullesOdile(odile: Odile, salle: Salle, temps: number, reglages: Reglages): Point[] {
  if (['absente', 's’éteint', 'eteinte'].includes(odile.phase)) return [];
  const { placesBulles, hauteurBulles, bulles } = reglages.odile;
  return placesBulles.slice(0, pourCeCoup(odile, bulles)).map((place, i) => ({
    x: salle.gauche + place,
    y: salle.sol - hauteurBulles + flottement(temps, i, reglages),
  }));
}

/** Avance ODILE d'un pas. Les blessures de Kaka passent par `blesser`. */
export function avancerOdile(
  odile: Odile,
  salle: Salle,
  monde: Monde,
  kaka: Kaka,
  boite: Boite,
  piedsAvant: number,
  reglages: Reglages,
  blesser: (perte: number) => boolean,
): EvenementOdile[] {
  const o = reglages.odile;
  const evenements: EvenementOdile[] = [];
  odile.reste -= PAS;
  const fini = odile.reste <= 1e-6;

  switch (odile.phase) {
    case 'entree':
      if (!fini) break;
      chercher(odile, reglages);
      evenements.push('odileCombat');
      break;
    case 'cherche': {
      const demi = o.largeur / 2;
      const cible = Math.min(Math.max(kaka.x, salle.gauche + demi), salle.droite - demi);
      const pas = pourCeCoup(odile, o.vitesse) * PAS;
      odile.x += Math.max(-pas, Math.min(pas, cible - odile.x));
      odile.dessus = Math.abs(odile.x - kaka.x) <= o.tolerance ? odile.dessus + PAS : 0;
      if (!fini && odile.dessus < o.dessus - 1e-6) break;
      entrer(odile, 'vise', pourCeCoup(odile, o.visee));
      evenements.push('odileVise');
      break;
    }
    case 'vise':
      if (!fini) break;
      entrer(odile, 'aspire', o.aspire);
      evenements.push('odileAspire');
      break;
    case 'aspire': {
      if (Math.abs(kaka.x - odile.x) < o.cone / 2 && blesser(o.perte)) {
        // Soulevé, puis recraché sur le côté, vers là où il y a le plus de place.
        rebondir(kaka, o.recrache);
        const cote = odile.x > (salle.gauche + salle.droite) / 2 ? -1 : 1;
        kaka.pousse = { vx: cote * o.recracheCote, reste: o.recracheDuree };
      }
      if (!fini) break;
      const prise = o.lingettes.findIndex((place, i) => odile.lingettes[i] === 'posée' && Math.abs(salle.gauche + place - odile.x) < o.prise);
      if (prise < 0) {
        chercher(odile, reglages);
        break;
      }
      odile.lingettes[prise] = 'avalée';
      entrer(odile, 'tombe', o.tombe);
      evenements.push('odileEtouffe');
      break;
    }
    case 'tombe':
      if (!fini) break;
      entrer(odile, 'sonnee', pourCeCoup(odile, o.sonnee));
      evenements.push('odileTombe');
      break;
    case 'sonnee':
      if (!fini) break;
      odile.lingettes = odile.lingettes.map((l) => (l === 'avalée' ? 'posée' : l));
      entrer(odile, 'recrache', o.rate);
      evenements.push('odileRecrache');
      break;
    case 'remonte':
    case 'recrache':
      if (fini) chercher(odile, reglages);
      break;
    case 's’éteint':
      if (!fini) break;
      entrer(odile, 'eteinte');
      ouvrirLaSortie(monde, salle.droite);
      evenements.push('sortieOuverte');
      break;
  }

  const bouton = boutonRouge(odile, salle, reglages);
  if (bouton && tombeSur(kaka, boite, bouton, piedsAvant, 2)) {
    odile.voyants--;
    odile.lingettes = odile.lingettes.map((l) => (l === 'avalée' ? 'usée' : l));
    kaka.y = bouton.haut;
    rebondir(kaka, o.rebond);
    evenements.push('bouton');
    if (odile.voyants > 0) entrer(odile, 'remonte', o.remonte);
    else {
      entrer(odile, 's’éteint', o.extinction);
      evenements.push('odileVaincue');
    }
  }
  return evenements;
}
