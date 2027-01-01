// Le robot dans la station. Mêmes règles, mêmes commandes qu'un joueur. Il suit la carte des distances jusqu'à ODILE,
// puis applique la tactique : se poster sur une lingette, filer, sauter sur le bouton.
import { STATION_MONDE } from '../src/niveau/station-monde';
import { PAS, REGLAGES_STATION, TUILE } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { arrete, tuileEn, TUILES, type Monde, type Zone } from '../src/regles/monde';
import { avancerPartie, creerPartie, type Partie } from '../src/regles/partie';
import { RIEN } from './outils';
import { chercher, type OptionsRobot } from './robot';

export const RS = REGLAGES_STATION;
export const zoneS = (n: number): Zone => STATION_MONDE.zones.find((z) => z.numero === n)!;
export const ENTREE_ODILE = (zoneS(5).col + 1.5) * TUILE;

/** Distance de chaque tuile libre à la porte d'ODILE, en tuiles, sans tenir compte de la gravité. */
export function distances(monde: Monde, col: number, lig: number): Float64Array {
  const d = new Float64Array(monde.colonnes * monde.lignes).fill(Infinity);
  // Un bouchon de papier compte comme un mur : la route principale ne passe pas par les raccourcis.
  const libre = (c: number, l: number): boolean => l >= 0 && !arrete(tuileEn(monde, c, l), 'gros') && tuileEn(monde, c, l) !== TUILES.BOUCHON;
  let front: [number, number][] = [[col, lig]];
  d[lig * monde.colonnes + col] = 0;
  while (front.length > 0) {
    const suite: [number, number][] = [];
    for (const [c, l] of front) {
      const ici = d[l * monde.colonnes + c]!;
      for (const [dc, dl] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const i = (l + dl) * monde.colonnes + c + dc;
        if (!libre(c + dc, l + dl) || d[i]! <= ici + 1) continue;
        d[i] = ici + 1;
        suite.push([c + dc, l + dl]);
      }
    }
    front = suite;
  }
  return d;
}

/** Chemin fait, en px : plus le but de cette carte est proche, plus la note est haute. Entre deux tuiles, on affine. */
export const progresVers = (carte: Float64Array) => (p: Partie): number => {
  const { x, y } = p.kaka;
  const [cx, cy] = [x / TUILE - 0.5, (y - 6) / TUILE - 0.5];
  const lire = (c: number, l: number): number => {
    const v = carte[Math.max(0, Math.min(STATION_MONDE.lignes - 1, l)) * STATION_MONDE.colonnes + c];
    return v === undefined || v === Infinity ? 2000 : v;
  };
  const [c, l] = [Math.floor(cx), Math.floor(cy)];
  const proche = Math.min(
    ...[[c, l], [c + 1, l], [c, l + 1], [c + 1, l + 1]].map(([a, b]) => lire(a!, b!) + Math.abs(cx - a!) + Math.abs(cy - b!)),
  );
  return -proche * TUILE;
};
/** Vers la porte d'ODILE. */
export const progresStation = progresVers(distances(STATION_MONDE, zoneS(5).col + 2, zoneS(5).lig + 9));

/** Contre ODILE : une décision par pas, avec ce qu'un joueur voit à l'écran. `cible` impose une lingette. */
export function tactiqueOdile(p: Partie, cible?: number): Commandes {
  const { kaka, odile, salle } = p;
  if (!odile || !salle || p.etat !== 'jeu') return RIEN;
  const aller = (x: number, saut = false): Commandes => ({ gauche: kaka.x > x + 3, droite: kaka.x < x - 3, saut });
  const places = RS.odile.lingettes.map((l) => salle.gauche + l);
  const milieu = (salle.gauche + salle.droite) / 2;
  switch (odile.phase) {
    case 'absente':
    case 'entree':
    case 'remonte':
    case 'recrache':
    case 'cherche': {
      // Se poster sur la lingette choisie, ou sur la plus proche encore entière.
      const libres = places.filter((_, i) => odile.lingettes[i] !== 'usée');
      const voulue = cible !== undefined && odile.lingettes[cible] !== 'usée' ? places[cible]! : libres.sort((a, b) => Math.abs(a - kaka.x) - Math.abs(b - kaka.x))[0]!;
      return aller(voulue);
    }
    case 'vise':
    case 'aspire': {
      // Sortir du cône, vers le milieu de la salle.
      const cote = odile.x > milieu + 8 ? -1 : 1;
      return aller(odile.x + cote * 52);
    }
    case 'tombe':
      return aller(odile.x + (kaka.x > odile.x ? 46 : -46));
    case 'sonnee': {
      const ecart = Math.abs(odile.x - kaka.x);
      return aller(odile.x, kaka.auSol ? ecart < 60 && !kaka.sautTenu : kaka.vy < 0);
    }
    default:
      return aller(salle.droite + 200);
  }
}

export function finirCombat(partie: Partie, commandes: Commandes[] = [], cible?: number): boolean {
  while (partie.etat !== 'fin') {
    const suivante = tactiqueOdile(partie, cible);
    commandes.push(suivante);
    avancerPartie(partie, suivante, RS);
    if (commandes.length > 240 / PAS) return false;
  }
  return true;
}

/** Joue le niveau 2 en entier, de la première à la dernière image. */
export function jouerStation(taille: number, options: OptionsRobot = {}): { commandes: Commandes[]; partie: Partie } | undefined {
  const trajet = chercher(creerPartie(STATION_MONDE, RS, taille), (p) => p.kaka.x >= ENTREE_ODILE - 2, { progres: progresStation, reglages: RS, ...options });
  if (!trajet) return undefined;
  return finirCombat(trajet.partie, trajet.commandes) ? trajet : undefined;
}

