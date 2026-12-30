// COLOMBIN, roi de la fosse. Il bouscule, il double, il embarque les gens sans demander. Trois bains, et il ne reste que le jogging.
import { PAS, TUILE, type ParCoup, type Reglages } from '../reglages';
import { seTouchent, tombeSur, type Boite } from './ennemis';
import { rebondir, type Kaka } from './kaka';
import { ouvrirLaSortie, TUILES, type Monde, type Zone } from './monde';
import { lireSalle, type Salle } from './odile';

export type PhaseColombin =
  | 'absent' // Kaka n'est pas encore entré
  | 'entree' // il se présente
  | 'marche' // vers Kaka, ou vers le bord de la mare
  | 'leve' // il lève les bras
  | 'abat' // il s'abat vers l'avant
  | 'redresse' // il se relève, sans danger
  | 'hesite' // au bord : il déteste se mouiller
  | 'penche' // au-dessus de la mare : c'est le moment
  | 'bain' // il se débat
  | 'ressort' // du côté de Kaka
  | 'accroche' // troisième bain : minuscule, il s'accroche au bord
  | 'pousse' // Kakette le pousse du pied
  | 'coule'; // il ne reste que le jogging

export type EvenementColombin = 'colombinCombat' | 'colombinSiffle' | 'colombinAbat' | 'colombinPenche' | 'colombinRebond' | 'bain' | 'colombinVaincu' | 'sortieOuverte';

export interface Colombin {
  phase: PhaseColombin;
  /** Temps restant dans cette phase, en s. */
  reste: number;
  /** Milieu du corps, en px. */
  x: number;
  sens: -1 | 1;
  /** Bains déjà pris : sa barre de vie, à l'envers. */
  bains: number;
  /** Combien de fois il a hésité depuis le dernier bain : il siffle une fois sur tant. */
  hesitations: number;
  /** D'où il part quand il sort de l'eau. */
  depuis: number;
}

/** La salle, et la mare au milieu. */
export interface Fosse extends Salle {
  mare: { gauche: number; droite: number };
}

const fosses = new WeakMap<Zone, Fosse>();
export function lireFosseVIP(modele: Monde, zone: Zone): Fosse {
  let fosse = fosses.get(zone);
  if (!fosse) {
    const cols = Array.from({ length: zone.colonnes }, (_, i) => zone.col + i);
    const lig = modele.tuiles.findIndex((rangee) => cols.some((c) => rangee[c] === TUILES.EAU));
    const mare = cols.filter((c) => modele.tuiles[lig]?.[c] === TUILES.EAU);
    if (mare.length === 0) throw new Error('Il manque la mare de Colombin.');
    // Le sol se lit sur la rive : au milieu, c'est la mare.
    fosse = { ...lireSalle(modele, zone), sol: lig * TUILE, mare: { gauche: mare[0]! * TUILE, droite: (mare.at(-1)! + 1) * TUILE } };
    fosses.set(zone, fosse);
  }
  return fosse;
}

export function creerColombin(fosse: Fosse, reglages: Reglages): Colombin {
  const x = fosse.droite - reglages.colombin.largeur[0] - 16;
  return { phase: 'absent', reste: 0, x, sens: -1, bains: 0, hesitations: 0, depuis: x };
}

/** Le combat commence, ou recommence après une mort. Les bains déjà pris restent pris. */
export function commencerColombin(c: Colombin, fosse: Fosse, reglages: Reglages): void {
  Object.assign(c, { ...creerColombin(fosse, reglages), bains: c.bains });
  entrer(c, 'entree', reglages.colombin.entree);
}

function entrer(c: Colombin, phase: PhaseColombin, reste = Infinity): void {
  Object.assign(c, { phase, reste, depuis: c.x });
}

const pourCeBain = (c: Colombin, valeurs: ParCoup): number => valeurs[Math.min(2, c.bains) as 0 | 1 | 2];
export const largeurDe = (c: Colombin, { colombin: r }: Reglages): number => pourCeBain(c, r.largeur);

const milieuDe = ({ mare }: Fosse): number => (mare.gauche + mare.droite) / 2;
/** De quel côté de la mare : à gauche ou à droite. */
const rive = (x: number, fosse: Fosse): -1 | 1 => (x < milieuDe(fosse) ? -1 : 1);

/** Sa place debout, le nez au bord de la mare. */
function auBord(cote: -1 | 1, c: Colombin, { mare }: Fosse, reglages: Reglages): number {
  const demi = largeurDe(c, reglages) / 2;
  return cote < 0 ? mare.gauche - demi : mare.droite + demi;
}

/** Tout son corps à cet instant. Penché ou abattu, il s'allonge vers l'avant et sa tête descend. */
export function corpsDeColombin(c: Colombin, { sol }: Fosse, reglages: Reglages): Boite | undefined {
  if (['absent', 'bain', 'ressort', 'accroche', 'pousse', 'coule'].includes(c.phase)) return undefined;
  const { allonge, tete, hauteur } = reglages.colombin;
  const demi = largeurDe(c, reglages) / 2;
  const baisse = c.phase === 'abat' || c.phase === 'penche';
  const [arriere, avant] = [c.x - c.sens * demi, c.x + c.sens * (demi + (baisse ? allonge : 0))];
  return { gauche: Math.min(arriere, avant), droite: Math.max(arriere, avant), haut: sol - pourCeBain(c, baisse ? tete : hauteur), bas: sol };
}

/** Sa tête au-dessus de la mare. C'est là qu'il faut sauter. */
export function tetePenchee(c: Colombin, fosse: Fosse, reglages: Reglages): Boite | undefined {
  if (c.phase !== 'penche') return undefined;
  const { haut, bas } = corpsDeColombin(c, fosse, reglages)!;
  const avant = c.x + c.sens * (largeurDe(c, reglages) / 2);
  const bout = avant + c.sens * reglages.colombin.allonge;
  return { gauche: Math.min(avant, bout), droite: Math.max(avant, bout), haut, bas };
}

/** Avance Colombin d'un pas. `siffler` ouvre le trou au-dessus de Kaka. */
export function avancerColombin(
  c: Colombin,
  fosse: Fosse,
  monde: Monde,
  kaka: Kaka,
  boite: Boite,
  piedsAvant: number,
  reglages: Reglages,
  blesser: (perte: number) => boolean,
  siffler: () => boolean,
): EvenementColombin[] {
  const r = reglages.colombin;
  const evenements: EvenementColombin[] = [];
  c.reste -= PAS;
  const fini = c.reste <= 1e-6;
  const [ici, la] = [rive(c.x, fosse), rive(kaka.x, fosse)];

  switch (c.phase) {
    case 'entree':
      if (!fini) break;
      entrer(c, 'marche');
      evenements.push('colombinCombat');
      break;
    case 'marche': {
      const pas = pourCeBain(c, r.vitesse) * PAS;
      if (la !== ici) {
        // Kaka est en face : il va jusqu'au bord, et pas plus loin.
        const but = auBord(ici, c, fosse, reglages);
        c.sens = (-ici) as -1 | 1;
        c.x += Math.max(-pas, Math.min(pas, but - c.x));
        if (Math.abs(but - c.x) > 0.01) break;
        c.hesitations++;
        const tousLes = pourCeBain(c, r.siffle);
        if (tousLes > 0 && c.hesitations % tousLes === 0 && siffler()) evenements.push('colombinSiffle');
        entrer(c, 'hesite', pourCeBain(c, r.hesite));
        break;
      }
      const demi = largeurDe(c, reglages) / 2;
      const ecart = kaka.x - c.x;
      if (Math.abs(ecart) > 4) c.sens = ecart < 0 ? -1 : 1;
      if (Math.abs(ecart) <= demi + r.approche) {
        entrer(c, 'leve', r.leve);
        break;
      }
      // Il ne met jamais un pied dans la mare, ni dans le mur.
      const [min, max] = ici < 0 ? [fosse.gauche + demi, auBord(-1, c, fosse, reglages)] : [auBord(1, c, fosse, reglages), fosse.droite - demi];
      c.x = Math.min(max, Math.max(min, c.x + c.sens * pas));
      break;
    }
    case 'leve':
      if (!fini) break;
      entrer(c, 'abat', r.abat);
      evenements.push('colombinAbat');
      break;
    case 'abat':
      if (fini) entrer(c, 'redresse', r.redresse);
      break;
    case 'hesite':
      if (la === ici) entrer(c, 'marche');
      else if (fini) {
        entrer(c, 'penche', pourCeBain(c, r.penche));
        evenements.push('colombinPenche');
      }
      break;
    case 'penche':
      if (fini || la === ici && Math.abs(kaka.x - milieuDe(fosse)) > 40) entrer(c, 'redresse', r.redresse);
      break;
    case 'redresse':
      if (fini) entrer(c, 'marche');
      break;
    case 'bain':
      c.x += (milieuDe(fosse) - c.x) * 0.15;
      if (!fini) break;
      entrer(c, 'ressort', r.ressort);
      c.sens = la;
      break;
    case 'ressort': {
      const part = Math.min(1, 1 - c.reste / r.ressort);
      c.x = c.depuis + (auBord(c.sens, c, fosse, reglages) - c.depuis) * part;
      if (fini) entrer(c, 'marche');
      break;
    }
    case 'accroche':
      c.x += (fosse.mare.droite - 10 - c.x) * 0.1;
      if (fini) entrer(c, 'pousse', r.pousse);
      break;
    case 'pousse':
      if (!fini) break;
      entrer(c, 'coule');
      ouvrirLaSortie(monde, fosse.droite);
      evenements.push('colombinVaincu', 'sortieOuverte');
      break;
  }

  const tete = tetePenchee(c, fosse, reglages);
  if (tete && tombeSur(kaka, boite, tete, piedsAvant, 5)) {
    kaka.y = tete.haut;
    rebondir(kaka, r.rebond);
    c.bains++;
    c.hesitations = 0;
    evenements.push('bain');
    if (c.bains < 3) entrer(c, 'bain', r.bain);
    else entrer(c, 'accroche', r.accroche);
    return evenements;
  }
  const corps = corpsDeColombin(c, fosse, reglages);
  if (!corps || c.phase === 'entree') return evenements;
  if (tombeSur(kaka, boite, corps, piedsAvant, 5)) {
    // Loin de la mare, sa tête n'est qu'un trampoline : Kaka passe par-dessus.
    kaka.y = corps.haut;
    rebondir(kaka, r.rebond);
    evenements.push('colombinRebond');
  } else if ((c.phase === 'marche' || c.phase === 'abat') && seTouchent(boite, { ...corps, haut: corps.haut + 6 })) blesser(r.perte);
  return evenements;
}
