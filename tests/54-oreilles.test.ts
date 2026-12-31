// Les bruits des murs : chacun à sa place, et personne ne radote.
import { describe, expect, it } from 'vitest';
import { Oreilles, type Oreille } from '../src/affichage/oreilles';
import { batirParoi } from '../src/dessins/parois';
import { NIVEAUX } from '../src/niveau/niveaux';
import { PAS, TUILE } from '../src/reglages';
import type { NomDecor } from '../src/regles/monde';

/** Kaka traverse toute la zone à sa vitesse de marche. On note tout ce qu'il entend. */
function traverser(rang: number, decor: NomDecor, { vitesse = 110, humeur = 'calme' as Oreille['humeur'], drop = Infinity } = {}): { bruit: string; force: number; t: number }[] {
  const { monde } = NIVEAUX[rang]!;
  const zone = monde.zones.find((z) => z.decor === decor)!;
  const paroi = batirParoi(monde, zone);
  const oreilles = new Oreilles();
  const y = (zone.lig + 9) * TUILE;
  const ici = (t: number): Oreille => ({ temps: t, kaka: { x: zone.col * TUILE + 8 + vitesse * t, y }, humeur: t > 1 ? humeur : 'calme', depuis: t >= drop ? t - drop : Infinity });
  const entendu = [];
  for (let t = 0; vitesse * t < zone.colonnes * TUILE - 16; t += PAS) for (const [bruit, force] of oreilles.ecouter(paroi, zone, ici(t), ici(t + PAS))) entendu.push({ bruit, force, t });
  return entendu;
}
const quoi = (liste: { bruit: string }[]): string[] => [...new Set(liste.map((e) => e.bruit))].sort();

describe('les bruits des murs', () => {
  it('l’accordéon joue sur les quais et à la ville des rats', () => {
    expect(quoi(traverser(0, 'grandEgout'))).toContain('accordeon');
  });
  it('la chasse d’en haut fait passer la bosse, puis rire les rats, une seule fois chacun', () => {
    const e = traverser(0, 'grandEgout', { drop: 3 }).filter(({ bruit }) => bruit === 'bosse' || bruit === 'rires');
    expect(e.map(({ bruit }) => bruit)).toEqual(['bosse', 'rires']);
    expect(e[0]!.t).toBeCloseTo(3, 1);
    expect(e[1]!.t).toBeCloseTo(4.9, 1);
  });
  it('quand un rat du décor est content, il rit', () => {
    expect(traverser(0, 'grandEgout', { humeur: 'bravo' }).filter(({ bruit }) => bruit === 'rires')).toHaveLength(1);
  });
  it('à la quarantaine, les microbes acclament Kaka', () => {
    expect(quoi(traverser(1, 'labo'))).toEqual(expect.arrayContaining(['microbes', 'oeil']));
  });
  it('dans la serre, les fleurs se tournent, et ODILE aussi', () => {
    expect(quoi(traverser(1, 'serre'))).toEqual(expect.arrayContaining(['fleurs', 'oeil']));
  });
  it('dans la salle d’ODILE, c’est elle en vrai : les murs se taisent', () => {
    expect(quoi(traverser(1, 'salleOdile'))).not.toContain('oeil');
  });
  it('ça reste du décor : jamais plus d’un bruit des murs toutes les 1,5 seconde en moyenne', () => {
    for (const [rang, decor] of [[0, 'grandEgout'], [0, 'vieuxReseau'], [1, 'labo'], [1, 'serre']] as const) {
      const e = traverser(rang, decor);
      const duree = (NIVEAUX[rang]!.monde.zones.find((z) => z.decor === decor)!.colonnes * TUILE) / 110;
      expect(e.length / duree, `${decor} : ${e.length} bruits en ${duree.toFixed(0)} s`).toBeLessThan(1 / 1.5);
    }
  });
});
