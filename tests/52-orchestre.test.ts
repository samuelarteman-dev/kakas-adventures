// Les musiques des égouts et de la station : un morceau par quartier, l'air de la ballade partout dans les égouts, et une chute qui s'emballe.
import { describe, expect, it } from 'vitest';
import { EGOUTS } from '../src/niveau/egouts';
import type { Fiche } from '../src/niveau/fiche';
import { QUARTIERS, quartierEn, voisinEn } from '../src/niveau/quartiers';
import { STATION } from '../src/niveau/station';
import { TUILE } from '../src/reglages';
import { CONCERTS, type NomConcert } from '../src/son/concerts';
import { FLEURS_CHANTENT } from '../src/son/concerts-station';
import { eclatDe } from '../src/son/eclat';
import { hauteurDe, MORCEAUX } from '../src/son/morceaux';
import { VOISINS_ENTENDUS } from '../src/son/voisins';
import { ecouterConcert } from './oreille';

const musiquesDe = ({ musiques, boss }: Fiche): NomConcert[] => [...new Set([musiques.parcours, ...Object.values(musiques.quartiers!), boss[0]!.musique])] as NomConcert[];
const zone = (fiche: Fiche, decor: string) => fiche.monde.zones.find((z) => z.decor === decor)!;

describe('Un morceau par quartier', () => {
  it('six dans les égouts, six dans la station', () => {
    expect(musiquesDe(EGOUTS)).toEqual(['dub', 'gouttes', 'fanfare', 'tripHop', 'ballade', 'funk']);
    expect(musiquesDe(STATION)).toEqual(['bossa', 'apesanteur', 'eprouvettes', 'serre', 'valse', 'procedure']);
  });
  it('chaque quartier des égouts a la sienne, sauf le club : là, c’est Raoul qui choisit', () => {
    for (const { cle } of Object.values(QUARTIERS).flat()) if (cle !== 'club' && EGOUTS.monde.zones.some((z) => QUARTIERS[z.decor]?.some((q) => q.cle === cle))) expect(EGOUTS.musiques.quartiers![cle], cle).toBeDefined();
  });
  it('dans un même niveau, deux morceaux n’ont ni le même tempo ni les mêmes instruments', () => {
    for (const fiche of [EGOUTS, STATION]) {
      const noms = musiquesDe(fiche);
      expect(new Set(noms.map((n) => CONCERTS[n].pas)).size).toBe(noms.length);
      expect(new Set(noms.map((n) => CONCERTS[n].voix.map((v) => v.timbre).sort().join())).size).toBe(noms.length);
    }
  });
});

describe('L’air de la ballade revient partout, déguisé', () => {
  /** Les cinq premières notes : elles montent, montent encore, et retombent. */
  const air = MORCEAUX.ballade.voix[0]!.notes.slice(0, 5).map((n) => n.hauteur);
  const ecarts = (notes: readonly { hauteur: number }[]): string => notes.slice(1).map((n, i) => n.hauteur - notes[i]!.hauteur).join(' ');
  it.each(musiquesDe(EGOUTS))('dans « %s »', (nom) => {
    expect(CONCERTS[nom].voix.some((v) => ` ${ecarts(v.notes)} `.includes(` ${ecarts(air.map((hauteur) => ({ hauteur })))} `))).toBe(true);
  });
  it('à visage découvert sur la rivière : les mêmes notes que l’ancienne ballade, sur des cordes', () => {
    const [chant] = CONCERTS.ballade.voix;
    expect(chant!.timbre).toBe('archet');
    expect(chant!.notes).toEqual(MORCEAUX.ballade.voix[0]!.notes);
    expect(CONCERTS.valse.voix[0]!.notes.map((n) => n.hauteur)).toEqual(MORCEAUX.valse.voix[0]!.notes.map((n) => n.hauteur));
  });
});

describe('La musique suit Kaka', () => {
  const [siphon, colonne, reseau] = ['siphon', 'colonne', 'vieuxReseau'].map((d) => zone(EGOUTS, d)) as [ReturnType<typeof zone>, ReturnType<typeof zone>, ReturnType<typeof zone>];
  const en = (z: typeof siphon, col: number, lig: number) => ({ x: (z.col + col) * TUILE, y: (z.lig + lig) * TUILE });
  it('la chute s’emballe : au pas dans le siphon, presque deux fois plus vite tout en bas', () => {
    expect(eclatDe(siphon, en(siphon, 20, 10))).toBe(0);
    const chute = [0, 15, 30, 45, 60].map((lig) => eclatDe(colonne, en(colonne, 12, lig)));
    expect(chute).toEqual([...chute].sort((a, b) => a - b));
    expect(1 + CONCERTS.gouttes.elan! * chute.at(-1)!).toBeGreaterThan(1.75);
  });
  it('dans la file, les basses du club traversent le mur, de plus en plus fort. Avant, rien', () => {
    expect(CONCERTS.tripHop.voix.map((v) => v.timbre)).toContain('mur');
    expect(eclatDe(reseau, en(reseau, 100, 8))).toBe(0);
    const file = [165, 185, 205, 225, 242].map((col) => eclatDe(reseau, en(reseau, col, 8)));
    for (let i = 1; i < file.length; i++) expect(file[i]!).toBeGreaterThan(file[i - 1]!);
    expect(file.at(-1)).toBe(1);
    // Trois battements du club pour deux d'ici : 120 par minute, le tempo exact de Raoul.
    const [a, b] = CONCERTS.tripHop.voix.find((v) => v.timbre === 'mur')!.notes;
    expect((b!.debut - a!.debut) * CONCERTS.tripHop.pas).toBeCloseTo(CONCERTS.funk.pas * 4);
  });
  it('Raoul et les fleurs suivent l’horloge de la partie', () => {
    for (const nom of ['funk', 'serre'] as const) expect([CONCERTS[nom].mesure, CONCERTS[nom].pas * 4]).toEqual([true, 0.5]);
    const chœur = CONCERTS.serre.voix.find((v) => v.timbre === 'fleurs')!.notes;
    expect([...new Set(chœur.map((n) => n.debut % 16))]).toEqual([...FLEURS_CHANTENT]);
  });
  it('en chute, un voisin par étage, chacun sa musique', () => {
    const croises = Array.from({ length: colonne.lignes }, (_, lig) => voisinEn(colonne, en(colonne, 12, lig))).filter((v) => v !== undefined);
    expect([...new Set(croises)]).toEqual(VOISINS_ENTENDUS.map((_, i) => i));
    expect(voisinEn(siphon, en(siphon, 12, 5))).toBeUndefined();
    expect(new Set(VOISINS_ENTENDUS.map((c) => c.voix[0]!.timbre)).size).toBe(VOISINS_ENTENDUS.length);
    // Une seconde suffit pour l'entendre : la première note tombe tout de suite.
    for (const c of VOISINS_ENTENDUS) expect(Math.min(...c.voix.flatMap((v) => v.notes.map((n) => n.debut)))).toBe(0);
  });
});

it('chaque instrument sait jouer : aucun ne reste muet', () => {
  for (const nom of [...musiquesDe(EGOUTS), ...musiquesDe(STATION)]) expect(Number(ecouterConcert(CONCERTS[nom]).split(' ')[0]), nom).toBeGreaterThan(500);
});

it('ODILE répète sa politesse trois fois, chaque fois un demi-ton plus haut', () => {
  const { notes } = CONCERTS.procedure.voix.find((v) => v.timbre === 'robot')!;
  const phrase = (cran: number): number[] => notes.filter((n) => n.debut >= cran * 64 && n.debut < (cran + 1) * 64).map((n) => n.hauteur - cran);
  expect(phrase(1)).toEqual(phrase(0));
  expect(phrase(2)).toEqual(phrase(0));
  expect(phrase(0)[0]).toBe(hauteurDe('E4'));
});

it('un quartier tient sa musique d’un bord à l’autre', () => {
  const grand = zone(EGOUTS, 'grandEgout');
  expect(quartierEn(grand, en0(grand, 10))!.cle).toBe('quais');
  expect(quartierEn(grand, en0(grand, 100))!.cle).toBe('villeDesRats');
});
const en0 = (z: ReturnType<typeof zone>, col: number) => ({ x: (z.col + col) * TUILE });
