// Niveau 2 : le plan de la station, la place des objets, et les quatre passages demandés.
import { describe, expect, it } from 'vitest';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { CATEGORIES, PAS, TUILE } from '../src/reglages';
import { goutteDe, jetDe } from '../src/regles/ennemis';
import { tuileEn, TUILES, type Objet } from '../src/regles/monde';
import { avancerPartie, creerPartie, type Partie } from '../src/regles/partie';
import { RIEN, TAILLES } from './outils';
import { chercher, type OptionsRobot } from './robot';
import { distances, progresStation, progresVers, RS, zoneS } from './robot-station';

const objets = (type: Objet['type']): Objet[] => STATION_MONDE.objets.filter((o) => o.type === type).sort((a, b) => a.x - b.x);
const place = (o: Objet): number => o.col - zoneS(o.zone).col;

describe('Zones et objets', () => {
  it('six zones, aux longueurs demandées', () => {
    const [cabine, conduit, labo, serre, antre, cargo] = STATION_MONDE.zones;
    expect(STATION_MONDE.zones.map((z) => z.role)).toEqual(['course', 'conduit', 'course', 'course', 'antre', 'arrivee']);
    expect([cabine!.colonnes, conduit!.colonnes, antre!.colonnes, cargo!.colonnes]).toEqual([40, 70, 24, 10]);
    for (const z of [labo!, serre!]) expect(Math.abs(z.colonnes - 190)).toBeLessThanOrEqual(30);
  });
  it('52 grains, 2 trognons, 2 graines de vie, 5 points de passage', () => {
    expect(['grain', 'trognon', 'graineVie', 'passage'].map((t) => objets(t as Objet['type']).length)).toEqual([52, 2, 2, 5]);
  });
  it('les points de passage : à l’entrée des zones 3, 4 et 5, au milieu des zones 3 et 4', () => {
    const passages = objets('passage');
    expect(passages.map((o) => o.zone)).toEqual([3, 3, 4, 4, 5]);
    const parts = passages.map((o) => place(o) / zoneS(o.zone).colonnes);
    for (const i of [0, 2, 4]) expect(parts[i]).toBeLessThan(0.1);
    for (const i of [1, 3]) expect(Math.abs(parts[i]! - 0.5)).toBeLessThan(0.1);
  });
  const part = (o: Objet): number => (100 * (o.col + 0.5)) / STATION_MONDE.colonnes;
  const porte = (100 * zoneS(5).col) / STATION_MONDE.colonnes;
  const tresors = [...objets('graineVie'), ...objets('trognon')].sort((a, b) => a.x - b.x);
  it(`les trésors à ${tresors.map((o) => part(o).toFixed(1)).join(', ')} % du parcours, porte d'ODILE à ${porte.toFixed(1)} %`, () => {
    expect(tresors.map((o) => [o.type, o.zone])).toEqual([['graineVie', 2], ['trognon', 3], ['graineVie', 3], ['trognon', 4]]);
    [10, 30, 40, porte].forEach((voulu, i) => expect(Math.abs(part(tresors[i]!) - voulu)).toBeLessThanOrEqual(3));
    expect(tresors[3]!.x).toBeLessThan(objets('passage')[4]!.x);
  });
  it('la graine 2 est derrière un tuyau d’une tuile de haut', () => {
    const graine = objets('graineVie')[1]!;
    const tuyau = Array.from({ length: 6 }, (_, i) => graine.col - 9 + i);
    for (const col of tuyau) expect([8, 9, 10].map((lig) => tuileEn(STATION_MONDE, col, lig))).toEqual([TUILES.TUYAU, TUILES.VIDE, TUILES.MUR]);
  });
});

/** Le robot part de cette colonne du labo ou de la serre, posé au sol. */
function partir(taille: number, zone: number, col: number, lig: number): Partie {
  const p = creerPartie(STATION_MONDE, RS, taille);
  Object.assign(p.kaka, { x: (zoneS(zone).col + col + 0.5) * TUILE, y: lig * TUILE });
  p.lancee = true;
  return p;
}
const robot = { progres: progresStation, reglages: RS } satisfies OptionsRobot;
const colonne = (zone: number, col: number): number => (zoneS(zone).col + col) * TUILE;

describe('La graine du conduit', () => {
  const graine = objets('graineVie')[0]!;
  const vers = distances(STATION_MONDE, graine.col, graine.lig);
  for (const categorie of CATEGORIES) {
    it(`${categorie} l'atteint en 3 à 6 poussées`, () => {
      const p = creerPartie(STATION_MONDE, RS, TAILLES[categorie]);
      Object.assign(p.kaka, { x: (zoneS(2).col + 2) * TUILE, y: 10 * TUILE });
      const loin = (q: Partie): number => -TUILE * (vers[Math.max(0, Math.floor((q.kaka.y - 6) / TUILE)) * STATION_MONDE.colonnes + Math.floor(q.kaka.x / TUILE)] ?? 999) - Math.hypot(q.kaka.x - graine.x, q.kaka.y - graine.y) / 8;
      const trajet = chercher(p, (q) => q.vies > 3, { progres: loin, reglages: RS, prixTaille: 30, dureeMax: 30 });
      const poussees = Math.round(TAILLES[categorie] - trajet!.partie.kaka.taille);
      expect(poussees).toBeGreaterThanOrEqual(3);
      expect(poussees).toBeLessThanOrEqual(6);
    });
  }
});

describe('Les quatre passages', () => {
  const [, lustre1, , lustre3] = objets('bulle');
  it('le lustre : de bulle en bulle, sans toucher le fond', () => {
    const depart = lustre1!.col - zoneS(3).col - 6;
    const fond = 10 * TUILE;
    for (const categorie of CATEGORIES) {
      const p = partir(TAILLES[categorie], 3, depart, 6);
      const trajet = chercher(p, (q) => q.kaka.x > lustre3!.x + 5 * TUILE && q.kaka.auSol, { ...robot, dureeMax: 20, refuser: (q) => q.kaka.y > fond });
      expect(trajet, categorie).toBeDefined();
      expect(TAILLES[categorie] - trajet!.partie.kaka.taille).toBeGreaterThan(0);
    }
  });
  it('la chaîne : trois aspirobots sur trois étages, et rebondir de l’un à l’autre évite tout le bas', { timeout: 40000 }, () => {
    const robots = objets('rat').filter((o) => o.zone === 3).slice(-3);
    expect(new Set(robots.map((o) => o.lig)).size).toBe(3);
    const debut = robots[0]!.col - zoneS(3).col - 7;
    const fin = robots[2]!.x + 5 * TUILE;
    for (const categorie of CATEGORIES) {
      const p = partir(TAILLES[categorie], 3, debut, 10);
      const vivants = p.rats.filter((r) => r.vivant).length;
      const trajet = chercher(p, (q) => q.kaka.x > fin && q.kaka.auSol && q.rats.filter((r) => r.vivant).length === vivants - 3, {
        ...robot, dureeMax: 20, largeur: 96,
        progres: (q) => q.kaka.x - Math.max(0, q.kaka.y) / 2 + 300 * (vivants - q.rats.filter((r) => r.vivant).length),
        refuser: (q) => q.kaka.y > 10 * TUILE,
      });
      expect(trajet, categorie).toBeDefined();
    }
  });
  const jets = creerPartie(STATION_MONDE, RS).jets;
  const cheminee = jets.filter((j) => j.x > jets[0]!.x);
  it('la cheminée : le souffle porte Kaka jusqu’en haut sans un saut, et les jets la traversent à un rythme régulier', () => {
    for (const categorie of CATEGORIES) {
      const p = partir(TAILLES[categorie], 4, Math.floor((cheminee[0]!.x + cheminee[0]!.mur) / 2 / TUILE) - zoneS(4).col, 12);
      Object.assign(p, { jets: [] });
      for (let i = 0; i < 180 && p.kaka.y > 4 * TUILE; i++) avancerPartie(p, RIEN, RS);
      expect(p.kaka.y).toBeLessThanOrEqual(4 * TUILE);
    }
    expect(cheminee).toHaveLength(3);
    // Des deux côtés, et un seul jet nouveau à la fois, toujours espacés pareil.
    expect(new Set(cheminee.map((j) => Math.sign(j.mur - j.x))).size).toBe(2);
    const departs: number[] = [];
    for (let i = 1; i < 60 * 12; i++) for (const j of cheminee) if (jetDe(j, i * PAS, RS).numero !== jetDe(j, (i - 1) * PAS, RS).numero) departs.push(i * PAS);
    const ecarts = departs.slice(1).map((t, i) => t - departs[i]!);
    for (const e of ecarts) expect(e).toBeCloseTo(RS.goutte.periode / 3, 1);
  });
  it('un jet de côté traverse d’un mur à l’autre et fait le même choc qu’une goutte, une seule fois', () => {
    const p = partir(100, 4, 0, 10);
    const jet = p.jets[1]!;
    let chocs = 0;
    for (let i = 0; i < 60 * RS.goutte.periode; i++) {
      Object.assign(p.kaka, { x: (jet.x + jet.mur) / 2, y: jet.y + 10, vy: 0, vx: 0 });
      chocs += avancerPartie(p, RIEN, RS).filter((e) => e === 'choc').length;
    }
    expect(chocs).toBe(1);
    expect(p.kaka.taille).toBe(100 - RS.choc.perte);
  });

  const serre = (o: Objet): boolean => o.zone === 4;
  const sources = creerPartie(STATION_MONDE, RS).sources.filter((s) => s.x > objets('passage')[3]!.x);
  const [debut, fin] = [sources[0]!.x - 9 * TUILE, sources.at(-1)!.x + 6 * TUILE];
  it('la canopée : en haut on est exposé aux jets, en bas on est à l’abri', () => {
    expect(sources).toHaveLength(6);
    for (const s of sources) expect(s.sol).toBe(5 * TUILE);
    expect(goutteDe(sources[0]!, 0, RS)).toBeDefined();
    expect(objets('rat').some((o) => serre(o) && o.x > debut && o.x < fin && o.lig === 9)).toBe(true);
  });
  it('et la route du haut est plus rapide que celle du bas', () => {
    const duree = (haut: boolean): number => {
      const p = partir(100, 4, Math.floor(debut / TUILE) - zoneS(4).col, 10);
      const depart = p.temps;
      const trajet = chercher(p, (q) => q.kaka.x > fin && q.kaka.auSol, {
        ...robot, prixTaille: 2, dureeMax: 40, progres: (q) => q.kaka.x,
        refuser: (q) => q.kaka.x > debut + 9 * TUILE && q.kaka.x < fin - 7 * TUILE && (haut ? q.kaka.y > 7 * TUILE : q.kaka.y <= 5 * TUILE && q.kaka.auSol),
      });
      return trajet!.partie.temps - depart;
    };
    const [haut, bas] = [duree(true), duree(false)];
    expect(haut).toBeLessThan(bas - 0.5);
  });
});

describe('Chaque danger se montre une première fois sans risque', () => {
  it('la première bulle flotte au-dessus de la tête de Gros', () => {
    const bulle = objets('bulle')[0]!;
    expect(bulle.zone).toBe(1);
    const p = partir(100, 1, bulle.col - 6, 10);
    for (let i = 0; i < 60 * 8; i++) avancerPartie(p, { ...RIEN, droite: Math.floor(i / 60) % 2 === 0, gauche: Math.floor(i / 60) % 2 === 1 }, RS);
    expect(p.kaka.taille).toBe(100);
  });
  it('le premier aspirobot, le premier jet qui tombe et le premier jet de côté sont hors d’atteinte de qui marche', () => {
    const au = (o: { x: number }): number => Array.from({ length: 14 }, (_, l) => l).find((l) => l > 6 && tuileEn(STATION_MONDE, Math.floor(o.x / TUILE), l) === TUILES.MUR)! * TUILE;
    const vitrine = objets('rat')[0]!;
    expect(au(vitrine) - vitrine.y).toBeGreaterThan(2 * TUILE);
    const p = creerPartie(STATION_MONDE, RS);
    const premier = [...p.sources].sort((a, b) => a.x - b.x)[0]!;
    expect(au(premier) - premier.sol).toBeGreaterThan(2 * TUILE);
    const jet = p.jets[0]!;
    for (let x = Math.min(jet.x, jet.mur) + 8; x < Math.max(jet.x, jet.mur); x += TUILE) expect(au({ x }) - jet.y).toBeGreaterThan(3 * TUILE);
  });
});

describe('Marches de 3 tuiles et trous de 5 au maximum', () => {
  it('un Gros affaibli, qui saute 52 px de haut et 72 px de long, passe la cabine, le labo et la serre', { timeout: 60000 }, () => {
    const gros = { ...RS.categories.gros, vitesseSaut: 193.5, vitesse: 70 };
    const faible = { ...RS, categories: { ...RS.categories, gros } };
    const aller = (depart: Partie, but: number, progres = progresStation): Partie => {
      const trajet = chercher(depart, (q) => q.kaka.x >= but, { ...robot, progres, reglages: faible, dureeMax: 100, prixTaille: 40, refuser: (q) => q.kaka.taille < 67 });
      expect(trajet).toBeDefined();
      return trajet!.partie;
    };
    aller(partir(100, 1, 1, 10), colonne(2, 0.5));
    // Au labo, un arrêt sur le bloc d'après la cuve aux bulles : la porte d'ODILE est encore trop loin pour guider le robot.
    const bloc = progresVers(distances(STATION_MONDE, zoneS(3).col + 90, 3));
    aller(aller(partir(100, 3, 1, 10), colonne(3, 90), bloc), colonne(5, 1.4));
  });
});
