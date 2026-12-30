// Le niveau 1 ne change pas : trois parties enregistrées avant l'arrivée des niveaux se rejouent à l'identique.
import { describe, expect, it } from 'vitest';
import { PAS } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { avancerPartie, creerPartie } from '../src/regles/partie';
import { NIVEAUX } from '../src/niveau/niveaux';
import gros from './temoins/niveau-1-100.json';
import moyen from './temoins/niveau-1-66.json';
import petit from './temoins/niveau-1-33.json';

/** « 2x15 » : 15 pas de calcul avec la commande 2. Gauche vaut 1, droite 2, saut 4. */
const derouler = (texte: string): Commandes[] =>
  texte.split(' ').flatMap((morceau) => {
    const [code, nombre] = morceau.split('x').map(Number) as [number, number];
    return Array<Commandes>(nombre).fill({ gauche: (code & 1) > 0, droite: (code & 2) > 0, saut: (code & 4) > 0 });
  });

describe.each([['Gros', gros], ['Moyen', moyen], ['Petit', petit]] as const)('Partie témoin, départ en %s', (_nom, temoin) => {
  it('mêmes commandes, mêmes places, mêmes tailles, même score', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const partie = creerPartie(monde, reglages, temoin.taille);
    const releve: number[][] = [];
    derouler(temoin.commandes).forEach((commandes, pas) => {
      avancerPartie(partie, commandes, reglages);
      // Un relevé à la fin de chaque seconde.
      if ((pas + 1) % Math.round(1 / PAS) === 0) releve.push([partie.kaka.x, partie.kaka.y, partie.kaka.taille]);
    });
    expect(releve).toEqual(temoin.secondes);
    expect(partie.fin).toEqual(temoin.fin);
  });
});
