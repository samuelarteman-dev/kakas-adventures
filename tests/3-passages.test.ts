// Preuve 3 : le tuyau, la grille et le bouchon laissent passer les bonnes tailles.
import { describe, expect, it } from 'vitest';
import { CATEGORIES, TUILE } from '../src/reglages';
import { avancerKaka, imposerTaille } from '../src/regles/kaka';
import { tuileEn, TUILES } from '../src/regles/monde';
import { arriveADroite, DROITE, essai, kakaEn, R, RIEN } from './outils';

const SOL = 10;

describe('Passages, en marchant tout droit sans sauter', () => {
  const cas = [
    { nom: 'le tuyau', depart: 29, sortie: 34, passent: ['moyen', 'petit'] },
    { nom: 'la grille', depart: 35, sortie: 37, passent: ['petit'] },
    { nom: 'le bouchon', depart: 26, sortie: 28, passent: ['gros'] },
  ];
  for (const { nom, depart, sortie, passent } of cas) {
    for (const categorie of CATEGORIES) {
      const passe = passent.includes(categorie);
      it(`${categorie} ${passe ? 'traverse' : 'est arrêté par'} ${nom}`, () => {
        const but = (k: { x: number; y: number }): boolean => k.x > (sortie + 0.5) * TUILE && k.y === SOL * TUILE;
        expect(arriveADroite(essai(), categorie, { col: depart, lig: SOL }, but, { sauter: false })).toBe(passe);
      });
    }
  }
});

describe('Aucun de ces passages ne bloque la route', () => {
  for (const categorie of CATEGORIES) {
    it(`${categorie} va du bouchon au bassin, par-dessus s'il le faut`, () => {
      const but = (k: { x: number }): boolean => k.x > 38 * TUILE;
      expect(arriveADroite(essai(), categorie, { col: 24, lig: 12 }, but, { dureeMax: 900 })).toBe(true);
    });
  }
});

describe('Détails', () => {
  it('le bouchon casse en entier au contact de Gros, et seulement de Gros', () => {
    for (const categorie of CATEGORIES) {
      const monde = essai();
      const kaka = kakaEn(categorie, 25, SOL + 2);
      kaka.x = 26 * TUILE + 6;
      kaka.y = SOL * TUILE;
      for (let i = 0; i < 30; i++) avancerKaka(kaka, monde, DROITE, R);
      const reste = [8, 9].filter((lig) => tuileEn(monde, 27, lig) === TUILES.BOUCHON).length;
      expect(reste).toBe(categorie === 'gros' ? 0 : 2);
    }
  });

  it('forcer Gros dans le tuyau ou dans la grille ne coince pas Kaka', () => {
    for (const col of [30, 31, 32, 33, 36]) {
      const monde = essai();
      const kaka = kakaEn('petit', col, SOL);
      imposerTaille(kaka, monde, 100, R);
      const avant = { x: kaka.x, y: kaka.y };
      // Il ne doit pas être projeté ni pris dans un mur au calcul suivant.
      avancerKaka(kaka, monde, RIEN, R);
      expect(Math.hypot(kaka.x - avant.x, kaka.y - avant.y)).toBeLessThan(2);
      const reparti = [-1, 1].some((sens) => {
        const essaiKaka = { ...kaka };
        for (let i = 0; i < 20; i++) {
          avancerKaka(essaiKaka, monde, { gauche: sens < 0, droite: sens > 0, saut: false }, R);
        }
        return Math.abs(essaiKaka.x - kaka.x) > 8;
      });
      expect(reparti).toBe(true);
    }
  });
});
