// Niveau 3 : le plan, la place des objets, le mur et les quatre passages. Preuves 8 et 11.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { CATEGORIES, TUILE } from '../src/reglages';
import { boiteKaka, seTouchent } from '../src/regles/ennemis';
import type { Commandes } from '../src/regles/kaka';
import { tuileEn, TUILES, type Objet } from '../src/regles/monde';
import { boiteMouche, placeDeLaMouche } from '../src/regles/mouches';
import { avancerPartie, commencerZone, creerPartie, type Partie } from '../src/regles/partie';
import { DROITE, RIEN, TAILLES } from './outils';
import { chercher } from './robot';
import { MARCHES, RF, zoneF } from './robot-festival';

const objets = (...types: Objet['type'][]): Objet[] => FESTIVAL_MONDE.objets.filter((o) => types.includes(o.type)).sort((a, b) => a.x - b.x);
const place = (o: Objet): number => o.col - zoneF(o.zone).col;
/** Posé au sol, dans cette colonne. */
function partir(taille: number, zone: number, col: number, lig: number, graine = 1): Partie {
  const p = creerPartie(FESTIVAL_MONDE, RF, taille, graine);
  Object.assign(p.kaka, { x: (zoneF(zone).col + col + 0.5) * TUILE, y: (zoneF(zone).lig + lig) * TUILE });
  p.lancee = true;
  return p;
}
/** Personne au-dessus, rien qui tombe : on regarde le terrain. */
const calme = (p: Partie): Partie => {
  p.fesses!.suivante = Infinity;
  return Object.assign(p, { projectiles: [] });
};
const droite = { reglages: RF, progres: (p: Partie): number => p.kaka.x };

describe('Zones et objets', () => {
  it('sept zones, avec les rôles et les longueurs demandés', () => {
    const z = FESTIVAL_MONDE.zones;
    expect(z.map((a) => a.role)).toEqual(['course', 'course', 'montee', 'antre', 'course', 'antre', 'arrivee']);
    expect([z[0]!.colonnes, z[1]!.colonnes, z[3]!.colonnes, z[4]!.colonnes, z[5]!.colonnes, z[6]!.colonnes]).toEqual([42, 141, 24, 135, 24, 10]);
    expect((MARCHES[0]!.haut - MARCHES.at(-1)!.haut) / TUILE).toBe(45);
  });
  it('52 grains, 2 trognons, 2 graines de vie, 3 points de passage : au pied du mur et devant chaque boss', () => {
    expect(['grain', 'trognon', 'graineVie', 'passage'].map((t) => objets(t as Objet['type']).length)).toEqual([52, 2, 2, 3]);
    expect(objets('passage').map((o) => [o.zone, place(o)])).toEqual([[3, 2], [4, 2], [6, 2]]);
  });
  // Le mur se parcourt de bas en haut : il compte pour sa hauteur, pas pour sa largeur.
  const longueurs = FESTIVAL_MONDE.zones.map((z) => (z.role === 'montee' ? 45 : z.colonnes));
  const total = longueurs.reduce((a, b) => a + b);
  const part = (o: Objet): number => (100 * (longueurs.slice(0, o.zone - 1).reduce((a, b) => a + b, 0) + place(o) + 0.5)) / total;
  const tresors = objets('graineVie', 'trognon');
  it(`les trésors à ${tresors.map((o) => part(o).toFixed(1)).join(', ')} % du parcours`, () => {
    expect(tresors.map((o) => o.type)).toEqual(['graineVie', 'trognon', 'graineVie', 'trognon']);
    [10, 30, 40].forEach((voulu, i) => expect(Math.abs(part(tresors[i]!) - voulu)).toBeLessThanOrEqual(3));
    // Le dernier trognon est juste avant Colombin, et avant son point de passage.
    expect(tresors[3]!.zone).toBe(5);
    expect(objets('passage')[2]!.col - tresors[3]!.col).toBeLessThan(10);
  });
  it('la carte dit où les fesses viennent : seules en zones 1 et 2, à deux en zone 5, jamais au calme', () => {
    expect(objets('fesses', 'cohue', 'calme').map((o) => [o.zone, place(o), o.type])).toEqual([
      [1, 16, 'fesses'], [2, 105, 'calme'], [2, 129, 'fesses'], [2, 135, 'calme'],
      [5, 3, 'cohue'], [5, 51, 'calme'], [5, 80, 'cohue'], [5, 121, 'calme'],
    ]);
    // Aucun ancien trou fixe : le plafond est ouvert partout où elles viennent.
    for (const zone of [1, 2, 5]) for (let c = 1; c < zoneF(zone).colonnes - 1; c++) {
      const t = tuileEn(FESTIVAL_MONDE, zoneF(zone).col + c, zoneF(zone).lig);
      expect(t === TUILES.VIDE || t === TUILES.GRILLE, `zone ${zone}, colonne ${c}`).toBe(true);
    }
  });
});

describe('Construction', () => {
  const sol = (zone: number, col: number): number => {
    // On part du fond : sous un bloc de scène, c'est le tunnel qui compte.
    let l = 11;
    while (tuileEn(FESTIVAL_MONDE, zoneF(zone).col + col, zoneF(zone).lig + l) === TUILES.MUR) l--;
    while (tuileEn(FESTIVAL_MONDE, zoneF(zone).col + col, zoneF(zone).lig + l) !== TUILES.MUR) l++;
    return l;
  };
  it('jamais une marche de plus de 2 tuiles, jamais une fosse de plus de 2 tuiles de large', () => {
    for (const zone of [1, 2, 5]) {
      const { colonnes } = zoneF(zone);
      const hauteurs = Array.from({ length: colonnes - 1 }, (_, c) => sol(zone, c));
      hauteurs.slice(1).forEach((h, i) => expect(hauteurs[i]! - h, `zone ${zone}, colonne ${i + 1}`).toBeLessThanOrEqual(2));
      let fosse = 0;
      for (let c = 0; c < colonnes; c++) {
        fosse = tuileEn(FESTIVAL_MONDE, zoneF(zone).col + c, zoneF(zone).lig + 10) === TUILES.EAU ? fosse + 1 : 0;
        expect(fosse).toBeLessThanOrEqual(2);
      }
    }
    MARCHES.slice(1).forEach((m, i) => {
      const avant = MARCHES[i]!;
      expect((avant.haut - m.haut) / TUILE).toBeLessThanOrEqual(2);
      expect(Math.max(m.gauche - avant.droite, avant.gauche - m.droite)).toBeLessThanOrEqual(2 * TUILE);
    });
  });
  it('un endroit calme de 6 tuiles après chaque passage difficile : personne n’arrive au-dessus, ni mouche, ni flaque', { timeout: 20000 }, () => {
    const genants = objets('mouche', 'emballage');
    for (const [zone, debut] of [[2, 105], [2, 123], [2, 135], [5, 74], [5, 121], [5, 127]] as const) {
      const [a, b] = [zoneF(zone).col + debut, zoneF(zone).col + debut + 5];
      expect(genants.filter((o) => o.zone === zone && o.col >= a - 1 && o.col <= b + 1).map(place), `zone ${zone}, colonne ${debut}`).toEqual([]);
      for (let c = a; c <= b; c++) expect(tuileEn(FESTIVAL_MONDE, c, zoneF(zone).lig + 10), `zone ${zone}, colonne ${debut}`).toBe(TUILES.MUR);
      for (const col of [debut, debut + 5]) {
        const p = partir(100, zone, col, 9);
        for (let i = 0; i < 60 * 8; i++) {
          avancerPartie(p, RIEN, RF);
          expect(p.fesses!.paires, `zone ${zone}, colonne ${col}`).toEqual([]);
        }
      }
    }
  });
  it('chaque danger se montre une première fois sans risque : la première mouche vole au-dessus de qui marche', () => {
    const [premiere] = creerPartie(FESTIVAL_MONDE, RF).mouches.slice().sort((a, b) => a.x - b.x);
    const p = partir(100, 1, 0, 10);
    for (let t = 0; t < 12; t += 0.1) {
      const lieu = placeDeLaMouche(premiere!, t, RF);
      const dessous = boiteKaka({ ...p.kaka, x: lieu.x }, RF);
      expect(seTouchent(dessous, boiteMouche(lieu, RF))).toBe(false);
    }
  });
});

describe('Les quatre passages', () => {
  const [graine1, graine2] = objets('graineVie') as [Objet, Objet];
  it('l’escalier fourni : Gros ne touche la graine que debout sur le caca, et la marche lui en laisse le temps', { timeout: 30000 }, () => {
    const but = (p: Partie): boolean => p.vies > 3;
    const seul = calme(partir(100, 2, 4, 10));
    Object.assign(seul, { mouches: [] });
    expect(chercher(seul, but, { reglages: RF, dureeMax: 6, progres: (p) => -Math.hypot(p.kaka.x - graine1.x, p.kaka.y - graine1.y) })).toBeUndefined();
    for (const graine of [1, 2, 3, 4, 5]) {
      const p = partir(100, 2, 4, 10, graine);
      const trajet = chercher(p, but, { reglages: RF, dureeMax: 25, progres: (q) => -Math.hypot(q.kaka.x - graine1.x, q.kaka.y - graine1.y), refuser: (_, e) => e.includes('choc') });
      expect(trajet, `graine ${graine}`).toBeDefined();
      expect(trajet!.partie.projectiles.some((q) => q.sorte === 'caca' && q.depart < trajet!.partie.temps && Math.abs(q.x - graine1.x) < 40)).toBe(true);
    }
    expect(objets('regulier').map((o) => o.x)).toEqual([graine1.x]);
  });
  it('les danseuses : trois mouches en décalé, et on rebondit de l’une à l’autre, aux trois tailles', { timeout: 30000 }, () => {
    const depart = calme(partir(100, 2, 107, 10));
    const trio = depart.mouches.filter((m) => m.x > (zoneF(2).col + 111) * TUILE && m.x < (zoneF(2).col + 123) * TUILE);
    expect(trio).toHaveLength(3);
    expect(new Set(trio.map((m) => m.decalage)).size).toBe(3);
    const sol = (zoneF(2).lig + 10) * TUILE;
    // Tout est dans le tempo : on essaie plusieurs instants de départ.
    const danser = (taille: number, attente: number): boolean => {
      const p = calme(partir(taille, 2, 109, 10));
      for (let i = 0; i < attente * 60; i++) avancerPartie(p, RIEN, RF);
      const vivantes = p.mouches.length;
      return chercher(p, (q) => vivantes - q.mouches.length === 3, {
        reglages: RF, dureeMax: 6, largeur: 48, progres: (q) => q.kaka.x + 200 * (vivantes - q.mouches.length),
        // Une fois la première écrasée, plus un pied par terre.
        refuser: (q, e) => e.includes('choc') || (q.mouches.length < vivantes && q.kaka.y >= sol),
      }) !== undefined;
    };
    for (const taille of Object.values(TAILLES)) expect([0, 0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8].some((t) => danser(taille, t)), `${taille}`).toBe(true);
  });
  it('le planeur : avec le nuage, Gros et Moyen passent par le haut, plus vite que par le fond ; sans lui, seul le fond reste', { timeout: 40000 }, () => {
    const [bord, fin] = [(zoneF(5).col + 56) * TUILE, (zoneF(5).col + 75) * TUILE];
    const passer = (taille: number, nuage: boolean, haut: boolean): number | undefined => {
      const p = calme(commencerZone(FESTIVAL_MONDE, RF, 5, taille));
      Object.assign(p.kaka, { x: (zoneF(5).col + 51) * TUILE, y: 10 * TUILE });
      // Écraser la mouche de la fosse donne un nuage de rechange : une astuce permise, mais pas ce qu'on mesure ici.
      if (!nuage) Object.assign(p, { nuages: [], mouches: [] });
      const debut = p.temps;
      const trajet = chercher(p, (q) => q.kaka.x > fin && q.kaka.auSol, {
        ...droite, dureeMax: 14, largeur: 64, prixTaille: 2,
        refuser: (q) => q.kaka.x > bord + 8 && q.kaka.x < fin - 24 && (haut ? q.kaka.y > 10 * TUILE : q.kaka.auSol && q.kaka.y < 7 * TUILE),
      });
      return trajet && trajet.partie.temps - debut;
    };
    for (const taille of [TAILLES.gros, TAILLES.moyen]) {
      const [haut, bas] = [passer(taille, true, true), passer(taille, false, false)];
      expect(haut, `${taille}, par le haut`).toBeDefined();
      expect(bas, `${taille}, par le bas`).toBeDefined();
      // Un robot parfait gagne peu. Un joueur, lui, patauge à contre-courant dans la chicane.
      expect(haut!).toBeLessThan(bas! - (taille === 100 ? 0.25 : 0));
      expect(passer(taille, false, true), `${taille}, sans nuage`).toBeUndefined();
    }
    expect(passer(TAILLES.petit, false, false)).toBeDefined();
    // Les grains sont en haut.
    const grains = objets('grain').filter((o) => o.x > bord && o.x < fin);
    expect(grains.length).toBeGreaterThanOrEqual(6);
    for (const g of grains) expect(g.lig).toBeLessThanOrEqual(5);
  });
  it('en planant, on saute à 75, 104 et 133 px de haut', () => {
    const sommet = (taille: number): number => {
      const p = calme(partir(taille, 5, 2, 10));
      const depart = p.kaka.y;
      p.planer = 3;
      let haut = depart;
      for (let i = 0; i < 90; i++) (avancerPartie(p, { ...RIEN, saut: true }, RF), (haut = Math.min(haut, p.kaka.y)));
      return depart - haut;
    };
    expect(Math.abs(sommet(100) - 75)).toBeLessThan(2.5);
    expect(Math.abs(sommet(66) - 104)).toBeLessThan(2.5);
    // Petit touche presque le plafond, à 128 px : on calcule sa hauteur.
    expect(RF.categories.petit.vitesseSaut ** 2 / (2 * RF.graviteMontee * RF.nuage.gravite)).toBeCloseTo(136, 0);
  });
  it('la patinoire : des emballages par terre, en pleine cohue, et Kaka met plus de 20 px à s’arrêter', () => {
    const glace = objets('emballage');
    expect(glace.length).toBeGreaterThan(4);
    expect(objets('fesses', 'cohue', 'calme').filter((o) => o.x < glace[0]!.x).at(-1)!.type).toBe('cohue');
    const p = calme(partir(100, 5, place(glace[0]!) - 3, 10));
    const c: Commandes = DROITE;
    while (p.kaka.x < glace[2]!.x) avancerPartie(p, c, RF);
    const x = p.kaka.x;
    for (let i = 0; i < 90; i++) avancerPartie(p, RIEN, RF);
    expect(p.kaka.x - x).toBeGreaterThan(20);
    expect(p.kaka.taille).toBe(100);
  });
  it('la graine de vie 2 : dans un creux, sous les fesses, et les trois tailles en ressortent', { timeout: 30000 }, () => {
    expect(objets('fesses').some((o) => o.zone === 2 && o.col <= graine2.col && o.col > graine2.col - 4)).toBe(true);
    for (const categorie of CATEGORIES) {
      const p = calme(partir(TAILLES[categorie], 2, 129, 10));
      const dedans = chercher(p, (q) => q.vies > 3, { ...droite, dureeMax: 6 });
      expect(dedans, categorie).toBeDefined();
      expect(chercher(dedans!.partie, (q) => q.kaka.x > (zoneF(2).col + 136) * TUILE && q.kaka.auSol, { ...droite, dureeMax: 6 }), categorie).toBeDefined();
    }
  });
});
