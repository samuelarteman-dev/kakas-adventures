// Niveau 3, preuves 7 et 11 : aucune impasse aux trois tailles, sans aucune marche en caca, puis avec une marche partout où il peut en tomber.
// La recherche est longue : trois fichiers la lancent en parallèle, un par tronçon.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { CATEGORIES, copierReglages, REGLAGES_FESTIVAL, TUILE, type Categorie } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { remplacerTuiles, TUILES, type Point } from '../src/regles/monde';
import { avancerPartie, commencerZone, copierPartie, type Partie } from '../src/regles/partie';
import { solSous, type Projectile } from '../src/regles/projectiles';
import { RIEN, TAILLES } from './outils';
import { zoneF } from './robot-festival';

const fois = (n: number, c: Commandes): Commandes[] => Array<Commandes>(n).fill(c);
/** Même méthode qu'aux niveaux 1 et 2 : depuis chaque endroit, une poignée de gestes simples. */
const ESSAIS: Commandes[][] = [];
for (const sens of [-1, 1]) {
  const marche: Commandes = { gauche: sens < 0, droite: sens > 0, saut: false };
  const saut: Commandes = { ...marche, saut: true };
  ESSAIS.push(fois(5, marche), fois(24, marche));
  for (const elan of [0, 8, 16]) for (const tenue of [4, 110]) ESSAIS.push([...fois(elan, marche), ...fois(tenue, saut), ...fois(110 - tenue, marche)]);
  ESSAIS.push([...fois(14, { ...RIEN, saut: true }), ...fois(90, saut)]);
}

const calme = copierReglages(REGLAGES_FESTIVAL);
Object.assign(calme, { trognon: { gain: 0 }, perteCorps: 0, pertePieds: 0, chrono: { duree: 1e9, alerte: 0 } });
calme.montee.delai = 1e9;
calme.caca.marche = 1e9;

type Marches = 'sans marche' | 'des marches partout';
/** Des marches tous les 96 px, partout où il peut en tomber. Le jeu oublie celles qui sont loin de Kaka : on les repose à chaque essai. */
const marchesPosees = (marches: Marches): Projectile[] =>
  marches === 'sans marche' ? [] : FESTIVAL_MONDE.zones.filter((z) => z.role === 'course').flatMap((z) => {
    const haut = (z.lig + 2) * TUILE;
    const posees: Projectile[] = [];
    // Sous Le Régulier, il en tombe une exactement là où il faut.
    const regulier = FESTIVAL_MONDE.objets.filter((o) => o.type === 'regulier' && o.zone === z.numero).map((o) => o.x);
    for (const x of [...regulier, ...Array.from({ length: Math.floor((z.colonnes * TUILE) / 96) - 1 }, (_, i) => z.col * TUILE + 72 + i * 96)]) {
      const sols = [-15, 0, 15].map((d) => solSous(FESTIVAL_MONDE, x + d, haut));
      // Jamais à cheval sur une marche, jamais dans un bain, jamais l'une dans l'autre.
      if (sols.some((s) => s.sol !== sols[0]!.sol || s.coule) || posees.some((q) => Math.abs(q.x - x) < 48)) continue;
      posees.push({ sorte: 'caca', de: 0, x, haut, sol: sols[0]!.sol, depart: -100 });
    }
    return posees;
  });
/** Le festival sans rien qui bouge, à taille fixe. */
function festivalCalme(zone: number, taille: number, { x, y }: Point): Partie {
  const p = commencerZone(FESTIVAL_MONDE, calme, zone, taille);
  // Colombin est tombé dans la mare : la porte est ouverte.
  if (zone === 6) remplacerTuiles(p.monde, TUILES.SORTIE, TUILES.VIDE);
  Object.assign(p.kaka, { x, y });
  p.fesses!.suivante = Infinity;
  Object.assign(p, { lancee: true, mouches: [], nuages: [], zonzon: undefined, colombin: undefined, salle: undefined });
  return p;
}
const cle = (p: Partie): string => `${Math.round(p.kaka.x / 8)},${Math.round(p.kaka.y / 6)}`;
const enPx = (zone: number, col: number, lig: number): Point => ({ x: (zoneF(zone).col + col + 0.5) * TUILE, y: (zoneF(zone).lig + lig) * TUILE });
const [pied] = FESTIVAL_MONDE.objets.filter((o) => o.type === 'passage').sort((a, b) => a.x - b.x) as readonly Point[] as readonly [Point];
const bordDe = (zone: number, col = 0): number => (zoneF(zone).col + col) * TUILE;
/** Deux tronçons voisins se touchent. Revenir dans le précédent, c'est revenir en lieu sûr. */
export const TRONCONS = {
  'du départ au mur': { zone: 1, depart: FESTIVAL_MONDE.depart, entree: -Infinity, sortie: pied.x },
  'du pied du mur à DJ ZONZON': { zone: 3, depart: { x: pied.x, y: pied.y }, entree: bordDe(3), sortie: bordDe(4, 1) },
  'de la ruée à Colombin': { zone: 5, depart: enPx(5, 1, 10), entree: bordDe(5), sortie: bordDe(6, 1) },
  'de la mare à la porte': { zone: 6, depart: enPx(6, 12, 11), entree: bordDe(6), sortie: bordDe(7, 2) },
} as const;
const ou = ({ kaka }: Partie): string => {
  const z = [...FESTIVAL_MONDE.zones].reverse().find((a) => kaka.x / TUILE >= a.col)!;
  return `zone ${z.numero}, colonne ${(kaka.x / TUILE - z.col).toFixed(1)}, rangée ${(kaka.y / TUILE - z.lig).toFixed(1)}`;
};

/** `sures` : des endroits déjà vérifiés. Y arriver, c'est être tiré d'affaire. */
function explorer(departs: Partie[], marches: Projectile[], pris: Set<number>, entree: number, sortie: number, sures: ReadonlySet<string> = new Set()): { places: Partie[]; impasses: string[] } {
  const places = new Map(departs.map((p) => [cle(p), p]));
  const venuDe = new Map<string, Set<string>>();
  const sorties = new Set<string>();
  const aVoir = [...places.keys()];
  for (let ici = aVoir.pop(); ici !== undefined; ici = aVoir.pop()) {
    for (const commandes of ESSAIS) {
      const p = copierPartie(places.get(ici)!);
      Object.assign(p, { temps: 0, projectiles: marches });
      for (let pas = 1; pas <= 900 && p.kaka.x < sortie; pas++) {
        avancerPartie(p, commandes[pas - 1] ?? RIEN, calme);
        if (p.kaka.auSol && (pas > 24 || pas >= commandes.length)) break;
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
  const { zone, depart, entree, sortie } = TRONCONS[troncon];
  const ici = FESTIVAL_MONDE.objets.map((o, i) => [o, i] as const).filter(([o]) => o.x > entree && o.x < sortie);

  describe.each(['sans marche', 'des marches partout'] as const)(`Aucune impasse, ${troncon}, %s`, (marches) => {
    const touches: Record<Categorie, Set<number>> = { gros: new Set(), moyen: new Set(), petit: new Set() };
    // Kaka peut fondre n'importe où : chaque taille repart aussi de partout où la précédente est allée.
    let heritage: Partie[] = [];
    const posees = marchesPosees(marches);
    for (const categorie of CATEGORIES) {
      it(`${categorie} : la suite reste possible depuis chaque endroit où il peut aller`, { timeout: 60000 }, () => {
        const taille = Math.min(99, TAILLES[categorie]);
        const seul = explorer([festivalCalme(zone, taille, depart)], posees, touches[categorie], entree, sortie);
        expect(seul.impasses).toEqual([]);
        expect(seul.places.length).toBeGreaterThan(zone === 6 ? 20 : 100);
        const connues = new Set(seul.places.map(cle));
        const herites = heritage.filter((p) => !connues.has(cle(p))).map((p) => ({ ...copierPartie(p), kaka: { ...p.kaka, taille } }));
        if (herites.length > 0) expect(explorer(herites, posees, new Set(), entree, sortie, connues).impasses).toEqual([]);
        heritage = seul.places;
      });
    }
    it('chaque grain est à la portée d’au moins une taille', () => {
      const rates = ici.filter(([o, i]) => o.type === 'grain' && !CATEGORIES.some((c) => touches[c].has(i)));
      expect(rates.map(([o]) => `zone ${o.zone}, colonne ${o.col - zoneF(o.zone).col}, rangée ${o.lig - zoneF(o.zone).lig}`)).toEqual([]);
    });
    it('graines de vie et trognons : à la portée des trois tailles, et Gros a besoin de la marche pour la première graine', () => {
      const [premiere] = ici.filter(([o]) => o.type === 'graineVie').sort(([a], [b]) => a.x - b.x);
      for (const [o, i] of ici.filter(([t]) => t.type === 'trognon' || t.type === 'graineVie')) {
        const sansMarche = marches === 'sans marche' && i === premiere?.[1] && o.zone === 2;
        expect(CATEGORIES.filter((c) => touches[c].has(i)), `${o.type}, zone ${o.zone}`).toEqual(sansMarche ? expect.not.arrayContaining(['gros']) : CATEGORIES);
      }
    });
  });
}
