// Étape 3 : le record et le choix du son, même quand la mémoire du navigateur refuse tout.
import { describe, expect, it } from 'vitest';
import { lireSon, MeilleurScore, retenirSon } from '../src/memoire';

function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};

describe('Record', () => {
  it('retient le meilleur score, et seulement le meilleur', () => {
    const m = memoire();
    const record = new MeilleurScore(() => m);
    expect(record.valeur).toBe(0);
    expect(record.proposer(5000)).toBe(true);
    expect(record.proposer(5000)).toBe(false);
    expect(record.proposer(4000)).toBe(false);
    expect(record.valeur).toBe(5000);
    expect(new MeilleurScore(() => m).valeur).toBe(5000);
  });
  it('ignore une mémoire abîmée', () => {
    for (const valeur of ['', 'abc', '-12', '1e999', '{"a":1}', '12.5']) {
      expect(new MeilleurScore(() => memoire({ 'kaka-record': valeur })).valeur).toBe(0);
    }
  });
  it('marche sans mémoire du tout', () => {
    const record = new MeilleurScore(interdite);
    expect(record.proposer(100)).toBe(true);
    expect(record.valeur).toBe(100);
  });
  it('un score nul n’est pas un record', () => {
    expect(new MeilleurScore(() => memoire()).proposer(0)).toBe(false);
  });
});

it('le choix du son est retenu, allumé par défaut', () => {
  const m = memoire();
  expect(lireSon(() => m)).toBe(true);
  retenirSon(false, () => m);
  expect(lireSon(() => m)).toBe(false);
  expect(lireSon(interdite)).toBe(true);
  expect(() => retenirSon(false, interdite)).not.toThrow();
});
