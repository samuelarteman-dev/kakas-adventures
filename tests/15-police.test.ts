// L'alphabet du jeu sait écrire tous les textes de la section 9.
import { describe, expect, it } from 'vitest';
import { blocDeTexte, connait, couperEnLignes, largeurTexte } from '../src/dessins/police';
import { ETIQUETTE_LINGETTE, TEXTES, TEXTES_STATION } from '../src/textes';

const tous = (v: unknown): string[] => (typeof v === 'string' ? [v] : Object.values(v as object).flatMap(tous));

describe('Alphabet', () => {
  it('chaque lettre de chaque texte existe', () => {
    const manquantes = new Set([...tous(TEXTES), ...tous(TEXTES_STATION), ETIQUETTE_LINGETTE, '0123456789 :'].join('').replace(/[{}\n]/g, ''));
    for (const l of manquantes) if (connait(l)) manquantes.delete(l);
    expect([...manquantes]).toEqual([]);
  });
  it('chaque texte tient dans l’écran de 384 px, sans perdre un mot', () => {
    for (const texte of [...tous(TEXTES), ...tous(TEXTES_STATION)]) {
      const t = texte.replace('{score}', '29 000').replace('{vie}', '3').replace('{grains}', '142').replace('{total}', '156');
      const lignes = couperEnLignes(t, 300);
      expect(lignes.join(' ')).toBe(t);
      for (const ligne of lignes) expect(largeurTexte(ligne)).toBeLessThanOrEqual(300);
      expect(blocDeTexte(t, 300, '#FFFFFF').l).toBeLessThanOrEqual(302);
    }
  });
});
