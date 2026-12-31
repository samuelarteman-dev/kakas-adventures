// L'aventure : trois vies à la suite, un score total, une mémoire qui peut manquer.
import { BOUCLE, ENTREE, REPERES_BOUCLE, TOURBILLON } from '../src/scenes/deroule';
import { describe, expect, it } from 'vitest';
import { Aventure, prouveUneVictoire } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';

function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};

describe('Aventure', () => {
  it('commence à la première vie, sans rien à reprendre', () => {
    const a = new Aventure(3, () => memoire());
    expect([a.rang, a.enCours, a.finie, a.score, a.grains]).toEqual([0, false, false, 0, 0]);
  });
  it('trois fins heureuses : tout s’additionne, et l’aventure est finie', () => {
    const a = new Aventure(3, () => memoire());
    a.reussir(0, { score: 9850, grains: 41 });
    expect([a.rang, a.enCours]).toEqual([1, true]);
    a.reussir(1, { score: 8200, grains: 50 });
    a.reussir(2, { score: 10950, grains: 51 });
    expect([a.finie, a.enCours, a.score, a.grains]).toEqual([true, false, 29000, 142]);
  });
  it('se retrouve à la même vie après une page rechargée', () => {
    const m = memoire();
    new Aventure(3, () => m).reussir(0, { score: 9850, grains: 41 });
    const apres = new Aventure(3, () => m);
    expect([apres.rang, apres.enCours, apres.score, apres.grains]).toEqual([1, true, 9850, 41]);
  });
  it('une vie ne compte qu’une fois, et jamais avant son tour', () => {
    const a = new Aventure(3, () => memoire());
    a.reussir(1, { score: 5000, grains: 10 });
    expect(a.score).toBe(0);
    a.reussir(0, { score: 100, grains: 1 });
    a.reussir(0, { score: 100, grains: 1 });
    expect([a.score, a.rang]).toEqual([100, 1]);
  });
  it('repartir de zéro efface tout, une aventure finie aussi', () => {
    const m = memoire();
    const a = new Aventure(3, () => m);
    a.reussir(0, { score: 100, grains: 1 });
    a.repartir();
    expect(new Aventure(3, () => m).enCours).toBe(false);
    for (const r of [0, 1, 2]) a.reussir(r, { score: 100, grains: 1 });
    expect(a.score).toBe(300);
    const suivante = new Aventure(3, () => m);
    expect([suivante.enCours, suivante.finie, suivante.score]).toEqual([false, false, 0]);
  });
  it('une mémoire abîmée ne donne ni aventure, ni panne', () => {
    for (const valeur of ['', 'abc', '12', '-5/3', '1/2/3', '1e9/4', '{"vie":2}', '5/5,', '1/1,1/1,1/1', '1/1,1/1,1/1,1/1']) {
      const a = new Aventure(3, () => memoire({ 'kaka-aventure': valeur }));
      expect([a.rang, a.enCours, a.score], valeur).toEqual([0, false, 0]);
    }
  });
  it('sans mémoire du tout, elle marche le temps de la visite', () => {
    const a = new Aventure(3, interdite);
    a.reussir(0, { score: 700, grains: 7 });
    a.reussir(1, { score: 300, grains: 3 });
    expect([a.rang, a.enCours, a.score, a.grains]).toEqual([2, true, 1000, 10]);
  });
  it('les trois niveaux ont 156 grains en tout', () => {
    expect(NIVEAUX.reduce((n, { monde }) => n + monde.objets.filter((o) => o.type === 'grain').length, 0)).toBe(156);
  });
});

it('un record au-dessus de tous les grains prouve une victoire', () => {
  expect(prouveUneVictoire(5200, 52, 100)).toBe(false);
  expect(prouveUneVictoire(5201, 52, 100)).toBe(true);
});

describe('Les nouveaux écrans tiennent leur minutage', () => {
  it('la boucle dure 9 secondes au maximum, et la phrase se lit au moins 3 secondes', () => {
    expect(BOUCLE.duree).toBeLessThanOrEqual(9);
    expect(BOUCLE.accueil - BOUCLE.facade).toBeGreaterThanOrEqual(3);
  });
  it('ses moments et ses bruits se suivent dans l’ordre', () => {
    const moments = Object.values(BOUCLE);
    expect([...moments].sort((a, b) => a - b)).toEqual(moments);
    const bruits = REPERES_BOUCLE.map(([m]) => m);
    expect([...bruits].sort((a, b) => a - b)).toEqual(bruits);
    expect(Math.max(...bruits)).toBeLessThan(BOUCLE.duree);
  });
  it('la chasse de l’écran titre et l’entrée dans une cabine ne font pas attendre', () => {
    expect(TOURBILLON.duree).toBeLessThanOrEqual(2);
    expect(ENTREE.duree).toBeLessThanOrEqual(1.2);
  });
});
