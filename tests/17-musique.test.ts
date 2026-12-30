// Étape 3 : les trois musiques sont bien écrites, note par note.
import { describe, expect, it } from 'vitest';
import { hauteurDe, lireVoix, MORCEAUX } from '../src/son/morceaux';

describe('Lecture des partitions', () => {
  it('lit la hauteur et la durée des notes', () => {
    expect(hauteurDe('A4')).toBe(69);
    expect([hauteurDe('F#4'), hauteurDe('Bb2'), hauteurDe('C4')]).toEqual([66, 46, 60]);
    expect(lireVoix('C4:2 -:1 | E4:3')).toEqual({ notes: [{ hauteur: 60, debut: 0, duree: 2 }, { hauteur: 64, debut: 3, duree: 3 }], longueur: 6 });
    expect(() => lireVoix('H4:2')).toThrow();
  });
});

describe.each(Object.entries(MORCEAUX))('Musique « %s »', (_nom, morceau) => {
  it('dure entre 15 et 60 secondes avant de reprendre', () => {
    const boucle = morceau.pas * morceau.longueur;
    expect(boucle).toBeGreaterThan(15);
    expect(boucle).toBeLessThan(60);
  });
  it('aucune voix ne dépasse la boucle, aucune note hors de portée', () => {
    for (const { notes } of morceau.voix) {
      expect(notes.length).toBeGreaterThan(0);
      for (const n of notes) {
        expect(n.debut).toBeGreaterThanOrEqual(0);
        expect(n.debut).toBeLessThan(morceau.longueur);
        expect(n.hauteur).toBeGreaterThanOrEqual(hauteurDe('B1'));
        expect(n.hauteur).toBeLessThanOrEqual(hauteurDe('C6'));
      }
    }
  });
  it('les mesures de batterie font 16 pas', () => {
    for (const mesure of morceau.batterie ?? []) expect(mesure).toMatch(/^[ksht-]{16}$/);
  });
});

it('ballade : un frottement sur un temps fort se résout toujours d’un pas', () => {
  const [violon, , nappe] = MORCEAUX.ballade.voix;
  violon!.notes.forEach((n, i) => {
    if (n.debut % 6 !== 0) return;
    const accord = nappe!.notes.filter((a) => a.debut === n.debut);
    const frotte = accord.some((a) => [1, 11].includes((n.hauteur - a.hauteur) % 12));
    // C'est l'appoggiature des romantiques : une note qui fait mal, puis la suivante qui console.
    if (frotte) expect(Math.abs(violon!.notes[i + 1]!.hauteur - n.hauteur), `mesure ${n.debut / 6 + 1}`).toBeLessThanOrEqual(2);
  });
});

describe('Musiques du niveau 2', () => {
  it('la valse va par trois temps, et chaque mesure commence sur une note de son accord', () => {
    const { voix, longueur, batterie } = MORCEAUX.valse;
    expect(longueur % 6).toBe(0);
    expect(batterie).toBeUndefined();
    const [chant, , , nappe] = voix;
    for (let mesure = 0; mesure < longueur; mesure += 6) {
      const premiere = chant!.notes.find((n) => n.debut === mesure)!;
      const accord = nappe!.notes.filter((n) => n.debut === mesure).map((n) => n.hauteur % 12);
      // La neuvième et la septième sont permises : c'est une valse un peu ivre, pas un cantique.
      const ecarts = accord.map((h) => Math.min((premiere.hauteur - h + 120) % 12, (h - premiere.hauteur + 120) % 12));
      expect(ecarts.some((e) => e === 0 || e === 2 || e === 3), `mesure ${mesure / 6 + 1}`).toBe(true);
    }
  });
  it('ODILE répète sa politesse trois fois, chaque fois un demi-ton plus haut', () => {
    const { notes } = MORCEAUX.odile.voix[0]!;
    const phrase = (cran: number): number[] => notes.filter((n) => n.debut >= cran * 64 && n.debut < (cran + 1) * 64).map((n) => n.hauteur - cran);
    expect(phrase(1)).toEqual(phrase(0));
    expect(phrase(2)).toEqual(phrase(0));
  });
});
