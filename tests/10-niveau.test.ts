// Les règles de construction de la section 5, vérifiées dans le vrai niveau.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { CATEGORIES, copierReglages, TUILE, type Categorie } from '../src/reglages';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import { remplacerTuiles, TUILES } from '../src/regles/monde';
import { avancerPartie, copierPartie, creerPartie, type Partie } from '../src/regles/partie';
import { R, TAILLES } from './outils';
import { zone } from './robot';

describe('Dimensions et contenu', () => {
  it('les six zones ont la taille demandée', () => {
    const tailles = NIVEAU.zones.map((z) => (z.numero === 2 ? z.lignes : z.colonnes));
    expect(tailles).toEqual([50, 60, 130, 120, 24, 10]);
  });
  it('40 grains, et un point de passage à l’entrée des zones 3, 4 et 5', () => {
    expect(NIVEAU.objets.filter((o) => o.type === 'grain')).toHaveLength(40);
    const passages = NIVEAU.objets.filter((o) => o.type === 'passage');
    expect(passages.map((o) => o.zone)).toEqual([3, 4, 5]);
    for (const o of passages) expect(o.col - zone(o.zone).col).toBeLessThan(4);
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

const calme = { ...copierReglages(), pertePieds: 0, perteCorps: 0, chrono: { duree: 1e9, alerte: 0 } };

/** Le niveau sans ennemis ni dissolution, à taille fixe. */
function decorCalme(taille: number, bouchonsCasses: boolean): Partie {
  const p = creerPartie(NIVEAU, calme, taille);
  Object.assign(p, { lancee: true, rats: [], lingettes: [], sources: [], raoul: undefined });
  if (bouchonsCasses) remplacerTuiles(p.monde, TUILES.BOUCHON, TUILES.VIDE);
  return p;
}

const cle = (p: Partie): string => `${Math.round(p.kaka.x / 6)},${Math.round(p.kaka.y / 4)}`;
const sortie = (zone(5).col + 1) * TUILE;

/** Tout ce que Kaka a touché au moins une fois, toutes tailles confondues. */
const touches = new Set<number>();

function explorer(departs: Partie[]): { places: Map<string, Partie>; impasses: string[] } {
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
      for (const i of p.faits) touches.add(i);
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
      const taille = TAILLES[categorie];
      const depart = decorCalme(taille, false);
      const seul = explorer([depart]);
      expect(seul.impasses).toEqual([]);
      expect(seul.places.size).toBeGreaterThan(300);
      const herites = heritage.map((p) => {
        const q = { ...decorCalme(taille, true), kaka: { ...p.kaka, taille } };
        return q;
      });
      if (herites.length > 0) expect(explorer(herites).impasses).toEqual([]);
      heritage = [...seul.places.values()];
      expect(categorieDe(taille, R)).toBe<Categorie>(categorie);
    });
  }
  it('les 40 grains sont tous à la portée d’au moins une taille', () => {
    const rates = NIVEAU.objets.filter((o, i) => o.type === 'grain' && !touches.has(i));
    expect(rates.map((o) => `zone ${o.zone}, colonne ${o.col - zone(o.zone).col}, rangée ${o.lig - zone(o.zone).lig}`)).toEqual([]);
  });
});
