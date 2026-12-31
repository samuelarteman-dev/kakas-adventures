// Festival, version 2, preuves 2, 3 et 7 : les fesses, leur cycle, leurs tempéraments, et ce qui en tombe.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { copierReglages, PAS, TUILE, VUE_LARGEUR } from '../src/reglages';
import { numeroDuBattement } from '../src/regles/battement';
import { demonstrationEn } from '../src/regles/demonstration';
import { boiteKaka, type Boite } from '../src/regles/ennemis';
import { boiteFesses, depasse, TEMPERAMENTS, type Temperament } from '../src/regles/fesses';
import { tuileEn, TUILES } from '../src/regles/monde';
import { avancerPartie, commencerZone, copierPartie, creerPartie, inviter, lacherSur, lancerRuee, marchesEn, phaseDeRuee, type Evenement, type Partie } from '../src/regles/partie';
import { blesse, boiteQuiTombe, dureeDeChute, dureeDuJet, etatDe, etendueDe, flaqueDe, PROJECTILES, resteDeLaMarche, type NomProjectile, type Projectile } from '../src/regles/projectiles';
import { fonceur, jouerCouloir, MONDES, reglagesAvec } from './joueurs-festival';
import { DROITE, RIEN, TAILLES } from './outils';
import { RF, zoneF } from './robot-festival';

const jouer = (p: Partie, secondes: number, c = RIEN, r = RF): Evenement[] => {
  const vus: Evenement[] = [];
  for (let i = 0; i < secondes / PAS - 1e-6; i++) vus.push(...avancerPartie(p, c, r));
  return vus;
};
const ecart = (a: Boite, b: Boite): number => Math.max(a.gauche, b.gauche) - Math.min(a.droite, b.droite);
/** Kaka tout seul au milieu du long couloir plat, sous un seul tempérament si on veut. */
function auMilieu(rythme: 'f' | 'h', graine: number): Partie {
  const p = creerPartie(MONDES[rythme], RF, 100, graine);
  Object.assign(p, { lancee: true });
  p.kaka.x = 100 * TUILE;
  return p;
}

describe('Même graine, même partie, fesses comprises', () => {
  const partie = (graine: number): Partie => {
    const p = creerPartie(FESTIVAL_MONDE, RF, 100, graine);
    for (let i = 0; i < 60 * 25; i++) avancerPartie(p, { ...DROITE, saut: i % 47 < 12 }, RF);
    return p;
  };
  it('deux fois la même graine et les mêmes commandes : la même partie, au dernier chiffre près', () => {
    expect(partie(7)).toEqual(partie(7));
    expect(partie(7).fesses).not.toEqual(partie(8).fesses);
  });
  it('une copie continue comme l’original', () => {
    const p = partie(3);
    const q = copierPartie(p);
    for (let i = 0; i < 400; i++) for (const a of [p, q]) avancerPartie(a, DROITE, RF);
    expect(q).toEqual(p);
  });
});

describe('200 graines, au rythme normal puis en cohue', () => {
  const suites: Temperament[][] = [];
  const comptes: Record<NomProjectile, number> = { pipi: 0, caca: 0, pq: 0, emballage: 0 };
  let [vagues, plusieurs, pireEcart, max, glisse, averti] = [0, 0, Infinity, 0, 0, Infinity];
  const minimum = { f: Infinity, h: Infinity };
  const cadence = { f: { chasses: 0, duree: 0 }, h: { chasses: 0, duree: 0 } };
  const paires = { f: 0, h: 0 };
  const parVagues: number[] = [];
  it('on les joue toutes', { timeout: 60000 }, () => {
    for (let graine = 1; graine <= 200; graine++) {
      const rythme = graine % 2 ? 'f' : 'h';
      const suite: Temperament[] = [];
      let vu = 0;
      let places = new Map<number, number>();
      let connus: readonly Projectile[] = [];
      let derniere: unknown;
      const b = jouerCouloir(graine % 4 < 2 ? fonceur : () => RIEN, rythme, graine, RF, { tuiles: 220, dureeMax: 34 }, (p, e) => {
        const f = p.fesses!;
        for (const q of f.paires) if (q.numero > vu) (suite.push(q.nom as Temperament), (vu = q.numero));
        paires[rythme] = Math.max(paires[rythme], f.paires.length);
        // Une vague de plus, alors que l'autre n'a pas fini : jamais.
        if (e.includes('vague')) vagues++;
        if (e.includes('vague') && derniere !== undefined) plusieurs++;
        derniere = f.vague;
        const boites = p.projectiles.filter(blesse).flatMap((q) => { const c = boiteQuiTombe(q, p.temps, RF); return c ? [[q, c] as const] : []; });
        boites.forEach(([a, ba], i) => boites.slice(i + 1).forEach(([c, bc]) => {
          if (Math.abs(a.x - c.x) > 0.5 || a.balaye || c.balaye) pireEcart = Math.min(pireEcart, ecart(ba, bc));
        }));
        max = Math.max(max, p.projectiles.length);
        for (const q of p.projectiles) if (!connus.includes(q) && q.depart > p.temps) {
          if (q.sorte !== 'paillettes' && f.paires.find((a) => a.numero === q.de)?.nom !== 'punk') comptes[q.sorte]++;
          minimum[rythme] = Math.min(minimum[rythme], q.depart - q.annonce!);
          averti = Math.min(averti, q.depart - q.annonce!);
        }
        connus = p.projectiles;
        for (const q of f.paires) {
          const ici = places.get(q.numero);
          if (ici !== undefined && f.milieu > VUE_LARGEUR) glisse = Math.max(glisse, Math.abs(q.ecart - ici) / PAS);
        }
        places = new Map(f.paires.map((q) => [q.numero, q.ecart]));
      });
      suites.push(suite);
      cadence[rythme].chasses += b.chasses;
      cadence[rythme].duree += b.duree;
      parVagues.push(b.chasses);
    }
    expect(vagues).toBeGreaterThan(400);
  });
  it('jamais deux fois de suite le même tempérament, et les six viennent', () => {
    for (const s of suites) s.slice(1).forEach((nom, i) => expect(nom).not.toBe(s[i]));
    expect(new Set(suites.flat())).toEqual(new Set(TEMPERAMENTS));
  });
  it('jamais deux vagues ensemble, et 5 à 8 chasses par minute', () => {
    expect(plusieurs).toBe(0);
    for (const { chasses, duree } of Object.values(cadence)) {
      expect((chasses / duree) * 60).toBeGreaterThan(5);
      expect((chasses / duree) * 60).toBeLessThan(8);
    }
  });
  it('toujours 64 px libres entre deux chutes qui blessent, ou alors au même endroit', () => expect(pireEcart).toBeGreaterThanOrEqual(64 - 1e-6));
  it('jamais plus de 12 projectiles, et une paire à la fois, deux en cohue', () => {
    expect(max).toBeLessThanOrEqual(12);
    expect(max).toBeGreaterThan(5);
    expect(paires).toEqual({ f: 1, h: 2 });
  });
  it('l’ombre prévient au moins 0,8 seconde avant le départ, 0,7 en cohue', () => {
    expect(minimum.f).toBeGreaterThanOrEqual(0.8 - 1e-6);
    expect(minimum.h).toBeGreaterThanOrEqual(0.7 - 1e-6);
    expect(averti).toBeLessThan(0.75);
  });
  it('elle ne glisse jamais à plus de 70 px/s', () => expect(glisse).toBeLessThanOrEqual(70 + 1e-6));
});

describe('Ce qui tombe, et où', () => {
  it('caca 35, pipi 30, PQ 20, emballage 15, à 4 points près', () => {
    const comptes: Record<string, number> = {};
    const r = reglagesAvec('presse');
    // Trois fois de suite le même, jamais : les tirages se rapprochent un peu les uns des autres. On mesure donc large.
    let total = 0;
    for (let graine = 1; graine <= 60; graine++) {
      const connus = new Set<string>();
      jouerCouloir(() => RIEN, 'f', graine, r, { dureeMax: 40 }, (p) => {
        for (const q of p.projectiles) {
          const cle = `${q.de} ${q.annonce}`;
          if (connus.has(cle)) continue;
          connus.add(cle);
          comptes[q.sorte] = (comptes[q.sorte] ?? 0) + 1;
          total++;
        }
      });
    }
    const part = PROJECTILES.map((s) => (100 * comptes[s]!) / total);
    [30, 35, 20, 15].forEach((voulu, i) => expect(Math.abs(part[i]! - voulu), PROJECTILES[i]).toBeLessThan(5));
  });
  it('elles visent là où Kaka sera, pas là où il est : 35 % pile, 40 % en cohue', () => {
    for (const [rythme, voulu] of [['f', 35], ['h', 40]] as const) {
      let [pile, total] = [0, 0];
      const r = reglagesAvec('presse');
      for (let graine = 1; graine <= 40; graine++) {
        const connus = new Set<string>();
        jouerCouloir(fonceur, rythme, graine, r, { tuiles: 200 }, (p) => {
          for (const q of p.projectiles) {
            const cle = `${q.de} ${q.annonce}`;
            // Il court tout droit, à pleine vitesse : on sait où il sera.
            if (connus.has(cle) || Math.abs(p.kaka.vx - 100) > 0.5) continue;
            connus.add(cle);
            const arrive = q.depart + (dureeDeChute(q, r) * (q.sol - q.haut - 10)) / (q.sol - q.haut);
            const sera = p.kaka.x + p.kaka.vx * (arrive - p.temps);
            total++;
            if (Math.abs(q.x - sera) <= 18.5) pile++;
          }
        });
      }
      // « Pile », plus les coups de chance des deux autres tirages, moins ceux que la règle des 64 px a déplacés.
      const hasard = (30 * 36) / 140 + ((rythme === 'f' ? 35 : 30) * 36) / 360;
      const part = (100 * pile) / total;
      expect(part, `${rythme} : ${part.toFixed(1)} % pile, sur ${total}`).toBeGreaterThan(voulu);
      expect(part, rythme).toBeLessThan(voulu + hasard + 5);
    }
  });
  it('l’ombre ne bouge plus : ça tombe exactement dedans, sur un battement', () => {
    for (const graine of [1, 2, 3, 4]) {
      const ombres = new Map<string, Projectile>();
      jouerCouloir(() => RIEN, graine % 2 ? 'f' : 'h', graine, RF, { dureeMax: 40 }, (p) => {
        for (const q of p.projectiles) {
          const cle = `${q.de} ${q.annonce} ${q.depart}`;
          const avant = ombres.get(cle) ?? q;
          ombres.set(cle, avant);
          expect([q.x, q.sol, q.sorte]).toEqual([avant.x, avant.sol, avant.sorte]);
          expect(numeroDuBattement(q.depart, RF) * RF.battement.duree).toBeCloseTo(q.depart, 6);
          const b = blesse(q) ? boiteQuiTombe(q, p.temps, RF) : undefined;
          const { gauche, droite } = etendueDe(q, RF);
          if (b) expect(b.gauche >= gauche - 2.1 && b.droite <= droite + 2.1).toBe(true);
        }
      });
      expect(ombres.size).toBeGreaterThan(10);
    }
  });
});

describe('Le cycle et les six tempéraments', () => {
  /** Joue le cycle d'un tempérament, du premier pas au dernier. */
  const cycle = (nom: Temperament, graine = 2): { phases: [string, number][]; ombres: Projectile[]; vus: [Evenement, number][] } => {
    const p = auMilieu('f', graine);
    p.fesses!.suivante = Infinity;
    avancerPartie(p, RIEN, RF);
    inviter(p, nom, RF);
    const [phases, vus]: [[string, number][], [Evenement, number][]] = [[], []];
    const ombres = new Map<string, Projectile>();
    for (let i = 0; i < 60 * 20 && p.fesses!.paires.length > 0; i++) {
      p.kaka.taille = 100;
      for (const e of avancerPartie(p, RIEN, RF)) vus.push([e, p.temps]);
      const [paire] = p.fesses!.paires;
      if (paire && phases.at(-1)?.[0] !== paire.phase) phases.push([paire.phase, p.temps]);
      for (const q of p.projectiles) ombres.set(`${q.annonce} ${q.depart}`, q);
    }
    phases.push(['partie', p.temps]);
    return { phases, ombres: [...ombres.values()], vus };
  };
  const duree = (phases: [string, number][], nom: string): number => { const i = phases.findIndex(([a]) => a === nom); return phases[i + 1]![1] - phases[i]![1]; };

  it.each(TEMPERAMENTS)('%s : elle descend en 0,8 s, agit, tire la chasse, et remonte quand la vague part', (nom) => {
    const { phases, vus } = cycle(nom);
    expect(phases.map(([a]) => a)).toEqual(['descend', 'agit', 'finit', 'chasse', 'remonte', 'partie'].filter((a) => phases.some(([b]) => a === b)));
    expect(duree(phases, 'descend')).toBeCloseTo(0.8, 1);
    expect(duree(phases, 'chasse')).toBeCloseTo(1.4, 1);
    expect(duree(phases, 'remonte')).toBeCloseTo(0.8, 1);
    expect(vus.filter(([e]) => e === 'chasse')).toHaveLength(1);
    expect(vus.filter(([e]) => e === 'vague')).toHaveLength(1);
  });
  it('Le Pressé : 5 ou 6 actions très rapprochées, puis la chasse aussitôt', () => {
    for (const graine of [1, 2, 3, 4, 5]) {
      const { ombres, vus } = cycle('presse', graine);
      expect([5, 6]).toContain(ombres.length);
      const t = ombres.map((q) => q.annonce!).sort((a, b) => a - b);
      t.slice(1).forEach((b, i) => { expect(b - t[i]!).toBeGreaterThanOrEqual(0.7 - 1e-6); expect(b - t[i]!).toBeLessThan(0.95); });
      expect(vus.find(([e]) => e === 'chasse')![1] - Math.max(...ombres.map((q) => q.depart))).toBeLessThan(0.1);
    }
  });
  it('La Fontaine : deux longs jets qui balayent 64 px à 40 px/s', () => {
    const { ombres } = cycle('fontaine');
    expect(ombres.map((q) => [q.sorte, Math.abs(q.balaye!)])).toEqual([['pipi', 64], ['pipi', 64]]);
    const [q] = ombres;
    const t = q!.depart + dureeDeChute(q!, RF);
    expect(dureeDuJet(q!, RF)).toBeCloseTo(1.6, 6);
    expect(Math.abs(etatDe(q!, t + 1, RF).x - etatDe(q!, t, RF).x)).toBeCloseTo(40, 3);
    expect(etendueDe(q!, RF).droite - etendueDe(q!, RF).gauche).toBe(80);
  });
  it('Le Constipé : 4 secondes d’effort, puis un seul caca de 48 px, annoncé 1,4 seconde avant', () => {
    const { ombres, vus, phases } = cycle('constipe');
    expect(ombres).toHaveLength(1);
    expect([ombres[0]!.sorte, ombres[0]!.largeur]).toEqual(['caca', 48]);
    expect(ombres[0]!.depart - ombres[0]!.annonce!).toBeCloseTo(1.4, 1);
    const debut = phases.find(([a]) => a === 'agit')![1];
    expect(Math.abs(ombres[0]!.depart - debut - 4)).toBeLessThan(0.3);
    expect(vus.filter(([e]) => e === 'effort')).toHaveLength(1);
  });
  it('La Raveuse : quatre ombres d’un coup, puis elles tombent une par une, une par battement', () => {
    const { ombres } = cycle('raveuse');
    expect(ombres).toHaveLength(4);
    expect(new Set(ombres.map((q) => q.annonce)).size).toBe(1);
    const departs = ombres.map((q) => q.depart).sort((a, b) => a - b);
    departs.slice(1).forEach((d, i) => expect(d - departs[i]!).toBeCloseTo(0.5, 6));
  });
  it('Le Punk : surtout du PQ et des emballages', () => {
    const sortes = Array.from({ length: 40 }, (_, g) => cycle('punk', g + 1).ombres).flat().map((q) => q.sorte);
    expect(sortes.filter((s) => s === 'pq' || s === 'emballage').length / sortes.length).toBeGreaterThan(0.65);
  });
  it('La Licorne ne blesse pas : son nuage de paillettes fait planer Kaka', () => {
    const { ombres } = cycle('licorne');
    expect(ombres.length).toBeGreaterThanOrEqual(3);
    expect(ombres.every((q) => q.sorte === 'paillettes' && !blesse(q))).toBe(true);
    const p = auMilieu('f', 1);
    p.fesses!.suivante = Infinity;
    avancerPartie(p, RIEN, RF);
    p.projectiles = [{ sorte: 'paillettes', de: 0, x: p.kaka.x, haut: p.kaka.y - 100, sol: p.kaka.y - 26, depart: p.temps, annonce: p.temps }];
    let plane = 0;
    for (let i = 0; i < 180; i++) (avancerPartie(p, { ...RIEN, saut: i > 90 }, RF), (plane = Math.max(plane, p.planer)));
    expect(plane).toBeGreaterThan(2.5);
    expect(p.kaka.taille).toBe(100);
  });
  it('le secret : Kaka la touche par en dessous, elle crie et s’enfuit sans finir ni tirer la chasse', () => {
    const p = auMilieu('f', 3);
    p.fesses!.suivante = Infinity;
    avancerPartie(p, RIEN, RF);
    inviter(p, 'presse', RF);
    jouer(p, 2.2);
    const [paire] = p.fesses!.paires;
    expect(p.projectiles.some((q) => q.depart > p.temps)).toBe(true);
    const b = boiteFesses(p.fesses!, paire!, p.temps, RF);
    // En planant, Gros l'atteint depuis le sol.
    p.kaka.x = (b.gauche + b.droite) / 2;
    p.planer = 3;
    const vus: Evenement[] = [];
    for (let i = 0; i < 60 && !vus.includes('cri'); i++) vus.push(...avancerPartie(p, { ...RIEN, saut: true }, RF));
    expect(vus.filter((e) => e === 'cri')).toHaveLength(1);
    expect(p.projectiles.filter((q) => q.depart > p.temps)).toEqual([]);
    const suite = jouer(p, 3);
    expect(p.fesses!.paires).toEqual([]);
    expect(suite).not.toContain('chasse');
    expect(p.kaka.taille).toBeGreaterThan(80);
  });
  it('176 px de large, 56 px qui dépassent, et jamais hors de l’écran', () => {
    expect([RF.fesses.largeur, RF.fesses.hauteur]).toEqual([176, 56]);
    const p = auMilieu('h', 5);
    for (let i = 0; i < 60 * 30; i++) {
      p.kaka.taille = 100;
      avancerPartie(p, RIEN, RF);
      for (const q of p.fesses!.paires) {
        expect(Math.abs(q.ecart)).toBeLessThanOrEqual((VUE_LARGEUR - 176) / 2 + 1e-6);
        expect(depasse(q, p.temps, RF)).toBeLessThanOrEqual(56);
      }
    }
  });
});

describe('Les quatre projectiles', () => {
  /** Quelque chose tombe au milieu du couloir, avec Kaka à côté. */
  const sous = (sorte: NomProjectile, dx: number, taille = 100): { p: Partie; q: Projectile } => {
    const p = auMilieu('f', 1);
    p.fesses!.suivante = Infinity;
    const x = p.kaka.x;
    Object.assign(p.kaka, { x: x + dx, taille });
    const q: Projectile = { sorte, de: 0, x, haut: p.kaka.y - 104, sol: p.kaka.y, depart: p.temps, annonce: p.temps - 1 };
    p.projectiles = [q];
    return { p, q };
  };
  it('le pipi : un jet de 16 px pendant 1,2 s, qui ronge comme une eau profonde, puis une flaque de 4 s', () => {
    const { p, q } = sous('pipi', 0);
    jouer(p, dureeDeChute(q, RF) + 0.1);
    expect(boiteQuiTombe(q, p.temps, RF)!.droite - boiteQuiTombe(q, p.temps, RF)!.gauche).toBe(16);
    const avant = p.kaka.taille;
    jouer(p, 0.5);
    expect(avant - p.kaka.taille).toBeCloseTo(RF.perteCorps * 0.5, 1);
    jouer(p, 1);
    expect([boiteQuiTombe(q, p.temps, RF), flaqueDe(q, p.temps, RF) !== undefined]).toEqual([undefined, true]);
    const apres = p.kaka.taille;
    jouer(p, 1);
    expect(apres - p.kaka.taille).toBeCloseTo(RF.pertePieds, 1);
    jouer(p, 2);
    expect(p.projectiles).toEqual([q]);
    jouer(p, 0.8);
    expect(p.projectiles).toEqual([]);
  });
  it('le caca : 260 px/s, un choc de 15, puis une marche de 24 px pendant 8 s', () => {
    const { p, q } = sous('caca', 0);
    const vus = jouer(p, 1);
    expect(vus.filter((e) => e === 'choc')).toHaveLength(1);
    expect(p.kaka.taille).toBe(85);
    expect((q.sol - q.haut) / dureeDeChute(q, RF)).toBeCloseTo(260, 5);
    const [marche] = marchesEn(p, RF);
    expect([q.sol - marche!.haut, marche!.droite - marche!.gauche]).toEqual([24, 32]);
    expect(resteDeLaMarche(q, p.temps, RF)).toBeCloseTo(8 - (1 - dureeDeChute(q, RF)), 1);
    jouer(p, 7.6);
    expect(marchesEn(p, RF)).toEqual([]);
  });
  it('sa marche se traverse par en dessous et porte par-dessus, aux trois tailles', () => {
    for (const taille of Object.values(TAILLES)) {
      const { p, q } = sous('caca', 40, taille);
      jouer(p, 0.6);
      const x = p.kaka.x;
      jouer(p, 1.2, { ...RIEN, gauche: true });
      expect(p.kaka.x).toBeLessThan(x - 80);
      expect(p.kaka.y).toBe(q.sol);
      Object.assign(p.kaka, { x: q.x, y: q.sol - 60, vy: 0 });
      jouer(p, 1);
      expect([p.kaka.y, p.kaka.auSol]).toEqual([q.sol - 24, true]);
    }
  });
  it('le PQ se balance de 24 px à 60 px/s, se colle comme une lingette, et lâche après trois sauts', () => {
    const { p, q } = sous('pq', 200);
    let [min, max] = [Infinity, -Infinity];
    for (let t = 0; t < dureeDeChute(q, RF); t += PAS) {
      const { x } = etatDe(q, q.depart + t, RF);
      [min, max] = [Math.min(min, x), Math.max(max, x)];
    }
    expect([Math.round(q.x - min), Math.round(max - q.x)]).toEqual([24, 24]);
    lacherSur(p, 'pq', RF);
    const vus = jouer(p, 3);
    expect(vus).toEqual(expect.arrayContaining(['lingette', 'aideLingette']));
    expect(p.kaka.taille).toBe(100);
    const reste: Evenement[] = [];
    for (let i = 0; i < 3; i++) reste.push(...jouer(p, 0.05, { ...RIEN, saut: true }), ...jouer(p, 0.05));
    expect(reste).toContain('lingettePartie');
  });
  it('l’emballage zigzague de 32 px à 90 px/s ; il ne blesse pas, mais Kaka met six fois plus de temps à s’arrêter', () => {
    const { p, q } = sous('emballage', 200);
    const cotes = Array.from({ length: 460 }, (_, i) => etatDe(q, q.depart + i / 400, RF).x - q.x);
    expect([Math.round(Math.min(...cotes)), Math.round(Math.max(...cotes))]).toEqual([-32, 32]);
    const arret = (glisse: boolean): number => {
      Object.assign(p, { projectiles: [], glisse: glisse ? 2 : 0 });
      Object.assign(p.kaka, { vx: 100 });
      let t = 0;
      while (Math.abs(p.kaka.vx) > 1e-6) (avancerPartie(p, RIEN, RF), (t += PAS));
      return t;
    };
    expect(arret(true) / arret(false)).toBeCloseTo(6, 0);
    Object.assign(p, { glisse: 0 });
    lacherSur(p, 'emballage', RF);
    const vus = jouer(p, 2.5);
    expect(vus.filter((e) => e === 'emballage' || e === 'aideGlisse')).toEqual(['emballage', 'aideGlisse']);
    expect(p.kaka.taille).toBe(100);
    expect(p.glisse).toBeGreaterThan(0);
  });
});

describe('Les endroits particuliers', () => {
  it('la première paire est derrière une grille, en petit : elle montre tout le cycle, chasse comprise, et ne touche personne', () => {
    const vus = new Set<string>();
    for (let t = 0; t < 16; t += PAS) {
      const d = demonstrationEn(FESTIVAL_MONDE, t, RF)!;
      if (d.descente > 0.9) vus.add('descend');
      if (d.contracte) vus.add('contraction');
      if (d.chasse) vus.add('chasse');
      if (d.vague !== undefined) vus.add('vague');
      if (d.descente < 0.1 && t > 4) vus.add('remonte');
      for (const q of d.projectiles) {
        expect(q.inoffensif).toBe(true);
        vus.add(q.sorte);
      }
    }
    expect([...vus].sort()).toEqual(['caca', 'chasse', 'contraction', 'descend', 'emballage', 'pipi', 'pq', 'remonte', 'vague']);
    const d = demonstrationEn(FESTIVAL_MONDE, 0, RF)!;
    const lig = Math.floor(d.sol / TUILE);
    expect([d.gauche - 8, d.droite + 8].map((x) => tuileEn(FESTIVAL_MONDE, Math.floor(x / TUILE), lig - 2))).toEqual([TUILES.GRILLE, TUILES.GRILLE]);
    // Sous le tunnel, et même pour Petit qui passe entre les barreaux : personne d'autre, et pas un point de perdu.
    for (const [taille, y] of [[100, 10 * TUILE], [33, 6 * TUILE]] as const) {
      const p = creerPartie(FESTIVAL_MONDE, RF, taille, 9);
      Object.assign(p.kaka, { x: d.x, y: zoneF(1).lig * TUILE + y });
      p.lancee = true;
      jouer(p, 14);
      expect([p.kaka.taille, p.fesses!.paires.length]).toEqual([taille, 0]);
    }
  });
  it('Le Régulier : un caca toutes les 3 secondes, pile sur Kaka, tant que la graine est là, puis il tire la chasse', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 2, 100, 4);
    p.lancee = true;
    const garde = FESTIVAL_MONDE.objets.find((o) => o.type === 'regulier')!;
    p.kaka.x = garde.x + 40;
    const ombres = new Map<number, Projectile>();
    const vus: Evenement[] = [];
    for (let i = 0; i < 60 * 14; i++) {
      p.kaka.taille = 100;
      const x = p.kaka.x;
      vus.push(...avancerPartie(p, RIEN, RF));
      for (const q of p.projectiles) if (!ombres.has(q.annonce!)) {
        ombres.set(q.annonce!, q);
        expect([q.sorte, Math.abs(q.x - x) < 1]).toEqual(['caca', true]);
      }
      expect(p.fesses!.paires.every((q) => q.nom === 'regulier')).toBe(true);
    }
    const t = [...ombres.keys()];
    expect(t.length).toBeGreaterThanOrEqual(4);
    t.slice(1).forEach((b, i) => expect(b - t[i]!).toBeCloseTo(3, 1));
    expect(vus).not.toContain('chasse');
    const graine = FESTIVAL_MONDE.objets.findIndex((o) => o.type === 'graineVie' && o.zone === 2);
    p.faits = new Set(p.faits).add(graine);
    expect(jouer(p, 3)).toContain('chasse');
    expect(jouer(p, 6)).toContain('fesses');
    expect(p.fesses!.paires[0]?.nom).not.toBe('regulier');
  });
  it('dans le mur : une paire à la fois, en haut de l’image, qui suit Kaka, et la chasse fait monter le liquide de 32 px', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 3, 100, 2);
    p.lancee = true;
    avancerPartie(p, DROITE, RF);
    let max = 0;
    const vus: Evenement[] = [];
    for (let i = 0; i < 60 * 20; i++) {
      Object.assign(p.kaka, { taille: 100, invincible: 9, y: (zoneF(3).lig + 30) * TUILE, vy: 0, x: (zoneF(3).col + 6) * TUILE });
      vus.push(...avancerPartie(p, RIEN, RF));
      max = Math.max(max, p.fesses!.paires.length);
      expect(p.fesses!.vague).toBeUndefined();
      for (const q of p.projectiles) expect(q.coule).toBe(true);
    }
    expect(max).toBe(1);
    expect(Math.abs(p.fesses!.haut - (p.kaka.y - 152))).toBeLessThan(12);
    expect(vus.filter((e) => e === 'vague').length).toBeGreaterThan(0);
  });
  it('chez DJ ZONZON : personne au-dessus, du début à la fin', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 4, 100, 2);
    p.lancee = true;
    for (let i = 0; i < 60 * 15; i++) {
      Object.assign(p.kaka, { taille: 100, invincible: 9 });
      avancerPartie(p, RIEN, RF);
      expect(p.fesses!.paires).toEqual([]);
    }
  });
  it('la patinoire et les danseuses : la vague emporte les emballages du sol, et personne ne s’assoit au-dessus des mouches', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 2, 100, 3);
    const [premiere] = p.mouches.filter((m) => m.x > (zoneF(2).col + 100) * TUILE);
    p.lancee = true;
    for (let i = 0; i < 60 * 12; i++) {
      Object.assign(p.kaka, { x: premiere!.x - 24, y: (zoneF(2).lig + 9) * TUILE, vy: 0, taille: 100, invincible: 9 });
      avancerPartie(p, RIEN, RF);
      expect(p.fesses!.paires).toEqual([]);
    }
  });
});

describe('La ruée', () => {
  it('la foule gronde 2 secondes, puis 8 secondes au rythme de la cohue ; elle se relance après une mort', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 2, 100, 2);
    p.lancee = true;
    const marque = FESTIVAL_MONDE.objets.find((o) => o.type === 'ruee' && o.zone === 2)!;
    p.kaka.x = marque.x + 4;
    expect(avancerPartie(p, RIEN, RF)).toContain('ruee');
    const a = (t: number): string => phaseDeRuee({ ruee: p.ruee, temps: p.ruee! + t }, RF);
    expect([a(0), a(1.9), a(2.1), a(9.9), a(10.1)]).toEqual(['gronde', 'gronde', 'ruée', 'ruée', 'aucune']);
    p.kaka.taille = 0;
    for (let i = 0; i < 90; i++) avancerPartie(p, RIEN, RF);
    expect([p.etat, p.ruee]).toEqual(['jeu', undefined]);
    p.kaka.x = marque.x + 4;
    expect(avancerPartie(p, RIEN, RF)).toContain('ruee');
  });
  it('une deuxième paire s’assoit à côté de la première, qui se pousse', () => {
    for (const graine of [1, 2, 3, 4, 5, 6]) {
      const p = auMilieu('f', graine);
      while (p.fesses!.paires[0]?.phase !== 'agit') avancerPartie(p, RIEN, RF);
      lancerRuee(p);
      let deux = false;
      for (let i = 0; i < 60 * 9; i++) {
        p.kaka.taille = 100;
        avancerPartie(p, RIEN, RF);
        const { paires } = p.fesses!;
        if (paires.length < 2) continue;
        deux = true;
        expect(paires[0]!.place * paires[1]!.place).toBe(-1);
        expect(paires[0]!.nom).not.toBe(paires[1]!.nom);
      }
      expect(deux, `graine ${graine}`).toBe(true);
    }
  });
  it('un curseur change le rythme sans rien casser', () => {
    const r = copierReglages(RF);
    Object.assign(r.fesses, { calmeMin: [0, 0], calmeMax: [0, 0], entreMin: [0.1, 0.1], entreMax: [0.1, 0.1], vise: [100, 100], autour: [0, 0] });
    for (const rythme of ['f', 'h'] as const) {
      jouerCouloir(() => RIEN, rythme, 2, r, { dureeMax: 30 }, (p) => {
        expect(p.projectiles.length).toBeLessThanOrEqual(12);
        expect(Number.isFinite(boiteKaka(p.kaka, r).gauche)).toBe(true);
      });
    }
  });
});
