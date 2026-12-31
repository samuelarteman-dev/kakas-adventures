// Dans les niveaux 1 et 2, on voit d'abord où marcher et où est Kaka. Le décor ne prend jamais les couleurs du jeu.
import { describe, expect, it } from 'vitest';
import { LISERES } from '../src/affichage/animation';
import { BLOCS } from '../src/dessins/matieres';
import { aUneParoi, batirParoi } from '../src/dessins/parois';
import { NIVEAUX } from '../src/niveau/niveaux';
import { QUARTIERS } from '../src/niveau/quartiers';
import { TUILE } from '../src/reglages';
import { tuileEn, TUILES, type Monde, type Zone } from '../src/regles/monde';

type Rvb = readonly [number, number, number];
const lire = (p: number): Rvb => [p & 255, (p >> 8) & 255, (p >> 16) & 255];
const hexa = (h: string): Rvb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rvb;
const lin = (v: number): number => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const clarte = ([r, v, b]: Rvb): number => 0.2126 * lin(r) + 0.7152 * lin(v) + 0.0722 * lin(b);
const contraste = (a: number, b: number): number => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const LIEUX = NIVEAUX.slice(0, 2).flatMap(({ monde }) => monde.zones.filter((z) => aUneParoi(z.decor)).flatMap((zone) => QUARTIERS[zone.decor]!.map((q) => ({ nom: q.nom, q, zone, monde }))));

/** Les pixels du mur que rien ne cache, dans la bande où Kaka se promène. */
function* mur(monde: Monde, zone: Zone, debut: number, fin: number): Generator<Rvb> {
  const { calque } = batirParoi(monde, zone);
  const couche = zone.role === 'chute';
  for (let y = couche ? 0 : 56; y < (couche ? calque.h : 160); y += 3) for (let x = debut * TUILE; x < Math.min(calque.l, fin * TUILE); x += 3) {
    if (tuileEn(monde, zone.col + Math.floor(x / TUILE), zone.lig + Math.floor(y / TUILE)) !== TUILES.VIDE) continue;
    const p = calque.lire(x, y);
    if (p !== 0) yield lire(p);
  }
}

describe.each(LIEUX)('$nom', ({ q, zone, monde }) => {
  it('le liseré de Kaka se détache du mur : trois contre un au moins', () => {
    // À l'arrivée, il n'y a pas de mur : c'est le ciel qu'on voit, et les images de contrôle s'en chargent.
    if (zone.role === 'arrivee') return;
    const l = clarte(hexa(LISERES[q.lisere]));
    const rapports = [...mur(monde, zone, q.debut, q.fin)].map((p) => contraste(clarte(p), l)).sort((a, b) => a - b);
    const part = rapports.filter((r) => r >= 3).length / rapports.length;
    expect({ milieu: rapports[rapports.length >> 1]! >= 3, part: part >= 0.85 ? 'assez' : part }).toEqual({ milieu: true, part: 'assez' });
  });

  it('au moins dix objets différents dorment dans le sol', () => {
    const bloc = BLOCS[q.cle];
    if (zone.role === 'arrivee') return;
    expect(new Set(bloc!.dedans).size).toBeGreaterThanOrEqual(10);
  });

  it('le mur ne prend ni le bleu de l’eau, ni l’or des grains, ni le vert de la javel', () => {
    const interdites: Record<string, (p: Rvb) => boolean> = {
      eau: ([r, v, b]) => b > 185 && b - r > 95 && b - v > 28,
      or: ([r, v, b]) => r > 235 && v > 165 && b < 95,
      javel: ([r, v, b]) => v > 215 && r > 170 && b < 90,
    };
    const pixels = [...mur(monde, zone, q.debut, q.fin)];
    for (const [nom, est] of Object.entries(interdites)) expect([nom, pixels.filter(est).length / Math.max(1, pixels.length)]).toEqual([nom, 0]);
  });
});
