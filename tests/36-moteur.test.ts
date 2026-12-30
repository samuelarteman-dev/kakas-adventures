// Niveau 3, étape 1 : ce que le moteur sait faire de plus. Montée, plusieurs antres, hasard à graine, battement.
// Le décor d'essai enchaîne un couloir, une montée, l'antre de Raoul, un couloir, la salle d'ODILE et une arrivée.
import { describe, expect, it } from 'vitest';
import { Camera, cadrer } from '../src/affichage/camera';
import raoul from '../src/niveau/zone-5-raoul.txt?raw';
import odile from '../src/niveau/station-5-odile.txt?raw';
import cargo from '../src/niveau/station-6-cargo.txt?raw';
import { PAS, REGLAGES_ORIGINE, TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';
import { debutDeMesure, numeroDuBattement, prochainBattement } from '../src/regles/battement';
import { boiteKaka } from '../src/regles/ennemis';
import { semer, tirer, tirerParmi } from '../src/regles/hasard';
import { assembler, tuileEn, TUILES, type Zone } from '../src/regles/monde';
import { lireFosse } from '../src/regles/montee';
import { avancerPartie, combatGagne, commencerZone, creerPartie, etatDuBoss, plusDeBoss, surfaceEn, type Evenement, type Partie } from '../src/regles/partie';
import { DROITE, R, RIEN, TAILLES } from './outils';
import { chercher, tactiqueRaoul } from './robot';
import { tactiqueOdile } from './robot-station';

const couloir = (gauche: string, droite: string, objets = '......'): string =>
  ['########', '########', ...Array<string>(7).fill(`${gauche}......${droite}`), `${gauche}${objets}${droite}`, ...Array<string>(4).fill('########')].join('\n');
/** 20 tuiles à grimper, de deux en deux. */
const paroi = Array.from({ length: 34 }, (_, lig) => {
  if (lig < 2 || lig > 29) return '#'.repeat(24);
  const marche = lig % 4 === 2 ? '..====....====......' : lig % 4 === 0 ? '.......====....====.' : '.'.repeat(20);
  const gauche = lig > 21 ? '..' : '##';
  const droite = lig > 9 ? '##' : '.F';
  return `${gauche}${lig === 29 ? 'P...................' : lig > 10 ? marche : lig === 10 ? '............########' : '.'.repeat(20)}${droite}`;
}).join('\n');

const COULOIR = { decor: 'siphon', role: 'course' } as const;
const MONDE = assembler(
  [
    { ...COULOIR, numero: 1, nom: 'Couloir', texte: couloir('.', 'F', 'D.....'), col: 0, lig: 20 },
    { numero: 2, nom: 'Montée', role: 'montee', decor: 'colonne', texte: paroi, col: 8, lig: 0 },
    { numero: 3, nom: 'Raoul', role: 'antre', decor: 'antre', texte: raoul, col: 32, lig: 0 },
    { ...COULOIR, numero: 4, nom: 'Autre couloir', texte: couloir('S', 'F'), col: 56, lig: 0 },
    { numero: 5, nom: 'ODILE', role: 'antre', decor: 'salleOdile', texte: odile, col: 64, lig: 0 },
    { numero: 6, nom: 'Cargo', role: 'arrivee', decor: 'cargo', texte: cargo, col: 88, lig: 0 },
  ],
  { boss: ['raoul', 'odile'], rate: { chrono: 'epuration', vies: 'gameover' } },
);
const zone = (n: number): Zone => MONDE.zones[n - 1]!;
/** Les tuiles à cheval sur l'entrée de cette zone, à hauteur de Kaka. */
const porte = (p: Partie, n: number): string[] => [zone(n).col - 1, zone(n).col].map((col) => tuileEn(p.monde, col, zone(n).lig + (n === 2 ? 29 : 9)));
const jusque = (p: Partie, but: () => boolean, jouer: (p: Partie) => typeof RIEN, max = 90): Evenement[] => {
  const vus: Evenement[] = [];
  for (let i = 0; i < max * 60 && !but(); i++) vus.push(...avancerPartie(p, jouer(p), R));
  expect(but()).toBe(true);
  return vus;
};

describe('La montée', () => {
  const entrer = (taille = 100): Partie => {
    const p = creerPartie(MONDE, R, taille);
    jusque(p, () => p.montee !== undefined, () => DROITE);
    return p;
  };
  it('commence au point de passage : la porte d’en bas se ferme, les autres restent ouvertes', () => {
    const p = creerPartie(MONDE, R);
    expect(porte(p, 2)).toEqual([TUILES.PORTE_OUVERTE, TUILES.VIDE]);
    const vus = jusque(p, () => p.montee !== undefined, () => DROITE);
    expect(vus.filter((e) => e === 'passage' || e === 'montee')).toEqual(['passage', 'montee']);
    expect(porte(p, 2)[0]).toBe(TUILES.MUR);
    expect(porte(p, 3)[0]).toBe(TUILES.PORTE_OUVERTE);
    expect(porte(p, 5)[0]).toBe(TUILES.PORTE_OUVERTE);
  });
  it('le liquide attend 4 s, monte à 14 px/s, et s’arrête 3 tuiles sous la sortie', () => {
    const p = entrer();
    const { fond, bord } = lireFosse(MONDE, zone(2), R);
    expect([fond, bord]).toEqual([30 * TUILE, 13 * TUILE]);
    const a = (t: number): number => surfaceEn({ ...p, temps: p.montee! + t }, R)!;
    expect([a(0), a(4), a(5), a(14)]).toEqual([fond, fond, fond - 14, fond - 140]);
    expect(a(200)).toBe(bord);
  });
  it('il ronge comme une eau profonde, sans tuer d’un coup', () => {
    const p = entrer();
    for (let i = 0; i < 60 * 8; i++) avancerPartie(p, RIEN, R);
    const avant = p.kaka.taille;
    for (let i = 0; i < 60; i++) avancerPartie(p, RIEN, R);
    expect(avant - p.kaka.taille).toBeCloseTo(R.perteCorps, 1);
  });
  it('après une mort, il repart du fond', () => {
    const p = entrer(12);
    const vus = jusque(p, () => p.vies === 2 && p.etat === 'jeu' && p.montee !== undefined, () => RIEN);
    expect(vus).toContain('mortEau');
    expect(vus.filter((e) => e === 'montee')).toHaveLength(1);
    expect(surfaceEn(p, R)).toBe(lireFosse(MONDE, zone(2), R).fond);
  });
  it('la caméra monte avec Kaka, sans à-coup, et ne le perd jamais, aux trois tailles', () => {
    for (const taille of Object.values(TAILLES)) {
      const depart = entrer(taille);
      const trajet = chercher(depart, (p) => p.kaka.x > (zone(3).col + 0.2) * TUILE, { progres: (p) => p.kaka.x / 4 - 3 * p.kaka.y, largeur: 24, dureeMax: 40 })!;
      const p = entrer(taille);
      const camera = new Camera();
      let vue = camera.avancer(p, 0);
      expect(vue.y).toBe(34 * TUILE - VUE_HAUTEUR);
      for (const c of trajet.commandes) {
        avancerPartie(p, c, R);
        const avant = vue;
        vue = camera.avancer(p, PAS);
        expect(Math.hypot(vue.x - avant.x, vue.y - avant.y)).toBeLessThan(60);
        const k = boiteKaka(p.kaka, R);
        if (k.gauche > zone(2).col * TUILE && k.droite < zone(3).col * TUILE) {
          expect(k.gauche >= vue.x && k.droite <= vue.x + VUE_LARGEUR && k.haut >= vue.y && k.bas <= vue.y + VUE_HAUTEUR).toBe(true);
        }
      }
      // En haut, le cadre finit sa course dans celui de l'antre.
      for (let i = 0; i < 90; i++) (avancerPartie(p, RIEN, R), (vue = camera.avancer(p, PAS)));
      expect(vue.y).toBeCloseTo(14 * TUILE - VUE_HAUTEUR, 0);
    }
  });
});

describe('Deux antres, deux boss', () => {
  it('chacun son combat, sa porte et sa sortie ; le chrono ne s’arrête qu’au dernier', { timeout: 30000 }, () => {
    const p = commencerZone(MONDE, R, 3, 100);
    const vus = jusque(p, () => etatDuBoss(p) === 'vaincu', tactiqueRaoul);
    expect([vus.filter((e) => e === 'dent').length, vus.includes('raoulArrive'), vus.includes('odileArrive')]).toEqual([3, true, false]);
    expect(porte(p, 4)[1]).toBe(TUILES.VIDE);
    expect(porte(p, 6)[1]).toBe(TUILES.SORTIE);
    expect([combatGagne(p), plusDeBoss(p)]).toEqual([false, false]);
    const chrono = p.chrono;
    // Le cadre s'ouvre sur la suite : l'antre gagné n'est plus qu'un bout de chemin.
    p.kaka.x = (zone(3).col + 22) * TUILE;
    expect(cadrer(p).x).toBeGreaterThan(zone(3).col * TUILE);
    const suite = jusque(p, () => etatDuBoss(p) === 'combat', () => DROITE);
    expect(suite).toContain('odileArrive');
    expect(p.rang).toBe(1);
    expect(p.chrono).toBeLessThan(chrono);
    expect(cadrer(p).x).toBe(zone(5).col * TUILE);
    jusque(p, () => p.etat === 'fin', tactiqueOdile);
    expect([combatGagne(p), plusDeBoss(p), p.vies]).toEqual([true, true, 3]);
    expect(p.fin!.secondes).toBeGreaterThan(0);
  });
  it('mourir dans le deuxième ne rend pas le premier : sa sortie reste ouverte, son entrée fermée', () => {
    const p = commencerZone(MONDE, R, 5, 100);
    // Le premier reste battu, et c'est au tour du suivant.
    expect([p.rang, etatDuBoss(p), p.raoul!.phase]).toEqual([1, 'absent', 'vaincu']);
    jusque(p, () => etatDuBoss(p) === 'combat', () => DROITE);
    p.odile!.voyants = 2;
    p.kaka.taille = 0;
    jusque(p, () => p.etat === 'jeu' && p.vies === 2, () => RIEN);
    expect([p.rang, p.odile!.voyants, etatDuBoss(p)]).toEqual([1, 2, 'combat']);
    expect([porte(p, 3)[0], porte(p, 4)[1], porte(p, 5)[0], porte(p, 6)[1]]).toEqual([TUILES.MUR, TUILES.VIDE, TUILES.MUR, TUILES.SORTIE]);
  });
  it('le nombre de points de passage est libre : ici, trois', () => {
    expect(MONDE.objets.filter((o) => o.type === 'passage')).toHaveLength(3);
  });
});

describe('Le hasard à graine', () => {
  const suite = (graine: number, rang = 0): number[] => {
    const fil = { alea: semer(graine, rang) };
    return Array.from({ length: 2000 }, () => tirer(fil));
  };
  it('même graine, mêmes tirages ; autre graine ou autre fil, autres tirages', () => {
    expect(suite(12)).toEqual(suite(12));
    expect(suite(12)).not.toEqual(suite(13));
    expect(suite(12, 0)).not.toEqual(suite(12, 1));
  });
  it('des tirages bien répartis entre 0 et 1', () => {
    for (const graine of [0, 1, 2, 4294967295]) {
      const tirages = suite(graine);
      expect(Math.min(...tirages)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...tirages)).toBeLessThan(1);
      for (let d = 0; d < 10; d++) expect(Math.abs(tirages.filter((t) => Math.floor(t * 10) === d).length - 200)).toBeLessThan(60);
    }
  });
  it('un tirage selon des poids respecte les poids, et jamais le nom interdit', () => {
    const fil = { alea: semer(5, 5) };
    const noms = Array.from({ length: 6000 }, () => tirerParmi(fil, { a: 30, b: 25, c: 25, d: 20, e: 0 }));
    for (const [nom, part] of [['a', 0.3], ['b', 0.25], ['c', 0.25], ['d', 0.2], ['e', 0]] as const) expect(noms.filter((n) => n === nom).length / 6000).toBeCloseTo(part, 1);
    for (let i = 0; i < 500; i++) expect(tirerParmi<'a' | 'b'>(fil, { a: 30, b: 25 }, 'a')).toBe('b');
  });
  it('la partie retient sa graine', () => {
    expect(creerPartie(MONDE, R, 100, 77).graine).toBe(77);
  });
});

describe('Le battement', () => {
  it('bat toutes les 0,5 s de jeu, et une mesure en compte quatre', () => {
    let temps = 0;
    const [battements, mesures]: [number[], number[]] = [[], []];
    for (let pas = 1; pas <= 60 * 20; pas++) {
      const avant = numeroDuBattement(temps, R);
      temps += PAS;
      if (numeroDuBattement(temps, R) !== avant) battements.push(pas);
      if (debutDeMesure(temps, R)) mesures.push(pas);
    }
    expect(battements).toEqual(Array.from({ length: 40 }, (_, i) => 30 * (i + 1)));
    expect(mesures).toEqual(Array.from({ length: 10 }, (_, i) => 120 * (i + 1)));
  });
  it('le prochain battement tombe maintenant ou plus tard, jamais avant', () => {
    expect([0, 0.01, 0.5, 0.51, 1.2].map((t) => prochainBattement(t, REGLAGES_ORIGINE))).toEqual([0, 0.5, 0.5, 1, 1.5]);
  });
});
