// Étape 3 : le minutage de l'ouverture et des fins, et les bruitages qui les accompagnent.
import { describe, expect, it } from 'vitest';
import { ENTIER, ENTIER_STATION, EPURATION, ETOILE, FINS, FINS_STATION, GRAIN, GRAIN_STATION, OUVERTURE, OUVERTURE_STATION, REINCARNATION, REPERES_OUVERTURE, REPERES_OUVERTURE_STATION, REPERES_REINCARNATION } from '../src/scenes/deroule';
import { EGOUTS } from '../src/niveau/egouts';
import { STATION } from '../src/niveau/station';
import { BRUITAGES } from '../src/son/bruitages';

const croissant = (moments: readonly number[]): boolean => moments.every((m, i) => i === 0 || m > moments[i - 1]!);

describe("Scène d'ouverture", () => {
  it('dure 12 secondes au maximum', () => {
    expect(OUVERTURE.duree).toBeLessThanOrEqual(12);
  });
  it('déroule ses moments dans l’ordre du document', () => {
    const { chute, plouf, coeur, chasse, glisse, lachent, aspiree, regard, lache, duree } = OUVERTURE;
    expect(croissant([chute, plouf, coeur, chasse, glisse, lachent, aspiree, regard, lache, duree])).toBe(true);
  });
});

describe('Scènes de fin', () => {
  it('chacune déroule ses moments dans l’ordre', () => {
    for (const scene of [ENTIER, GRAIN, EPURATION]) expect(croissant(Object.values(scene))).toBe(true);
  });
  it('aucune ne traîne plus de 10 secondes', () => {
    for (const { duree } of Object.values(FINS)) expect(duree).toBeLessThanOrEqual(10);
  });
});

it('chaque bruitage de scène existe et tombe pendant la scène', () => {
  const scenes = [
    { duree: OUVERTURE.duree, reperes: REPERES_OUVERTURE },
    ...Object.values(FINS),
    { duree: REINCARNATION.duree, reperes: REPERES_REINCARNATION },
    { duree: OUVERTURE_STATION.duree, reperes: REPERES_OUVERTURE_STATION },
    ...Object.values(FINS_STATION),
  ];
  for (const { duree, reperes } of scenes) {
    expect(reperes.length).toBeGreaterThan(0);
    for (const [moment, bruit] of reperes) {
      expect(BRUITAGES[bruit]).toBeTypeOf('function');
      expect(moment).toBeGreaterThanOrEqual(0);
      expect(moment).toBeLessThan(duree);
    }
  }
});

describe('Scènes du niveau 2', () => {
  it('la réincarnation dure 8 secondes au maximum, et tout y vient dans l’ordre', () => {
    expect(REINCARNATION.duree).toBeLessThanOrEqual(8);
    expect(croissant(Object.values(REINCARNATION))).toBe(true);
  });
  it('l’ouverture dure 12 secondes au maximum, et tout y vient dans l’ordre', () => {
    expect(OUVERTURE_STATION.duree).toBeLessThanOrEqual(12);
    expect(croissant(Object.values(OUVERTURE_STATION))).toBe(true);
  });
  it('les trois fins durent 10 secondes, dans l’ordre du document', () => {
    for (const { duree } of Object.values(FINS_STATION)) expect(duree).toBe(10);
    for (const scene of [ENTIER_STATION, GRAIN_STATION, ETOILE]) expect(croissant(Object.values(scene))).toBe(true);
  });
  it('seul le niveau 2 a une réincarnation : on n’arrive pas dans les égouts par le ciel', () => {
    expect(EGOUTS.reincarnation).toBeUndefined();
    expect(STATION.reincarnation).toBeDefined();
  });
  it('étoile filante : plus un son du dehors jusqu’au sol', () => {
    const { silence, musique, reperes } = STATION.fins.etoile!;
    expect(silence).toBe(ETOILE.silence);
    for (let t = ETOILE.silence; t < ETOILE.sol; t += 0.05) expect(musique(t), `à ${t} s`).toBeUndefined();
    expect(reperes.filter(([moment]) => moment >= ETOILE.silence && moment < ETOILE.sol)).toEqual([]);
  });
});
