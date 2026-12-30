// L'eau ronge Kaka, section 3. Mort et retour, section 8.
import { describe, expect, it } from 'vitest';
import { TUILE } from '../src/reglages';
import { contactEau } from '../src/regles/eau';
import { categorieDe, tailleAffichee } from '../src/regles/kaka';
import { avancerPartie, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { essai, kakaEn, R, RIEN, TAILLES } from './outils';

function partieEn(categorie: 'gros' | 'moyen' | 'petit', col: number, lig: number): Partie {
  const partie = creerPartie(essai(), R);
  partie.kaka = kakaEn(categorie, col, lig);
  partie.lancee = true;
  return partie;
}
function attendre(partie: Partie, pas: number): Evenement[] {
  return Array.from({ length: pas }, () => avancerPartie(partie, RIEN, R)).flat();
}

describe('Vitesse de dissolution', () => {
  for (const categorie of ['gros', 'moyen', 'petit'] as const) {
    it(`${categorie} : 5 points par seconde dans la flaque, 12 au fond du bassin, 0 au sec`, () => {
      for (const [col, lig, perte, contact] of [[51, 10, 5, 'pieds'], [41, 13, 12, 'corps'], [7, 10, 0, 'aucun']] as const) {
        const partie = partieEn(categorie, col, lig);
        expect(contactEau(partie.kaka, partie.monde, R).niveau).toBe(contact);
        attendre(partie, 60);
        expect(TAILLES[categorie] - partie.kaka.taille).toBeCloseTo(perte, 6);
      }
    });
  }
  it('au bord du bassin, les pieds au sec, rien ne fond', () => {
    const partie = partieEn('gros', 38, 10);
    partie.kaka.x = 39 * TUILE + 6;
    attendre(partie, 60);
    expect(partie.kaka.taille).toBe(100);
  });
});

describe('Seuils de taille', () => {
  it('100 à 67 Gros, 66 à 34 Moyen, 33 à 1 Petit', () => {
    const attendu = { 100: 'gros', 67: 'gros', 66: 'moyen', 34: 'moyen', 33: 'petit', 1: 'petit' };
    for (const [taille, categorie] of Object.entries(attendu)) {
      expect(categorieDe(Number(taille), R)).toBe(categorie);
    }
  });
  it('entre deux points, la taille compte arrondie au-dessus', () => {
    expect(tailleAffichee(33.2)).toBe(34);
    expect(categorieDe(33.2, R)).toBe('moyen');
  });
  it('chaque passage est annoncé une fois, et Kaka ne grossit jamais', () => {
    const partie = partieEn('gros', 41, 13);
    let avant = partie.kaka.taille;
    const evenements: Evenement[] = [];
    while (partie.etat === 'jeu') {
      evenements.push(...avancerPartie(partie, RIEN, R));
      expect(partie.kaka.taille).toBeLessThanOrEqual(avant);
      avant = partie.kaka.taille;
    }
    expect(evenements.filter((e) => e.startsWith('passage'))).toEqual(['passageMoyen', 'passagePetit']);
    expect(evenements.at(-1)).toBe('mortEau');
  });
});

describe('Mort et retour', () => {
  it("à 0, Kaka est dissous, puis revient au départ avec sa taille d'alors", () => {
    const partie = partieEn('petit', 41, 13);
    partie.kaka.taille = 0.1;
    expect(attendre(partie, 1)).toContain('mortEau');
    expect(attendre(partie, 61)).toContain('retour');
    expect(partie.kaka.taille).toBe(100);
    expect(partie.kaka.x).toBe(1.5 * TUILE);
  });
  it('au retour, la taille ne descend pas sous 40', () => {
    const partie = partieEn('petit', 41, 13);
    partie.passage.taille = 12;
    partie.kaka.taille = 0.1;
    attendre(partie, 62);
    expect(partie.kaka.taille).toBe(40);
  });
});
