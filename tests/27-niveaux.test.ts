// Plusieurs niveaux : tous ouverts, chacun garde son record et se décrit dans sa fiche.
import { describe, expect, it } from 'vitest';
import { MeilleurScore, NiveauxGagnes } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';

function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};

describe('Niveaux gagnés', () => {
  it('un niveau gagné garde son cœur à la visite d’après', () => {
    const m = memoire();
    new NiveauxGagnes(() => m).gagner(1);
    const gagnes = new NiveauxGagnes(() => m);
    expect([0, 1, 2].map((r) => gagnes.a(r))).toEqual([false, true, false]);
  });
  it('l’ancienne case prouve encore les victoires d’avant', () => {
    const gagnes = new NiveauxGagnes(() => memoire({ 'kaka-niveaux': '3' }));
    expect([0, 1, 2].map((r) => gagnes.a(r))).toEqual([true, true, false]);
  });
  it('une mémoire abîmée ou interdite ne donne ni cœur en trop, ni panne', () => {
    for (const valeur of ['', 'abc', '-3', '1.5']) expect([0, 1, 2].some((r) => new NiveauxGagnes(() => memoire({ 'kaka-gagnes': valeur, 'kaka-niveaux': valeur })).a(r))).toBe(false);
    const gagnes = new NiveauxGagnes(interdite);
    gagnes.gagner(0);
    expect(gagnes.a(0)).toBe(true);
  });
});

describe('Records', () => {
  it('un record d’avant les niveaux est toujours là, dans la même case', () => {
    expect(NIVEAUX[0]!.caseRecord).toBe('kaka-record');
    expect(new MeilleurScore(() => memoire({ 'kaka-record': '11750' }), NIVEAUX[0]!.caseRecord).valeur).toBe(11750);
  });
  it('chaque niveau a sa propre case', () => {
    expect(new Set(NIVEAUX.map((n) => n.caseRecord)).size).toBe(NIVEAUX.length);
  });
});

describe.each(NIVEAUX.map((n) => [n.nom, n] as const))('Fiche « %s »', (_nom, fiche) => {
  it('a un antre suivi d’une arrivée, et des zones numérotées dans l’ordre', () => {
    const roles = fiche.monde.zones.map((z) => z.role);
    expect(roles.slice(-2)).toEqual(['antre', 'arrivee']);
    expect(fiche.monde.zones.map((z) => z.numero)).toEqual(roles.map((_, i) => i + 1));
  });
  it('a une scène pour chaque fin possible', () => {
    const { chrono, vies } = fiche.monde.regles.rate;
    for (const type of ['entier', 'grain', chrono, vies] as const) expect(fiche.fins[type]?.titre).toBeTruthy();
  });
});
