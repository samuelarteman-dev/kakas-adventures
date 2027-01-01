// La sauvegarde : reprendre, c'est revenir à la dernière bouée comme après une mort, sans perdre de vie.
import { describe, expect, it } from 'vitest';
import { ReglageDuSon, Sauvegardes, type VieDAvant } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';
import { PAS } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import type { Monde, NomBoss } from '../src/regles/monde';
import { avancerPartie, bonusMaintenant, bossDuMoment, commencerZone, copierPartie, coupsPortes, creerPartie, etatDuBoss, rendreLesCoups, type Partie } from '../src/regles/partie';
import { aRetenir, derniereBouee, reprendre, retenir, seReprend, verifier, VERSION } from '../src/regles/sauvegarde';

const RIEN: Commandes = { gauche: false, droite: false, saut: false };
const DROITE: Commandes = { ...RIEN, droite: true };
function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};
/** Ferme la page : il ne reste que du texte. */
const parLaMemoire = (partie: Partie, niveau: number): Partie => {
  const { monde, reglages, cle } = NIVEAUX[niveau]!;
  const m = memoire();
  new Sauvegardes(() => m).garder('seul', cle, retenir(partie));
  return reprendre(monde, reglages, new Sauvegardes(() => m).lire('seul', cle)!);
};
/** La même partie, après une mort : la référence de la règle unique. */
function apresUneMort(partie: Partie, niveau: number): Partie {
  const { reglages } = NIVEAUX[niveau]!;
  const copie = copierPartie(partie);
  Object.assign(copie, { lancee: true, etat: 'mort', attenteRetour: 0 });
  expect(avancerPartie(copie, RIEN, reglages)).toContain('retour');
  return copie;
}
const noms = (monde: Monde, faits: ReadonlySet<number>): string[] => [...faits].map((i) => `${monde.objets[i]!.type} ${monde.objets[i]!.col}.${monde.objets[i]!.lig}`).sort();

/** Une partie où Kaka vient de passer cette bouée, avec tout ce qu'il a ramassé en route. */
function aLaBouee(niveau: number, n: number): Partie {
  const { monde, reglages } = NIVEAUX[niveau]!;
  const bouees = monde.objets.map((o, i) => [i, o] as const).filter(([, o]) => o.type === 'passage').sort(([, a], [, b]) => monde.zones.findIndex((z) => z.numero === a.zone) - monde.zones.findIndex((z) => z.numero === b.zone) || a.x - b.x);
  const [rang, bouee] = bouees[n]!;
  const partie = commencerZone(monde, reglages, bouee.zone, 100, 77 + n);
  partie.passage = { position: { x: bouee.x, y: bouee.y }, taille: 41 + n * 3 };
  const avant = monde.objets.map((o, i) => [i, o] as const).filter(([, o]) => o.zone < bouee.zone || (o.zone === bouee.zone && o.x <= bouee.x));
  const grains = avant.filter(([, o]) => o.type === 'grain').filter((_, i) => i % 3 !== 0);
  partie.faits = new Set([...grains.map(([i]) => i), ...avant.filter(([, o]) => o.type === 'graineVie' || o.type === 'passage').map(([i]) => i), rang]);
  Object.assign(partie, { grains: grains.length, vies: 1 + (n % 4), coeurs: 4, chrono: 200.123 - n * 7, temps: 40 + n * 9 + PAS / 3, lancee: true });
  return partie;
}

const COMBIEN = NIVEAUX.map(({ monde }) => monde.objets.filter((o) => o.type === 'passage').length);
it('les trois niveaux ont treize bouées', () => {
  expect(COMBIEN.reduce((a, b) => a + b, 0)).toBe(13);
});

describe.each(NIVEAUX.map((f, i) => [f.nom, i] as const))('%s', (_, niveau) => {
  const { monde, reglages } = NIVEAUX[niveau]!;
  it.each(Array.from({ length: COMBIEN[niveau]! }, (_, n) => n))('bouée %i : même place, mêmes grains, mêmes vies, même chrono qu’après une mort', (n) => {
    const partie = aLaBouee(niveau, n);
    const apres = parLaMemoire(partie, niveau);
    const reference = apresUneMort(partie, niveau);
    expect(derniereBouee(apres)).toBe(derniereBouee(partie));
    expect([apres.kaka.x, apres.kaka.y, apres.kaka.taille]).toEqual([reference.kaka.x, reference.kaka.y, reference.kaka.taille]);
    expect([apres.grains, apres.vies, apres.coeurs, apres.chrono, apres.temps, apres.graine]).toEqual([partie.grains, partie.vies, partie.coeurs, partie.chrono, partie.temps, partie.graine]);
    expect(noms(monde, apres.faits)).toEqual(noms(monde, reference.faits));
    expect([apres.rang, etatDuBoss(apres)]).toEqual([partie.rang, etatDuBoss(partie)]);
    expect(apres.monde.tuiles).toEqual(reference.monde.tuiles);
    // Rien ne bouge avant la première touche.
    expect([apres.lancee, apres.etat]).toEqual([false, 'jeu']);
    const avant = JSON.stringify([apres.chrono, apres.kaka, apres.rats]);
    for (let i = 0; i < 120; i++) avancerPartie(apres, RIEN, reglages);
    expect(JSON.stringify([apres.chrono, apres.kaka, apres.rats])).toBe(avant);
    avancerPartie(apres, DROITE, reglages);
    expect(apres.chrono).toBeLessThan(partie.chrono);
  });

  it('avant la première bouée, on reprend au début du niveau avec les mêmes règles', () => {
    const partie = creerPartie(monde, reglages, undefined, 5);
    for (let i = 0; i < 90; i++) avancerPartie(partie, DROITE, reglages);
    partie.vies = 2;
    const apres = parLaMemoire(partie, niveau);
    expect(derniereBouee(apres)).toBeUndefined();
    expect([apres.kaka.x, apres.kaka.y]).toEqual([monde.depart.x, monde.depart.y]);
    expect([apres.vies, apres.chrono, apres.grains]).toEqual([2, partie.chrono, partie.grains]);
  });

  it('un trognon mangé depuis la bouée revient, un grain et une graine de vie restent pris', () => {
    const partie = aLaBouee(niveau, 0);
    const libre = (type: string): number[] => [...monde.objets.keys()].filter((i) => monde.objets[i]!.type === type && !partie.faits.has(i));
    // Le festival n'a pas de trognon : un objet qui attend encore fait l'affaire.
    const [trognon, grain, graine] = [(libre('trognon')[0] ?? libre('grain')[1])!, libre('grain')[0]!, (libre('graineVie')[0] ?? libre('grain')[2])!];
    partie.faits = new Set([...partie.faits, trognon, grain, graine]);
    partie.aRendre = [trognon];
    partie.grains += monde.objets[graine]!.type === 'grain' ? 2 : 1;
    const apres = parLaMemoire(partie, niveau);
    expect([apres.faits.has(trognon), apres.faits.has(grain), apres.faits.has(graine), apres.grains]).toEqual([false, true, true, partie.grains]);
  });
});

const ANTRES = NIVEAUX.flatMap(({ monde }, niveau) => monde.regles.boss.map((boss) => [boss, niveau] as const));
/** Kaka vient de passer la bouée de cet antre. */
function devant(boss: NomBoss, niveau: number): Partie {
  const { monde, reglages } = NIVEAUX[niveau]!;
  const antre = monde.zones.filter((z) => z.role === 'antre')[monde.regles.boss.indexOf(boss)]!;
  const partie = commencerZone(monde, reglages, antre.numero, 100, 9);
  expect([bossDuMoment(partie), derniereBouee(partie)?.zone]).toEqual([boss, antre.numero]);
  partie.lancee = true;
  avancerPartie(partie, RIEN, reglages);
  expect(etatDuBoss(partie)).toBe('combat');
  return partie;
}
describe.each(ANTRES)('%s', (boss, niveau) => {
  const { reglages } = NIVEAUX[niveau]!;
  it.each([1, 2])('touché %i fois : il garde ses coups, et le combat reprend', (coups) => {
    const partie = devant(boss, niveau);
    rendreLesCoups(partie, coups, boss === 'zonzon' ? -1 : 0);
    const apres = parLaMemoire(partie, niveau);
    expect([bossDuMoment(apres), etatDuBoss(apres), coupsPortes(apres)]).toEqual([boss, 'combat', coups]);
    expect(apres.monde.tuiles).toEqual(apresUneMort(partie, niveau).monde.tuiles);
    expect(apres.zonzon?.panne ?? 0).toBe(boss === 'zonzon' ? -1 : 0);
    for (let i = 0; i < 200; i++) avancerPartie(apres, i === 0 ? DROITE : RIEN, reglages);
    expect(coupsPortes(apres)).toBe(coups);
  });
  it('pas encore touché : il se présente de nouveau', () => {
    const apres = parLaMemoire(devant(boss, niveau), niveau);
    expect([etatDuBoss(apres), coupsPortes(apres)]).toEqual(['absent', 0]);
    avancerPartie(apres, DROITE, reglages);
    expect(etatDuBoss(apres)).toBe('combat');
  });
  it('battu, même à l’instant : il ne se relève pas, et sa sortie est ouverte', () => {
    const partie = devant(boss, niveau);
    rendreLesCoups(partie, 3);
    expect(etatDuBoss(partie)).toBe('à terre');
    const apres = parLaMemoire(partie, niveau);
    expect([bossDuMoment(apres), etatDuBoss(apres), coupsPortes(apres)]).toEqual([boss, 'vaincu', 3]);
    const encore = parLaMemoire(apres, niveau);
    expect(etatDuBoss(encore)).toBe('vaincu');
    expect(encore.monde.tuiles).toEqual(apres.monde.tuiles);
    // La salle n'est plus fermée à droite : ses tuiles ont changé depuis le combat.
    expect(apres.monde.tuiles).not.toEqual(apresUneMort(devant(boss, niveau), niveau).monde.tuiles);
  });
});

describe('Quand sauvegarder', () => {
  const { monde, reglages } = NIVEAUX[0]!;
  it('à chaque bouée, vie perdue ou gagnée, et coup porté', () => {
    const avant = devant('raoul', 0);
    const change = (quoi: (p: Partie) => void): boolean => {
      const apres = copierPartie(avant);
      quoi(apres);
      return aRetenir(avant, apres);
    };
    expect(change(() => undefined)).toBe(false);
    expect(change((p) => (p.kaka.x += 5))).toBe(false);
    expect(change((p) => p.vies--)).toBe(true);
    expect(change((p) => p.vies++)).toBe(true);
    expect(change((p) => (p.passage = { ...p.passage }))).toBe(true);
    expect(change((p) => p.raoul!.dents--)).toBe(true);
  });
  it('une vie perdue l’est dès l’instant de la mort, et la dernière ne se reprend pas', () => {
    const partie = creerPartie(monde, reglages);
    partie.lancee = true;
    partie.kaka.taille = 1e-9;
    const avant = copierPartie(partie);
    // Dans l'eau, ou presque : il finit de fondre.
    partie.kaka.x = monde.objets.find((o) => o.type === 'aideEau')!.x;
    for (let i = 0; i < 600 && partie.etat !== 'mort'; i++) {
      partie.kaka.taille = Math.min(partie.kaka.taille, 0.01);
      avancerPartie(partie, DROITE, reglages);
    }
    expect(partie.etat).toBe('mort');
    expect(aRetenir(avant, partie)).toBe(true);
    expect(parLaMemoire(partie, 0).vies).toBe(reglages.vies.depart - 1);
    expect(parLaMemoire(partie, 0).chrono).toBe(partie.chrono);
    expect(seReprend(partie)).toBe(true);
    expect(seReprend({ ...partie, vies: 0 })).toBe(false);
    expect(seReprend({ ...partie, etat: 'fin' })).toBe(false);
  });
  it('le bonus affiché est celui de l’arrivée', () => {
    const partie = commencerZone(monde, reglages, 6, 66);
    Object.assign(partie, { lancee: true, grains: 12, chrono: 93.4 });
    let bonus = 0;
    for (let i = 0; i < 2000 && !partie.fin; i++) {
      bonus = bonusMaintenant(partie, reglages);
      avancerPartie(partie, { ...DROITE, saut: i % 40 < 20 }, reglages);
    }
    const { score, grains } = partie.fin!;
    expect(partie.fin!.type).not.toBe('epuration');
    expect(Math.abs(score - grains * reglages.score.grain - bonus)).toBeLessThanOrEqual(reglages.score.seconde + reglages.score.point);
    expect(bonusMaintenant(partie, reglages)).toBe(score - grains * reglages.score.grain);
  });
});

describe('La mémoire', () => {
  const retenu = retenir(aLaBouee(0, 1));
  const avant: VieDAvant[] = [{ niveau: 'egouts', score: 9850, grains: 41 }];
  it('une sauvegarde pour l’aventure, et une par niveau joué seul', () => {
    const m = memoire();
    const s = new Sauvegardes(() => m);
    const avec = (vies: number) => ({ ...retenu, vies });
    s.garder('aventure', 'station', avec(1), avant);
    s.garder('seul', 'egouts', avec(2));
    s.garder('seul', 'station', avec(3));
    const relu = new Sauvegardes(() => m);
    expect([relu.lire('aventure', 'station', avant)?.vies, relu.lire('seul', 'egouts')?.vies, relu.lire('seul', 'station')?.vies, relu.lire('seul', 'festival')]).toEqual([1, 2, 3, undefined]);
    relu.effacer('seul', 'egouts');
    expect([relu.lire('seul', 'egouts'), relu.lire('seul', 'station')?.vies, relu.lire('aventure', 'station', avant)?.vies]).toEqual([undefined, 3, 1]);
  });
  it('en aventure, elle ne vaut que pour la vie en cours : mêmes vies d’avant, mêmes scores', () => {
    const m = memoire();
    new Sauvegardes(() => m).garder('aventure', 'station', retenu, avant);
    const s = new Sauvegardes(() => m);
    expect(s.lire('aventure', 'station', avant)).toEqual(JSON.parse(JSON.stringify(retenu)));
    expect(s.lire('aventure', 'station', [])).toBeUndefined();
    expect(s.lire('aventure', 'station', [{ ...avant[0]!, score: 9000 }])).toBeUndefined();
    expect(s.lire('aventure', 'festival', avant)).toBeUndefined();
  });
  it('abîmée, d’une autre version ou d’un autre niveau : elle ne bloque jamais le jeu', () => {
    const bon = { version: VERSION, mode: 'seul', niveau: 'egouts', avant: [], partie: retenu };
    const lire = (texte: string) => new Sauvegardes(() => memoire({ 'kaka-sauvegarde-egouts': texte })).lire('seul', 'egouts');
    expect(lire(JSON.stringify(bon))).toBeDefined();
    const texte = JSON.stringify(bon);
    for (const abime of ['', 'abc', 'null', '[]', '{}', '12', texte.slice(0, -40), texte.slice(5)]) expect(lire(abime), abime).toBeUndefined();
    for (const faux of [{ version: 0 }, { version: 99 }, { mode: 'aventure' }, { niveau: 'station' }, { partie: null }, { partie: 3 }]) expect(lire(JSON.stringify({ ...bon, ...faux }))).toBeUndefined();
    const partie = { bouee: 12, taille: 'grand', objets: null, vies: 0, coeurs: -1, chrono: 0, temps: null, graine: 'x', boss: 4, battus: 'raoul', coups: 7, panne: 3, vus: [1] };
    for (const [cle, valeur] of Object.entries(partie)) expect(verifier({ ...retenu, [cle]: valeur }), cle).toBeUndefined();
    expect(verifier({ ...retenu, objets: { licorne: ['1.2'] } })).toBeUndefined();
  });
  it('si la bouée n’existe plus, on reprend au début du niveau, à neuf', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const partie = reprendre(monde, reglages, { ...retenu, bouee: '999.1', vies: 1, chrono: 3 });
    expect([partie.kaka.x, partie.vies, partie.chrono, partie.grains, partie.faits.size]).toEqual([monde.depart.x, reglages.vies.depart, reglages.chrono.duree, 0, 0]);
  });
  it('un niveau qui a changé garde ce qui existe encore, et un boss inconnu ne gêne personne', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const partie = reprendre(monde, reglages, { ...retenu, objets: { ...retenu.objets, grain: ['1.1', ...retenu.objets.grain!.slice(0, 2)] }, boss: 'inconnu', battus: ['autre'], coups: 2 });
    expect([partie.grains, coupsPortes(partie), etatDuBoss(partie)]).toEqual([2, 0, 'absent']);
  });
  it('sans mémoire du tout, elle le dit, et la partie vit le temps de la visite', () => {
    const s = new Sauvegardes(interdite);
    expect(s.refusees).toBe(false);
    expect(s.garder('seul', 'egouts', retenu)).toBe(false);
    expect([s.refusees, s.lire('seul', 'egouts')?.vies]).toEqual([true, retenu.vies]);
    s.effacer('seul', 'egouts');
    expect(s.lire('seul', 'egouts')).toBeUndefined();
  });
  it('un vieil onglet qui se ferme n’écrase pas une partie plus avancée', () => {
    const m = memoire();
    const [vieux, neuf] = [new Sauvegardes(() => m), new Sauvegardes(() => m)];
    vieux.garder('seul', 'egouts', retenu);
    neuf.garder('seul', 'egouts', { ...retenu, grains: 50, vies: 5 } as typeof retenu);
    expect(vieux.garder('seul', 'egouts', retenu)).toBe(true);
    expect(neuf.lire('seul', 'egouts')?.vies).toBe(5);
  });
});

describe('Le son', () => {
  const lire = (m: ReturnType<typeof memoire>) => { const s = new ReglageDuSon(() => m); return [s.musique, s.bruitages]; };
  it('tout est allumé par défaut, et un son coupé avant la mise à jour reste coupé', () => {
    expect(lire(memoire())).toEqual([true, true]);
    expect(lire(memoire({ 'kaka-son': 'oui' }))).toEqual([true, true]);
    expect(lire(memoire({ 'kaka-son': 'non' }))).toEqual([false, false]);
    expect(lire({ ...memoire(), getItem: interdite } as never)).toEqual([true, true]);
  });
  it('la musique et les bruitages se règlent à part, et se retiennent', () => {
    const m = memoire();
    const s = new ReglageDuSon(() => m);
    s.basculer('musique');
    expect([s.musique, s.bruitages, s.son, ...lire(m)]).toEqual([false, true, true, false, true]);
    s.basculer('bruitages');
    expect([s.son, ...lire(m)]).toEqual([false, false, false]);
    s.basculer('musique');
    expect(lire(m)).toEqual([true, false]);
  });
  it('le bouton « Son » coupe tout, puis rend le même mélange', () => {
    const m = memoire({ 'kaka-musique': 'non' });
    const s = new ReglageDuSon(() => m);
    s.basculerTout();
    expect([s.son, m.contenu['kaka-son']]).toEqual([false, 'non']);
    const apres = new ReglageDuSon(() => m);
    apres.basculerTout();
    expect([apres.musique, apres.bruitages]).toEqual([false, true]);
  });
});
