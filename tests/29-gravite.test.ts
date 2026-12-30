// Niveau 2, preuves 5 et 9 : les sauts lents, le conduit sans gravité, les bulles et les souffles.
import { describe, expect, it } from 'vitest';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { CATEGORIES, copierReglages, PAS, REGLAGES_ORIGINE, REGLAGES_STATION as RS, TUILE, type Categorie } from '../src/reglages';
import { avancerKaka, creerKaka, type Commandes, type Kaka } from '../src/regles/kaka';
import { lireNiveau, type Monde } from '../src/regles/monde';
import { avancerPartie, commencerZone, type Evenement, type Partie } from '../src/regles/partie';
import { centreBulle } from '../src/regles/station';
import { DROITE, DROITE_SAUT, RIEN, SAUT, TAILLES } from './outils';

const plat: Monde = lireNiveau([`D${'.'.repeat(59)}`, ...Array<string>(19).fill('.'.repeat(60)), '#'.repeat(60)].join('\n'));
const pose = (categorie: Categorie): Kaka => creerKaka({ x: 5 * TUILE, y: 20 * TUILE }, TAILLES[categorie]);

describe('Les sauts de la station', () => {
  const voulus = { gros: [66, 122, 1.2], moyen: [92, 171, 1.5], petit: [118, 227, 1.75] } as const;
  for (const categorie of CATEGORIES) {
    const kaka = pose(categorie);
    for (let i = 0; i < 90; i++) avancerKaka(kaka, plat, DROITE, RS);
    const depart = { ...kaka };
    let haut = kaka.y;
    let pas = 0;
    do {
      avancerKaka(kaka, plat, DROITE_SAUT, RS);
      haut = Math.min(haut, kaka.y);
      pas++;
    } while (!kaka.auSol);
    const mesures = [depart.y - haut, kaka.x - depart.x, pas * PAS] as const;
    it(`${categorie} : ${mesures[0].toFixed(1)} px de haut, ${mesures[1].toFixed(1)} px de long, ${mesures[2].toFixed(2)} s en l'air`, () => {
      const [hauteur, longueur, duree] = voulus[categorie];
      expect(Math.abs(mesures[0] - hauteur)).toBeLessThanOrEqual(2);
      expect(Math.abs(mesures[1] - longueur)).toBeLessThanOrEqual(2);
      expect(Math.abs(mesures[2] - duree)).toBeLessThanOrEqual(0.05);
    });
  }
  it('vitesse au sol, zones de collision et confort du saut sont ceux des égouts', () => {
    for (const c of CATEGORIES) expect({ ...RS.categories[c], vitesseSaut: 0 }).toEqual({ ...REGLAGES_ORIGINE.categories[c], vitesseSaut: 0 });
    for (const cle of ['memoireSaut', 'tempsElan', 'tempsArret', 'tempsDemiTour'] as const) expect(RS[cle]).toBe(REGLAGES_ORIGINE[cle]);
  });
  it('régler la station ne touche pas aux égouts', () => {
    const copie = copierReglages(RS);
    copie.categories.gros.vitesseSaut = 1;
    copie.conduit.cout = 9;
    expect([REGLAGES_ORIGINE.categories.gros.vitesseSaut, REGLAGES_ORIGINE.graviteMontee, REGLAGES_ORIGINE.conduit.cout, RS.conduit.cout]).toEqual([276, 900, 1, 1]);
  });
});

/** Kaka au milieu du conduit, sans rien autour. */
function flotter(taille: number): Partie {
  const p = commencerZone(STATION_MONDE, RS, 2, taille);
  const z = STATION_MONDE.zones[1]!;
  Object.assign(p.kaka, { x: (z.col + 40) * TUILE, y: (z.lig + 7) * TUILE, auSol: false });
  p.lancee = true;
  return p;
}
const jouer = (p: Partie, c: Commandes, pas: number): Evenement[] => Array.from({ length: pas }, () => avancerPartie(p, c, RS)).flat();

describe('Le conduit sans gravité', () => {
  it('une poussée, même en l’air, donne 90 px/s vers le haut et coûte 1 point', () => {
    const p = flotter(100);
    expect(jouer(p, SAUT, 1)).toContain('poussee');
    expect(p.kaka.taille).toBe(99);
    expect(p.kaka.vy).toBeCloseTo(-90 + 110 * PAS, 5);
    // Un appui tenu ne compte qu'une fois.
    expect(jouer(p, SAUT, 20)).not.toContain('poussee');
    expect(p.kaka.taille).toBe(99);
  });
  it('la chute ne dépasse jamais 70 px/s', () => {
    const p = flotter(100);
    let max = 0;
    for (let i = 0; i < 80; i++) (jouer(p, RIEN, 1), (max = Math.max(max, p.kaka.vy)));
    expect(max).toBeCloseTo(70, 5);
  });
  it('à 1 point de taille, la poussée est gratuite et ne tue pas', () => {
    for (const taille of [1, 1.4, 2]) {
      const p = flotter(taille);
      for (let i = 0; i < 40; i++) (jouer(p, SAUT, 2), jouer(p, RIEN, 6));
      expect(p.etat).toBe('jeu');
      expect(p.kaka.taille).toBe(1);
      expect(p.vies).toBe(3);
    }
  });
  it('0,5 seconde pour prendre sa vitesse, 0,6 seconde pour s’arrêter', () => {
    const p = flotter(100);
    p.kaka.y -= 40;
    const vitesse = RS.categories.gros.vitesse;
    jouer(p, DROITE, 24);
    expect(p.kaka.vx).toBeLessThan(vitesse);
    jouer(p, DROITE, 6);
    expect(p.kaka.vx).toBeCloseTo(vitesse, 0);
    const q = flotter(100);
    q.kaka.y -= 40;
    q.kaka.vx = vitesse;
    jouer(q, RIEN, 30);
    expect(q.kaka.vx).toBeGreaterThan(0);
    jouer(q, RIEN, 6);
    expect(q.kaka.vx).toBeCloseTo(0, 0);
  });
  it('monter de 5 tuiles demande 3 à 5 poussées, rester à la même hauteur moins d’une par seconde', () => {
    // Le geste d'un joueur : repousser quand l'élan s'épuise, juste avant de redescendre.
    const p = flotter(100);
    p.kaka.y = 11 * TUILE;
    let poussees = 0;
    const depart = p.kaka.y;
    for (let i = 0; i < 600 && p.kaka.y > depart - 5 * TUILE; i++) poussees += jouer(p, p.kaka.vy >= -40 && !p.kaka.sautTenu ? SAUT : RIEN, 1).filter((e) => e === 'poussee').length;
    expect(poussees).toBeGreaterThanOrEqual(3);
    expect(poussees).toBeLessThanOrEqual(5);
    const q = flotter(100);
    q.kaka.y = 8 * TUILE;
    let tenues = 0;
    for (let i = 0; i < 600; i++) tenues += jouer(q, q.kaka.y >= 8 * TUILE && q.kaka.vy > 0 && !q.kaka.sautTenu ? SAUT : RIEN, 1).filter((e) => e === 'poussee').length;
    expect(tenues).toBeLessThan(10);
  });
});

describe('Bulles d’eau et souffles', () => {
  const bulle = STATION_MONDE.objets.filter((o) => o.type === 'bulle' && o.zone === 3)[1]!;
  function dansLaBulle(): Partie {
    const p = commencerZone(STATION_MONDE, RS, 3, 80);
    Object.assign(p, { lancee: true, rats: [], lingettes: [] });
    const c = centreBulle(bulle, p.temps, RS);
    Object.assign(p.kaka, { x: c.x, y: c.y + 10, auSol: false });
    return p;
  }
  it('elle monte puis descend de 24 px en 4 secondes', () => {
    const y = Array.from({ length: 241 }, (_, i) => centreBulle(bulle, i * PAS, RS).y);
    expect(Math.max(...y) - Math.min(...y)).toBeCloseTo(24, 1);
    expect(y[240]).toBeCloseTo(y[0]!, 5);
  });
  it('elle ronge comme « Corps sous l’eau », et Kaka y tombe à 60 px/s au plus', () => {
    const p = dansLaBulle();
    p.kaka.y -= 24;
    p.kaka.vy = 160;
    expect(jouer(p, RIEN, 6)).toContain('bulle');
    const taille = p.kaka.taille;
    const y = p.kaka.y;
    jouer(p, RIEN, 6);
    expect(taille - p.kaka.taille).toBeCloseTo(6 * PAS * RS.perteCorps, 5);
    expect(p.kaka.vy).toBeLessThanOrEqual(60);
    expect(p.kaka.y - y).toBeLessThan(6 * PAS * 100);
  });
  it('il peut y ressauter, aussi haut qu’au sol', () => {
    const p = dansLaBulle();
    jouer(p, RIEN, 4);
    expect(jouer(p, SAUT, 1)).toContain('saut');
    expect(p.kaka.vy).toBeLessThan(-200);
  });
  it('un souffle pousse de 60 px/s sur le côté, ou porte à 90 px/s, sans ronger', () => {
    const z = STATION_MONDE.zones[1]!;
    const cote = flotter(100);
    Object.assign(cote.kaka, { x: (z.col + 27) * TUILE, y: (z.lig + 11) * TUILE });
    const x = cote.kaka.x;
    jouer(cote, RIEN, 30);
    expect(cote.kaka.x - x).toBeCloseTo(30, 0);
    const haut = flotter(100);
    Object.assign(haut.kaka, { x: (z.col + 34.5) * TUILE, y: (z.lig + 12) * TUILE });
    jouer(haut, RIEN, 30);
    expect(haut.kaka.vy).toBeCloseTo(-90, 5);
    expect([cote.kaka.taille, haut.kaka.taille]).toEqual([100, 100]);
  });
});
