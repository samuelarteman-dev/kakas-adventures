// Aucun numéro de zone écrit en dur dans le code, hors des fiches de niveau : on relit tous les fichiers.
import { expect, it } from 'vitest';

const fichiers = import.meta.glob<string>('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });
/** Le dossier des fiches : là, et seulement là, une zone a le droit de s'appeler « 5 ». */
const FICHES = '/src/niveau/';

/** Un numéro de zone comparé à un chiffre, donné à une fonction de décor, ou rangé dans une constante. */
const EN_DUR = [
  /numero\s*(?:===?|!==?|[<>]=?)\s*\d/,
  /\bZONE_\w+\s*=\s*\d/,
  /switch \((?:zone\.)?numero/,
  /\b(?:zone|trouver|fond|murs|peindreFonds|peindreTerrain|animerFond|detaillerFonds|allerEnZone|commencerZone)\((?:[\w.]+, )*\d/,
  /\b(?:THEMES|LAMPES)\[\d/,
];

it('plus aucun numéro de zone en dur hors des fiches', () => {
  const lus = Object.entries(fichiers).filter(([nom]) => !nom.includes(FICHES));
  expect(lus.length).toBeGreaterThan(30);
  const fautes = lus.flatMap(([nom, texte]) =>
    texte.split('\n').flatMap((ligne, i) => (EN_DUR.some((motif) => motif.test(ligne)) ? [`${nom}:${i + 1} ${ligne.trim()}`] : [])),
  );
  expect(fautes).toEqual([]);
});

it('la recherche attrape bien les anciennes tournures', () => {
  const anciennes = ["zone.numero === 2", 'const ZONE_RAOUL = 5;', 'numero > 4', 'decor.fond(6)', 'THEMES[6]!.eau', 'animerFond(ctx, 6, 0)', 'switch (numero) {'];
  for (const ligne of anciennes) expect(EN_DUR.some((motif) => motif.test(ligne)), ligne).toBe(true);
});
