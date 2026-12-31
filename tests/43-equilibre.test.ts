// Festival, version 2, preuve 4 : l'équilibre. Imprévisible, mais jamais injuste. 60 graines, un joueur qui fonce et un joueur qui regarde le sol.
import { describe, expect, it } from 'vitest';
import type { Temperament } from '../src/regles/fesses';
import { fonceur, jouerCouloir, prudent, reglagesAvec, type Joueur } from './joueurs-festival';

/** Coups pour 100 tuiles, sur 60 graines. */
function coups(joueur: Joueur, rythme: 'f' | 'h', seul?: Temperament): { coups: number; vagues: number; plaintes: string[] } {
  const r = reglagesAvec(seul);
  const total = { tuiles: 0, coups: 0, vagues: 0, plaintes: [] as string[] };
  for (let graine = 1; graine <= 60; graine++) {
    const b = jouerCouloir(joueur, rythme, graine, r, { tuiles: 150, dureeMax: 60 });
    total.tuiles += b.tuiles;
    total.coups += b.coups;
    total.vagues += b.vagues;
    total.plaintes.push(...b.plaintes.map((p) => `graine ${graine}, ${p}`));
  }
  return { coups: (100 * total.coups) / total.tuiles, vagues: (100 * total.vagues) / total.tuiles, plaintes: total.plaintes };
}

// La Fontaine et Le Constipé n'avaient pas été simulés : ils passent aussi, seuls, d'un bout à l'autre du couloir.
describe.each([undefined, 'fontaine', 'constipe'] as const)('Tempéraments : %s (rien veut dire tous)', (seul) => {
  describe.each([['f', 'au rythme normal'], ['h', 'en cohue']] as const)('%s, %s', (rythme, _nom) => {
    it('celui qui fonce sans regarder prend 1,2 à 3,5 coups pour 100 tuiles', { timeout: 90000 }, () => {
      const b = coups(fonceur, rythme, seul);
      expect(b.coups).toBeGreaterThanOrEqual(1.2);
      expect(b.coups).toBeLessThanOrEqual(3.5);
      // Et il se fait rattraper par les vagues.
      expect(b.vagues).toBeGreaterThan(1);
    });
    it('celui qui regarde le sol, avec 0,45 seconde de réaction, en prend 0,2 au plus, et saute toutes les vagues', { timeout: 90000 }, () => {
      const b = coups(prudent, rythme, seul);
      expect(b.coups, b.plaintes.slice(0, 5).join('\n')).toBeLessThanOrEqual(0.2);
      expect(b.vagues).toBeLessThanOrEqual(0.05);
    });
  });
});
