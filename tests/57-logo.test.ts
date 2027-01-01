// Le logo final : chaque pixel du dessin remis, pas un de plus.
import { expect, it } from 'vitest';
import { couleur } from '../src/dessins/calque';
import { logo, logoEclaire, PALETTE_LOGO, TAILLE_LOGO } from '../src/dessins/logo';

it('le logo est celui du dessin final, au pixel près', async () => {
  const c = logo();
  expect([c.l, c.h]).toEqual([TAILLE_LOGO.l, TAILLE_LOGO.h]);
  // Empreinte du fichier « Kaka logo.png » : ses octets rouge, vert, bleu, opacité, dans l'ordre.
  const empreinte = new Uint8Array(await crypto.subtle.digest('SHA-256', c.pixels.buffer));
  expect([...empreinte].map((o) => o.toString(16).padStart(2, '0')).join('')).toBe('a6f4d07754fd28ab52f674c97412cd38b9fb5db811781109e15e722b39747823');
});
it('le reflet n’éclaire que l’intérieur des lettres', () => {
  const [nu, clair] = [logo(), logoEclaire()];
  const sombres = new Set([couleur(PALETTE_LOGO.K), couleur(PALETTE_LOGO.E)]);
  nu.pixels.forEach((p, i) => expect(clair.pixels[i] === 0).toBe(p === 0 || sombres.has(p)));
});
