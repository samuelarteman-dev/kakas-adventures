// Étape 2 : ce qu'on attrape avec du lest, et ce qu'on n'attrape jamais sans lui.
import { describe, expect, it } from 'vitest';
import type { Fiche } from '../src/niveau/fiche';
import { CATEGORIES, TUILE, type Categorie } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { arrete, tuileEn, zoneEn, type Affaire, type Objet } from '../src/regles/monde';
import { avancerPartie, copierPartie, type Partie } from '../src/regles/partie';
import { RIEN, TAILLES } from './outils';
import { calmer, fois, pieds, PLANS, poser, visiter, zoneDe, type Case } from './secrets';

describe('Là où le lest aide', () => {
  const lieux = PLANS.flatMap(({ fiche, lests }) => lests.map((l) => ({ fiche, ...l })));
  /** Le sol juste sous la cible. Une plateforme n'en est pas un : on la traverse. */
  function solSous(fiche: Fiche, zone: number, [col, lig]: Case): { x: number; y: number } {
    const z = zoneDe(fiche, zone);
    while (!arrete(tuileEn(fiche.monde, z.col + col, z.lig + lig + 1), 'gros')) lig++;
    return pieds(fiche, zone, [col, lig]);
  }
  /** Les sauts les plus longs et les plus hauts, avec tous les élans. */
  const sauts: Commandes[][] = [[...fois(70, { ...RIEN, saut: true })]];
  for (const sens of [-1, 1]) {
    const marche: Commandes = { gauche: sens < 0, droite: sens > 0, saut: false };
    for (const elan of [0, 4, 8, 16, 30]) for (const attente of [0, 8, 16, 28]) sauts.push([...fois(elan, marche), ...fois(attente, { ...RIEN, saut: true }), ...fois(130, { ...marche, saut: true })]);
  }
  /** Ce que cette taille attrape autour de la cible, en partant de tous les endroits où elle peut aller sans lest. */
  function portee(fiche: Fiche, zone: number, [col, lig]: Case, categorie: Categorie): { objets: Set<number>; affaires: Set<Affaire> } {
    const r = calmer(fiche);
    const z = zoneDe(fiche, zone);
    const but = pieds(fiche, zone, [col, lig]);
    const pres = ({ kaka }: Partie): boolean => Math.abs(kaka.x - but.x) < 30 * TUILE && zoneEn(fiche.monde, kaka) === z;
    const { places, faits, trouvees } = visiter(poser(fiche, r, solSous(fiche, zone, [col, lig]), TAILLES[categorie]), r, pres);
    const trouves = { objets: faits, affaires: trouvees };
    for (const depart of places.values()) {
      for (const saut of sauts) {
        const p = copierPartie(depart);
        for (let pas = 0; pas < 200 && p.etat === 'jeu'; pas++) {
          avancerPartie(p, saut[pas] ?? RIEN, r);
          if (pas > saut.length - 120 && p.kaka.auSol) break;
        }
        for (const i of p.faits) trouves.objets.add(i);
        for (const a of p.trouvees) trouves.affaires.add(a);
      }
    }
    return trouves;
  }
  const indice = (fiche: Fiche, zone: number, [col, lig]: Case): number => {
    const z = zoneDe(fiche, zone);
    return fiche.monde.objets.findIndex((o: Objet) => o.col === z.col + col && o.lig === z.lig + lig);
  };

  it.each(lieux.map((l) => [`${l.fiche.nom}, ${l.nom}`, l] as const))('%s : sans lest', { timeout: 120000 }, (_, { fiche, zone, cible, affaire }) => {
    const i = indice(fiche, zone, cible);
    expect(fiche.monde.objets[i]!.type).toBe(affaire ?? 'grain');
    const qui = CATEGORIES.filter((c) => {
      const t = portee(fiche, zone, cible, c);
      return affaire ? t.affaires.has(affaire) : t.objets.has(i);
    });
    // Une affaire : personne. Un grain : tout le monde sauf Gros, pour qu'il reste à prendre sans lest.
    if (affaire) expect(qui).toEqual([]);
    else expect(qui).not.toContain('gros'), expect(qui).toContain('petit');
  });

  it.each(lieux.map((l) => [`${l.fiche.nom}, ${l.nom}`, l] as const))('%s : avec du lest, toutes les tailles y arrivent', (_, { fiche, zone, cible, affaire }) => {
    const r = fiche.reglages;
    const i = indice(fiche, zone, cible);
    for (const taille of [100, 85, 67, 66, 50, 34, 33, 25, 20]) {
      const p = poser(fiche, r, solSous(fiche, zone, cible), taille);
      const but = p.kaka.x;
      const pris = (): boolean => (affaire ? p.trouvees.has(affaire) : p.faits.has(i));
      /** Il reste sous la cible, même si le courant d'une flaque le pousse. */
      const jouer = (c: Partial<Commandes>): void => void avancerPartie(p, { ...RIEN, gauche: p.kaka.x > but + 2, droite: p.kaka.x < but - 2, ...c }, r);
      for (let pas = 0; pas < 30; pas++) jouer({});
      // Un premier lest au sol. Les suivants en plein saut : au sol, le même bouton reprendrait celui d'avant.
      for (let crottes = 0; crottes <= 4 && !pris(); crottes++) {
        if (crottes === 1) for (let pas = 0; pas < 30; pas++) jouer({ lest: pas < 3 });
        for (let pas = 0; pas < 170 && !pris(); pas++) jouer({ saut: pas > 2 && pas < 100, lest: (crottes === 2 || crottes === 3) && pas === 24 });
      }
      expect(pris(), `taille ${taille}`).toBe(true);
    }
  });
});
