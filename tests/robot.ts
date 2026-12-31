// Le joueur robot. Il joue avec les vraies règles et les vraies commandes, rien d'autre.
// Zones 1 à 4 : il essaie plusieurs suites d'appuis et garde les meilleures.
// Zone 5 : il suit la tactique du document (refuge au sommet, puis saut sur la tête).
import { NIVEAU } from '../src/niveau/niveau';
import { PAS, TUILE, type Reglages } from '../src/reglages';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import type { Zone } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { gouttesDeRaoul, teteSonnee } from '../src/regles/raoul';
import { R, RIEN } from './outils';

export const zone = (n: number): Zone => NIVEAU.zones.find((z) => z.numero === n)!;
const bas = zone(3).lig * TUILE;

/** Chemin parcouru depuis le départ, en px : à droite, puis en bas, puis à droite. */
export function progres(p: Partie): number {
  const { x, y } = p.kaka;
  const debut = zone(3).col * TUILE;
  if (x >= debut && y > bas) return 5000 + x;
  if (y <= zone(2).lig * TUILE) return x;
  // Dans la colonne, l'ouverture est à gauche, à droite, à gauche, à droite, puis la sortie à droite.
  const corniche = [14, 24, 34, 44].findIndex((lig) => y <= (zone(2).lig + lig) * TUILE);
  const versDroite = corniche === 1 || corniche === 3 || corniche === -1;
  return debut + y + (versDroite ? x - 416 : 800 - x) * 0.3 + (corniche === -1 ? x : corniche * 120);
}

interface Suite {
  partie: Partie;
  note: number;
  avant?: Suite;
  commandes: Commandes;
  /** Nombre de pas joués avec ces commandes. */
  pas: number;
}

const ACTIONS: Commandes[] = [-1, 0, 1].flatMap((sens) =>
  [false, true].map((saut) => ({ gauche: sens < 0, droite: sens > 0, saut })),
);

export interface OptionsRobot {
  /** Combien de px de chemin vaut un point de taille. */
  prixTaille?: number;
  largeur?: number;
  dureeMax?: number;
  /** Le chemin parcouru et les réglages : ceux du niveau 1 si on ne dit rien. */
  progres?: (p: Partie) => number;
  reglages?: Reglages;
  /** Au bout du temps imparti, rend la meilleure suite trouvée, même si elle n'arrive pas encore au but. */
  partiel?: boolean;
  /** Écarte une suite interdite. */
  refuser?: (p: Partie, evenements: Evenement[]) => boolean;
}

/** Cherche une suite d'appuis qui mène `depart` jusqu'à `but`. Rend les commandes, pas à pas. */
export function chercher(
  depart: Partie,
  but: (p: Partie) => boolean,
  { prixTaille = 12, largeur = 48, dureeMax = 160, refuser = () => false, progres: chemin = progres, reglages = R, partiel = false }: OptionsRobot = {},
): { commandes: Commandes[]; partie: Partie } | undefined {
  const TENUE = 6;
  let suites: Suite[] = [{ partie: copierPartie(depart), note: 0, commandes: RIEN, pas: 0 }];
  for (let tour = 0; tour < dureeMax / (TENUE * PAS); tour++) {
    const meilleures = new Map<string, Suite>();
    for (const avant of suites) {
      for (const commandes of ACTIONS) {
        const partie = copierPartie(avant.partie);
        let perdu = false;
        let arrive = false;
        let pas = 0;
        while (pas < TENUE && !perdu && !arrive) {
          pas++;
          const evenements = avancerPartie(partie, commandes, reglages);
          perdu = partie.etat === 'mort' || refuser(partie, evenements);
          arrive = !perdu && but(partie);
        }
        if (perdu) continue;
        const suite: Suite = { partie, avant, commandes, pas, note: chemin(partie) + partie.kaka.taille * prixTaille };
        if (arrive) return { commandes: derouler(suite), partie };
        const { x, y, vy, auSol } = partie.kaka;
        const cle = `${Math.round(x / 4)},${Math.round(y / 6)},${Math.round(vy / 80)},${auSol},${commandes.saut}`;
        const rivale = meilleures.get(cle);
        if (!rivale || rivale.note < suite.note) meilleures.set(cle, suite);
      }
    }
    suites = varier([...meilleures.values()].sort((a, b) => b.note - a.note), largeur);
    if (suites.length === 0) return undefined;
  }
  return partiel ? { commandes: derouler(suites[0]!), partie: suites[0]!.partie } : undefined;
}

/** Garde les meilleures suites, mais pas toutes au même endroit : la plus rapide n'est pas toujours la bonne. */
function varier(triees: Suite[], largeur: number): Suite[] {
  const parCoin = new Map<string, number>();
  const gardees: Suite[] = [];
  for (const suite of triees) {
    const { x, y } = suite.partie.kaka;
    const coin = `${Math.floor(x / 32)},${Math.floor(y / 48)}`;
    const deja = parCoin.get(coin) ?? 0;
    if (deja >= largeur / 8) continue;
    parCoin.set(coin, deja + 1);
    if (gardees.push(suite) === largeur) break;
  }
  return gardees;
}

function derouler(fin: Suite): Commandes[] {
  const commandes: Commandes[] = [];
  for (let s: Suite | undefined = fin; s?.avant; s = s.avant) {
    commandes.unshift(...Array<Commandes>(s.pas).fill(s.commandes));
  }
  return commandes;
}

/** Tactique contre Raoul : une décision par pas, avec ce qu'un joueur voit à l'écran. */
export function tactiqueRaoul(p: Partie): Commandes {
  const { kaka, raoul, arene } = p;
  if (!raoul || !arene || p.etat !== 'jeu') return RIEN;
  const demi = R.categories[categorieDe(kaka.taille, R)].largeur / 2;
  const aller = (x: number, saut = false): Commandes => ({
    gauche: kaka.x > x + 2,
    droite: kaka.x < x - 2,
    saut,
  });
  /** Appuie sur le saut depuis le sol, puis le garde tant que Kaka monte. */
  const sauter = (voulu: boolean): boolean => (kaka.auSol ? voulu && !kaka.sautTenu : kaka.vy < 0);

  const tete = teteSonnee(raoul, arene, R);
  if (tete) {
    const milieu = (tete.gauche + tete.droite) / 2;
    const ecart = Math.abs(milieu - kaka.x);
    const auBord = kaka.y < arene.sol - 40 && (milieu > kaka.x ? kaka.x > arene.sommetDroite - 4 : kaka.x < arene.sommetGauche + 4);
    return aller(milieu, sauter(auBord || (kaka.y > arene.sol - 8 && ecart < 45)));
  }
  if (raoul.phase === 'vacille' || raoul.phase === 'vaincu') return aller(arene.droite + 200);

  // Au sommet, il se range loin des ombres. Sinon, il monte par la marche la plus proche.
  if (kaka.y <= arene.sommet + 1 && kaka.auSol) {
    const ombres = gouttesDeRaoul(raoul, arene, R).map((g) => g.x);
    const places = Array.from({ length: 65 }, (_, i) => arene.sommetGauche + i);
    const marge = (x: number): number => Math.min(...ombres.map((o) => Math.abs(o - x)), 99);
    const sure = places.filter((x) => marge(x) >= demi + 6 && x > arene.sommetGauche + 2 && x < arene.sommetDroite - 2);
    const milieu = (arene.sommetGauche + arene.sommetDroite) / 2;
    sure.sort((a, b) => (ombres.length ? Math.abs(a - kaka.x) - Math.abs(b - kaka.x) : Math.abs(a - milieu) - Math.abs(b - milieu)));
    return aller(sure[0] ?? milieu);
  }
  const [gauche, droite] = arene.marches.map((m) => ((m.cols[0]! + m.cols.at(-1)! + 1) / 2) * TUILE) as [number, number];
  const marche = Math.abs(kaka.x - gauche) < Math.abs(kaka.x - droite) ? gauche : droite;
  const surLaMarche = kaka.auSol && kaka.y < arene.sol - 30;
  if (surLaMarche || kaka.y < arene.sommet) return aller((arene.sommetGauche + arene.sommetDroite) / 2, sauter(true));
  return aller(marche, sauter(Math.abs(kaka.x - marche) < 10));
}

/** Joue la partie entière, de la première à la dernière image. */
export function jouerTout(taille: number, options: OptionsRobot = {}): { commandes: Commandes[]; partie: Partie } | undefined {
  const entree = (zone(5).col + 1.5) * TUILE;
  const trajet = chercher(creerPartie(NIVEAU, R, taille), (p) => p.kaka.x >= entree - 2, options);
  if (!trajet) return undefined;
  const { commandes, partie } = trajet;
  while (partie.etat !== 'fin') {
    const suivante = tactiqueRaoul(partie);
    commandes.push(suivante);
    avancerPartie(partie, suivante, R);
    if (commandes.length > 240 / PAS) return undefined;
  }
  return { commandes, partie };
}
