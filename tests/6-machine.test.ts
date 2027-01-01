// Ce qui entoure les règles : horloge, manette, panneau, décor d'essai.
import { describe, expect, it } from 'vitest';
import { Manette } from '../src/commandes/commandes';
import { appliquer, CURSEURS, texteACopier, valeursOrigine } from '../src/panneau/valeurs';
import { CATEGORIES, copierReglages, REGLAGES_ORIGINE, TUILE, type Categorie } from '../src/reglages';
import { Horloge } from '../src/regles/horloge';
import { avancerKaka } from '../src/regles/kaka';
import { lireNiveau, tuileEn } from '../src/regles/monde';
import { mesurerSaut } from '../src/regles/saut';
import { arriveADroite, DROITE, DROITE_SAUT, essai, kakaEn, R } from './outils';

describe('Horloge', () => {
  it('600 calculs en 10 secondes, sur un écran à 30, 60, 75, 120 ou 144 Hz', () => {
    for (const hz of [30, 60, 75, 120, 144]) {
      const horloge = new Horloge();
      let pas = 0;
      for (let i = 0; i < hz * 10; i++) pas += horloge.ajouter(1 / hz);
      expect(Math.abs(pas - 600)).toBeLessThanOrEqual(1);
    }
  });
  it('après un long gel, le jeu ne part pas en avance rapide', () => {
    expect(new Horloge().ajouter(30)).toBeLessThanOrEqual(6);
  });
});

describe('Manette', () => {
  it('deux doigts : courir et sauter ensemble', () => {
    const manette = new Manette();
    manette.appuyer('droite', 'doigt 1');
    manette.appuyer('saut', 'doigt 2');
    expect(manette.lire()).toEqual({ gauche: false, droite: true, saut: true, lest: false });
    manette.relacher('saut', 'doigt 2');
    expect(manette.lire()).toEqual({ gauche: false, droite: true, saut: false, lest: false });
  });
  it('un appui plus court qu’un pas de calcul n’est pas perdu', () => {
    const manette = new Manette();
    manette.appuyer('saut', 'Space');
    manette.relacher('saut', 'Space');
    expect(manette.lire().saut).toBe(true);
    expect(manette.lire().saut).toBe(false);
  });
  it('gauche et droite ensemble : le dernier appui gagne', () => {
    const manette = new Manette();
    manette.appuyer('gauche', 'a');
    manette.appuyer('droite', 'b');
    expect(manette.lire()).toMatchObject({ gauche: false, droite: true });
    manette.relacher('droite', 'b');
    expect(manette.lire()).toMatchObject({ gauche: true, droite: false });
  });
});

describe('Panneau de réglages', () => {
  it("sans rien toucher, il laisse les valeurs d'origine", () => {
    const reglages = copierReglages();
    appliquer(valeursOrigine(), reglages);
    expect(reglages).toEqual(REGLAGES_ORIGINE);
  });
  it('la hauteur demandée est la hauteur obtenue, quelle que soit la gravité', () => {
    for (const gravite of [300, 900, 2000]) {
      for (const hauteur of [16, 40, 75, 112]) {
        const reglages = copierReglages();
        appliquer({ ...valeursOrigine(), 'gravite-montee': gravite, 'hauteur-gros': hauteur }, reglages);
        expect(Math.abs(mesurerSaut('gros', reglages).hauteur - hauteur)).toBeLessThan(1);
      }
    }
  });
  it('le texte copié contient chaque valeur et signale les changements', () => {
    const valeurs = { ...valeursOrigine(), 'vitesse-petit': 150 };
    const reglages = copierReglages();
    appliquer(valeurs, reglages);
    const texte = texteACopier(valeurs, reglages);
    expect(texte).toContain('- Petit : 150 px/s (changé, avant : 130)');
    expect(texte.match(/changé/g)).toHaveLength(1);
    expect(texte.split('\n').filter((l) => l.startsWith('- '))).toHaveLength(CURSEURS.length + 3);
  });
});

describe("Décor d'essai", () => {
  const monde = essai();
  const vide = (col: number): boolean => tuileEn(monde, col, 10) === '.';

  it('60 tuiles de long, avec des trous de 2, 3 et 5 tuiles', () => {
    expect(monde.colonnes).toBe(60);
    const sol = Array.from({ length: 60 }, (_, col) => (vide(col) ? '.' : '#')).join('');
    expect(sol.match(/\.+/g)?.map((trou) => trou.length)).toEqual([2, 3, 5]);
  });

  /** Nombre de moments de saut, à 1/60 s près, qui font franchir d'un coup un trou isolé. */
  function momentsReussis(categorie: Categorie, longueur: number): number {
    const debut = 12;
    const plaine = 'D' + '.'.repeat(39);
    const sol = '#'.repeat(debut) + '.'.repeat(longueur) + '#'.repeat(40 - debut - longueur);
    const decor = lireNiveau([...Array<string>(9).fill('.'.repeat(40)), plaine, sol, sol, '#'.repeat(40)].join('\n'));
    let reussis = 0;
    for (let saut = 0; saut < 120; saut++) {
      const kaka = kakaEn(categorie, debut - 8, 10);
      for (let pas = 0; pas < 240; pas++) {
        avancerKaka(kaka, decor, pas >= saut ? DROITE_SAUT : DROITE, R);
        // Un saut juste après le bord part d'un peu plus bas : seul un atterrissage au fond est un échec.
        if (kaka.auSol && kaka.y > 160) break;
        const debordeADroite = kaka.x + R.categories[categorie].largeur / 2 > (debut + longueur) * TUILE;
        if (kaka.auSol && debordeADroite) {
          reussis++;
          break;
        }
      }
    }
    return reussis;
  }

  it('trous : les trois tailles les passent, mais celui de 5 exige de Gros un saut parfait', () => {
    for (const categorie of CATEGORIES) {
      expect(momentsReussis(categorie, 2)).toBeGreaterThanOrEqual(8);
      expect(momentsReussis(categorie, 3)).toBeGreaterThanOrEqual(8);
    }
    const parfaits = momentsReussis('gros', 5);
    expect(parfaits).toBeGreaterThanOrEqual(1);
    expect(parfaits).toBeLessThanOrEqual(5);
    expect(momentsReussis('moyen', 5)).toBeGreaterThanOrEqual(8);
    expect(momentsReussis('petit', 5)).toBeGreaterThanOrEqual(8);
  });

  it('aucune impasse : chaque taille ressort de chaque trou et du bassin', () => {
    for (const [col, lig, sortie] of [[12, 12, 14], [16, 12, 19], [21, 12, 26], [41, 13, 44]] as const) {
      for (const categorie of CATEGORIES) {
        const dehors = arriveADroite(monde, categorie, { col, lig }, (k) => k.auSol && k.y === 160 && k.x > sortie * TUILE);
        expect(dehors).toBe(true);
      }
    }
  });

  it('un fichier de niveau abîmé est refusé avec un message clair', () => {
    expect(() => lireNiveau('D..\n##')).toThrow('Rangée 2');
    expect(() => lireNiveau('D.X\n###')).toThrow('Caractère inconnu « X »');
    expect(() => lireNiveau('...\n###')).toThrow('départ');
  });
});
