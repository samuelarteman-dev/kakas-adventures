// Festival, version 2, preuve 5 : la chasse et sa vague. On l'évite toujours, aux trois tailles, et elle nettoie tout.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { PAS, TUILE, VUE_LARGEUR } from '../src/reglages';
import { boiteVague, houleEn, placeDeLaVague } from '../src/regles/chasse';
import { avancerPartie, commencerZone, copierPartie, creerPartie, dansLaVague, lancerLaChasse, surfaceEn, type Evenement, type Partie } from '../src/regles/partie';
import { DROITE, RIEN, TAILLES } from './outils';
import { MONDES } from './joueurs-festival';
import { RF, zoneF } from './robot-festival';

const GAUCHE = { ...RIEN, gauche: true };
/** Kaka au milieu du couloir, personne au-dessus, et la chasse est tirée. */
function clonk(taille: number, vers: 1 | -1 = 1): Partie {
  const p = creerPartie(MONDES.f, RF, taille, 1);
  Object.assign(p, { lancee: true });
  p.fesses!.suivante = Infinity;
  p.kaka.x = 100 * TUILE;
  for (let i = 0; i < 30; i++) avancerPartie(p, vers > 0 ? DROITE : GAUCHE, RF);
  for (let i = 0; i < 30; i++) avancerPartie(p, RIEN, RF);
  expect(lancerLaChasse(p)).toEqual(['chasse']);
  return p;
}
const jusquaLaVague = (p: Partie): number => {
  const debut = p.temps;
  while (!p.fesses!.vague) avancerPartie(p, RIEN, RF);
  return p.temps - debut;
};

describe('La chasse d’eau', () => {
  it('clonk, 1,4 s de gargouillis, puis une vague de 16 × 48 px à 190 px/s, qui arrive de derrière Kaka', () => {
    for (const vers of [1, -1] as const) {
      const p = clonk(100, vers);
      expect(jusquaLaVague(p)).toBeCloseTo(1.4, 1);
      const v = p.fesses!.vague!;
      expect(v.sens).toBe(vers);
      const b = boiteVague(v, p.temps, RF);
      expect([b.droite - b.gauche, b.bas - b.haut, b.bas]).toEqual([48, 16, 10 * TUILE]);
      expect(Math.abs(placeDeLaVague(v, p.temps + 1, RF) - placeDeLaVague(v, p.temps, RF))).toBeCloseTo(190, 6);
      // Elle part juste hors de l'écran.
      expect(Math.abs(Math.abs(placeDeLaVague(v, p.temps, RF) - p.fesses!.milieu) - VUE_LARGEUR / 2)).toBeLessThan(30);
    }
  });
  it.each(Object.entries(TAILLES))('%s : un saut au bon moment l’évite, sans bouger, avec une vraie marge ; en allant vers elle, jamais moins', (_, taille) => {
    const p = clonk(taille);
    jusquaLaVague(p);
    /** Il appuie quand la vague est à cette distance de lui. */
    const essayer = (distance: number, avec = RIEN): boolean => {
      const q = copierPartie(p);
      const v = q.fesses!.vague!;
      let touche = false;
      let parti = false;
      for (let i = 0; i < 240 && q.fesses!.vague; i++) {
        const ecart = (q.kaka.x - placeDeLaVague(v, q.temps, RF)) * v.sens;
        parti ||= ecart <= distance;
        avancerPartie(q, parti ? { ...avec, saut: q.kaka.vy < 0 || (q.kaka.auSol && ecart > 0) } : RIEN, RF);
        touche ||= dansLaVague(q, RF);
      }
      return !touche;
    };
    const marge = (avec = RIEN): number => Array.from({ length: 120 }, (_, d) => d).filter((d) => essayer(d, avec)).length;
    // En temps : cette marge, divisée par la vitesse de la vague.
    expect(marge() / RF.chasse.vitesse).toBeGreaterThanOrEqual(0.12);
    expect(marge(GAUCHE)).toBeGreaterThanOrEqual(marge());
  });
  it('sinon, elle le ronge comme « Corps sous l’eau » et le pousse vers l’avant à 60 px/s', () => {
    const p = clonk(100);
    jusquaLaVague(p);
    while (!dansLaVague(p, RF)) avancerPartie(p, RIEN, RF);
    const [x, taille, t] = [p.kaka.x, p.kaka.taille, p.temps];
    for (let i = 0; i < 12; i++) avancerPartie(p, RIEN, RF);
    expect((p.kaka.x - x) / (p.temps - t)).toBeGreaterThan(40);
    expect((p.kaka.x - x) / (p.temps - t)).toBeLessThanOrEqual(61);
    expect((taille - p.kaka.taille) / (p.temps - t)).toBeCloseTo(RF.perteCorps, 0);
  });
  it('perché sur une marche en caca, il est au sec, et la marche tient jusqu’à ce que la vague soit passée', () => {
    for (const taille of Object.values(TAILLES)) {
      const p = clonk(taille);
      const sol = p.kaka.y;
      p.projectiles = [{ sorte: 'caca', de: 0, x: p.kaka.x, haut: sol - 104, sol, depart: p.temps - 1 }];
      Object.assign(p.kaka, { y: sol - 24 });
      let mouille = false;
      for (let i = 0; i < 60 * 6 && (i < 90 || p.fesses!.vague || p.fesses!.chasse); i++) {
        avancerPartie(p, RIEN, RF);
        mouille ||= dansLaVague(p, RF);
      }
      expect([mouille, p.kaka.taille, p.projectiles.length, p.kaka.y]).toEqual([false, taille, 0, sol]);
    }
  });
  it('elle emporte les flaques, les marches et les emballages du sol', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 5, 100, 1);
    p.lancee = true;
    p.fesses!.suivante = Infinity;
    const glace = FESTIVAL_MONDE.objets.filter((o) => o.type === 'emballage');
    const sol = (zoneF(5).lig + 10) * TUILE;
    const [x] = [glace[3]!.x];
    Object.assign(p.kaka, { x: glace[0]!.x - 60, y: sol });
    avancerPartie(p, DROITE, RF);
    p.projectiles = [
      { sorte: 'caca', de: 0, x: x - 40, haut: sol - 104, sol, depart: p.temps - 1 },
      { sorte: 'pipi', de: 0, x: x + 10, haut: sol - 104, sol, depart: p.temps - 2 },
    ];
    lancerLaChasse(p);
    for (let i = 0; i < 60 * 5; i++) {
      Object.assign(p.kaka, { x: glace[0]!.x - 60, y: sol - 70, vy: 0 });
      avancerPartie(p, RIEN, RF);
    }
    expect(p.projectiles).toEqual([]);
    // Il marche au milieu de la patinoire : plus rien ne glisse. Après une mort, tout est de nouveau là.
    expect(p.fesses!.laves.size).toBeGreaterThanOrEqual(5);
    Object.assign(p.kaka, { x: glace[2]!.x, y: sol });
    p.fesses!.vague = undefined;
    expect(avancerPartie(p, RIEN, RF)).not.toContain('emballage');
    p.kaka.taille = 0;
    for (let i = 0; i < 90; i++) avancerPartie(p, RIEN, RF);
    expect(p.fesses!.laves.size).toBe(0);
  });
  it('un grand vide l’avale : au fond du planeur, on est tranquille', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 5, 100, 1);
    p.lancee = true;
    p.fesses!.suivante = Infinity;
    const vide = (zoneF(5).col + 56) * TUILE;
    Object.assign(p.kaka, { x: vide - 40, y: 10 * TUILE });
    avancerPartie(p, DROITE, RF);
    lancerLaChasse(p);
    let loin = 0;
    for (let i = 0; i < 60 * 5; i++) {
      Object.assign(p.kaka, { x: vide + 40, y: 12 * TUILE, vy: 0, taille: 100 });
      avancerPartie(p, RIEN, RF);
      if (p.fesses!.vague) loin = Math.max(loin, placeDeLaVague(p.fesses!.vague, p.temps, RF));
    }
    expect(loin).toBeGreaterThan(vide - 60);
    expect(loin).toBeLessThan(vide + 5 * TUILE);
  });
  it('dans le mur, pas de vague : le liquide monte de 32 px d’un coup, puis redescend', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 3, 100, 1);
    p.lancee = true;
    p.fesses!.suivante = Infinity;
    const vus: Evenement[] = [];
    avancerPartie(p, DROITE, RF);
    const tenir = (): void => {
      Object.assign(p.kaka, { taille: 100, y: (zoneF(3).lig + 40) * TUILE, vy: 0 });
      vus.push(...avancerPartie(p, RIEN, RF));
    };
    tenir();
    lancerLaChasse(p);
    while (p.fesses!.houle === undefined) tenir();
    const avant = surfaceEn(p, RF)!;
    const t = p.temps;
    let haut = Infinity;
    while (p.fesses!.houle !== undefined) (tenir(), (haut = Math.min(haut, surfaceEn(p, RF)!)));
    expect(avant - haut).toBeGreaterThanOrEqual(32);
    expect(avant - haut).toBeLessThan(32 + RF.montee.vitesse * (p.temps - t) + 1);
    expect(avant - surfaceEn(p, RF)!).toBeLessThan(RF.montee.vitesse * (p.temps - t) + 1);
    expect([houleEn(-1, RF), houleEn(0.7, RF), houleEn(9, RF)]).toEqual([0, 32, 0]);
    expect(p.fesses!.vague).toBeUndefined();
    expect(vus).toContain('vague');
    expect(PAS).toBeCloseTo(1 / 60);
  });
});
