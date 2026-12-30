// Niveau 2, preuves 6 et 11 : aucune impasse aux trois tailles, et chaque trésor à la portée des tailles prévues.
// La recherche est longue : trois fichiers la lancent en parallèle, un par tronçon de la station.
import { describe, expect, it } from 'vitest';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { CATEGORIES, copierReglages, REGLAGES_STATION, TUILE, type Categorie } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { remplacerTuiles, TUILES, type Point } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, type Partie } from '../src/regles/partie';
import { RIEN, TAILLES } from './outils';
import { zoneS } from './robot-station';

/** Même méthode qu'au niveau 1, avec deux gestes de plus : se pousser dans le conduit, ressauter depuis une bulle. */
interface Essai {
  commandes: Commandes[];
  /** Moment du flottement des bulles au départ de l'essai, en s. */
  temps: number;
}
const fois = (n: number, c: Commandes): Commandes[] => Array<Commandes>(n).fill(c);
const partout: Essai[] = [];
const presDesBulles: Essai[] = [];
for (const sens of [-1, 1]) {
  const marche: Commandes = { gauche: sens < 0, droite: sens > 0, saut: false };
  const saut: Commandes = { ...marche, saut: true };
  const ajouter = (...commandes: Commandes[][]): void => void partout.push(...commandes.map((c) => ({ commandes: c, temps: 0 })));
  ajouter(fois(5, marche), fois(24, marche));
  for (const elan of [0, 8, 16]) for (const tenue of [4, 110]) ajouter([...fois(elan, marche), ...fois(tenue, saut), ...fois(110 - tenue, marche)]);
  ajouter([...fois(14, { ...RIEN, saut: true }), ...fois(90, saut)]);
  const pousser = (n: number, c: Commandes): Commandes[] => Array.from({ length: n }, () => [...fois(4, { ...c, saut: true }), ...fois(16, c)]).flat();
  for (const n of [1, 3, 6]) ajouter([...pousser(n, RIEN), ...fois(50, marche)], pousser(n, marche));
  for (const temps of [0, 1, 2, 3]) {
    for (const periode of [36, 52, 68]) {
      for (const elan of [2, 14]) {
        presDesBulles.push({ temps, commandes: [...fois(elan, marche), ...Array.from({ length: 5 }, () => [...fois(periode - 6, saut), ...fois(6, marche)]).flat()] });
      }
    }
  }
}
const bulles = STATION_MONDE.objets.filter((o) => o.type === 'bulle');

const calme = { ...copierReglages(REGLAGES_STATION), trognon: { gain: 0 }, perteCorps: 0, chrono: { duree: 1e9, alerte: 0 } };
calme.conduit.cout = 0;
/** La station sans ennemis, sans rien qui ronge, à taille fixe. */
function stationCalme(taille: number, bouchonsCasses: boolean, { x, y }: Point): Partie {
  const p = creerPartie(STATION_MONDE, calme, taille);
  Object.assign(p.kaka, { x, y });
  Object.assign(p, { lancee: true, rats: [], lingettes: [], sources: [], jets: [], odile: undefined, salle: undefined });
  if (bouchonsCasses) remplacerTuiles(p.monde, TUILES.BOUCHON, TUILES.VIDE);
  return p;
}
const cle = (p: Partie): string => `${Math.round(p.kaka.x / 8)},${Math.round(p.kaka.y / 6)}`;
const [labo, milieu] = STATION_MONDE.objets.filter((o) => o.type === 'passage').sort((a, b) => a.x - b.x) as readonly Point[] as readonly [Point, Point];
/** Deux tronçons voisins se touchent à un point de passage. Revenir dans le précédent, c'est revenir en lieu sûr. */
export const TRONCONS = {
  'du départ au labo': { depart: STATION_MONDE.depart, entree: -Infinity, sortie: labo.x },
  'du labo à son milieu': { depart: { x: labo.x, y: labo.y }, entree: labo.x - TUILE, sortie: milieu.x },
  'du milieu du labo à ODILE': { depart: { x: milieu.x, y: milieu.y }, entree: milieu.x - TUILE, sortie: (zoneS(5).col + 1) * TUILE },
};
const ou = ({ kaka }: Partie): string => {
  const z = [...STATION_MONDE.zones].reverse().find((a) => kaka.x / TUILE >= a.col)!;
  return `zone ${z.numero}, colonne ${(kaka.x / TUILE - z.col).toFixed(1)}, rangée ${(kaka.y / TUILE).toFixed(1)}`;
};

/** `sures` : des endroits déjà vérifiés. Y arriver, c'est être tiré d'affaire. */
function explorer(departs: Partie[], pris: Set<number>, entree: number, sortie: number, sures: ReadonlySet<string> = new Set()): { places: Partie[]; impasses: string[] } {
  const places = new Map(departs.map((p) => [cle(p), p]));
  const venuDe = new Map<string, Set<string>>();
  const sorties = new Set<string>();
  const aVoir = [...places.keys()];
  for (let ici = aVoir.pop(); ici !== undefined; ici = aVoir.pop()) {
    const depart = places.get(ici)!;
    const essais = bulles.some((b) => Math.abs(b.x - depart.kaka.x) < 90) ? [...partout, ...presDesBulles] : partout;
    for (const { commandes, temps } of essais) {
      const p = copierPartie(depart);
      p.temps = temps;
      for (let pas = 1; pas <= 900 && p.kaka.x < sortie; pas++) {
        avancerPartie(p, commandes[pas - 1] ?? RIEN, calme);
        // Fin de l'essai : Kaka est posé. S'il flotte encore après 5 secondes, on repartira de là.
        if (p.kaka.auSol ? pas > 24 || pas >= commandes.length : pas > commandes.length + 300) break;
      }
      for (const i of p.faits) pris.add(i);
      Object.assign(p.kaka, { vx: 0, sautTenu: false, sautEnMemoire: 0 });
      const la = cle(p);
      if (!venuDe.has(la)) venuDe.set(la, new Set());
      venuDe.get(la)!.add(ici);
      if (p.kaka.x >= sortie || p.kaka.x < entree || sures.has(la)) sorties.add(la);
      else if (!places.has(la)) {
        places.set(la, p);
        aVoir.push(la);
      }
    }
  }
  const sauvees = new Set(sorties);
  const pile = [...sorties];
  for (let la = pile.pop(); la !== undefined; la = pile.pop()) {
    for (const avant of venuDe.get(la) ?? []) if (!sauvees.has(avant)) pile.push((sauvees.add(avant), avant));
  }
  return { places: [...places.values()], impasses: [...places].filter(([k]) => !sauvees.has(k)).map(([, p]) => ou(p)) };
}

export function prouverSansImpasse(troncon: keyof typeof TRONCONS): void {
  const { depart, entree, sortie } = TRONCONS[troncon];
  const touches: Record<Categorie, Set<number>> = { gros: new Set(), moyen: new Set(), petit: new Set() };
  const ici = STATION_MONDE.objets.map((o, i) => [o, i] as const).filter(([o]) => o.x > entree && o.x < sortie);

  describe(`Aucune impasse, ${troncon}`, () => {
    // Kaka peut fondre n'importe où : chaque taille repart aussi de partout où la précédente est allée.
    let heritage: Partie[] = [];
    for (const categorie of CATEGORIES) {
      it(`${categorie} : la suite reste possible depuis chaque endroit où il peut aller`, { timeout: 60000 }, () => {
        const taille = Math.min(99, TAILLES[categorie]);
        const seul = explorer([stationCalme(taille, false, depart)], touches[categorie], entree, sortie);
        expect(seul.impasses).toEqual([]);
        expect(seul.places.length).toBeGreaterThan(150);
        // Là où cette taille n'allait pas toute seule. Le reste vient d'être vérifié.
        const connues = new Set(seul.places.map(cle));
        const herites = heritage.filter((p) => !connues.has(cle(p))).map((p) => ({ ...stationCalme(taille, true, depart), kaka: { ...p.kaka, taille } }));
        if (herites.length > 0) expect(explorer(herites, new Set(), entree, sortie, connues).impasses).toEqual([]);
        heritage = seul.places;
      });
    }
    it('chaque grain est à la portée d’au moins une taille', () => {
      const rates = ici.filter(([o, i]) => o.type === 'grain' && !CATEGORIES.some((c) => touches[c].has(i)));
      expect(rates.map(([o]) => `zone ${o.zone}, colonne ${o.col - zoneS(o.zone).col}, rangée ${o.lig}`)).toEqual([]);
    });
    it('chaque trésor est à la portée des tailles prévues : la graine du labo se refuse à Gros, le reste s’offre à tous', () => {
      for (const [o, i] of ici.filter(([t]) => t.type === 'trognon' || t.type === 'graineVie')) {
        expect(CATEGORIES.filter((c) => touches[c].has(i))).toEqual(o.type === 'graineVie' && o.zone === 3 ? ['moyen', 'petit'] : CATEGORIES);
      }
    });
  });
}
