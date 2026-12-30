// Preuve 7 : chaque fin se déclenche dans sa condition. Score, chrono, points de passage.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { avancerPartie, calculerScore, commencerZone, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { DROITE, R, RIEN } from './outils';
import { zone } from './robot';

/** Kaka marche jusqu'à Kakette avec cette taille. */
function arriver(taille: number): Partie {
  const p = commencerZone(NIVEAU, R, 6, taille);
  for (let i = 0; i < 300 && p.etat !== 'fin'; i++) avancerPartie(p, DROITE, R);
  return p;
}

describe('Les trois fins', () => {
  for (const [taille, fin] of [[100, 'entier'], [35, 'entier'], [34, 'entier'], [33.2, 'entier'], [33, 'grain'], [32, 'grain'], [1, 'grain']] as const) {
    it(`arrivée avec ${taille} : fin « ${fin} »`, () => expect(arriver(taille).fin?.type).toBe(fin));
  }
  it('chrono à zéro : fin « epuration », au bout de 180 s, même sans rien faire', () => {
    const p = creerPartie(NIVEAU, R);
    avancerPartie(p, DROITE, R);
    const evenements: Evenement[] = [];
    while (p.etat !== 'fin') evenements.push(...avancerPartie(p, RIEN, R));
    expect(p.temps).toBeCloseTo(180, 1);
    expect(p.fin?.type).toBe('epuration');
    expect(evenements.filter((e) => e === 'pluieFaiblit')).toHaveLength(1);
  });
  it('le chrono atteint zéro même pendant une mort', () => {
    const p = creerPartie(NIVEAU, R);
    Object.assign(p, { lancee: true, chrono: 0.5, etat: 'mort', attenteRetour: 1 });
    while (p.etat !== 'fin') avancerPartie(p, RIEN, R);
    expect(p.fin?.type).toBe('epuration');
  });
  it("Raoul vaincu, le chrono ne bouge plus : l'épuration n'est plus possible", () => {
    const p = commencerZone(NIVEAU, R, 6, 100);
    p.chrono = 0.2;
    for (let i = 0; i < 120; i++) avancerPartie(p, i < 5 ? DROITE : RIEN, R);
    expect(p.etat).toBe('jeu');
    expect(p.chrono).toBe(0.2);
  });
});

describe('Score', () => {
  it('grains × 100 + secondes × 50 + taille × 20', () => {
    expect(calculerScore(40, 60, 80, R)).toBe(4000 + 3000 + 1600);
    const p = commencerZone(NIVEAU, R, 6, 50);
    Object.assign(p, { grains: 7, chrono: 41.3 });
    while (p.etat !== 'fin') avancerPartie(p, DROITE, R);
    expect(p.fin).toMatchObject({ grains: 7, secondes: 42, taille: 50, score: 700 + 2100 + 1000 });
  });
});

describe('Chrono et points de passage', () => {
  it('le chrono attend le premier appui, et ne passe pas à 30 s sans prévenir', () => {
    const p = creerPartie(NIVEAU, R);
    for (let i = 0; i < 120; i++) avancerPartie(p, RIEN, R);
    expect(p.chrono).toBe(180);
    p.lancee = true;
    p.chrono = 30.01;
    expect(avancerPartie(p, RIEN, R)).toContain('pluieFaiblit');
  });
  it('Kaka revient au dernier point de passage avec sa taille du premier passage, 40 au minimum', () => {
    for (const [taille, retour] of [[70, 70], [25, 40]] as const) {
      const p = commencerZone(NIVEAU, R, 3, taille);
      expect(avancerPartie(p, DROITE, R)).toContain('passage');
      p.kaka.taille = 5;
      avancerPartie(p, DROITE, R);
      // Repasser sur le point de passage ne change pas la taille retenue.
      expect(p.passage.taille).toBe(taille);
      p.kaka.taille = 0.01;
      Object.assign(p.kaka, { x: (zone(3).col + 61 - 0.5) * 16, y: (zone(3).lig + 12) * 16 });
      const evenements = avancerPartie(p, RIEN, R);
      expect(evenements).toContain('mortEau');
      const chrono = p.chrono;
      while (p.etat === 'mort') avancerPartie(p, RIEN, R);
      expect(p.kaka.taille).toBe(retour);
      expect(p.kaka.x).toBe((zone(3).col + 2.5) * 16);
      expect(chrono - p.chrono).toBeCloseTo(1, 1);
    }
  });
});
