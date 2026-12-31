// Festival, version 2, partie 7, point 10 : partout dans les zones 1, 2, 3 et 5, au moins six graffitis à l'écran.
import { describe, expect, it } from 'vitest';
import { peindreParoi } from '../src/dessins/fonds-festival';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';

describe('Les murs parlent', () => {
  it.each([1, 2, 3, 5])('zone %i : six graffitis au moins, où que soit la caméra', (numero) => {
    const zone = FESTIVAL_MONDE.zones.find((z) => z.numero === numero)!;
    // Les mots géants, presque effacés sous les autres, ne comptent pas.
    const graffitis = peindreParoi(FESTIVAL_MONDE, zone)!.graffitis.filter((g) => !g.dessous);
    const [l, h] = [zone.colonnes * TUILE, zone.lignes * TUILE];
    let pire = Infinity;
    for (let y = 0; y <= Math.max(0, h - VUE_HAUTEUR); y += 8) for (let x = 0; x <= Math.max(0, l - VUE_LARGEUR); x += 8) {
      // On ne compte que ceux dont les trois quarts sont dans l'image.
      const vus = graffitis.filter(({ x: gx, y: gy, dessin }) => {
        const [dl, dh] = [Math.min(gx + dessin.l, x + VUE_LARGEUR) - Math.max(gx, x), Math.min(gy + dessin.h, y + VUE_HAUTEUR) - Math.max(gy, y)];
        return dl > 0 && dh > 0 && dl * dh >= dessin.l * dessin.h * 0.75;
      }).length;
      pire = Math.min(pire, vus);
    }
    expect(pire).toBeGreaterThanOrEqual(6);
  });
});
