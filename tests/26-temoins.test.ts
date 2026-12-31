// Aucune règle ne bouge : trois parties de chaque niveau, enregistrées avant le chantier suivant, se rejouent à l'identique.
// Le barème du score a changé depuis : les parties enregistrées, elles, restent telles quelles.
import { describe, expect, it } from 'vitest';
import { PAS } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { avancerPartie, creerPartie } from '../src/regles/partie';
import { NIVEAUX } from '../src/niveau/niveaux';
import gros from './temoins/niveau-1-100.json';
import moyen from './temoins/niveau-1-66.json';
import petit from './temoins/niveau-1-33.json';
import grosStation from './temoins/niveau-2-100.json';
import moyenStation from './temoins/niveau-2-66.json';
import petitStation from './temoins/niveau-2-33.json';
import grosFestival from './temoins/niveau-3-100.json';
import moyenFestival from './temoins/niveau-3-66.json';
import petitFestival from './temoins/niveau-3-33.json';

/** « 2x15 » : 15 pas de calcul avec la commande 2. Gauche vaut 1, droite 2, saut 4. */
const derouler = (texte: string): Commandes[] =>
  texte.split(' ').flatMap((morceau) => {
    const [code, nombre] = morceau.split('x').map(Number) as [number, number];
    return Array<Commandes>(nombre).fill({ gauche: (code & 1) > 0, droite: (code & 2) > 0, saut: (code & 4) > 0 });
  });

describe.each([
  ['1', 'Gros', gros], ['1', 'Moyen', moyen], ['1', 'Petit', petit],
  ['2', 'Gros', grosStation], ['2', 'Moyen', moyenStation], ['2', 'Petit', petitStation],
  ['3', 'Gros', grosFestival], ['3', 'Moyen', moyenFestival], ['3', 'Petit', petitFestival],
] as const)('Partie témoin du niveau %s, départ en %s', (niveau, _nom, temoin) => {
  it('mêmes commandes, mêmes places, mêmes tailles, même score', () => {
    const { monde, reglages } = NIVEAUX[Number(niveau) - 1]!;
    const partie = creerPartie(monde, reglages, temoin.taille, 'graine' in temoin ? temoin.graine : undefined);
    const releve: number[][] = [];
    derouler(temoin.commandes).forEach((commandes, pas) => {
      avancerPartie(partie, commandes, reglages);
      // Un relevé à la fin de chaque seconde.
      if ((pas + 1) % Math.round(1 / PAS) === 0) releve.push([partie.kaka.x, partie.kaka.y, partie.kaka.taille]);
    });
    expect(releve).toEqual(temoin.secondes);
    // Seul changement depuis l'enregistrement : un grain vaut 200 points au lieu de 100.
    expect(partie.fin).toEqual({ ...temoin.fin, score: temoin.fin.score + 100 * temoin.fin.grains });
  });
});
