// Finitions : trognons de pomme, graines de vie, trois vies et game over.
import { describe, expect, it } from 'vitest';
import { Messages } from '../src/affichage/messages';
import { NIVEAU } from '../src/niveau/niveau';
import { CATEGORIES, TUILE, type Categorie } from '../src/reglages';
import { categorieDe, creerKaka, tailleAffichee, type Kaka } from '../src/regles/kaka';
import { arrete, lireNiveau, tuileEn, type Monde, type TypeObjet } from '../src/regles/monde';
import { avancerPartie, changerVies, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { TEXTES } from '../src/textes';
import { DROITE, R, RIEN, TAILLES } from './outils';

const lancer = (monde: Monde, taille = 100): Partie => ({ ...creerPartie(monde, R, taille), lancee: true });
const numeros = (type: TypeObjet): number[] =>
  NIVEAU.objets.flatMap((o, i) => (o.type === type ? [i] : [])).sort((a, b) => NIVEAU.objets[a]!.zone - NIVEAU.objets[b]!.zone);
/** Pose Kaka sur un objet du vrai niveau, et joue un pas. */
function toucher(p: Partie, i: number): Evenement[] {
  const { x, y } = NIVEAU.objets[i]!;
  p.kaka = creerKaka({ x, y }, p.kaka.taille);
  return avancerPartie(p, RIEN, R);
}
/** Kaka disparaît là où il est. Joue jusqu'à son retour, ou jusqu'à la fin. */
function disparaitre(p: Partie): Evenement[] {
  p.kaka.taille = 0;
  const evenements = avancerPartie(p, RIEN, R);
  expect(p.etat).toBe('mort');
  while (p.etat === 'mort') evenements.push(...avancerPartie(p, RIEN, R));
  return evenements;
}
const passages = numeros('passage').sort((a, b) => NIVEAU.objets[a]!.x - NIVEAU.objets[b]!.x);
const [trognon1, trognon2] = numeros('trognon') as [number, number];
const [graine1, graine2] = numeros('graineVie') as [number, number];

describe('Trognon de pomme', () => {
  const plaine = lireNiveau(['..........', '..........', 'D..t......', '##########'].join('\n'));
  const manger = (taille: number): { p: Partie; evenements: Evenement[] } => {
    const p = lancer(plaine, taille);
    const evenements: Evenement[] = [];
    for (let i = 0; i < 45; i++) evenements.push(...avancerPartie(p, DROITE, R));
    return { p, evenements };
  };
  it('1 donne 34, 33 donne 66, 34 donne 67, 80 donne 100', () => {
    for (const [avant, apres] of [[1, 34], [33, 66], [34, 67], [66, 99], [67, 100], [80, 100]] as const) {
      const { p, evenements } = manger(avant);
      expect(evenements.filter((e) => e === 'trognon')).toHaveLength(1);
      expect(p.kaka.taille).toBe(apres);
    }
  });
  it('à 100, Kaka passe devant sans le prendre', () => {
    const { p, evenements } = manger(100);
    expect(p.kaka.x).toBeGreaterThan(4 * TUILE);
    expect(evenements).not.toContain('trognon');
    expect(p.faits.size).toBe(0);
  });
  it('il remonte toujours d’un cran, jamais de deux, même avec une taille à virgule', () => {
    for (let taille = 0.3; taille < 99; taille += 0.7) {
      const avant = CATEGORIES.indexOf(categorieDe(taille, R));
      const { p } = manger(taille);
      expect(CATEGORIES.indexOf(categorieDe(p.kaka.taille, R))).toBe(Math.max(0, avant - 1));
    }
  });
  it('Kaka qui regrossit ne lit jamais « Tu as fondu » ni « Il ne reste presque rien de toi »', () => {
    for (const taille of [1, 20, 33, 34, 50, 66, 80]) {
      const { evenements } = manger(taille);
      expect(evenements).not.toContain('passageMoyen');
      expect(evenements).not.toContain('passagePetit');
    }
    // Même si l'un des deux attendait encore son tour au moment de la bouchée.
    const m = new Messages();
    for (const e of ['aideEau', 'passageMoyen', 'passagePetit', 'trognon'] as const) m.annoncer(e);
    const lus: (string | undefined)[] = [];
    for (let i = 0; i < 100; i++) lus.push(m.actuel), m.avancer(0.1, R);
    expect(lus).toContain(TEXTES.trognon);
    expect(lus).toContain(TEXTES.aideEau);
    expect(lus).not.toContain(TEXTES.passageMoyen);
    expect(lus).not.toContain(TEXTES.passagePetit);
  });
});

/** Une partie du corps de Kaka est-elle dans un mur ? */
function dansUnMur(monde: Monde, kaka: Kaka): boolean {
  const categorie: Categorie = categorieDe(kaka.taille, R);
  const c = R.categories[categorie];
  const e = 1e-3;
  for (let lig = Math.floor((kaka.y - c.hauteur + e) / TUILE); lig <= Math.floor((kaka.y - e) / TUILE); lig++) {
    for (let col = Math.floor((kaka.x - c.largeur / 2 + e) / TUILE); col <= Math.floor((kaka.x + c.largeur / 2 - e) / TUILE); col++) {
      if (arrete(tuileEn(monde, col, lig), categorie)) return true;
    }
  }
  return false;
}

describe('Kaka regrossi n’est jamais dans un mur', () => {
  /** Essaie toutes les places de Kaka autour d'un trognon, à chaque taille qui peut le manger. */
  function croquer(monde: Monde, i: number): number {
    const o = monde.objets[i]!;
    let bouchees = 0;
    for (const taille of [1, 15, 33, 34, 50, 66, 80]) {
      for (let dx = -20; dx <= 20; dx += 2) {
        for (let dy = -16; dy <= 32; dy += 2) {
          const p = lancer(monde, taille);
          Object.assign(p, { rats: [], sources: [], lingettes: [] });
          p.kaka = { ...creerKaka({ x: o.x + dx, y: o.y + dy }, taille), auSol: false };
          if (dansUnMur(monde, p.kaka) || !avancerPartie(p, RIEN, R).includes('trognon')) continue;
          bouchees++;
          expect(dansUnMur(p.monde, p.kaka), `taille ${taille}, écart ${dx}, ${dy}`).toBe(false);
          // Et la suite se passe bien : ni bond, ni mur.
          const { x, y } = p.kaka;
          avancerPartie(p, RIEN, R);
          expect(Math.hypot(p.kaka.x - x, p.kaka.y - y)).toBeLessThan(6);
          expect(dansUnMur(p.monde, p.kaka)).toBe(false);
        }
      }
    }
    return bouchees;
  }
  it('aux deux trognons du niveau', () => {
    expect(croquer(NIVEAU, trognon1)).toBeGreaterThan(300);
    expect(croquer(NIVEAU, trognon2)).toBeGreaterThan(300);
  });
  it('dans un tuyau d’une tuile', () => {
    const tuyau = lireNiveau(['............', '............', '............', '..TTTTTTTT..', 'D.....t.....', '############'].join('\n'));
    expect(croquer(tuyau, tuyau.objets.findIndex((o) => o.type === 'trognon'))).toBeGreaterThan(50);
  });
});

describe('Après une mort', () => {
  it('trognon mangé puis mort avant la bouée suivante : il revient', () => {
    for (const [trognon, bouee] of [[trognon1, passages[0]!], [trognon2, passages[3]!]] as const) {
      const p = lancer(NIVEAU, 60);
      expect(toucher(p, bouee)).toContain('passage');
      expect(toucher(p, trognon)).toContain('trognon');
      expect(p.faits.has(trognon)).toBe(true);
      expect(disparaitre(p)).toContain('retour');
      expect(p.faits.has(trognon)).toBe(false);
      expect(p.kaka.taille).toBe(60);
      expect(toucher(p, trognon)).toContain('trognon');
    }
  });
  it('mort après cette bouée : il ne revient pas, et la bouée a retenu la taille regagnée', () => {
    for (const [trognon, bouee] of [[trognon1, passages[1]!], [trognon2, passages[4]!]] as const) {
      const p = lancer(NIVEAU, 60);
      toucher(p, trognon);
      expect(toucher(p, bouee)).toContain('passage');
      expect(disparaitre(p)).toContain('retour');
      expect(p.faits.has(trognon)).toBe(true);
      expect(p.kaka.taille).toBe(93);
      p.kaka.taille = 50;
      expect(toucher(p, trognon)).not.toContain('trognon');
    }
  });
  it('graine de vie prise puis mort : elle ne revient pas, le compte de vies est juste', () => {
    const p = lancer(NIVEAU);
    expect(toucher(p, graine1)).toContain('graineVie');
    expect([p.vies, p.coeurs, p.grains]).toEqual([4, 4, 0]);
    disparaitre(p);
    expect([p.vies, p.coeurs]).toEqual([3, 4]);
    expect(p.faits.has(graine1)).toBe(true);
    expect(toucher(p, graine1)).not.toContain('graineVie');
    expect(p.vies).toBe(3);
    // La seconde remplit le cœur vide.
    expect(toucher(p, graine2)).toContain('graineVie');
    expect([p.vies, p.coeurs]).toEqual([4, 4]);
  });
  it('jamais plus de 5 vies', () => {
    const p = lancer(NIVEAU);
    changerVies(p, 1, R);
    changerVies(p, 1, R);
    changerVies(p, 1, R);
    expect([p.vies, p.coeurs]).toEqual([5, 5]);
    expect(toucher(p, graine1)).not.toContain('graineVie');
  });
});

describe('Game over', () => {
  /** Meurt jusqu'à la fin. Renvoie le nombre de disparitions. */
  function epuiser(p: Partie): { fois: number; evenements: Evenement[][] } {
    const evenements: Evenement[][] = [];
    while (p.etat !== 'fin' && evenements.length < 20) evenements.push(disparaitre(p));
    return { fois: evenements.length, evenements };
  }
  it('sans graine : à la 3e disparition exactement, avec « Dernière chance. » juste avant', () => {
    const p = lancer(NIVEAU);
    p.grains = 7;
    const { fois, evenements } = epuiser(p);
    expect(fois).toBe(3);
    expect(evenements.map((e) => e.includes('derniereChance'))).toEqual([false, true, false]);
    expect(evenements[2]).toContain('fin');
    expect(evenements[2]).not.toContain('retour');
    expect(p.fin).toEqual({ type: 'gameover', grains: 7, secondes: 0, taille: 0, score: 1400 });
  });
  it('avec les deux graines : à la 5e', () => {
    const p = lancer(NIVEAU);
    toucher(p, graine1);
    toucher(p, graine2);
    expect(p.vies).toBe(5);
    expect(epuiser(p).fois).toBe(5);
    expect(p.fin?.type).toBe('gameover');
  });
  it('même règle par choc', () => {
    const p = lancer(lireNiveau(['...........', 'D.....R....', '###########'].join('\n')), 33);
    const evenements: Evenement[] = [];
    while (p.etat !== 'fin') evenements.push(...avancerPartie(p, RIEN, R));
    expect(evenements.filter((e) => e === 'mortChoc')).toHaveLength(3);
    expect(p.fin?.type).toBe('gameover');
  });
  it('même règle chez Raoul, et les dents déjà tombées le restent', () => {
    const p = lancer(NIVEAU);
    toucher(p, passages[4]!);
    avancerPartie(p, RIEN, R);
    p.raoul!.dents = 1;
    disparaitre(p);
    expect([p.raoul!.dents, p.vies, p.etat]).toEqual([1, 2, 'jeu']);
    disparaitre(p);
    p.kaka.taille = 0;
    while (p.etat !== 'fin') avancerPartie(p, RIEN, R);
    expect(p.fin?.type).toBe('gameover');
  });
  it('si le chrono arrive à zéro pendant la dernière disparition, le game over l’emporte', () => {
    for (const [vies, type] of [[1, 'gameover'], [2, 'epuration']] as const) {
      const p = lancer(NIVEAU);
      Object.assign(p, { vies, chrono: 0.5 });
      p.kaka.taille = 0;
      while (p.etat !== 'fin') avancerPartie(p, RIEN, R);
      expect(p.fin?.type).toBe(type);
    }
  });
  it('une nouvelle partie repart avec 3 vies, deux trognons et deux graines', () => {
    const p = lancer(NIVEAU, 60);
    for (const i of [graine1, graine2, trognon1, trognon2]) toucher(p, i);
    epuiser(p);
    const neuve = creerPartie(NIVEAU, R);
    expect([neuve.vies, neuve.coeurs, neuve.chrono, tailleAffichee(neuve.kaka.taille)]).toEqual([3, 3, 240, TAILLES.gros]);
    for (const i of [graine1, graine2, trognon1, trognon2]) expect(neuve.faits.has(i)).toBe(false);
  });
});
