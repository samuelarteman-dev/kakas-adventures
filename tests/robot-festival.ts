// Le robot au festival. Mêmes règles, mêmes commandes qu'un joueur. Il suit la carte des distances d'un antre à l'autre,
// puis applique une tactique par boss, avec ce qu'un joueur voit à l'écran.
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { PAS, REGLAGES_FESTIVAL, TUILE } from '../src/reglages';
import { tetePenchee, type Fosse } from '../src/regles/colombin';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import { tuileEn, TUILES, type Zone } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, surfaceEn, type Evenement, type Partie } from '../src/regles/partie';
import { blesse, etendueDe, fenetreDe } from '../src/regles/projectiles';
import { RIEN } from './outils';
import { chercher, type OptionsRobot } from './robot';

export const RF = REGLAGES_FESTIVAL;
export const zoneF = (n: number): Zone => FESTIVAL_MONDE.zones.find((z) => z.numero === n)!;
/** Le point de passage d'un antre, en px. */
export const ENTREES = [4, 6].map((n) => (zoneF(n).col + 1.5) * TUILE) as [number, number];

/** Une marche du mur : son dessus et ses bords, en px. */
interface Marche { gauche: number; droite: number; haut: number }
/** Les marches du mur, de bas en haut, lues dans le décor. Le sol d'abord, le palier de sortie en dernier. */
export const MARCHES: readonly Marche[] = ((): Marche[] => {
  const { col, colonnes, lig, lignes } = zoneF(3);
  const marches: Marche[] = [];
  const pleine = (c: number, l: number): boolean => tuileEn(FESTIVAL_MONDE, c, l) !== TUILES.VIDE;
  for (let l = lig + lignes - 4; l > lig + 9; l--) {
    for (let c = col + 3; c < col + colonnes - 3; c++) {
      if (!pleine(c, l) || pleine(c, l - 1)) continue;
      const debut = c;
      while (c < col + colonnes - 3 && pleine(c, l)) c++;
      marches.push({ gauche: debut * TUILE, droite: c * TUILE, haut: l * TUILE });
    }
  }
  return marches;
})();

const PIED_DU_MUR = (zoneF(3).col + 3) * TUILE;
/** Au pied du mur ou en haut, le chemin se compte de gauche à droite. */
const versLaDroite = ({ kaka }: Partie): number => kaka.x;
/** Vers une marche : la hauteur compte plus que la distance, sinon il s'en rapproche en tombant. */
export const versLaMarche = (m: Marche) => ({ kaka: { x, y } }: Partie): number =>
  -Math.max(0, m.gauche + 6 - x, x - m.droite + 6) - Math.max(0, y - m.haut) * 3;

/** Temps entre l'appui et l'instant où les pieds retombent à cette hauteur, en s. */
export function retombee(taille: number, hauteur: number): number {
  const v = RF.categories[categorieDe(taille, RF)].vitesseSaut;
  const sommet = v ** 2 / (2 * RF.graviteMontee);
  return v / RF.graviteMontee + Math.sqrt((2 * Math.max(0, sommet - hauteur)) / RF.graviteDescente);
}

const aller = (p: Partie, x: number, saut = false): Commandes => ({ gauche: p.kaka.x > x + 3, droite: p.kaka.x < x - 3, saut });
/** Appuie depuis le sol, puis garde le saut tant que Kaka monte. */
const sauter = ({ kaka }: Partie, voulu: boolean): boolean => (kaka.auSol ? voulu && !kaka.sautTenu : kaka.vy < 0);

/** Contre DJ ZONZON : l'attendre au milieu, et sauter pour retomber sur son dos quand elle passe. */
export function tactiqueZonzon(p: Partie): Commandes {
  const { kaka, zonzon: z, salle } = p;
  if (!z || !salle || p.etat !== 'jeu') return RIEN;
  // Au dernier coup, un nuage flotte au milieu : il se place à côté.
  const milieu = (salle.gauche + salle.droite) / 2 - (z.diodes === 1 ? 48 : 0);
  if (z.phase === 'pleure') return aller(p, milieu);
  if (z.phase === 'partie') return aller(p, salle.droite + 200);
  if (z.phase === 'pique' || z.phase === 'rase') {
    const attente = z.phase === 'pique' ? z.reste : 0;
    const v = RF.zonzon.vitesse[(3 - z.diodes) as 0 | 1 | 2];
    const arrivee = (z.sens * (kaka.x - z.x)) / v + attente;
    return { ...RIEN, saut: sauter(p, arrivee > 0 && arrivee <= retombee(kaka.taille, RF.zonzon.dos)) };
  }
  // Un PQ collé : trois petits sauts. Sinon, il se place.
  const colle = p.lingettes.some((l) => l.etat === 'accrochee');
  return aller(p, milieu, colle && z.phase === 'mixe' && kaka.auSol && !kaka.sautTenu);
}

/** Contre Colombin : l'attendre en face, au bord de la mare, et lui sauter sur la tête quand il se penche. */
export function tactiqueColombin(p: Partie): Commandes {
  const { kaka, colombin: c } = p;
  const fosse = p.salle as Fosse | undefined;
  if (!c || !fosse || p.etat !== 'jeu') return RIEN;
  const { gauche, droite } = fosse.mare;
  const milieu = (gauche + droite) / 2;
  if (c.phase === 'coule') return aller(p, fosse.droite + 200, sauter(p, kaka.x > gauche - 24 && kaka.x < droite));
  const [ici, la] = [kaka.x < milieu ? -1 : 1, c.x < milieu ? -1 : 1];
  const bord = (cote: number): number => (cote < 0 ? gauche - 14 : droite + 14);
  const tete = tetePenchee(c, fosse, RF);
  if (tete) return aller(p, (tete.gauche + tete.droite) / 2 + ici * 4, sauter(p, true));
  // Il se débat : on finit son saut, et on ne traîne pas dans la mare.
  if (c.phase === 'bain' || c.phase === 'entree' || c.phase === 'absent') {
    const mouille = kaka.x > gauche - 10 && kaka.x < droite + 10;
    if (mouille && !kaka.auSol) return { gauche: kaka.vx < 0, droite: kaka.vx >= 0, saut: false };
    return aller(p, bord(ici) + (mouille ? ici * 10 : 0), sauter(p, kaka.y > fosse.sol));
  }
  if (c.phase === 'accroche' || c.phase === 'pousse') return aller(p, bord(1));
  const cote = c.phase === 'ressort' ? -c.sens : -la;
  // Une petite paire vise ses pieds : il recule d'un pas, le temps que ça tombe.
  const ombre = p.projectiles.find((q) => blesse(q) && p.temps < fenetreDe(q, RF)[1] && Math.abs(q.x - bord(cote)) < 24);
  if (ombre && ici === cote) return aller(p, ombre.x + cote * 28);
  // Il est de mon côté : je saute la mare.
  if (ici !== cote || (kaka.x > gauche && kaka.x < droite)) return aller(p, bord(cote) + cote * 6, sauter(p, Math.abs(kaka.x - milieu) < 46));
  return aller(p, bord(cote));
}

/** Un joueur prudent, qui regarde le sol : il ne prend aucun coup, et ne traverse pas une ombre qu'il a eu le temps de voir. La vague, elle, lui coûte des points de taille : il saute. */
export function imprudent(p: Partie, evenements: readonly Evenement[]): boolean {
  return evenements.includes('choc') || surUneOmbre(p, true);
}

/** Le temps qu'il met à comprendre ce qu'il voit, en s. */
const REACTION = 0.45;
/** Quelque chose va lui tomber dessus s'il reste là. `lent` : il a eu le temps de voir l'ombre, et d'en sortir. */
export function surUneOmbre({ kaka, projectiles, temps }: Partie, lent = false): boolean {
  const { largeur, vitesse } = RF.categories[categorieDe(kaka.taille, RF)];
  const demi = largeur / 2 + 4;
  return projectiles.some((q) => {
    if (q.sorte === 'paillettes' || temps >= fenetreDe(q, RF)[1]) return false;
    const { gauche, droite } = etendueDe(q, RF);
    if (kaka.x + demi <= gauche || kaka.x - demi >= droite) return false;
    return !lent || temps - (q.annonce ?? temps) > REACTION + ((droite - gauche) / 2 + demi) / vitesse;
  });
}

/** Joue un combat jusqu'à ce que Kaka en sorte. Rend faux s'il dure trop longtemps, ou si Kaka meurt. */
export function combattre(partie: Partie, tactique: (p: Partie) => Commandes, fini: (p: Partie) => boolean, commandes: Commandes[] = []): boolean {
  for (let i = 0; i < 90 / PAS && !fini(partie); i++) {
    if (partie.etat !== 'jeu') return false;
    const suivante = tactique(partie);
    commandes.push(suivante);
    avancerPartie(partie, suivante, RF);
  }
  return fini(partie);
}

/** Il regarde aussi loin que ça devant lui, et il revoit son plan toutes les 0,6 s : c'est son temps de réaction, au pire. En s, puis en pas. */
const [HORIZON, PLAN] = [2.4, 36];

/**
 * Joue jusqu'à ce but sans connaître l'avenir : chaque plan se fait avec un autre hasard que le vrai.
 * Les ombres qui apparaissent entre-temps, il les découvre au plan suivant, comme un joueur.
 */
export function chercherSansTricher(depart: Partie, but: (p: Partie) => boolean, progres: (p: Partie) => number, dureeMax: number, options: OptionsRobot): { commandes: Commandes[]; partie: Partie } | undefined {
  const partie = copierPartie(depart);
  const commandes: Commandes[] = [];
  while (!but(partie)) {
    if (partie.temps - depart.temps > dureeMax) return undefined;
    const reve = copierPartie(partie);
    if (reve.fesses) reve.fesses.alea = (reve.fesses.alea ^ 0x5bd1e995) >>> 0;
    const base: OptionsRobot = { reglages: RF, progres, dureeMax: HORIZON, partiel: true, ...options };
    const plan = chercher(reve, but, { ...base, refuser: imprudent }) ?? chercher(reve, but, { ...base, refuser: (_, e) => e.includes('choc') }) ?? chercher(reve, but, base);
    if (!plan) return undefined;
    for (const c of plan.commandes.slice(0, PLAN)) {
      avancerPartie(partie, c, RF);
      commandes.push(c);
      if (partie.etat !== 'jeu') return undefined;
      if (but(partie)) break;
    }
  }
  return { commandes, partie };
}

/** Avant chaque marche du mur, il lève le nez et choisit son saut, comme un joueur. En pas. */
const REGARDE = 24;
/** Il souffle un instant sur sa marche, sauf si quelque chose lui tombe dessus ou si la fosse est tout près. */
function regarderEnHaut(depart: Partie): { commandes: Commandes[]; partie: Partie } {
  const partie = copierPartie(depart);
  const commandes: Commandes[] = [];
  for (let i = 0; i < REGARDE && partie.kaka.auSol && !surUneOmbre(partie) && (surfaceEn(partie, RF) ?? Infinity) - partie.kaka.y > 80; i++) {
    avancerPartie(partie, RIEN, RF);
    commandes.push(RIEN);
  }
  return { commandes, partie };
}

/** Va jusqu'à cette abscisse. Le mur se grimpe marche par marche, sans jamais s'arrêter sur une ombre. */
export function avancerJusqua(depart: Partie, x: number, options: OptionsRobot = {}): { commandes: Commandes[]; partie: Partie } | undefined {
  const robot = { largeur: 16, ...options };
  const [commandes, etapes]: [Commandes[], [(p: Partie) => boolean, (p: Partie) => number][]] = [[], []];
  if (depart.kaka.x < PIED_DU_MUR && x > PIED_DU_MUR) etapes.push([(p) => p.kaka.x >= PIED_DU_MUR, versLaDroite]);
  if (x > PIED_DU_MUR && depart.kaka.x < ENTREES[0] - 2) for (const m of MARCHES.slice(1)) {
    etapes.push([(p) => p.kaka.auSol && p.kaka.y <= m.haut && !surUneOmbre(p), versLaMarche(m)]);
  }
  etapes.push([(p) => p.kaka.x >= x, versLaDroite]);
  let partie = depart;
  for (const [but, progres] of etapes) {
    if (but(partie)) continue;
    // Le mur demande plus d'imagination que le plat. S'il cale, il s'y reprend en cherchant plus large.
    const plat = progres === versLaDroite;
    const [largeur, dureeMax] = plat ? [robot.largeur, 100] : [Math.max(48, robot.largeur), 12];
    const trajet = chercherSansTricher(partie, but, progres, dureeMax, { ...robot, largeur }) ?? chercherSansTricher(partie, but, progres, dureeMax * 2, { ...robot, largeur: largeur * 2 });
    if (!trajet) return undefined;
    const souffle = plat ? { commandes: [], partie: trajet.partie } : regarderEnHaut(trajet.partie);
    commandes.push(...trajet.commandes, ...souffle.commandes);
    partie = souffle.partie;
  }
  return { commandes, partie };
}

/** Joue le niveau 3 en entier, de la première à la dernière image. */
export function jouerFestival(taille: number, graine: number, options: OptionsRobot = {}): { commandes: Commandes[]; partie: Partie } | undefined {
  const bas = avancerJusqua(creerPartie(FESTIVAL_MONDE, RF, taille, graine), ENTREES[0] - 2, options);
  if (!bas || !combattre(bas.partie, tactiqueZonzon, (p) => p.rang === 1, bas.commandes)) return undefined;
  const haut = avancerJusqua(bas.partie, ENTREES[1] - 2, options);
  if (!haut) return undefined;
  const commandes = [...bas.commandes, ...haut.commandes];
  return combattre(haut.partie, tactiqueColombin, (p) => p.etat === 'fin', commandes) ? { commandes, partie: haut.partie } : undefined;
}
