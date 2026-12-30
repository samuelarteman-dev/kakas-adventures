// Ennemis et obstacles, section 6. Colonne et feuille de papier, section 5.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { PAS, TUILE } from '../src/reglages';
import { creerKaka } from '../src/regles/kaka';
import { lireNiveau, type Monde } from '../src/regles/monde';
import { avancerPartie, commencerZone, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { DROITE, essai, R, RIEN, SAUT, TAILLES } from './outils';

function decor(...rangees: string[]): Monde {
  const vide = '.'.repeat(rangees[0]!.length);
  return lireNiveau([...Array<string>(8).fill(vide), ...rangees, '#'.repeat(vide.length)].join('\n'));
}
const lancer = (monde: Monde, taille = 100): Partie => ({ ...creerPartie(monde, R, taille), lancee: true });
const jouer = (p: Partie, pas: number, c = RIEN): Evenement[] =>
  Array.from({ length: pas }, () => avancerPartie(p, c, R)).flat();

describe('Petit rat', () => {
  it('marche à 40 px/s et fait demi-tour au bord', () => {
    const p = lancer(lireNiveau(['............', 'D....R......', '##.#####.###', '############'].join('\n')));
    const xs: number[] = [];
    for (let i = 0; i < 600; i++) {
      avancerPartie(p, RIEN, R);
      xs.push(p.rats[0]!.x);
    }
    expect(Math.min(...xs)).toBe(3 * TUILE + 8);
    expect(Math.max(...xs)).toBe(8 * TUILE - 8);
    expect(Math.abs(xs[1]! - xs[0]!)).toBeCloseTo(40 * PAS, 6);
  });
  it('de côté : 15 points, puis 1,5 s d’invincibilité', () => {
    const p = lancer(decor('DR........'));
    expect(jouer(p, 30)).toContain('choc');
    expect(p.kaka.taille).toBe(85);
    let pas = 0;
    while (p.kaka.taille === 85 && pas < 400) {
      p.kaka.x = p.rats[0]!.x;
      p.kaka.y = 9 * TUILE;
      avancerPartie(p, RIEN, R);
      pas++;
    }
    expect(p.kaka.taille).toBe(70);
    expect(Math.abs(pas * PAS - 1.5)).toBeLessThan(0.6);
  });
  it('un saut sur la tête l’élimine et fait rebondir Kaka, aux trois tailles', () => {
    for (const taille of Object.values(TAILLES)) {
      const p = lancer(decor('D..xRx....'), taille);
      p.kaka = { ...creerKaka({ x: 4.5 * TUILE, y: 6 * TUILE }, taille), auSol: false, tempsEnLair: 9 };
      const evenements = jouer(p, 30);
      expect(evenements).toContain('rat');
      expect(evenements).not.toContain('choc');
      expect(p.rats[0]!.vivant).toBe(false);
      expect(p.kaka.taille).toBe(taille);
    }
  });
  it('en taille Petit, un seul choc tue', () => {
    const p = lancer(decor('DR........'), 33);
    expect(jouer(p, 30)).toContain('mortChoc');
    expect(p.etat).toBe('mort');
  });
});

describe('Goutte de javel', () => {
  it('tombe toutes les 1,5 s et coûte 15 points', () => {
    const p = lancer(lireNiveau(['....J.....', ...Array<string>(6).fill('..........'), 'D.........', '##########'].join('\n')));
    p.kaka.x = 4.5 * TUILE;
    const instants: number[] = [];
    for (let i = 0; i < 60 * 8; i++) {
      p.kaka.invincible = 0;
      if (avancerPartie(p, RIEN, R).includes('choc')) instants.push(p.temps);
    }
    expect(p.kaka.taille).toBe(100 - 15 * instants.length);
    expect(instants.length).toBeGreaterThanOrEqual(4);
    instants.slice(1).forEach((t, i) => expect(t - instants[i]!).toBeCloseTo(1.5, 1));
  });
});

describe('Lingette', () => {
  const accrocher = (): Partie => {
    const p = lancer(decor('D~~L~~~~~~~~~~~~~~~~'));
    while (!p.lingettes.some((l) => l.etat === 'accrochee')) avancerPartie(p, DROITE, R);
    return p;
  };
  it("divise la vitesse par 2, sans blesser, et l'aide s'affiche", () => {
    const p = lancer(decor('D~~L~~~~~~~~~~~~~~~~'));
    const evenements = jouer(p, 60, DROITE);
    expect(evenements).toEqual(expect.arrayContaining(['lingette', 'aideLingette']));
    expect(evenements).not.toContain('choc');
    expect(p.kaka.vx).toBe(50);
  });
  it('lâche prise toute seule au bout de 2 s', () => {
    const p = accrocher();
    let pas = 0;
    while (!jouer(p, 1, DROITE).includes('lingettePartie')) pas++;
    expect(pas * PAS).toBeCloseTo(2, 1);
    expect(jouer(p, 12, DROITE)).not.toContain('lingette');
    expect(p.kaka.vx).toBe(100);
  });
  it('lâche prise après 3 appuis sur le saut', () => {
    const p = accrocher();
    const evenements = [SAUT, RIEN, SAUT, RIEN].flatMap((c) => jouer(p, 3, c));
    expect(evenements).not.toContain('lingettePartie');
    expect(jouer(p, 1, SAUT)).toContain('lingettePartie');
  });
});

describe('Courant', () => {
  it("pousse à 40 px/s dans le sens de l'eau, et ronge comme une flaque", () => {
    for (const [tuile, sens] of [[')', 1], ['(', -1]] as const) {
      const p = lancer(decor('D' + tuile.repeat(29)));
      p.kaka.x = 15 * TUILE;
      jouer(p, 60);
      expect(p.kaka.x - 15 * TUILE).toBeCloseTo(40 * sens, 3);
      expect(p.kaka.taille).toBeCloseTo(95, 3);
    }
  });
});

describe('Colonne', () => {
  it('chute à 200 px/s, freinée à 80 px/s feuille ouverte', () => {
    const p = { ...commencerZone(NIVEAU, R, 2, 100), lancee: true };
    jouer(p, 20);
    expect(p.kaka.vy).toBe(200);
    jouer(p, 10, SAUT);
    expect(p.kaka.vy).toBe(80);
    jouer(p, 15);
    expect(p.kaka.vy).toBe(200);
  });
  it("ailleurs, garder le saut appuyé n'ouvre rien", () => {
    const p = lancer(essai());
    Object.assign(p.kaka, { y: 0, auSol: false, tempsEnLair: 9 });
    jouer(p, 25, SAUT);
    expect(p.kaka.vy).toBe(300);
  });
});
