// Finitions : les dessins du trognon, de la graine de vie et des cœurs, leur effet à l'image, la quatrième fin.
import { describe, expect, it } from 'vitest';
import { Effets } from '../src/affichage/effets';
import { Messages } from '../src/affichage/messages';
import { couleur } from '../src/dessins/calque';
import { dessinerCoeur, dessinerCoeurVide, dessinerGrain, dessinerGraineDeVie, dessinerTrognon, GRAINE_DE_VIE, PALETTE_TRESORS, TROGNON } from '../src/dessins/bestiaire';
import { NIVEAU } from '../src/niveau/niveau';
import { creerPartie } from '../src/regles/partie';
import { FINS } from '../src/scenes/deroule';
import { CONCERTS } from '../src/son/concerts';
import { TEXTES } from '../src/textes';
import { R } from './outils';

describe('Les dessins', () => {
  it('trognon 16 × 16 et graine de vie 16 × 20, avec les couleurs prévues et rien d’autre', () => {
    for (const [rangees, image, h] of [[TROGNON, dessinerTrognon(), 16], [GRAINE_DE_VIE, dessinerGraineDeVie(), 20]] as const) {
      expect([image.l, image.h, rangees.length]).toEqual([16, h, h]);
      rangees.forEach((rangee, y) => {
        expect(rangee).toHaveLength(16);
        [...rangee].forEach((lettre, x) => expect(image.lire(x, y)).toBe(lettre === '.' ? 0 : couleur(PALETTE_TRESORS[lettre as keyof typeof PALETTE_TRESORS])));
      });
    }
  });
  it('la graine de vie est deux fois plus grande qu’un grain', () => {
    expect(dessinerGraineDeVie().l).toBe(dessinerGrain().l * 2);
    expect(dessinerGraineDeVie().h).toBe(dessinerGrain().h * 2);
  });
  it('un cœur vide est le contour d’un cœur plein', () => {
    const [plein, vide] = [dessinerCoeur(), dessinerCoeurVide()];
    expect([vide.l, vide.h]).toEqual([plein.l, plein.h]);
    const bord = plein.lire(1, 0);
    for (let y = 0; y < plein.h; y++) for (let x = 0; x < plein.l; x++) expect(vide.lire(x, y) !== 0).toBe(plein.lire(x, y) === bord);
  });
});

describe('Le trognon se voit', () => {
  it('la barre se remplit en une demi-seconde, et Kaka gonfle avec un petit rebond', () => {
    const effets = new Effets();
    const avant = creerPartie(NIVEAU, R, 34);
    const apres = creerPartie(NIVEAU, R, 67);
    effets.reagir(['trognon'], avant, apres, R);
    const barre: number[] = [];
    const corps: number[] = [];
    for (let i = 0; i <= 30; i++) {
      barre.push(effets.tailleMontree(67));
      corps.push(effets.gonflement(R, 67));
      effets.avancer(apres, 1 / 60);
    }
    expect(barre[0]).toBeCloseTo(34);
    expect(barre[15]).toBeCloseTo(50.5, 0);
    for (let i = 1; i < barre.length; i++) expect(barre[i]!).toBeGreaterThanOrEqual(barre[i - 1]!);
    expect(corps[0]).toBeLessThan(0.9);
    expect(Math.max(...corps)).toBeGreaterThan(1.05);
    expect([effets.tailleMontree(67), effets.gonflement(R, 67)]).toEqual([67, 1]);
  });
});

describe('Textes et quatrième fin', () => {
  it('les textes, mot pour mot', () => {
    expect([TEXTES.trognon, TEXTES.graineVie, TEXTES.derniereChance]).toEqual(['Des fibres ! Te revoilà en forme.', '+1 vie. Le maïs survit à tout.', 'Dernière chance.'].map((t) => expect.stringMatching(new RegExp(`^${t.replace(/[+.?]/g, '\\$&').replace(/ /g, '\\s')}$`))));
    expect(TEXTES.fins.gameover.titre).toBe('Game over');
    expect(TEXTES.fins.gameover.texte.replaceAll('\n', ' ')).toBe('Il ne reste rien de Kaka. Kakette, elle, attend toujours.');
  });
  it('« Dernière chance. » passe devant les autres messages', () => {
    const m = new Messages();
    for (const e of ['mortEau', 'derniereChance'] as const) m.annoncer(e);
    let lus: string[] = [];
    for (let i = 0; i < 80; i++) lus.push(m.actuel ?? ''), m.avancer(0.1, R);
    lus = [...new Set(lus)];
    expect(lus).toContain(TEXTES.derniereChance);
  });
  it('« Game over » dure 6 secondes, sur la ballade au ralenti', () => {
    expect(FINS.gameover.duree).toBe(6);
    const { adieu, ballade } = CONCERTS;
    expect(adieu.pas).toBeGreaterThan(ballade.pas * 1.3);
    // Le même air, une octave plus bas : un violoncelle tout seul.
    expect(adieu.voix[0]!.notes.map((n) => n.hauteur + 12)).toEqual(ballade.voix[0]!.notes.map((n) => n.hauteur));
  });
});
