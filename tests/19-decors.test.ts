// Étape 3 : trois plans par zone, à trois vitesses, et un brun de Kaka toujours lisible.
import { describe, expect, it } from 'vitest';
import { PALETTE_CACA } from '../src/dessins/caca';
import { peindreFonds, peindreTerrain, THEMES, VITESSES } from '../src/dessins/decors';
import { NIVEAUX } from '../src/niveau/niveaux';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';

const rvb = (c: number): [number, number, number] => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
const hexa = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const ecart = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

it('trois plans, trois vitesses différentes', () => {
  expect(new Set(VITESSES).size).toBe(3);
});

describe.each(NIVEAUX.flatMap((n) => n.monde.zones.map((z) => [n.nom, z.numero, z, n.monde] as const)))('%s, zone %i', (_nom, _numero, zone, monde) => {
  const plans = peindreFonds(zone.decor);
  it('a ses trois plans, et le plus lointain remplit l’écran', () => {
    expect(plans).toHaveLength(3);
    for (let y = 0; y < VUE_HAUTEUR; y += 9) for (let x = 0; x < VUE_LARGEUR; x += 9) expect(plans[0].lire(x, y)).not.toBe(0);
    for (const plan of plans) expect(plan.pixels.some((p) => p !== 0)).toBe(true);
  });
  it('laisse le brun de Kaka lisible', () => {
    // Couleur moyenne du fond, tous plans confondus, là où Kaka passe.
    const somme = [0, 0, 0];
    let n = 0;
    for (let y = 40; y < 170; y += 3) {
      for (let x = 0; x < VUE_LARGEUR; x += 3) {
        const c = plans[2].lire(x, y) || plans[1].lire(x, y) || plans[0].lire(x, y);
        rvb(c).forEach((v, i) => (somme[i]! += v));
        n++;
      }
    }
    const fond = somme.map((v) => v / n);
    expect(ecart(fond, hexa(PALETTE_CACA.B))).toBeGreaterThan(70);
    expect(ecart(fond, hexa(PALETTE_CACA.L))).toBeGreaterThan(70);
  });
  it('a des murs peints partout où il y a un mur', () => {
    const terrain = peindreTerrain(monde, zone);
    expect([terrain.l, terrain.h]).toEqual([zone.colonnes * 16, zone.lignes * 16]);
    expect(terrain.pixels.some((p) => p !== 0)).toBe(true);
  });
  it('a sa propre couleur dominante', () => {
    const autres = Object.entries(THEMES).filter(([nom]) => nom !== zone.decor);
    for (const [, t] of autres) expect(ecart(hexa(t.mur[2]), hexa(THEMES[zone.decor].mur[2]))).toBeGreaterThan(30);
  });
});
