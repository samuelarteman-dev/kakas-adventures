// Le robot au festival. Mêmes règles, mêmes commandes qu'un joueur. Il suit la carte des distances d'un antre à l'autre,
// puis applique une tactique par boss, avec ce qu'un joueur voit à l'écran.
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { PAS, REGLAGES_FESTIVAL, TUILE } from '../src/reglages';
import { tetePenchee, type Fosse } from '../src/regles/colombin';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import { tuileEn, TUILES, type Zone } from '../src/regles/monde';
import { avancerPartie, creerPartie, type Partie } from '../src/regles/partie';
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
/** Vers une marche : d'abord s'en approcher, puis passer au-dessus. */
const versLaMarche = (m: Marche) => ({ kaka: { x, y } }: Partie): number =>
  -Math.max(0, m.gauche + 6 - x, x - m.droite + 6) - Math.max(0, y - m.haut) * 0.5;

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
  // Il est de mon côté : je saute la mare.
  if (ici !== cote || (kaka.x > gauche && kaka.x < droite)) return aller(p, bord(cote) + cote * 6, sauter(p, Math.abs(kaka.x - milieu) < 46));
  return aller(p, bord(cote));
}

/** Un joueur qui regarde la lumière : sous un trou éteint, il lui faut encore le temps d'en sortir avant que ça tombe. */
export function sousUnTrouEteint({ kaka, trous, temps, lingettes }: Partie): boolean {
  const { largeur, vitesse } = RF.categories[categorieDe(kaka.taille, RF)];
  const allure = lingettes.some((l) => l.etat === 'accrochee') ? RF.lingette.ralenti : 1;
  return trous.some((t) => {
    // Le temps de ressortir par le bord le plus proche.
    const dedans = RF.trou.largeur / 2 + largeur / 2 - Math.abs(t.x - kaka.x);
    if (dedans <= 0 || t.sorte === 'essai' || kaka.y <= t.haut || kaka.y > t.sol) return false;
    return t.phase === 'tombe' || (t.phase === 'occupé' && temps - t.debut + dedans / (vitesse * allure) > 0.8);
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

/** Va jusqu'à cette abscisse. Le mur se grimpe marche par marche, sans jamais s'arrêter sous un trou éteint. */
export function avancerJusqua(depart: Partie, x: number, options: OptionsRobot = {}): { commandes: Commandes[]; partie: Partie } | undefined {
  const robot = { reglages: RF, dureeMax: 100, largeur: 24, refuser: sousUnTrouEteint, ...options };
  const [commandes, etapes]: [Commandes[], [(p: Partie) => boolean, (p: Partie) => number][]] = [[], []];
  if (depart.kaka.x < PIED_DU_MUR && x > PIED_DU_MUR) etapes.push([(p) => p.kaka.x >= PIED_DU_MUR, versLaDroite]);
  if (x > PIED_DU_MUR && depart.kaka.x < ENTREES[0] - 2) for (const m of MARCHES.slice(1)) {
    // Se poser sous un trou, oui, mais seulement si personne n'y est assis.
    etapes.push([(p) => p.kaka.auSol && p.kaka.y <= m.haut && !p.trous.some((t) => t.zone.role === 'montee' && t.phase !== 'libre' && Math.abs(t.x - p.kaka.x) < 34), versLaMarche(m)]);
  }
  etapes.push([(p) => p.kaka.x >= x, versLaDroite]);
  let partie = depart;
  for (const [but, progres] of etapes) {
    if (but(partie)) continue;
    // Il grimpe marche par marche, et chaque attente dure au plus un tour de trou. S'il cale, il cherche plus large.
    const marche = progres !== versLaDroite;
    const trajet = chercher(partie, but, { ...robot, progres, ...(marche && { largeur: 48, dureeMax: 15 }) }) ?? chercher(partie, but, { ...robot, progres, largeur: 96 });
    if (!trajet) return undefined;
    commandes.push(...trajet.commandes);
    partie = trajet.partie;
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
