// Section 5 : écraser un petit rat est obligatoire au moins une fois en zone 3.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { CATEGORIES, TUILE } from '../src/reglages';
import { commencerZone, type Partie } from '../src/regles/partie';
import { R, TAILLES } from './outils';
import { chercher, zone } from './robot';

describe('Le rat obligatoire de la zone 3', () => {
  const apresLaFosse = (zone(3).col + 37) * TUILE;
  for (const categorie of CATEGORIES) {
    it(`${categorie} passe la fosse s'il écrase un rat, jamais sinon`, { timeout: 30000 }, () => {
      const depart = { ...commencerZone(NIVEAU, R, 3, TAILLES[categorie]), lancee: true };
      const but = (p: Partie): boolean => p.kaka.x > apresLaFosse;
      const options = { dureeMax: 14, largeur: 40 };
      expect(chercher(depart, but, options)).toBeDefined();
      const sansRat = { ...options, refuser: (_: Partie, e: string[]) => e.includes('rat') };
      expect(chercher(depart, but, sansRat)).toBeUndefined();
    });
  }
});
