// La page d'essai : un bouton par quartier. Kaka doit y arriver debout, au bon endroit, et y rester sans mourir.
import { describe, expect, it } from 'vitest';
import { NIVEAUX } from '../src/niveau/niveaux';
import { QUARTIERS, quartierEn } from '../src/niveau/quartiers';
import { commencerQuartier } from '../src/panneau/aller';
import { zoneEn } from '../src/regles/monde';
import { avancerPartie } from '../src/regles/partie';

const IMMOBILE = { gauche: false, droite: false, saut: false, sautAppuye: false } as unknown as Parameters<typeof avancerPartie>[1];
describe.each(NIVEAUX.filter((n) => n.monde.zones.some((z) => QUARTIERS[z.decor])))('$nom', ({ monde, reglages }) => {
  const tous = monde.zones.flatMap((zone) => (QUARTIERS[zone.decor] ?? []).map((q) => ({ nom: q.nom, zone, q })));
  it.each(tous)('« $nom »', ({ zone, q }) => {
    const partie = commencerQuartier(monde, reglages, zone, q, 60, 1);
    for (let i = 0; i < 30; i++) avancerPartie(partie, IMMOBILE, reglages);
    expect(partie.etat).toBe('jeu');
    expect(zoneEn(partie.monde, partie.kaka)?.decor).toBe(zone.decor);
    expect(quartierEn(zone, partie.kaka)?.cle).toBe(q.cle);
  });
});
