// Niveau 2, preuve 10 : ODILE, du premier au troisième coup.
import { describe, expect, it } from 'vitest';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { CATEGORIES, PAS, REGLAGES_STATION as RS, TUILE, type Categorie } from '../src/reglages';
import { boiteKaka } from '../src/regles/ennemis';
import { tuileEn, TUILES } from '../src/regles/monde';
import { boutonRouge, bullesOdile, descente, type Odile, type PhaseOdile } from '../src/regles/odile';
import { avancerPartie, combatGagne, commencerZone, type Evenement, type Partie } from '../src/regles/partie';
import { RIEN, TAILLES } from './outils';
import { finirCombat, tactiqueOdile } from './robot-station';

const entrer = (taille = 100): Partie => {
  const p = commencerZone(STATION_MONDE, RS, 5, taille);
  p.lancee = true;
  return p;
};
const pas = (p: Partie, n = 1, c = RIEN): Evenement[] => Array.from({ length: n }, () => avancerPartie(p, c, RS)).flat();
const jusqua = (p: Partie, phase: PhaseOdile, c = (): typeof RIEN => RIEN, max = 60 * 40): Evenement[] => {
  const tout: Evenement[] = [];
  for (let i = 0; p.odile!.phase !== phase; i++) {
    if (i > max) throw new Error(`Jamais « ${phase} », encore « ${p.odile!.phase} »`);
    tout.push(...avancerPartie(p, c(), RS));
  }
  return tout;
};
const lingette = (p: Partie, i: number): number => p.salle!.gauche + RS.odile.lingettes[i]!;
const bouton = (p: Partie) => boutonRouge(p.odile!, p.salle!, RS);
/** Pose Kaka juste au-dessus du bouton, en pleine chute. */
function tomberSurLeBouton(p: Partie): Evenement[] {
  Object.assign(p.kaka, { x: p.odile!.x, y: p.salle!.sol - RS.odile.hauteurBouton - 3, vx: 0, vy: 150, auSol: false });
  return pas(p, 3);
}

describe('La salle', () => {
  it('384 px de large, 128 px sous plafond, sol plat, trois lingettes à 72, 192 et 312 px', () => {
    const { salle } = entrer();
    expect([salle!.droite - salle!.gauche, salle!.sol - salle!.plafond]).toEqual([384, 128]);
    expect(RS.odile.lingettes).toEqual([72, 192, 312]);
    for (let c = 0; c < 24; c++) expect(tuileEn(STATION_MONDE, salle!.gauche / TUILE + c, salle!.sol / TUILE)).toBe(TUILES.MUR);
  });
  it('les lingettes de la salle ne s’accrochent jamais à Kaka', () => {
    expect(entrer().lingettes.filter((l) => l.x > entrer().salle!.gauche)).toEqual([]);
  });
});

describe('Le déroulement', () => {
  it('elle se présente, cherche, et vise après 0,3 seconde au-dessus de Kaka', () => {
    const p = entrer();
    expect(jusqua(p, 'cherche')).toEqual(expect.arrayContaining(['odileArrive', 'odileCombat']));
    p.odile!.x = p.kaka.x = p.salle!.gauche + 130;
    let t = 0;
    while (p.odile!.phase === 'cherche') (pas(p), (t += PAS));
    expect(p.odile!.phase).toBe('vise');
    expect(t).toBeCloseTo(0.3, 1);
  });
  it('ou après 4 secondes, même si Kaka court sans arrêt', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    let t = 0;
    while (p.odile!.phase === 'cherche') {
      p.kaka.x = p.odile!.x > p.salle!.gauche + 192 ? p.salle!.gauche + 40 : p.salle!.gauche + 340;
      pas(p);
      t += PAS;
    }
    expect(t).toBeCloseTo(4, 1);
  });
  it('dans le cône : 25 points, soulevé, recraché sur le côté, une seule fois', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    p.kaka.x = p.salle!.gauche + 130;
    jusqua(p, 'aspire');
    const x = p.odile!.x;
    expect(pas(p)).toContain('choc');
    expect(p.kaka.taille).toBe(75);
    expect(p.kaka.vy).toBeLessThan(0);
    pas(p, 50);
    expect(Math.abs(p.kaka.x - x)).toBeGreaterThan(RS.odile.cone / 2);
    expect(p.kaka.taille).toBe(75);
  });
  it('sans lingette dans le cône, elle repart chercher', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    p.kaka.x = p.salle!.gauche + 130;
    expect(jusqua(p, 'aspire')).toContain('odileVise');
    while (p.odile!.phase === 'aspire') pas(p);
    expect(p.odile!.phase).toBe('cherche');
  });
  it('la prise marche jusqu’à 24 px du milieu du cône, pas au-delà', () => {
    for (const [ecart, prise] of [[23, true], [-23, true], [25, false], [-25, false]] as const) {
      const p = entrer();
      jusqua(p, 'cherche');
      Object.assign(p.odile!, { phase: 'aspire', reste: 0.05, x: lingette(p, 1) + ecart } satisfies Partial<Odile>);
      pas(p, 5);
      expect(p.odile!.phase).toBe(prise ? 'tombe' : 'cherche');
    }
  });
  it('sa chute dure une demi-seconde et ne blesse pas, même juste dessous', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    Object.assign(p.odile!, { phase: 'aspire', reste: PAS / 2, x: lingette(p, 1) } satisfies Partial<Odile>);
    p.kaka.x = p.odile!.x + 40;
    pas(p);
    p.kaka.x = p.odile!.x;
    let t = 0;
    while (p.odile!.phase === 'tombe') (pas(p), (t += PAS));
    expect(t).toBeCloseTo(0.5, 1);
    expect(p.kaka.taille).toBe(100);
    expect(descente(p.odile!, RS)).toBe(1);
    const b = bouton(p)!;
    expect([p.salle!.sol - b.haut, b.droite - b.gauche]).toEqual([36, 32]);
  });
});

/** Amène ODILE sonnée, sur la lingette voulue. */
function sonner(p: Partie, i = 0): void {
  Object.assign(p.odile!, { phase: 'aspire', reste: PAS / 2, x: lingette(p, i) } satisfies Partial<Odile>);
  p.kaka.x = p.odile!.x + (i === 2 ? -80 : 80);
  Object.assign(p.kaka, { y: p.salle!.sol, vy: 0, vx: 0 });
  jusqua(p, 'sonnee');
}

describe('Trois coups, pas un de moins', () => {
  it('elle s’éteint au troisième, jamais avant, puis le sas s’ouvre et le chrono s’arrête', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    for (const coup of [1, 2, 3]) {
      sonner(p, coup - 1);
      const evenements = tomberSurLeBouton(p);
      expect(evenements.filter((e) => e === 'bouton')).toHaveLength(1);
      expect(p.odile!.voyants).toBe(3 - coup);
      expect(p.odile!.lingettes[coup - 1]).toBe('usée');
      expect(evenements.includes('odileVaincue')).toBe(coup === 3);
      expect(combatGagne(p)).toBe(coup === 3);
      if (coup < 3) expect(p.odile!.phase).toBe('remonte');
    }
    const chrono = p.chrono;
    expect(jusqua(p, 'eteinte')).toContain('sortieOuverte');
    pas(p, 120);
    expect(p.chrono).toBe(chrono);
    expect(p.monde.tuiles.flat()).not.toContain(TUILES.SORTIE);
  });
  it('un saut sur le bouton pendant qu’elle est invincible ne compte pas', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    sonner(p);
    tomberSurLeBouton(p);
    expect(p.odile!.voyants).toBe(2);
    let t = 0;
    while (p.odile!.phase === 'remonte') {
      expect(tomberSurLeBouton(p)).not.toContain('bouton');
      t += 3 * PAS;
    }
    expect(t).toBeCloseTo(1.5, 0);
    expect(p.odile!.voyants).toBe(2);
  });
  it('dans aucune autre phase non plus', () => {
    for (const phase of ['entree', 'cherche', 'vise', 'aspire', 'tombe', 'recrache', 's’éteint', 'eteinte'] as const) {
      const p = entrer();
      jusqua(p, 'cherche');
      Object.assign(p.odile!, { phase, reste: 1, x: p.salle!.gauche + 130 } satisfies Partial<Odile>);
      expect(tomberSurLeBouton(p)).not.toContain('bouton');
      expect(p.odile!.voyants).toBe(3);
    }
  });
  it('les vitesses et les temps suivent le tableau, coup après coup', () => {
    expect([RS.odile.vitesse, RS.odile.visee, RS.odile.sonnee, RS.odile.bulles]).toEqual([[80, 95, 110], [0.9, 0.75, 0.6], [3, 2.6, 2.2], [0, 1, 2]]);
    for (const [voyants, rang] of [[3, 0], [2, 1], [1, 2]] as const) {
      const p = entrer();
      jusqua(p, 'cherche');
      p.odile!.voyants = voyants;
      expect(bullesOdile(p.odile!, p.salle!, 0, RS)).toHaveLength(RS.odile.bulles[rang]);
      p.odile!.x = p.salle!.gauche + 340;
      const x = p.odile!.x;
      pas(p, 30);
      expect(x - p.odile!.x).toBeCloseTo(RS.odile.vitesse[rang] / 2, 1);
      sonner(p);
      expect(p.odile!.reste).toBeCloseTo(RS.odile.sonnee[rang], 5);
    }
  });
});

describe('Rater ne condamne jamais', () => {
  it('la lingette revient à sa place, vingt fois de suite', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    for (let raté = 0; raté < 20; raté++) {
      p.chrono = 240;
      sonner(p, raté % 3);
      expect(p.odile!.lingettes[raté % 3]).toBe('avalée');
      expect(jusqua(p, 'recrache')).toContain('odileRecrache');
      expect(p.odile!.lingettes).toEqual(['posée', 'posée', 'posée']);
      expect(p.odile!.voyants).toBe(3);
      jusqua(p, 'cherche');
    }
    expect(finirCombat(p)).toBe(true);
  });
  it('une mort pendant le combat garde les voyants éteints et rend les lingettes', () => {
    const p = entrer();
    jusqua(p, 'cherche');
    sonner(p);
    tomberSurLeBouton(p);
    p.kaka.taille = 0.01;
    p.kaka.x = p.odile!.x = p.salle!.gauche + 130;
    Object.assign(p.odile!, { phase: 'aspire', reste: 1 } satisfies Partial<Odile>);
    expect(pas(p, 200)).toContain('retour');
    expect([p.etat, p.odile!.voyants, p.odile!.phase, p.vies]).toEqual(['jeu', 2, 'entree', 2]);
    expect(p.odile!.lingettes).toEqual(['posée', 'posée', 'posée']);
  });
});

describe('Les bulles ne ferment jamais le passage', () => {
  it('au sol, aucune taille ne les touche : on marche dessous, et sur les trois lingettes', () => {
    const p = entrer();
    p.odile!.phase = 'cherche';
    p.odile!.voyants = 1;
    for (let t = 0; t < 4; t += 0.05) {
      for (const bulle of bullesOdile(p.odile!, p.salle!, t, RS)) {
        expect(p.salle!.sol - (bulle.y + RS.bulle.rayon)).toBeGreaterThan(RS.categories.gros.hauteur);
        for (const place of RS.odile.lingettes) {
          // La colonne du bouton, jusqu'à 24 px autour de chaque lingette, reste libre.
          expect(Math.abs(bulle.x - p.salle!.gauche - place) - RS.odile.prise - RS.bulle.rayon).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
  const departs = [30, 192, 350];
  for (const categorie of CATEGORIES) {
    it(`${categorie} : 27 combats gagnés sans mourir, trois lingettes, trois départs, trois rythmes de bulles`, () => {
      const durees: number[] = [];
      for (const cible of [0, 1, 2]) {
        for (const depart of departs) {
          for (const temps of [0, 1.3, 2.6]) {
            const p = entrer(TAILLES[categorie as Categorie]);
            jusqua(p, 'cherche');
            p.temps = temps;
            p.kaka.x = p.salle!.gauche + depart;
            const debut = p.temps;
            expect(finirCombat(p, [], cible)).toBe(true);
            expect([p.vies, p.odile!.voyants]).toEqual([3, 0]);
            durees.push(p.temps - debut);
          }
        }
      }
      expect(Math.max(...durees)).toBeLessThan(60);
    });
  }
  it('avec deux bulles, le bouton est atteint avant que la tête remonte, depuis les deux côtés', () => {
    for (const categorie of CATEGORIES) {
      for (const cible of [0, 1, 2]) {
        for (const cote of [-1, 1]) {
          for (const temps of [0, 1, 2, 3]) {
            const p = entrer(TAILLES[categorie]);
            jusqua(p, 'cherche');
            p.odile!.voyants = 1;
            Object.assign(p.odile!, { phase: 'sonnee', reste: RS.odile.sonnee[2], x: lingette(p, cible) } satisfies Partial<Odile>);
            p.temps = temps;
            p.kaka.x = p.odile!.x + cote * 60;
            let t = 0;
            while (p.odile!.phase === 'sonnee') (avancerPartie(p, tactiqueOdile(p), RS), (t += PAS));
            expect(p.odile!.voyants).toBe(0);
            expect(t).toBeLessThan(1.8);
          }
        }
      }
    }
  });
});

it('Kaka peut toucher la tête à tout moment sans être blessé', () => {
  const p = entrer();
  jusqua(p, 'cherche');
  sonner(p);
  p.kaka.x = p.odile!.x + 20;
  pas(p, 30);
  expect(boiteKaka(p.kaka, RS).bas).toBe(p.salle!.sol);
  expect(p.kaka.taille).toBe(100);
});
