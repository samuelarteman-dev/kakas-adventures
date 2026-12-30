// Le confort du saut, section 3.
import { describe, expect, it } from 'vitest';
import { PAS, TUILE } from '../src/reglages';
import { avancerKaka, type Kaka } from '../src/regles/kaka';
import { lireNiveau } from '../src/regles/monde';
import { DROITE, kakaEn, R, RIEN, SAUT } from './outils';

const falaise = lireNiveau(
  [...Array<string>(20).fill('.'.repeat(30)), 'D' + '.'.repeat(29), '#'.repeat(10) + '.'.repeat(20), ...Array<string>(10).fill('.'.repeat(30)), '#'.repeat(30)].join('\n'),
);
const plaine = lireNiveau([...Array<string>(12).fill('.'.repeat(30)), 'D' + '.'.repeat(29), '#'.repeat(30)].join('\n'));
const SOL = 13;

/** Court jusqu'au premier pas dans le vide. */
function quitterLeBord(): Kaka {
  const kaka = kakaEn('gros', 7, 21);
  while (kaka.auSol) avancerKaka(kaka, falaise, DROITE, R);
  return kaka;
}

describe('Saut après avoir quitté un bord (0,1 s)', () => {
  // Au retour de quitterLeBord, un pas dans le vide est déjà passé.
  for (const [pasDansLeVide, autorise] of [[1, true], [6, true], [7, false], [10, false]] as const) {
    it(`${Math.round(pasDansLeVide * PAS * 1000)} ms après le bord : ${autorise ? 'saute' : 'trop tard'}`, () => {
      const kaka = quitterLeBord();
      for (let i = 1; i < pasDansLeVide; i++) avancerKaka(kaka, falaise, DROITE, R);
      const evenements = avancerKaka(kaka, falaise, SAUT, R);
      expect(evenements.includes('saut')).toBe(autorise);
    });
  }

  it('pas de double saut dans le vide', () => {
    const kaka = kakaEn('gros', 5, SOL);
    expect(avancerKaka(kaka, plaine, SAUT, R)).toContain('saut');
    avancerKaka(kaka, plaine, RIEN, R);
    expect(avancerKaka(kaka, plaine, SAUT, R)).not.toContain('saut');
  });
});

describe('Appui trop tôt (0,12 s)', () => {
  /** Laisse tomber Kaka et appuie brièvement `avance` pas avant l'atterrissage. */
  function sauteApresAppui(avance: number): boolean {
    const chute = (appuiAuPas: number): { atterri: number; saute: boolean } => {
      const kaka = kakaEn('gros', 5, SOL);
      Object.assign(kaka, { y: 8 * TUILE, auSol: false, tempsEnLair: 1 });
      let atterri = -1;
      for (let pas = 0; pas < 120; pas++) {
        const evenements = avancerKaka(kaka, plaine, pas === appuiAuPas ? SAUT : RIEN, R);
        if (evenements.includes('saut')) return { atterri, saute: true };
        if (evenements.includes('atterrissage')) atterri = pas;
      }
      return { atterri, saute: false };
    };
    return chute(chute(-1).atterri + 1 - avance).saute;
  }
  it('retenu à 117 ms', () => expect(sauteApresAppui(7)).toBe(true));
  it('oublié à 133 ms', () => expect(sauteApresAppui(8)).toBe(false));
});

describe('Bouton relâché pendant la montée', () => {
  it('multiplie la vitesse de montée par 0,45, une seule fois', () => {
    const kaka = kakaEn('gros', 5, SOL);
    for (let i = 0; i < 4; i++) avancerKaka(kaka, plaine, SAUT, R);
    const avant = kaka.vy;
    avancerKaka(kaka, plaine, RIEN, R);
    expect(kaka.vy).toBeCloseTo(avant * 0.45 + 15, 6);
    const apres = kaka.vy;
    avancerKaka(kaka, plaine, RIEN, R);
    expect(kaka.vy).toBeCloseTo(apres + 15, 6);
  });
  it('garder le bouton appuyé ne fait pas sauter en boucle', () => {
    const kaka = kakaEn('gros', 5, SOL);
    let sauts = 0;
    for (let i = 0; i < 180; i++) sauts += Number(avancerKaka(kaka, plaine, SAUT, R).includes('saut'));
    expect(sauts).toBe(1);
  });
});

describe('Course', () => {
  it('vitesse maximale en 0,1 s, arrêt en 0,1 s, aux trois tailles', () => {
    for (const [categorie, vitesse] of [['gros', 100], ['moyen', 115], ['petit', 130]] as const) {
      const kaka = kakaEn(categorie, 2, SOL);
      for (let i = 0; i < 5; i++) avancerKaka(kaka, plaine, DROITE, R);
      expect(kaka.vx).toBeLessThan(vitesse - 1);
      avancerKaka(kaka, plaine, DROITE, R);
      expect(kaka.vx).toBeCloseTo(vitesse, 6);
      for (let i = 0; i < 6; i++) avancerKaka(kaka, plaine, RIEN, R);
      expect(kaka.vx).toBeCloseTo(0, 6);
    }
  });
  it('la chute ne dépasse jamais 300 px/s', () => {
    const kaka = quitterLeBord();
    let max = 0;
    for (let i = 0; i < 60; i++) {
      avancerKaka(kaka, falaise, RIEN, R);
      max = Math.max(max, kaka.vy);
    }
    expect(max).toBe(300);
  });
});
