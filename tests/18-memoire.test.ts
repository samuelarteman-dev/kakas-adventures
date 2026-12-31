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
    expect(record.proposer(5000, 200)).toBe(true);
    expect(record.proposer(5000, 200)).toBe(false);
    expect(record.proposer(4000, 200)).toBe(false);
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
    expect(record.proposer(100, 200)).toBe(true);
    expect(record.valeur).toBe(100);
  });
  it('un ancien record garde sa valeur, et prouve sa victoire au barème de son époque', () => {
    // 52 grains à 100 points : au-dessus de 5200, la partie a été gagnée. Le record reste affiché tel quel.
    const m = memoire({ 'kaka-record': '9000' });
    expect([new MeilleurScore(() => m).valeur, new MeilleurScore(() => m).prouveUneVictoire(52)]).toEqual([9000, true]);
    expect(new MeilleurScore(() => memoire({ 'kaka-record': '5200' })).prouveUneVictoire(52)).toBe(false);
    expect(new MeilleurScore(() => memoire({ 'kaka-record': '5201' })).prouveUneVictoire(52)).toBe(true);
  });
  it('une défaite à 200 points le grain ne donne jamais de cœur, même à la visite suivante', () => {
    const m = memoire({ 'kaka-record': '4000' });
    expect(new MeilleurScore(() => m).proposer(10400, 200)).toBe(true);
    expect(new MeilleurScore(() => m).prouveUneVictoire(52)).toBe(false);
    expect(new MeilleurScore(() => m).proposer(10450, 200)).toBe(true);
    expect(new MeilleurScore(() => m).prouveUneVictoire(52)).toBe(true);
  });
  it('un record battu ensuite par une page plus ancienne se juge à l’ancien barème', () => {
    const m = memoire({ 'kaka-record': '9000', 'kaka-record-bareme': '6000/200' });
    expect(new MeilleurScore(() => m).prouveUneVictoire(52)).toBe(true);
    for (const abime of ['', 'abc', '9000', '9000/', '9000/-3', '9000/abc']) expect(new MeilleurScore(() => memoire({ 'kaka-record': '9000', 'kaka-record-bareme': abime })).prouveUneVictoire(52)).toBe(true);
  });
  it('un score nul n’est pas un record', () => {
    expect(new MeilleurScore(() => memoire()).proposer(0, 200)).toBe(false);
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
