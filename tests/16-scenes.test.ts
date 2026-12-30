// Étape 3 : le minutage de l'ouverture et des fins, et les bruitages qui les accompagnent.
import { describe, expect, it } from 'vitest';
import { ENTIER, EPURATION, FINS, GRAIN, OUVERTURE, REPERES_OUVERTURE } from '../src/scenes/deroule';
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
  const scenes = [{ duree: OUVERTURE.duree, reperes: REPERES_OUVERTURE }, ...Object.values(FINS)];
  for (const { duree, reperes } of scenes) {
    expect(reperes.length).toBeGreaterThan(0);
    for (const [moment, bruit] of reperes) {
      expect(BRUITAGES[bruit]).toBeTypeOf('function');
      expect(moment).toBeGreaterThanOrEqual(0);
      expect(moment).toBeLessThan(duree);
    }
  }
});
