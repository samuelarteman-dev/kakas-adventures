// Les murs des niveaux 1 et 2 : assez de détails à chaque écran, jamais deux fois le même de suite, et tous les textes demandés.
import { describe, expect, it } from 'vitest';
import { detailsVus, vu, type Paroi } from '../src/dessins/paroi';
import { batirParoi } from '../src/dessins/parois';
import { EGOUTS } from '../src/niveau/egouts';
import { quartierEn, QUARTIERS, type NomQuartier } from '../src/niveau/quartiers';
import { STATION } from '../src/niveau/station';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';
import type { NomDecor, Zone } from '../src/regles/monde';
import { MURS_EGOUTS, MURS_STATION } from '../src/textes-murs';

/** Le parcours : les quatre premières zones. Ensuite vient le combat. */
const PARCOURS: Record<string, readonly NomDecor[]> = { 'Les égouts': ['siphon', 'colonne', 'grandEgout', 'vieuxReseau'], 'La station': ['cabine', 'conduit', 'labo', 'serre'] };
/** Dans ces lieux étroits ou presque vides, quatre détails suffisent. */
const PETITS: ReadonlySet<NomQuartier> = new Set(['siphon', 'colonne', 'cabine', 'conduit']);

const NIVEAUX = [
  { nom: 'Les égouts', fiche: EGOUTS, textes: Object.values(MURS_EGOUTS).flat() },
  { nom: 'La station', fiche: STATION, textes: Object.values(MURS_STATION).flat() },
];

for (const { nom, fiche, textes } of NIVEAUX) describe(`Les murs du niveau « ${nom} »`, () => {
  const { monde } = fiche;
  const parois = new Map<Zone, Paroi>(monde.zones.filter((z) => QUARTIERS[z.decor]).map((z) => [z, batirParoi(monde, z)]));
  const parcours = [...parois].filter(([z]) => PARCOURS[nom]!.includes(z.decor));

  /** Toutes les places de la caméra dans le parcours. Elle peut voir deux zones à la fois. */
  function* cameras(): Generator<{ x: number; y: number; zone: Zone }> {
    for (const [zone] of parcours) {
      const [x0, y0] = [zone.col * TUILE, zone.lig * TUILE];
      const debout = zone.role === 'chute';
      const [xs, ys] = [debout ? 1 : zone.colonnes * TUILE - VUE_LARGEUR, debout ? zone.lignes * TUILE - VUE_HAUTEUR : 1];
      for (let i = 0; i < Math.max(xs, ys); i += 8) yield { zone, x: x0 + (debout ? 0 : i), y: debout ? y0 + i : y0 + zone.lignes * TUILE - VUE_HAUTEUR };
    }
  }
  const vus = (x: number, y: number) => parcours.flatMap(([z, p]) => detailsVus(p.details, x - z.col * TUILE, y - z.lig * TUILE));

  it('six détails à chaque écran, dont deux à lire, et quatre là où c’est étroit', () => {
    const maigres: string[] = [];
    for (const { x, y, zone } of cameras()) {
      const liste = vus(x, y);
      const { cle } = quartierEn(zone, { x: x + VUE_LARGEUR / 2 })!;
      const [total, lus] = [liste.length, liste.filter((d) => d.lire).length];
      if (total < (PETITS.has(cle) ? 4 : 6) || lus < 2) maigres.push(`${cle} ${Math.round((x - zone.col * TUILE) / TUILE)} / ${Math.round((y - zone.lig * TUILE) / TUILE)} : ${total}, dont ${lus} à lire`);
    }
    expect(maigres).toEqual([]);
  });

  it('jamais deux fois le même détail dans deux écrans qui se suivent', () => {
    const tous = parcours.flatMap(([z, p]) => p.details.map((d) => ({ quoi: d.quoi, x: d.x + z.col * TUILE, y: d.y + z.lig * TUILE })));
    const doubles: string[] = [];
    tous.forEach((a, i) => tous.slice(i + 1).forEach((b) => {
      if (a.quoi === b.quoi && Math.abs(a.x - b.x) < 2 * VUE_LARGEUR && Math.abs(a.y - b.y) < 2 * VUE_HAUTEUR) doubles.push(`${a.quoi} en ${Math.round(a.x / TUILE)} et ${Math.round(b.x / TUILE)}`);
    }));
    expect(doubles).toEqual([]);
  });

  it('au moins deux habitants à chaque écran', () => {
    const vides: string[] = [];
    for (const { x, y, zone } of cameras()) {
      const n = parcours.reduce((s, [z, p]) => s + p.habitants.filter((h) => vu({ x: h.x - 14, y: h.y - 30, l: 28, h: 30 }, x - z.col * TUILE, y - z.lig * TUILE)).length, 0);
      if (n < 2) vides.push(`${zone.nom} ${Math.round((x - zone.col * TUILE) / TUILE)} / ${Math.round((y - zone.lig * TUILE) / TUILE)} : ${n}`);
    }
    expect(vides).toEqual([]);
  });

  if (nom === 'Les égouts') it('Raoul s’annonce de loin : rien avant la ville des rats, puis de plus en plus', () => {
    const club = new Set<string>(MURS_EGOUTS.club);
    const compte = new Map<string, number>();
    for (const [z, p] of parcours) for (const d of p.details) {
      const { cle } = quartierEn(z, { x: d.x + z.col * TUILE })!;
      if (club.has(d.quoi) || d.quoi.startsWith('affiche du club')) compte.set(cle, (compte.get(cle) ?? 0) + 1);
    }
    const [avant, ville, file] = [['siphon', 'colonne', 'quais'].map((c) => compte.get(c) ?? 0), compte.get('villeDesRats') ?? 0, compte.get('file') ?? 0];
    expect(avant).toEqual([0, 0, 0]);
    expect(ville).toBeGreaterThan(0);
    expect(file).toBeGreaterThan(2 * ville);
  });

  if (nom === 'La station') it('ODILE s’annonce dès la cabine, et l’avis de recherche revient de plus en plus souvent', () => {
    const [elle, avis] = [new Set<string>(MURS_STATION.odile), MURS_STATION.labo[3]];
    const compte = (p: Paroi, bon: (quoi: string) => boolean): number => p.details.filter((d) => bon(d.quoi)).length;
    const [cabine, conduit, labo, serre] = parcours.map(([z, p]) => ({ elle: compte(p, (q) => elle.has(q)), avis: compte(p, (q) => q === avis || q === 'avis aux deux portraits'), colonnes: z.colonnes }));
    for (const z of [cabine!, conduit!, labo!, serre!]) expect(z.elle).toBeGreaterThanOrEqual(2);
    expect(cabine!.avis).toBe(0);
    expect(labo!.avis / labo!.colonnes).toBeGreaterThan(conduit!.avis / conduit!.colonnes);
    expect(serre!.avis / serre!.colonnes).toBeGreaterThan(labo!.avis / labo!.colonnes);
  });

  it('chaque texte demandé est quelque part', () => {
    const ecrits = new Set([...parois.values()].flatMap((p) => p.details.filter((d) => d.lire).map((d) => d.quoi)));
    expect(textes.filter((t) => !ecrits.has(t))).toEqual([]);
  });
});
