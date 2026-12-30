// Preuve 1 : hauteur et longueur de saut, comparées au tableau de la section 3.
import { describe, expect, it } from 'vitest';
import type { Categorie } from '../src/reglages';
import { mesurerSaut, vitessePourHauteur } from '../src/regles/saut';
import { R } from './outils';

// Chiffres recopiés du document, volontairement séparés de reglages.ts.
const TABLEAU: [Categorie, number, number][] = [
  ['gros', 40, 56],
  ['moyen', 56, 76],
  ['petit', 72, 99],
];
const TOLERANCE = 2;

describe('Saut des trois tailles, à 2 px près', () => {
  for (const [categorie, hauteur, longueur] of TABLEAU) {
    const mesure = mesurerSaut(categorie, R);
    const lu = `${mesure.hauteur.toFixed(1)} px de haut, ${mesure.longueur.toFixed(1)} px de long`;
    it(`${categorie} : ${lu} (attendu ${hauteur} et ${longueur})`, () => {
      expect(Math.abs(mesure.hauteur - hauteur)).toBeLessThanOrEqual(TOLERANCE);
      expect(Math.abs(mesure.longueur - longueur)).toBeLessThanOrEqual(TOLERANCE);
    });
  }

  it('le curseur « hauteur » du panneau retombe sur les vitesses du document', () => {
    expect(Math.abs(vitessePourHauteur(40, 900) - 276)).toBeLessThan(1);
    expect(Math.abs(vitessePourHauteur(56, 900) - 325)).toBeLessThan(1);
    expect(Math.abs(vitessePourHauteur(72, 900) - 367)).toBeLessThan(1);
  });
});
