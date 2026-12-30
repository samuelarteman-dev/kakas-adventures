// Les rats du vrai niveau : ils marchent tout le temps, sans se chevaucher ni trembler sur place.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { PAS, TUILE } from '../src/reglages';
import { avancerRats, creerRats, type Rat } from '../src/regles/ennemis';
import { R } from './outils';

/** Observe les rats pendant une minute : écart minimal entre voisins, plus long arrêt, demi-tours les plus rapprochés. */
function observer(rats: Rat[]): { ecart: number; arret: number; demiTour: number; promenade: number } {
  const suivis = rats.map((r) => ({ arret: 0, tour: 0, sens: r.sens, min: r.x, max: r.x }));
  let [ecart, arret, demiTour, sortie] = [Infinity, 0, Infinity, -Infinity];
  for (let t = PAS; t < 60; t += PAS) {
    const avant = rats.map((r) => r.x);
    avancerRats(rats, R);
    rats.forEach((rat, i) => {
      if (!rat.vivant) return;
      const s = suivis[i]!;
      s.arret = Math.abs(rat.x - avant[i]!) < 1e-9 ? s.arret + PAS : 0;
      arret = Math.max(arret, s.arret);
      if (rat.sens !== s.sens) {
        if (s.tour > 0) demiTour = Math.min(demiTour, t - s.tour);
        [s.sens, s.tour] = [rat.sens, t];
      }
      [s.min, s.max] = [Math.min(s.min, rat.x), Math.max(s.max, rat.x)];
      sortie = Math.max(sortie, rat.min - rat.x, rat.x - rat.max);
      for (const autre of rats.slice(i + 1)) if (autre.vivant && autre.y === rat.y) ecart = Math.min(ecart, Math.abs(autre.x - rat.x));
    });
  }
  // Aucun rat ne sort jamais de sa promenade.
  expect(sortie).toBeLessThanOrEqual(1e-6);
  const vivants = suivis.filter((_, i) => rats[i]!.vivant);
  return { ecart, arret, demiTour, promenade: Math.min(...vivants.map((s) => s.max - s.min)) };
}

const controler = (rats: Rat[]): void => {
  const { ecart, arret, demiTour, promenade } = observer(rats);
  // Le dessin fait 22 px de large, queue comprise.
  expect(ecart).toBeGreaterThanOrEqual(22);
  expect(arret).toBeLessThanOrEqual(PAS);
  expect(demiTour).toBeGreaterThan(0.7);
  expect(promenade).toBeGreaterThanOrEqual(2 * TUILE);
};

describe('Promenade des rats', () => {
  it('jamais l’un dans l’autre, jamais immobiles, jamais de demi-tours en rafale', () => controler(creerRats(NIVEAU, R)));
  it('même quand la patrouille a perdu n’importe lequel des siens', () => {
    const nombre = creerRats(NIVEAU, R).length;
    for (let mort = 0; mort < nombre; mort++) {
      const rats = creerRats(NIVEAU, R);
      for (let i = 0; i < 200; i++) avancerRats(rats, R);
      rats[mort]!.vivant = false;
      controler(rats);
    }
  });
  it('un rat sans place reste calme : il ne se retourne pas 60 fois par seconde', () => {
    const rat: Rat = { x: 40, y: 32, sens: -1, min: 40, max: 40, vivant: true, bande: 0 };
    for (let i = 0; i < 60; i++) avancerRats([rat], R);
    expect(rat).toMatchObject({ x: 40, sens: -1 });
  });
});
