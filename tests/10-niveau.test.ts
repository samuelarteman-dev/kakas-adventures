// Les règles de construction de la section 5, vérifiées dans le vrai niveau.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { CATEGORIES, copierReglages, TUILE, type Categorie } from '../src/reglages';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import { remplacerTuiles, tuileEn, TUILES } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, type Partie } from '../src/regles/partie';
import { R, TAILLES } from './outils';
import { zone } from './robot';

describe('Dimensions et contenu', () => {
  it('les six zones ont la taille demandée', () => {
    const tailles = NIVEAU.zones.map((z) => (z.numero === 2 ? z.lignes : z.colonnes));
    expect(tailles).toEqual([50, 60, 259, 243, 24, 10]);
  });
  it('52 grains, et cinq points de passage : à l’entrée des zones 3, 4 et 5, au milieu des zones 3 et 4', () => {
    expect(NIVEAU.objets.filter((o) => o.type === 'grain')).toHaveLength(52);
    const passages = NIVEAU.objets.filter((o) => o.type === 'passage').sort((a, b) => a.col - b.col);
    expect(passages.map((o) => o.zone)).toEqual([3, 3, 4, 4, 5]);
    const places = passages.map((o) => (o.col - zone(o.zone).col) / zone(o.zone).colonnes);
    for (const i of [0, 2, 4]) expect(places[i]).toBeLessThan(0.1);
    for (const i of [1, 3]) expect(Math.abs(places[i]! - 0.5)).toBeLessThan(0.1);
  });
  it("l'arène a les mesures du document", () => {
    const { arene } = creerPartie(NIVEAU, R);
    const a = arene!;
    expect([a.droite - a.gauche, a.sol - a.sommet, a.sommetGauche - a.gauche, a.sommetDroite - a.gauche]).toEqual([384, 64, 160, 224]);
    expect(a.marches.map((m) => [m.cols[0]! * TUILE - a.gauche, (m.cols.at(-1)! + 1) * TUILE - a.gauche, a.sol - m.lig * TUILE])).toEqual([
      [128, 160, 32],
      [224, 256, 32],
    ]);
  });
});

/**
 * Chasse aux impasses. Depuis chaque endroit où Kaka peut se poser, on essaie une série de
 * mouvements avec la vraie physique, et on note où il atterrit. Puis on remonte depuis la sortie :
 * un endroit d'où elle n'est jamais atteinte est une impasse.
 */
const essais: Commandes[][] = [];
for (const sens of [-1, 1]) {
  const marche: Commandes = { gauche: sens < 0, droite: sens > 0, saut: false };
  const saut: Commandes = { ...marche, saut: true };
  const surPlace: Commandes = { gauche: false, droite: false, saut: true };
  const fois = (n: number, c: Commandes): Commandes[] => Array<Commandes>(n).fill(c);
  essais.push(fois(5, marche), fois(24, marche));
  for (const elan of [0, 8, 16]) {
    for (const tenue of [4, 90]) essais.push([...fois(elan, marche), ...fois(tenue, saut), ...fois(90 - tenue, marche)]);
  }
  essais.push([...fois(10, surPlace), ...fois(60, saut)]);
}

// Un trognon ramassé ne change pas la taille : chaque exploration reste fidèle à la sienne.
const calme = { ...copierReglages(), trognon: { gain: 0 }, pertePieds: 0, perteCorps: 0, chrono: { duree: 1e9, alerte: 0 } };

/** Le niveau sans ennemis ni dissolution, à taille fixe. */
function decorCalme(taille: number, bouchonsCasses: boolean): Partie {
  const p = creerPartie(NIVEAU, calme, taille);
  Object.assign(p, { lancee: true, rats: [], lingettes: [], sources: [], raoul: undefined });
  if (bouchonsCasses) remplacerTuiles(p.monde, TUILES.BOUCHON, TUILES.VIDE);
  return p;
}

const cle = (p: Partie): string => `${Math.round(p.kaka.x / 6)},${Math.round(p.kaka.y / 4)}`;
const sortie = (zone(5).col + 1) * TUILE;

/** Tout ce que Kaka a touché au moins une fois, taille par taille, sans jamais en changer. */
const touches: Record<Categorie, Set<number>> = { gros: new Set(), moyen: new Set(), petit: new Set() };

function explorer(departs: Partie[], pris = new Set<number>()): { places: Map<string, Partie>; impasses: string[] } {
  const places = new Map(departs.map((p) => [cle(p), p]));
  const venuDe = new Map<string, Set<string>>();
  const sorties = new Set<string>();
  const aVoir = [...places.keys()];
  for (let ici = aVoir.pop(); ici !== undefined; ici = aVoir.pop()) {
    for (const essai of essais) {
      const p = copierPartie(places.get(ici)!);
      let pas = 0;
      // Fin de l'essai : Kaka est posé et arrêté, ou il est sorti.
      while (pas < 900 && p.kaka.x < sortie) {
        const c = essai[pas++] ?? { gauche: false, droite: false, saut: false };
        avancerPartie(p, c, calme);
        const fini = pas >= essai.length || (pas > 24 && p.kaka.auSol);
        if (fini && p.kaka.auSol) break;
      }
      for (const i of p.faits) pris.add(i);
      p.kaka.vx = 0;
      p.kaka.sautTenu = false;
      p.kaka.sautEnMemoire = 0;
      const la = cle(p);
      if (!venuDe.has(la)) venuDe.set(la, new Set());
      venuDe.get(la)!.add(ici);
      if (p.kaka.x >= sortie) sorties.add(la);
      else if (!places.has(la)) {
        places.set(la, p);
        aVoir.push(la);
      }
    }
  }
  const sauvees = new Set(sorties);
  const pile = [...sorties];
  for (let la = pile.pop(); la !== undefined; la = pile.pop()) {
    for (const avant of venuDe.get(la) ?? []) {
      if (!sauvees.has(avant)) pile.push((sauvees.add(avant), avant));
    }
  }
  const impasses = [...places].filter(([k]) => !sauvees.has(k)).map(([, p]) => {
    const { x, y } = p.kaka;
    return `colonne ${(x / TUILE).toFixed(1)}, rangée ${(y / TUILE).toFixed(1)}`;
  });
  return { places, impasses };
}

describe('Aucune impasse', () => {
  // Kaka peut fondre n'importe où : chaque taille repart aussi de partout où la précédente est allée.
  let heritage: Partie[] = [];
  for (const categorie of CATEGORIES) {
    it(`${categorie} : la sortie reste possible depuis chaque endroit où il peut aller`, { timeout: 60000 }, () => {
      // 99 plutôt que 100 : une barre pleine passerait devant les trognons sans les prendre.
      const taille = Math.min(99, TAILLES[categorie]);
      const depart = decorCalme(taille, false);
      const seul = explorer([depart], touches[categorie]);
      expect(seul.impasses).toEqual([]);
      expect(seul.places.size).toBeGreaterThan(300);
      const herites = heritage.map((p) => {
        const q = { ...decorCalme(taille, true), kaka: { ...p.kaka, taille } };
        return q;
      });
      if (herites.length > 0) expect(explorer(herites, new Set()).impasses).toEqual([]);
      heritage = [...seul.places.values()];
      expect(categorieDe(taille, R)).toBe<Categorie>(categorie);
    });
  }
  it('les 52 grains sont tous à la portée d’au moins une taille', () => {
    const rates = NIVEAU.objets.filter((o, i) => o.type === 'grain' && !CATEGORIES.some((c) => touches[c].has(i)));
    expect(rates.map((o) => `zone ${o.zone}, colonne ${o.col - zone(o.zone).col}, rangée ${o.lig - zone(o.zone).lig}`)).toEqual([]);
  });
  it('chaque trognon et la graine 1 sont à la portée des trois tailles, la graine 2 à celle de Gros seulement', () => {
    const qui = (type: string, n: number): Categorie[] => {
      const places = NIVEAU.objets.map((o, i) => [o, i] as const).filter(([o]) => o.type === type).sort((a, b) => a[0].zone - b[0].zone);
      expect(places).toHaveLength(2);
      return CATEGORIES.filter((c) => touches[c].has(places[n]![1]));
    };
    expect(qui('trognon', 0)).toEqual(CATEGORIES);
    expect(qui('trognon', 1)).toEqual(CATEGORIES);
    expect(qui('graineVie', 0)).toEqual(CATEGORIES);
    expect(qui('graineVie', 1)).toEqual(['gros']);
  });
});

describe('Place des trésors', () => {
  /** Distance en tuiles : zone 1 en largeur, zone 2 en hauteur, zones 3 à 6 en largeur. */
  const total = NIVEAU.zones.reduce((s, z) => s + (z.numero === 2 ? z.lignes : z.colonnes), 0);
  const parcours = NIVEAU.objets
    .filter((o) => o.type === 'trognon' || o.type === 'graineVie')
    .map((o) => {
      const z = zone(o.zone);
      const avant = NIVEAU.zones.filter((a) => a.numero < o.zone).reduce((s, a) => s + (a.numero === 2 ? a.lignes : a.colonnes), 0);
      return { type: o.type, zone: o.zone, part: (100 * (avant + 0.5 + (o.zone === 2 ? o.lig - z.lig : o.col - z.col))) / total };
    })
    .sort((a, b) => a.part - b.part);
  const porte = (100 * (50 + 60 + zone(3).colonnes + zone(4).colonnes)) / total;
  it(`à ${parcours.map((o) => o.part.toFixed(1)).join(', ')} % du parcours, 3 points de tolérance`, () => {
    expect(parcours.map((o) => [o.type, o.zone])).toEqual([['graineVie', 2], ['trognon', 3], ['graineVie', 3], ['trognon', 4]]);
    [10, 30, 40, porte].forEach((voulu, i) => expect(Math.abs(parcours[i]!.part - voulu)).toBeLessThanOrEqual(3));
    expect(parcours[3]!.part).toBeLessThan(porte);
  });
  it('chaque trognon est posé sur une plateforme, 2 tuiles au-dessus du sol, avec de la place autour', () => {
    for (const o of NIVEAU.objets.filter((t) => t.type === 'trognon')) {
      const lire = (dx: number, dy: number): string => tuileEn(NIVEAU, o.col + dx, o.lig + dy);
      expect(lire(0, 1)).toBe(TUILES.PLATEFORME);
      expect([lire(0, 2), lire(0, 3)]).toEqual([TUILES.VIDE, TUILES.MUR]);
      for (const dx of [-1, 0, 1]) for (const dy of [0, -1, -2]) expect(lire(dx, dy)).toBe(TUILES.VIDE);
    }
  });
});
