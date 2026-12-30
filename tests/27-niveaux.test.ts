// Plusieurs niveaux : chacun s'ouvre en gagnant le précédent, garde son record, et se décrit dans sa fiche.
import { describe, expect, it } from 'vitest';
import { MeilleurScore, NiveauxOuverts } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';

function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};

describe('Niveaux ouverts', () => {
  it('au départ, seul le premier', () => {
    expect(new NiveauxOuverts(2, () => memoire()).nombre).toBe(1);
  });
  it('gagner un niveau ouvre le suivant, et il le reste à la visite d’après', () => {
    const m = memoire();
    new NiveauxOuverts(2, () => m).gagner(0);
    expect(new NiveauxOuverts(2, () => m).nombre).toBe(2);
  });
  it('gagner le dernier n’ouvre rien, regagner le premier ne referme rien', () => {
    const ouverts = new NiveauxOuverts(2, () => memoire({ 'kaka-niveaux': '2' }));
    ouverts.gagner(1);
    ouverts.gagner(0);
    expect(ouverts.nombre).toBe(2);
  });
  it('une mémoire abîmée ou interdite ne donne ni niveau en trop, ni panne', () => {
    for (const valeur of ['', 'abc', '-3', '0', '1.5']) expect(new NiveauxOuverts(2, () => memoire({ 'kaka-niveaux': valeur })).nombre).toBe(1);
    expect(new NiveauxOuverts(2, () => memoire({ 'kaka-niveaux': '99' })).nombre).toBe(2);
    const ouverts = new NiveauxOuverts(2, interdite);
    ouverts.gagner(0);
    expect(ouverts.nombre).toBe(2);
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
