// Niveau 3, preuves 3, 4 et 5 : les trous de cabine. Un hasard juste, écrit d'avance, qui laisse toujours une chance.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { copierReglages, PAS, TUILE } from '../src/reglages';
import { numeroDuBattement } from '../src/regles/battement';
import { boiteKaka, seTouchent, type Boite } from '../src/regles/ennemis';
import { avancerKaka, creerKaka } from '../src/regles/kaka';
import { tuileEn, TUILES } from '../src/regles/monde';
import { avancerPartie, commencerZone, copierPartie, creerPartie, lacherSur, lancerRuee, marchesEn, phaseDeRuee, type Evenement, type Partie } from '../src/regles/partie';
import { boiteQuiTombe, etatDe, flaqueDe, resteDeLaMarche } from '../src/regles/projectiles';
import { allume, dureeDeChute, PROJECTILES, type NomProjectile, type Projectile, type Trou } from '../src/regles/trous';
import { DROITE, RIEN, TAILLES } from './outils';
import { RF, zoneF } from './robot-festival';

/** Kaka traverse une zone à pas lents, intouchable et posé au sol : on regarde tomber, on ne joue pas. */
function traverser(zone: number, graine: number, vitesse: number, regarder: (p: Partie) => void): void {
  const z = zoneF(zone);
  const p = commencerZone(FESTIVAL_MONDE, RF, zone, 100, graine);
  Object.assign(p, { lancee: true, mouches: [] });
  const fin = (z.col + z.colonnes - 1) * TUILE;
  for (let x = (z.col + 1) * TUILE; x < fin; x += vitesse * PAS) {
    Object.assign(p.kaka, { x, y: 10 * TUILE + z.lig * TUILE - 60, vx: 0, vy: 0, taille: 100, invincible: 9 });
    avancerPartie(p, RIEN, RF);
    regarder(p);
  }
}
const ecart = (a: Boite, b: Boite): number => Math.max(a.gauche, b.gauche) - Math.min(a.droite, b.droite);

describe('Même graine, même partie', () => {
  const jouer = (graine: number): Partie => {
    const p = creerPartie(FESTIVAL_MONDE, RF, 100, graine);
    for (let i = 0; i < 60 * 40; i++) avancerPartie(p, { gauche: false, droite: i % 90 < 60, saut: i % 47 < 20 }, RF);
    return p;
  };
  it('deux fois la même graine et les mêmes commandes : la même partie, au dernier chiffre près', () => {
    for (const graine of [1, 2, 77]) expect(jouer(graine)).toEqual(jouer(graine));
    expect(jouer(1).trous.map((t) => t.alea)).not.toEqual(jouer(2).trous.map((t) => t.alea));
  });
  it('une copie continue comme l’original', () => {
    const p = jouer(5);
    const copie = copierPartie(p);
    for (let i = 0; i < 600; i++) for (const q of [p, copie]) avancerPartie(q, DROITE, RF);
    expect(copie).toEqual(p);
  });
});

describe('200 graines', () => {
  // La rangée, la ruée, et les deux trous du mur. Kaka avance trois fois moins vite qu'un joueur : plus de tirages.
  const bilan = { tirages: 0, max: 0, abri: Infinity, avertissement: Infinity, sorties: { pipi: 0, caca: 0, pq: 0, emballage: 0 } };
  const fautes: string[] = [];
  const suivre = (graine: number) => {
    const occupe = new Map<number, { debut: number; palier: 0 | 1 | 2 }>();
    const suites = new Map<number, NomProjectile[]>();
    let vus = new Set<Projectile>();
    return (p: Partie): void => {
      bilan.max = Math.max(bilan.max, p.projectiles.length);
      const dangers = new Map<Trou, Boite>();
      for (const q of p.projectiles) {
        const trou = p.trous[q.trou];
        if (!trou || trou.sorte === 'essai') continue;
        if (!vus.has(q)) {
          bilan.tirages++;
          bilan.sorties[q.sorte]++;
          const suite = [...(suites.get(q.trou) ?? []), q.sorte];
          suites.set(q.trou, suite);
          if (trou.sorte === 'hasard' && suite.length > 2 && new Set(suite.slice(-3)).size === 1) fautes.push(`graine ${graine} : trois ${q.sorte} de suite`);
        }
        if (q.sorte !== 'pipi' && q.sorte !== 'caca') continue;
        const boites = [boiteQuiTombe(q, p.temps, RF), flaqueDe(q, p.temps, RF)].filter((b) => b !== undefined);
        if (boites.length > 0) dangers.set(trou, { ...boites[0]!, gauche: Math.min(...boites.map((b) => b.gauche)), droite: Math.max(...boites.map((b) => b.droite)) });
      }
      vus = new Set(p.projectiles);
      for (const [trou, boite] of dangers) {
        for (const v of trou.voisins) if (dangers.has(p.trous[v]!)) fautes.push(`graine ${graine} : les trous ${trou.rang} et ${v} blessent ensemble`);
        for (const [autre, b] of dangers) if (autre !== trou) bilan.abri = Math.min(bilan.abri, ecart(boite, b));
      }
      for (const t of p.trous) {
        // Le palier qui compte est celui du moment où quelqu'un s'assoit : la ruée peut finir entre-temps.
        if (t.phase === 'occupé') {
          if (!occupe.has(t.rang)) occupe.set(t.rang, { debut: t.debut, palier: phaseDeRuee(p, RF) === 'ruée' && t.sorte === 'hasard' ? 2 : t.palier });
        } else if (t.phase === 'tombe' && occupe.has(t.rang)) {
          const { debut, palier } = occupe.get(t.rang)!;
          const averti = t.debut - debut;
          occupe.delete(t.rang);
          bilan.avertissement = Math.min(bilan.avertissement, averti);
          if (averti < RF.trou.avertissement[palier] - 1e-6) fautes.push(`graine ${graine} : averti ${averti.toFixed(2)} s`);
        }
      }
    };
  };
  it('jamais deux trous voisins qui blessent ensemble, jamais trois fois le même de suite, jamais plus de 12', { timeout: 60000 }, () => {
    for (let graine = 0; graine < 200; graine++) {
      const regarder = suivre(graine);
      traverser(2, graine, 60, regarder);
      traverser(5, graine, 60, regarder);
    }
    expect(fautes.slice(0, 5)).toEqual([]);
    expect(bilan.tirages).toBeGreaterThan(5000);
    expect(bilan.max).toBeLessThanOrEqual(RF.trou.max);
  });
  it(`toujours un abri d'au moins 3 tuiles entre deux dangers`, () => {
    expect(bilan.abri).toBeGreaterThanOrEqual(3 * TUILE);
  });
  it('l’avertissement ne descend jamais sous 0,8 seconde', () => {
    expect(bilan.avertissement).toBeGreaterThanOrEqual(0.8 - 1e-6);
    expect(Math.min(...RF.trou.avertissement)).toBe(0.8);
  });
  it('les quatre projectiles sortent à peu près comme prévu : 30, 25, 25 et 20 %', () => {
    const total = Object.values(bilan.sorties).reduce((a, b) => a + b);
    // Les tirages interdits resserrent un peu les parts, et l'escalier fourni ne lâche que des cacas.
    for (const nom of PROJECTILES) expect(Math.abs((100 * bilan.sorties[nom]) / total - RF[nom].chances)).toBeLessThan(6);
  });
  it('dans le mur, les deux trous ne sont jamais actifs ensemble', () => {
    for (let graine = 0; graine < 200; graine++) {
      const p = commencerZone(FESTIVAL_MONDE, RF, 3, 100, graine);
      const mur = p.trous.filter((t) => t.zone.role === 'montee').map((t) => t.rang);
      expect(mur).toHaveLength(2);
      for (let i = 0; i < 60 * 12; i++) {
        avancerPartie(p, i < 5 ? DROITE : RIEN, RF);
        p.kaka.taille = 100;
        expect(mur.filter((r) => p.trous[r]!.phase === 'occupé' || p.trous[r]!.phase === 'tombe').length).toBeLessThan(2);
      }
    }
  });
});

describe('Gros a toujours le temps de sortir', () => {
  it('même pris au milieu du trou à l’instant où la lumière s’éteint, à l’arrêt, avec un PQ collé ou en pleine glissade', () => {
    const demi = RF.trou.largeur / 2 + RF.categories.gros.largeur / 2;
    const sol = zoneF(2).lig * TUILE + 10 * TUILE;
    const milieu = (zoneF(2).col + 45) * TUILE;
    for (const { vx, milieu: m } of [
      { vx: 0, milieu: {} }, { vx: 0, milieu: { allure: RF.lingette.ralenti } }, { vx: 100, milieu: {} },
      { vx: 0, milieu: { glisse: RF.emballage.freinage } }, { vx: 100, milieu: { glisse: RF.emballage.freinage } },
    ]) {
      const kaka = { ...creerKaka({ x: milieu, y: sol }, 100), vx };
      let t = 0;
      while (Math.abs(kaka.x - milieu) < demi && t < 5) {
        avancerKaka(kaka, { ...FESTIVAL_MONDE }, DROITE, RF, { chuteMax: RF.chuteMax, courant: 0, allure: 1, ...m });
        t += PAS;
      }
      expect(t).toBeLessThan(0.8);
    }
  });
  it('il traverse un trou entier en 0,68 seconde', () => {
    const { gros } = RF.categories;
    expect((RF.trou.largeur + gros.largeur) / gros.vitesse).toBeCloseTo(0.68, 2);
  });
});

describe('Le cycle et les quatre projectiles', () => {
  /** Un trou réglé d'avance, au milieu d'un couloir vide, avec Kaka à côté. */
  const sousUnTrou = (sorte: NomProjectile, dx: number, taille = 100): { p: Partie; q: Projectile } => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 2, taille, 1);
    const trou = p.trous.find((t) => t.zone.numero === 2 && t.sorte === 'hasard')!;
    Object.assign(p, { trous: [], mouches: [], lancee: true });
    Object.assign(p.kaka, { x: trou.x + dx, y: trou.sol });
    const q: Projectile = { sorte, trou: -1, x: trou.x, haut: trou.haut, sol: trou.sol, depart: p.temps };
    p.projectiles = [q];
    return { p, q };
  };
  const jouer = (p: Partie, secondes: number, c = RIEN): Evenement[] => {
    const vus: Evenement[] = [];
    for (let i = 0; i < secondes / PAS - 1e-6; i++) vus.push(...avancerPartie(p, c, RF));
    return vus;
  };
  it('libre, occupé, ça tombe, et la lumière revient ; tout part sur un battement', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 5, 100, 3);
    p.kaka.x += 64;
    Object.assign(p, { lancee: true });
    const phases = new Map<number, string[]>();
    for (let i = 0; i < 60 * 20; i++) {
      p.kaka.taille = 100;
      const avant = p.projectiles;
      avancerPartie(p, RIEN, RF);
      for (const q of p.projectiles) if (!avant.includes(q)) expect(numeroDuBattement(q.depart, RF)).toBe(Math.round(q.depart / RF.battement.duree));
      for (const t of p.trous) {
        const suite = phases.get(t.rang) ?? [];
        if (t.phase !== 'repos' && suite.at(-1) !== t.phase) phases.set(t.rang, [...suite, t.phase]);
        expect(allume(t)).toBe(t.phase === 'libre' || t.phase === 'repos');
      }
    }
    expect(phases.size).toBeGreaterThan(1);
    for (const suite of phases.values()) suite.forEach((phase, i) => expect(phase).toBe(['libre', 'occupé', 'tombe'][i % 3]));
  });
  it('le pipi : un jet de 16 px pendant 1,2 s, qui ronge comme une eau profonde, puis une flaque de 4 s', () => {
    const { p, q } = sousUnTrou('pipi', 0);
    const chute = dureeDeChute(q, RF);
    jouer(p, chute + 0.1);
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
    const { p, q } = sousUnTrou('caca', 0);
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
      const { p, q } = sousUnTrou('caca', 40, taille);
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
    const { p, q } = sousUnTrou('pq', 200);
    let [min, max] = [Infinity, -Infinity];
    for (let t = 0; t < dureeDeChute(q, RF); t += PAS) {
      const { x } = etatDe(q, q.depart + t, RF);
      [min, max] = [Math.min(min, x), Math.max(max, x)];
    }
    expect([Math.round(q.x - min), Math.round(max - q.x)]).toEqual([24, 24]);
    lacherSur(p, 'pq', RF);
    const vus = jouer(p, 2.5);
    expect(vus).toEqual(expect.arrayContaining(['lingette', 'aideLingette']));
    expect(p.kaka.taille).toBe(100);
    const reste: Evenement[] = [];
    for (let i = 0; i < 3; i++) reste.push(...jouer(p, 0.05, { ...RIEN, saut: true }), ...jouer(p, 0.05));
    expect(reste).toContain('lingettePartie');
  });
  it('l’emballage zigzague de 32 px à 90 px/s ; il ne blesse pas, mais Kaka met six fois plus de temps à s’arrêter', () => {
    const { p, q } = sousUnTrou('emballage', 200);
    const cotes = Array.from({ length: 80 }, (_, i) => etatDe(q, q.depart + i / 60, RF).x - q.x);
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
    const vus = jouer(p, 2);
    expect(vus.filter((e) => e === 'emballage' || e === 'aideGlisse')).toEqual(['emballage', 'aideGlisse']);
    expect(p.kaka.taille).toBe(100);
    expect(p.glisse).toBeGreaterThan(0);
  });
  it('derrière la grille du premier trou, les quatre tombent, et rien ne touche personne', () => {
    const p = creerPartie(FESTIVAL_MONDE, RF, 100, 9);
    const essai = p.trous.find((t) => t.sorte === 'essai')!;
    p.kaka.x = essai.x;
    const vus: NomProjectile[] = [];
    let avant = p.projectiles;
    for (let i = 0; i < 60 * 14; i++) {
      avancerPartie(p, i === 0 ? { ...RIEN, saut: true } : RIEN, RF);
      for (const q of p.projectiles) if (!avant.includes(q) && q.trou === essai.rang) vus.push(q.sorte);
      avant = p.projectiles;
    }
    expect(vus.slice(0, 4)).toEqual(['caca', 'pipi', 'pq', 'emballage']);
    expect(p.kaka.taille).toBe(100);
    const lig = Math.floor(essai.sol / TUILE);
    expect([essai.x / TUILE - 3.5, essai.x / TUILE + 2.5].map((c) => tuileEn(FESTIVAL_MONDE, c, lig - 2))).toEqual([TUILES.GRILLE, TUILES.GRILLE]);
    expect(p.trous.filter((t) => t.sorte !== 'essai').every((t) => t.x > essai.x)).toBe(true);
    // Même Petit, qui passe entre les barreaux.
    const petit = creerPartie(FESTIVAL_MONDE, RF, 33, 9);
    Object.assign(petit.kaka, { x: essai.x, y: essai.sol });
    for (let i = 0; i < 60 * 14; i++) avancerPartie(petit, i === 0 ? { ...RIEN, saut: true } : RIEN, RF);
    expect(petit.kaka.taille).toBe(33);
  });
});

describe('La ruée', () => {
  it('la foule gronde 2 secondes, puis 8 secondes au rythme maximal ; elle se relance après une mort', () => {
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
  it('elle presse les trous du milieu de la rangée', () => {
    const cadence = (ruee: boolean): number => {
      let tirages = 0;
      for (let graine = 0; graine < 40; graine++) {
        const p = commencerZone(FESTIVAL_MONDE, RF, 2, 100, graine);
        p.lancee = true;
        const x = (zoneF(2).col + 50) * TUILE;
        for (let i = 0; i < 60 * 10; i++) {
          Object.assign(p.kaka, { x, y: 9 * TUILE + zoneF(2).lig * TUILE, vy: 0, taille: 100, invincible: 9 });
          if (i === 1 && ruee) lancerRuee(p);
          else if (!ruee) p.ruee = undefined;
          const avant = p.projectiles;
          avancerPartie(p, RIEN, RF);
          tirages += p.projectiles.filter((q) => !avant.includes(q)).length;
        }
      }
      return tirages;
    };
    expect(cadence(true)).toBeGreaterThan(cadence(false) * 1.15);
  });
  it('un curseur change le rythme sans rien casser', () => {
    const reglages = copierReglages(RF);
    Object.assign(reglages.trou, { libreMin: [0, 0, 0], libreMax: [0, 0, 0] });
    const p = commencerZone(FESTIVAL_MONDE, reglages, 5, 100, 2);
    p.lancee = true;
    for (let i = 0; i < 60 * 20; i++) {
      p.kaka.taille = 100;
      avancerPartie(p, RIEN, reglages);
      expect(p.projectiles.length).toBeLessThanOrEqual(12);
      const k = boiteKaka(p.kaka, reglages);
      expect(seTouchent(k, k)).toBe(true);
    }
  });
});
