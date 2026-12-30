// Les petites indulgences des bons jeux de plateforme : le joueur a presque réussi, donc il a réussi.
import { describe, expect, it } from 'vitest';
import { PAS, TUILE } from '../src/reglages';
import { boiteRat, corpsRat } from '../src/regles/ennemis';
import { avancerKaka, creerKaka } from '../src/regles/kaka';
import { lireNiveau, type Monde } from '../src/regles/monde';
import { avancerPartie, creerPartie, type Partie } from '../src/regles/partie';
import { DROITE, kakaEn, R, RIEN, SAUT } from './outils';

const GAUCHE = { ...RIEN, gauche: true };
const plaine = lireNiveau([...Array<string>(12).fill('.'.repeat(30)), 'D' + '.'.repeat(29), '#'.repeat(30)].join('\n'));

describe('Coin de plafond', () => {
  // Un bloc au-dessus, colonnes 0 à 4 : son coin est à x = 80.
  const plafond = lireNiveau([...Array<string>(6).fill('.'.repeat(12)), '#####.......', '............', 'D...........', '############'].join('\n'));
  const sauter = (depasse: number): number => {
    const kaka = creerKaka({ x: 80 + 10 - depasse, y: 9 * TUILE }, 100);
    let haut = kaka.y;
    for (let i = 0; i < 40; i++) {
      avancerKaka(kaka, plafond, SAUT, R);
      haut = Math.min(haut, kaka.y);
    }
    return 9 * TUILE - haut;
  };
  it('accroché de 5 px ou moins : Kaka glisse à côté et garde tout son saut', () => {
    for (const px of [1, 3, 5]) expect(sauter(px)).toBeGreaterThan(38);
  });
  it('en plein dessous, il se cogne', () => expect(sauter(12)).toBeLessThan(13));
});

describe('Rebord raté d’un cheveu', () => {
  const marche: Monde = lireNiveau([...Array<string>(6).fill('.'.repeat(12)), 'D.....######', '......######', '......######', '############'].join('\n'));
  const tomber = (sousLeBord: number): number => {
    const kaka = { ...creerKaka({ x: 6 * TUILE - 10.5, y: 6 * TUILE + sousLeBord }, 100), auSol: false, tempsEnLair: 9, vx: 100 };
    for (let i = 0; i < 40; i++) avancerKaka(kaka, marche, DROITE, R);
    return kaka.y;
  };
  it('à 3 px près, il se hisse', () => expect(tomber(2)).toBe(6 * TUILE));
  it('à 8 px, il tombe', () => expect(tomber(8)).toBe(9 * TUILE));
});

it('demi-tour : de pleine vitesse à pleine vitesse dans l’autre sens en 0,15 s', () => {
  const kaka = kakaEn('gros', 10, 13);
  for (let i = 0; i < 10; i++) avancerKaka(kaka, plaine, DROITE, R);
  let pas = 0;
  while (kaka.vx > -100 && pas < 60) (avancerKaka(kaka, plaine, GAUCHE, R), pas++);
  expect(pas * PAS).toBeLessThanOrEqual(0.15 + PAS);
});

describe('Rebond sur un rat', () => {
  const lancer = (): Partie => {
    const p = { ...creerPartie(lireNiveau([...Array<string>(8).fill('.'.repeat(10)), 'D..xRx....', '#'.repeat(10)].join('\n')), R, 100), lancee: true };
    p.kaka = { ...creerKaka({ x: 4.5 * TUILE, y: 6 * TUILE }, 100), auSol: false, tempsEnLair: 9 };
    return p;
  };
  /** Hauteur du rebond quand on appuie `ecart` pas après l'écrasement (avant, si négatif). Sans appui : undefined. */
  const rebond = (ecart?: number): number => {
    const essai = lancer();
    let choc = 0;
    while (!avancerPartie(essai, RIEN, R).includes('rat')) choc++;
    const p = lancer();
    let [bas, haut] = [0, Infinity];
    for (let i = 0; i < choc + 40; i++) {
      avancerPartie(p, ecart !== undefined && i >= choc + ecart ? SAUT : RIEN, R);
      if (i === choc) bas = p.kaka.y;
      if (i > choc) haut = Math.min(haut, p.kaka.y);
    }
    return bas - haut;
  };
  it('petit sans appui, complet avec un appui un peu avant ou un peu après', () => {
    expect(rebond()).toBeLessThan(25);
    for (const ecart of [-5, 0, 3, 5]) expect(rebond(ecart), `appui à ${ecart} pas`).toBeGreaterThan(36);
    expect(rebond(12)).toBeLessThan(25);
  });
  it('le corps qui blesse est plus petit que le dessin : frôler ne coûte rien', () => {
    const rat = lancer().rats[0]!;
    const [vu, corps] = [boiteRat(rat, R), corpsRat(rat, R)];
    expect([corps.gauche - vu.gauche, vu.droite - corps.droite, corps.haut - vu.haut]).toEqual([2, 2, 2]);
  });
});
