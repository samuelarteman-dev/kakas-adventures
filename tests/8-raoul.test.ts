// Preuve 5 : Raoul est vaincu au troisième saut sur la tête, jamais avant.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { CATEGORIES, PAS } from '../src/reglages';
import { avancerPartie, commencerZone, type Evenement, type Partie } from '../src/regles/partie';
import { PLACES_GOUTTES, teteSonnee, type Phase } from '../src/regles/raoul';
import { R, RIEN, TAILLES } from './outils';
import { tactiqueRaoul, zone } from './robot';

const GAUCHE = zone(5).col * 16;

/** Laisse passer le temps, Kaka à l'abri hors d'atteinte, jusqu'à cette phase. */
function attendrePhase(p: Partie, phase: Phase): void {
  for (let i = 0; i < 60 * 30 && p.raoul!.phase !== phase; i++) {
    Object.assign(p.kaka, { x: GAUCHE + 192, y: p.arene!.sommet, vx: 0, vy: 0, invincible: 1 });
    avancerPartie(p, RIEN, R);
  }
  expect(p.raoul!.phase).toBe(phase);
  p.kaka.invincible = 0;
}
/** Lâche Kaka juste au-dessus de ce point et le laisse tomber. */
function lacher(p: Partie, x: number, hauteur: number, pas = 20): Evenement[] {
  Object.assign(p.kaka, { x, y: p.arene!.sol - hauteur, vx: 0, vy: 0, auSol: false, tempsEnLair: 9, pousse: undefined });
  return Array.from({ length: pas }, () => avancerPartie(p, RIEN, R)).flat();
}
const surLaTete = (p: Partie): Evenement[] => {
  const tete = teteSonnee(p.raoul!, p.arene!, R)!;
  return lacher(p, (tete.gauche + tete.droite) / 2, 40);
};
const combat = (taille = 100): Partie => ({ ...commencerZone(NIVEAU, R, 5, taille), lancee: true });

describe('Trois sauts sur la tête', () => {
  for (const categorie of CATEGORIES) {
    it(`${categorie} : vaincu au troisième, pas avant`, () => {
      const p = combat(TAILLES[categorie]);
      for (const dents of [2, 1, 0]) {
        attendrePhase(p, 'sonne');
        const evenements = surLaTete(p);
        expect(evenements.filter((e) => e === 'dent')).toHaveLength(1);
        expect(p.raoul!.dents).toBe(dents);
        expect(evenements.includes('raoulVaincu')).toBe(dents === 0);
      }
    });
  }

  it("un saut pendant qu'il est invincible ne compte pas", () => {
    const p = combat();
    attendrePhase(p, 'sonne');
    surLaTete(p);
    const { dents, x } = p.raoul!;
    let essais = 0;
    while (p.raoul!.phase === 'releve') {
      for (const ou of [x + 20, x + 48, x + 76]) lacher(p, ou, 40, 12);
      essais++;
    }
    expect(essais).toBeGreaterThan(1);
    expect(p.raoul!.dents).toBe(dents);
  });

  it('debout ou en pleine charge, lui sauter dessus blesse Kaka et ne prend aucune dent', () => {
    for (const phase of ['avertissement', 'charge'] as const) {
      const p = combat();
      attendrePhase(p, phase);
      const evenements = lacher(p, p.raoul!.x + 48, 80, 15);
      expect(evenements).toContain('choc');
      expect(p.kaka.taille).toBe(75);
      expect(p.raoul!.dents).toBe(3);
    }
  });

  it('sonné, son corps se traverse sans dommage', () => {
    const p = combat();
    attendrePhase(p, 'sonne');
    const evenements = lacher(p, p.raoul!.x + 48, 10, 60);
    expect(evenements).not.toContain('choc');
    expect(p.raoul!.dents).toBe(3);
  });

  it('raté : il recommence sans perdre de dent', () => {
    const p = combat();
    attendrePhase(p, 'sonne');
    attendrePhase(p, 'charge');
    expect(p.raoul!.dents).toBe(3);
  });

  it('si Kaka meurt, les dents perdues le restent', () => {
    const p = combat();
    attendrePhase(p, 'sonne');
    surLaTete(p);
    p.kaka.taille = 20;
    attendrePhase(p, 'avertissement');
    expect(lacher(p, p.raoul!.x + 48, 10, 5)).toContain('mortChoc');
    while (p.etat === 'mort') avancerPartie(p, RIEN, R);
    expect(p.raoul!.dents).toBe(2);
    expect(p.kaka.x).toBe(GAUCHE + 24);
  });
});

describe('Le combat suit le tableau de la section 7', () => {
  /** Durée de chaque phase, mesurée pendant un combat gagné par le robot. */
  const mesures: Partial<Record<Phase, number>>[] = [];
  const charges: number[] = [];
  const gouttes: number[] = [];
  const p = combat();
  let phase: Phase = 'absent';
  let durees: Partial<Record<Phase, number>> = {};
  let nombre = 0;
  while (p.etat !== 'fin' && p.temps < 60) {
    const evenements = avancerPartie(p, tactiqueRaoul(p), R);
    if (p.raoul!.phase === 'charge' && phase !== 'charge') {
      nombre++;
      gouttes.push(p.raoul!.gouttes.length);
      durees = { ...durees, charge: 0 };
    }
    phase = p.raoul!.phase;
    durees[phase] = (durees[phase] ?? 0) + PAS;
    if (evenements.includes('dent')) {
      mesures.push(durees);
      charges.push(nombre);
      [durees, nombre] = [{}, 0];
    }
  }

  it('avertissement 0,8 puis 0,7 puis 0,6 s', () => {
    expect(mesures.map((m) => Number(m.avertissement!.toFixed(1)))).toEqual([0.8, 0.7, 0.6]);
  });
  it('vitesse de charge 170, 200, 230 px/s (288 px de mur à mur)', () => {
    [170, 200, 230].forEach((v, i) => expect(Math.abs(mesures[i]!.charge! - 288 / v)).toBeLessThan(0.05));
  });
  it('1, 1 puis 2 charges avant d’être sonné, avec 0, 2 puis 3 gouttes par charge', () => {
    expect(charges).toEqual([1, 1, 2]);
    expect(gouttes).toEqual([0, 2, 3, 3]);
  });
  it('temps sonné 2,8, 2,5 et 2,2 s', () => {
    for (const [dents, duree] of [[3, 2.8], [2, 2.5], [1, 2.2]] as const) {
      const q = combat();
      q.raoul!.dents = dents;
      attendrePhase(q, 'sonne');
      let temps = 0;
      while (q.raoul!.phase === 'sonne') {
        lacher(q, GAUCHE + 192, 64, 1);
        temps += PAS;
      }
      expect(temps).toBeCloseTo(duree, 1);
    }
  });
  it('au moins 28 px libres d’affilée sur le sommet, quelle que soit la série de gouttes', () => {
    for (const series of Object.values(PLACES_GOUTTES)) {
      for (const places of series) {
        const bords = [0, ...[...places].sort((a, b) => a - b).flatMap((x) => [x - 3, x + 3]), 64];
        const libres = bords.filter((_, i) => i % 2 === 1).map((fin, i) => fin - bords[i * 2]!);
        expect(Math.max(...libres)).toBeGreaterThanOrEqual(28);
      }
    }
  });
  it('sa tête est du côté du centre, de 288 à 328 px à droite et symétrique à gauche, à 28 px du sol', () => {
    const q = combat();
    const lire = (): number[] => {
      const t = teteSonnee(q.raoul!, q.arene!, R)!;
      return [t.gauche - GAUCHE, t.droite - GAUCHE, q.arene!.sol - t.haut];
    };
    attendrePhase(q, 'sonne');
    expect(lire()).toEqual([56, 96, 28]);
    attendrePhase(q, 'charge');
    attendrePhase(q, 'sonne');
    expect(lire()).toEqual([288, 328, 28]);
  });
  it('les marches basculent à son passage et reviennent 1 s après', () => {
    const q = combat();
    const tuile = (): string => q.monde.tuiles[zone(5).lig + 8]!.slice(zone(5).col + 8, zone(5).col + 16).join('');
    attendrePhase(q, 'charge');
    let absence = 0;
    for (let i = 0; i < 60 * 4; i++) {
      lacher(q, GAUCHE + 192, 64, 1);
      if (tuile().startsWith('_')) absence += PAS;
    }
    // 128 px de recouvrement (96 + 32) à 170 px/s, puis 1 s.
    expect(Math.abs(absence - (128 / 170 + 1))).toBeLessThan(0.05);
    expect(tuile()).toBe('//....//');
  });
});
