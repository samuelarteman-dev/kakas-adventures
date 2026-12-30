import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Chemins relatifs : le dossier « dist » marche à n'importe quelle adresse.
  base: './',
  build: { target: 'es2020' },
  // Les robots explorent des milliers de parties : sur un ordinateur chargé, 5 secondes ne leur suffisent pas.
  test: { testTimeout: 60_000 },
});
