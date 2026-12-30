// Étape 3 du niveau 2 : le chrono s'entend. Un bip par tour de gyrophare, de plus en plus serré.
import { describe, expect, it } from 'vitest';
import { unBipEntre } from '../src/affichage/alerte';
import { STATION } from '../src/niveau/station';
import { PAS } from '../src/reglages';
import { BRUIT_DE, BRUITAGES } from '../src/son/bruitages';

/** Tous les bips d'une partie qui va au bout du chrono, en secondes. */
function bips(): number[] {
  const { reglages } = STATION;
  const { duree } = reglages.chrono;
  const moments: number[] = [];
  for (let pas = 1; pas * PAS <= duree; pas++) if (unBipEntre(duree - (pas - 1) * PAS, duree - pas * PAS, reglages)) moments.push(pas * PAS);
  return moments;
}

describe('Les bips du chrono', () => {
  const moments = bips();
  const ecarts = moments.slice(1).map((m, i) => m - moments[i]!);
  it('partent espacés et finissent pressés', () => {
    expect(ecarts[0]).toBeGreaterThan(2);
    expect(ecarts.at(-1)).toBeLessThan(0.35);
  });
  it('se rapprochent toujours, jamais l’inverse', () => {
    // À un pas de calcul près : un bip tombe sur une image, pas entre deux.
    ecarts.forEach((e, i) => i && expect(e, `bip ${i}`).toBeLessThanOrEqual(ecarts[i - 1]! + PAS * 1.01));
  });
  it('se taisent quand le chrono ne bouge pas, ou qu’il est à zéro', () => {
    expect(unBipEntre(120, 120, STATION.reglages)).toBe(false);
    expect(unBipEntre(PAS, 0, STATION.reglages)).toBe(false);
  });
});

it('les bruits du niveau 2 existent tous, et les poussées ont trois variantes', () => {
  expect(BRUIT_DE.poussee).toHaveLength(3);
  for (const bruit of [...Object.values(BRUIT_DE), ...Object.values(STATION.bruits!)].flat()) expect(BRUITAGES[bruit]).toBeTypeOf('function');
});
