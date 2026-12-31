// Étape 3 : le minutage de l'ouverture et des fins, et les bruitages qui les accompagnent.
import { describe, expect, it } from 'vitest';
import {
  ENGRAIS_FESTIVAL, ENTIER, ENTIER_FESTIVAL, ENTIER_STATION, EPURATION, ETOILE, FINS, FINS_FESTIVAL, FINS_STATION, GRAIN, GRAIN_FESTIVAL, GRAIN_STATION, OUVERTURE, OUVERTURE_FESTIVAL, OUVERTURE_STATION, REINCARNATION, REINCARNATION_FESTIVAL,
  REPERES_OUVERTURE, REPERES_OUVERTURE_FESTIVAL, REPERES_OUVERTURE_STATION, REPERES_REINCARNATION, REPERES_REINCARNATION_FESTIVAL,
} from '../src/scenes/deroule';
import { EGOUTS } from '../src/niveau/egouts';
import { FESTIVAL } from '../src/niveau/festival';
import { STATION } from '../src/niveau/station';
import { BRUITAGES } from '../src/son/bruitages';

const croissant = (moments: readonly number[]): boolean => moments.every((m, i) => i === 0 || m > moments[i - 1]!);

describe("Scène d'ouverture", () => {
  it('dure 18 secondes, en huit plans de la longueur demandée', () => {
    const { fenetre, porte, cuvette, eau, chaine, immeuble, siphon, duree } = OUVERTURE;
    const coupes = [0, fenetre, porte, cuvette, eau, chaine, immeuble, siphon, duree];
    expect(coupes.slice(1).map((c, i) => Math.round((c - coupes[i]!) * 10) / 10)).toEqual([3, 2, 1.5, 3, 2, 3.5, 2, 1]);
  });
  it('déroule ses moments dans l’ordre du document', () => {
    expect(croissant(Object.values(OUVERTURE))).toBe(true);
  });
});

describe('Scènes de fin', () => {
  it('chacune déroule ses moments dans l’ordre', () => {
    for (const scene of [ENTIER, GRAIN, EPURATION]) expect(croissant(Object.values(scene))).toBe(true);
  });
  it('aucune ne traîne plus de 10 secondes', () => {
    for (const { duree } of Object.values(FINS)) expect(duree).toBeLessThanOrEqual(10);
  });
});

it('chaque bruitage de scène existe et tombe pendant la scène', () => {
  const scenes = [
    { duree: OUVERTURE.duree, reperes: REPERES_OUVERTURE },
    ...Object.values(FINS),
    { duree: REINCARNATION.duree, reperes: REPERES_REINCARNATION },
    { duree: OUVERTURE_STATION.duree, reperes: REPERES_OUVERTURE_STATION },
    ...Object.values(FINS_STATION),
    { duree: REINCARNATION_FESTIVAL.duree, reperes: REPERES_REINCARNATION_FESTIVAL },
    { duree: OUVERTURE_FESTIVAL.duree, reperes: REPERES_OUVERTURE_FESTIVAL },
    ...Object.values(FINS_FESTIVAL),
  ];
  for (const { duree, reperes } of scenes) {
    expect(reperes.length).toBeGreaterThan(0);
    for (const [moment, bruit] of reperes) {
      expect(BRUITAGES[bruit]).toBeTypeOf('function');
      expect(moment).toBeGreaterThanOrEqual(0);
      expect(moment).toBeLessThan(duree);
    }
  }
});

describe('Scènes du niveau 2', () => {
  it('la réincarnation dure 8 secondes au maximum, et tout y vient dans l’ordre', () => {
    expect(REINCARNATION.duree).toBeLessThanOrEqual(8);
    expect(croissant(Object.values(REINCARNATION))).toBe(true);
  });
  it('l’ouverture dure 18 secondes, en sept plans de la longueur demandée, et tout y vient dans l’ordre', () => {
    const { equipage, commandes, rose, bouton, odile, regard, duree } = OUVERTURE_STATION;
    const coupes = [0, equipage, commandes, rose, bouton, odile, regard, duree];
    expect(coupes.slice(1).map((c, i) => Math.round((c - coupes[i]!) * 10) / 10)).toEqual([3, 3, 2, 4, 3, 1.5, 1.5]);
    // La réincarnation a déjà montré le nom : on commence le nez contre le hublot.
    expect(STATION.ouverture.enchaine).toBe(equipage);
    expect(croissant(Object.values(OUVERTURE_STATION))).toBe(true);
  });
  it('les trois fins durent 10 secondes, dans l’ordre du document', () => {
    for (const { duree } of Object.values(FINS_STATION)) expect(duree).toBe(10);
    for (const scene of [ENTIER_STATION, GRAIN_STATION, ETOILE]) expect(croissant(Object.values(scene))).toBe(true);
  });
  it('seul le niveau 2 a une réincarnation : on n’arrive pas dans les égouts par le ciel', () => {
    expect(EGOUTS.reincarnation).toBeUndefined();
    expect(STATION.reincarnation).toBeDefined();
  });
  it('étoile filante : plus un son du dehors jusqu’au sol', () => {
    const { silence, musique, reperes } = STATION.fins.etoile!;
    expect(silence).toBe(ETOILE.silence);
    for (let t = ETOILE.silence; t < ETOILE.sol; t += 0.05) expect(musique(t), `à ${t} s`).toBeUndefined();
    expect(reperes.filter(([moment]) => moment >= ETOILE.silence && moment < ETOILE.sol)).toEqual([]);
  });
});

describe('Scènes du niveau 3', () => {
  const O = OUVERTURE_FESTIVAL;
  it('la réincarnation dure 4 secondes', () => {
    expect(REINCARNATION_FESTIVAL.duree).toBe(4);
    expect(croissant(Object.values(REINCARNATION_FESTIVAL))).toBe(true);
  });
  it('l’ouverture dure 18 secondes au maximum, et tout y vient dans l’ordre', () => {
    expect(O.duree).toBeLessThanOrEqual(18);
    expect(croissant(Object.values(O))).toBe(true);
  });
  it('les huit plans durent ce que le document demande', () => {
    const plans = [O.prairie, O.refrain, O.plonge, O.file, O.zoom, O.fond, O.separation, O.loin, O.duree];
    expect(plans.slice(1).map((fin, i) => Math.round((fin - plans[i]!) * 10) / 10)).toEqual([3.5, 2, 2.5, 2.5, 1.5, 2.5, 2.5, 1]);
  });
  it('le feu d’artifice éclate pile sur le grand refrain, qui arrive à 16 s dans l’hymne', () => {
    expect(FESTIVAL.ouverture.depart! + O.refrain).toBe(16);
  });
  it('la réincarnation et l’ouverture jouent le même morceau d’une traite', () => {
    const { depart, duree, musique } = FESTIVAL.reincarnation!;
    expect(musique(0)).toBe(FESTIVAL.musiques.ouverture);
    expect(depart! + duree).toBe(FESTIVAL.ouverture.depart);
  });
  it('la musique s’étouffe d’un coup en passant la porte, et ne revient plus', () => {
    const { etouffe, duree } = FESTIVAL.ouverture;
    for (let t = 0; t < duree; t += 0.05) expect(etouffe!(t), `à ${t.toFixed(2)} s`).toBe(t >= O.porte);
  });
  it('les trois fins durent 10 secondes, dans l’ordre du document', () => {
    for (const { duree } of Object.values(FINS_FESTIVAL)) expect(duree).toBe(10);
    for (const scene of [ENTIER_FESTIVAL, GRAIN_FESTIVAL, ENGRAIS_FESTIVAL]) expect(croissant(Object.values(scene))).toBe(true);
    expect(Object.keys(FESTIVAL.fins).sort()).toEqual(['engrais', 'entier', 'grain']);
  });
  it('chaque fin a sa musique : guitare, rock, harmonica', () => {
    expect([FESTIVAL.fins.entier!, FESTIVAL.fins.grain!, FESTIVAL.fins.engrais!].map((fin) => fin.musique(0))).toEqual(['finGuitare', 'finRock', 'finHarmonica']);
  });
});
