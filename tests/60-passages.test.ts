// Étape 2 : chaque passage est pris à l'entrée et à la sortie, dans chaque taille, avec et sans crotte posée devant.
import { describe, expect, it } from 'vitest';
import { CATEGORIES, TUILE, type Categorie } from '../src/reglages';
import { TUILES, zoneEn } from '../src/regles/monde';
import type { Partie } from '../src/regles/partie';
import { TAILLES } from './outils';
import { calmer, crotte, DEHORS, pieds, PLANS, poser, sansIssue, visiter, zoneDe } from './secrets';

const SUJETS = PLANS.flatMap((plan) => [...plan.petits.map((p) => ({ plan, p, sorte: 'petit' as const })), ...plan.murs.map((p) => ({ plan, p, sorte: 'mur' as const }))]);

describe('Le compte est bon', () => {
  it('quatre passages de petit, trois murs et trois endroits à lest aux égouts et à la station, un de chaque au festival', () => {
    expect(PLANS.map((p) => [p.petits.length, p.murs.length, p.lests.length])).toEqual([[4, 3, 3], [4, 3, 3], [1, 1, 1]]);
  });
  it.each(PLANS.map((p) => [p.fiche.nom, p] as const))('%s : 52 grains, et une seule fois chaque affaire, là où elle doit être', (_, plan) => {
    const { objets } = plan.fiche.monde;
    expect(objets.filter((o) => o.type === 'grain')).toHaveLength(52);
    for (const a of ['affaire1', 'affaire2', 'affaire3'] as const) expect(objets.filter((o) => o.type === a)).toHaveLength(1);
    expect([...plan.petits, ...plan.murs, ...plan.lests].flatMap((p) => p.affaire ?? [])).toEqual(['affaire1', 'affaire2', 'affaire3']);
  });
  it.each(PLANS.map((p) => [p.fiche.nom, p] as const))('%s : jamais deux dans le même écran', (_, { fiche, petits, murs, lests }) => {
    const lieux = [...petits, ...murs].map((p) => ({ nom: p.nom, zone: p.zone, de: p.entree, a: p.sortie })).concat(lests.map((l) => ({ nom: l.nom, zone: l.zone, de: l.cible, a: l.cible })));
    for (const l of lieux) for (const m of lieux) {
      if (l === m || l.zone !== m.zone) continue;
      // Un écran montre 24 tuiles. On compte du bord de l'un au bord de l'autre, place de Kaka comprise.
      const ecart = Math.max(m.de[0] - l.a[0], l.de[0] - m.a[0]);
      expect(ecart, `${fiche.nom} : ${l.nom}, ${m.nom}`).toBeGreaterThanOrEqual(18);
    }
  });
});

describe.each(SUJETS.map((s) => [`${s.plan.fiche.nom}, ${s.p.nom}`, s] as const))('%s', (_, { plan: { fiche }, p: passage, sorte }) => {
  const r = calmer(fiche);
  const z = zoneDe(fiche, passage.zone);
  const dedans = ({ kaka: { x, y } }: Partie): boolean =>
    passage.cadre.some(([c1, l1, c2, l2]) => x >= (z.col + c1) * TUILE && x < (z.col + c2 + 1) * TUILE && y > (z.lig + l1) * TUILE && y <= (z.lig + l2 + 1) * TUILE + 0.01);
  const [A, B] = [pieds(fiche, passage.zone, passage.entree), pieds(fiche, passage.zone, passage.sortie)];
  const admis: readonly Categorie[] = sorte === 'petit' ? ['petit'] : ['gros'];
  const pres = (q: { x: number; y: number }) => (p: Partie): boolean => Math.abs(p.kaka.x - q.x) < 20 && Math.abs(p.kaka.y - q.y) < 20;

  for (const avecCrotte of [false, true]) {
    for (const categorie of CATEGORIES) {
      it(`${categorie}, ${avecCrotte ? 'une crotte devant chaque bout' : 'sans crotte'} : ${admis.includes(categorie) ? passage.sensUnique ? 'il entre, il traverse, il ressort' : 'il traverse dans les deux sens' : 'il ne traverse pas'}`, () => {
        for (const [de, a, sens] of [[A, B, 'aller'], [B, A, 'retour']] as const) {
          const depart = poser(fiche, r, de, TAILLES[categorie]);
          if (avecCrotte) depart.lests = [crotte(1, A), crotte(2, B)];
          const v = visiter(depart, r, dedans);
          const arrives = [...v.places].filter(([, p]) => pres(a)(p)).map(([k]) => k);
          const passe = admis.includes(categorie) && !(passage.sensUnique && sens === 'retour');
          expect(arrives.length > 0, `${sens}, traversé`).toBe(passe);
          // Où qu'il soit allé, il peut revenir sur la route.
          const issues = [...v.places].filter(([, p]) => pres(A)(p) || pres(B)(p)).map(([k]) => k).concat(DEHORS);
          expect(sansIssue(v, issues), `${sens}, sans issue`).toEqual([]);
          if (passe && passage.affaire) expect([...v.trouvees], sens).toEqual([passage.affaire]);
        }
      });
    }
  }
  if (sorte === 'mur') {
    it('le mur cassé, les deux autres tailles le traversent aussi, et personne n’y reste', () => {
      for (const categorie of ['moyen', 'petit'] as const) {
        const depart = poser(fiche, r, A, TAILLES[categorie]);
        depart.monde.tuiles = depart.monde.tuiles.map((rang, lig) => rang.map((t, col) => (t === TUILES.BOUCHON && zoneEn(fiche.monde, { x: col * TUILE, y: lig * TUILE }) === z ? TUILES.VIDE : t)));
        const v = visiter(depart, r, dedans);
        expect([...v.places.values()].some(pres(B)), categorie).toBe(true);
        expect(sansIssue(v, [...v.places].filter(([, p]) => pres(A)(p) || pres(B)(p)).map(([k]) => k).concat(DEHORS)), categorie).toEqual([]);
      }
    });
  }
});

