import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le dossier « dist » marche à n'importe quelle adresse.
  base: './',
  build: { target: 'es2020' },
});
