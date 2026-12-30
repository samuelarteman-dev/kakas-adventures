// Preuve 8 : comparés pixel par pixel, Kaka en Gros et Kakette ne diffèrent que dans la zone du nœud.
import { describe, expect, it } from 'vitest';
import document from '../Kakas Adventures - prompt Claude Code.md?raw';
import { couleur } from '../src/dessins/calque';
import { DESSINS, dessinerCaca, NOEUD, PALETTE_CACA, PLACE_NOEUD } from '../src/dessins/caca';
import { CATEGORIES } from '../src/reglages';

const bloc = (nom: string): string[] =>
  document.replaceAll('\r', '').split(`\`\`\`${nom}\n`)[1]!.split('\n```')[0]!.split('\n');

describe('Les dessins sont ceux du document', () => {
  for (const c of CATEGORIES) it(`${c}, au caractère près`, () => expect(DESSINS[c]).toEqual(bloc(c)));
  it('le nœud, et ses couleurs', () => {
    expect(NOEUD).toEqual(bloc('noeud'));
    const lignes = [...document.matchAll(/^\| `(\w)` \| `(#\w{6})` \|/gm)].map((m) => [m[1], m[2]]);
    expect(Object.entries(PALETTE_CACA)).toEqual(lignes);
  });
  it('le dessin de base recopie le modèle, sans rien changer', () => {
    for (const c of CATEGORIES) {
      const image = dessinerCaca({ categorie: c });
      DESSINS[c].forEach((rangee, y) =>
        [...rangee].forEach((lettre, x) => {
          const attendue = lettre === '.' ? 0 : couleur(PALETTE_CACA[lettre as keyof typeof PALETTE_CACA]);
          expect(image.lire(x, y + 1)).toBe(attendue);
        }),
      );
    }
  });
});

describe('Kaka et Kakette', () => {
  const [col, lig] = PLACE_NOEUD;
  for (const pose of ['normal', 'etire', 'ecrase'] as const) {
    it(`corps ${pose} : pareils partout, sauf dans la zone du nœud`, () => {
      // La rangée de marge en haut décale tout d'un pixel, l'étirement remonte la tête d'un pixel.
      const haut = lig + { normal: 1, etire: 0, ecrase: 2 }[pose];
      let ecarts = 0;
      for (const pied of [0, 1, 2] as const) {
        for (const yeux of ['ouverts', 'fermes', 'pieds'] as const) {
          const kaka = dessinerCaca({ categorie: 'gros', pied, yeux, pose });
          const kakette = dessinerCaca({ categorie: 'gros', pied, yeux, pose, noeud: true });
          expect([kakette.l, kakette.h]).toEqual([kaka.l, kaka.h]);
          for (let y = 0; y < kaka.h; y++) {
            for (let x = 0; x < kaka.l; x++) {
              if (kaka.lire(x, y) === kakette.lire(x, y)) continue;
              ecarts++;
              const dansLeNoeud = x >= col && x < col + 9 && y >= haut && y < haut + 5;
              expect(dansLeNoeud, `pixel ${x}, ${y}`).toBe(true);
            }
          }
        }
      }
      // Les 33 pixels du nœud, dans les 9 combinaisons.
      expect(ecarts).toBe(NOEUD.join('').replaceAll('.', '').length * 9);
    });
  }
});
