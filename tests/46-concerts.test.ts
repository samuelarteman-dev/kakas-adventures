// Festival, version 2, preuve 8 : six morceaux, chacun avec son rythme de batterie et ses instruments. Et la foule autour.
import { describe, expect, it } from 'vitest';
import { FESTIVAL } from '../src/niveau/festival';
import { REGLAGES_FESTIVAL as RF } from '../src/reglages';
import { clameurs } from '../src/son/ambiance';
import { CONCERTS, type Concert, type NomConcert } from '../src/son/concerts';
import { hauteurDe, MORCEAUX } from '../src/son/morceaux';

const SIX = ['hymne', 'house', 'trance', 'acide', 'hardcore', 'rock'] as const satisfies readonly NomConcert[];
const timbres = (c: Concert): string[] => [...new Set(c.voix.map((v) => v.timbre))];

describe('Preuve 8 : six morceaux qu’on ne confond pas', () => {
  it('tous à 120 battements par minute, calés sur l’horloge du jeu', () => {
    for (const nom of SIX) expect(CONCERTS[nom].pas * 4, nom).toBe(RF.battement.duree);
  });
  it('chacun ses instruments : aucun ne sert deux fois, aucun ne vient des niveaux 1 et 2', () => {
    const tous = SIX.flatMap((nom) => timbres(CONCERTS[nom]));
    expect(new Set(tous).size).toBe(tous.length);
    const anciens = new Set(Object.values(MORCEAUX).flatMap((m) => m.voix.map((v) => v.timbre as string)));
    expect(tous.filter((t) => anciens.has(t))).toEqual([]);
  });
  it('chacun sa batterie : ni le même rythme, ni la même caisse', () => {
    expect(new Set(SIX.map((nom) => CONCERTS[nom].kit)).size).toBe(6);
    const rythmes = SIX.map((nom) => JSON.stringify(CONCERTS[nom].batterie));
    expect(new Set(rythmes).size).toBe(6);
    // Deux secondes suffisent : la première mesure est déjà différente, pour chaque paire de morceaux.
    const mesure = (nom: NomConcert): string => Object.entries(CONCERTS[nom].batterie!).map(([peau, m]) => peau + m[0]).join(' ');
    expect(new Set(SIX.map(mesure)).size).toBe(6);
  });
  it('house : grosse caisse sur chaque temps, charleston ouvert entre les temps, basse à contretemps', () => {
    const { batterie, voix } = CONCERTS.house;
    expect(batterie!.k).toEqual(['x---x---x---x---']);
    expect(batterie!.o).toEqual(['--x---x---x---x-']);
    expect(voix.find((v) => v.timbre === 'rebond')!.notes.every((n) => n.debut % 4 !== 0)).toBe(true);
  });
  it('trance : l’arpège joue à chaque double croche, et il monte toujours', () => {
    const { notes } = CONCERTS.trance.voix[0]!;
    for (let pas = 0; pas < CONCERTS.trance.longueur - 1; pas++) {
      const [ici, apres] = [pas, pas + 1].map((p) => notes.filter((n) => n.debut === p && (n.force ?? 1) > 0.3).map((n) => n.hauteur));
      expect(ici!.length).toBeGreaterThan(0);
      // Chaque note en trouve une plus haute juste après. Seul un changement d'accord peut la faire hésiter, de deux tons au plus.
      const marge = (pas + 1) % 16 === 0 ? -4 : 1;
      expect(ici!.some((h) => apres!.some((k) => k >= h + marge && k <= h + 9)), `pas ${pas}`).toBe(true);
    }
  });
  it('techno acide : la basse glisse, mord, et ne se tait presque jamais', () => {
    const { notes } = CONCERTS.acide.voix[0]!;
    expect(notes.filter((n) => n.glisse).length).toBeGreaterThan(15);
    expect(notes.length / CONCERTS.acide.longueur).toBeGreaterThan(0.75);
  });
  it('hardcore : grosse caisse deux fois par temps, une sirène, et des montées d’une octave en une demi-mesure', () => {
    const { batterie, voix } = CONCERTS.hardcore;
    expect(batterie!.k![0]).toBe('x-x-x-x-x-x-x-x-');
    const fusee = voix.find((v) => v.timbre === 'fusee')!.notes.slice(0, 16);
    expect(fusee.map((n) => n.hauteur)).toEqual(Array.from({ length: 16 }, (_, i) => fusee[0]!.hauteur + i));
    expect(fusee[15]!.debut - fusee[0]!.debut).toBeLessThanOrEqual(8);
    expect(timbres(CONCERTS.hardcore)).toContain('sirene');
  });
  it('rock : un riff de trois notes, répété, sur des guitares saturées', () => {
    const { notes } = CONCERTS.rock.voix.find((v) => v.timbre === 'corde')!;
    const riff = (mesure: number): number[] => notes.filter((n) => Math.floor(n.debut / 16) === mesure).map((n) => n.hauteur).slice(0, 3);
    const trois = ['E2', 'Bb2', 'A2'].map(hauteurDe);
    expect([0, 1, 2, 3, 4, 5, 7].map(riff)).toEqual(Array(7).fill(trois));
  });
  it('aucune note ne dépasse sa boucle, et chaque boucle tombe juste sur la mesure', () => {
    for (const [nom, c] of Object.entries(CONCERTS)) {
      expect(c.longueur % 16, nom).toBe(0);
      expect(c.longueur * c.pas, nom).toBeGreaterThan(15);
      for (const { notes } of c.voix) for (const n of notes) {
        expect(n.debut, nom).toBeGreaterThanOrEqual(0);
        expect(n.debut, nom).toBeLessThan(c.longueur);
        expect(n.hauteur).toBeGreaterThanOrEqual(hauteurDe('E2'));
        expect(n.hauteur).toBeLessThanOrEqual(hauteurDe('A6'));
      }
      for (const m of Object.values(c.batterie ?? {}).flat()) expect(m, nom).toMatch(/^[xo-]{16}$/);
    }
  });
});

describe('Qui joue quand', () => {
  it('chaque scène du festival a son morceau', () => {
    const { musiques, boss, fins } = FESTIVAL;
    expect([musiques.ouverture, musiques.parcours, musiques.zones![3], boss[0]!.musique, musiques.zones![5], boss[1]!.musique]).toEqual([...SIX]);
    expect((['grain', 'entier', 'engrais'] as const).map((f) => fins[f]!.musique(Infinity))).toEqual(['finRock', 'finGuitare', 'finHarmonica']);
  });
});

describe('La foule', () => {
  const entre = (avant: number, apres: number, scande = false, de = 1) => clameurs(avant, apres, RF, { scande, drop: undefined, de }).map(([b]) => b);
  it('hurle à chaque drop : à 8 s, puis toutes les 16 s, et jamais ailleurs', () => {
    const cris: number[] = [];
    for (let i = 1; i <= 60 * 60; i++) if (entre((i - 1) / 60, i / 60).includes('acclame')) cris.push(Math.round((i / 60) * 10) / 10);
    expect(cris).toEqual([8, 24, 40, 56]);
  });
  it('scande trois temps sur quatre quand il reste 30 secondes, et se tait sinon', () => {
    let [avec, sans] = [0, 0];
    for (let i = 1; i <= 8 * 60; i++) {
      avec += entre((i - 1) / 60, i / 60, true).filter((b) => b === 'scande').length;
      sans += entre((i - 1) / 60, i / 60).length;
    }
    expect([avec, sans]).toEqual([12, 1]);
  });
  it('un sifflet ou un micro raté de temps en temps, au hasard', () => {
    expect(entre(1, 1 + 1 / 60, false, 0)).toEqual(['sifflets']);
    expect(entre(1, 1 + 1 / 60, false, 0.0018)).toEqual(['micro']);
  });
});
