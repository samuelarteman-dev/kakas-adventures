// Preuve 2 : qui monte quelle marche. Vérifié dans un décor nu, puis dans le vrai décor d'essai.
import { describe, expect, it } from 'vitest';
import { CATEGORIES, TUILE, type Categorie } from '../src/reglages';
import { lireNiveau, type Monde } from '../src/regles/monde';
import { arriveADroite, essai } from './outils';

const PLUS_HAUTE_MARCHE: Record<Categorie, number> = { gros: 2, moyen: 3, petit: 4 };

/** Sol plat, puis une marche de n tuiles à la colonne 12. */
function decorMarche(n: number): Monde {
  const rangees = Array.from({ length: 12 }, (_, lig) => {
    const debut = lig === 11 ? 'D' + '.'.repeat(11) : '.'.repeat(12);
    return debut + (lig >= 12 - n ? '#' : '.').repeat(8);
  });
  return lireNiveau([...rangees, '#'.repeat(20)].join('\n'));
}

describe('Marches, décor nu', () => {
  for (const categorie of CATEGORIES) {
    for (const n of [1, 2, 3, 4, 5]) {
      const passe = n <= PLUS_HAUTE_MARCHE[categorie];
      it(`${categorie} ${passe ? 'passe' : 'ne passe pas'} la marche de ${n}`, () => {
        const but = (12 - n) * TUILE;
        const reussi = arriveADroite(decorMarche(n), categorie, { col: 6, lig: 12 }, (k) => k.auSol && k.y === but);
        expect(reussi).toBe(passe);
      });
    }
  }
});

describe("Marches, vrai décor d'essai", () => {
  // Colonne de départ (au sol, devant la marche) et colonne de la marche.
  const marches = [
    { n: 1, depart: 1, marche: 4 },
    { n: 2, depart: 7, marche: 8 },
    { n: 3, depart: 44, marche: 46 },
    { n: 4, depart: 53, marche: 55 },
  ];
  for (const { n, depart, marche } of marches) {
    for (const categorie of CATEGORIES) {
      const passe = n <= PLUS_HAUTE_MARCHE[categorie];
      it(`${categorie} ${passe ? 'passe' : 'ne passe pas'} la marche de ${n}`, () => {
        const reussi = arriveADroite(essai(), categorie, { col: depart, lig: 10 }, (k) => k.x > (marche + 2) * TUILE);
        expect(reussi).toBe(passe);
      });
    }
  }

  it('Moyen ne triche pas : la marche de 3 ne sert pas de tremplin vers celle de 4', () => {
    const but = (k: { x: number }): boolean => k.x > 57 * TUILE;
    expect(arriveADroite(essai(), 'moyen', { col: 46, lig: 7 }, but, { dureeMax: 400 })).toBe(false);
  });
});
