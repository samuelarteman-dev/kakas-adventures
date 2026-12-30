// Les valeurs du panneau de réglages, sans navigateur : bornes, calculs et texte à copier.
import { CATEGORIES, REGLAGES_ORIGINE, REGLAGES_STATION, TUILE, type Categorie, type ParCoup, type Reglages } from '../reglages';
import { hauteurOrigine, mesurerSaut, vitessePourHauteur } from '../regles/saut';

export const NOMS: Record<Categorie, string> = { gros: 'Gros', moyen: 'Moyen', petit: 'Petit' };

export interface Curseur {
  id: string;
  groupe: string;
  nom: string;
  unite: string;
  min: number;
  max: number;
  origine: number;
}

const O = REGLAGES_ORIGINE;
const S = REGLAGES_STATION;

export const CURSEURS: readonly Curseur[] = [
  ...CATEGORIES.map((c) => ({
    id: `vitesse-${c}`,
    groupe: 'Vitesse au sol',
    nom: NOMS[c],
    unite: 'px/s',
    min: 40,
    max: 240,
    origine: O.categories[c].vitesse,
  })),
  ...CATEGORIES.map((c) => ({
    id: `hauteur-${c}`,
    groupe: 'Hauteur de saut',
    nom: NOMS[c],
    unite: 'px',
    min: 16,
    max: 112,
    origine: hauteurOrigine(c),
  })),
  { id: 'gravite-montee', groupe: 'Gravité', nom: 'Quand Kaka monte', unite: 'px/s²', min: 300, max: 2000, origine: O.graviteMontee },
  { id: 'gravite-descente', groupe: 'Gravité', nom: 'Quand Kaka descend', unite: 'px/s²', min: 300, max: 2400, origine: O.graviteDescente },
  { id: 'chute-max', groupe: 'Gravité', nom: 'Vitesse de chute maximale', unite: 'px/s', min: 100, max: 600, origine: O.chuteMax },
  { id: 'perte-pieds', groupe: 'Vitesse de dissolution', nom: "Pieds dans l'eau", unite: 'points/s', min: 0, max: 30, origine: O.pertePieds },
  { id: 'perte-corps', groupe: 'Vitesse de dissolution', nom: "Corps sous l'eau", unite: 'points/s', min: 0, max: 60, origine: O.perteCorps },
];

const COUPS = ['1er coup', '2e coup', '3e coup'] as const;

/** Les valeurs propres à la station. Le reste (vitesse au sol, dissolution) est commun : il se règle dans les égouts. */
export const CURSEURS_STATION: readonly Curseur[] = [
  { id: 'gravite-montee', groupe: 'Gravité', nom: 'Quand Kaka monte', unite: 'px/s²', min: 150, max: 1200, origine: S.graviteMontee },
  { id: 'gravite-descente', groupe: 'Gravité', nom: 'Quand Kaka descend', unite: 'px/s²', min: 150, max: 1600, origine: S.graviteDescente },
  { id: 'chute-max', groupe: 'Gravité', nom: 'Vitesse de chute maximale', unite: 'px/s', min: 60, max: 400, origine: S.chuteMax },
  ...CATEGORIES.map((c) => ({ id: `hauteur-${c}`, groupe: 'Hauteur de saut', nom: NOMS[c], unite: 'px', min: 32, max: 144, origine: hauteurOrigine(c, S) })),
  { id: 'poussee-force', groupe: 'Conduit sans gravité', nom: 'Force d’une poussée', unite: 'px/s', min: 40, max: 200, origine: S.conduit.poussee },
  { id: 'poussee-cout', groupe: 'Conduit sans gravité', nom: 'Coût d’une poussée', unite: 'point(s)', min: 0, max: 5, origine: S.conduit.cout },
  { id: 'conduit-gravite', groupe: 'Conduit sans gravité', nom: 'Ce qui le ramène vers le bas', unite: 'px/s²', min: 0, max: 300, origine: S.conduit.gravite },
  { id: 'conduit-chute', groupe: 'Conduit sans gravité', nom: 'Vitesse de chute maximale', unite: 'px/s', min: 20, max: 200, origine: S.conduit.chuteMax },
  ...COUPS.map((nom, i) => ({ id: `odile-${i}`, groupe: 'Vitesse de la tête d’ODILE', nom, unite: 'px/s', min: 30, max: 250, origine: S.odile.vitesse[i]! })),
];

export type Valeurs = Record<string, number>;

export function valeursOrigine(curseurs = CURSEURS): Valeurs {
  return Object.fromEntries(curseurs.map((c) => [c.id, c.origine]));
}

/** Reporte les curseurs dans les réglages du jeu. Un curseur absent de ce niveau ne change rien. */
export function appliquer(valeurs: Valeurs, reglages: Reglages, origine: Reglages = O): void {
  const lire = (id: string, sinon: number): number => valeurs[id] ?? sinon;
  reglages.graviteMontee = lire('gravite-montee', origine.graviteMontee);
  reglages.graviteDescente = lire('gravite-descente', origine.graviteDescente);
  reglages.chuteMax = lire('chute-max', origine.chuteMax);
  reglages.pertePieds = lire('perte-pieds', origine.pertePieds);
  reglages.perteCorps = lire('perte-corps', origine.perteCorps);
  for (const c of CATEGORIES) {
    const hauteur = lire(`hauteur-${c}`, hauteurOrigine(c, origine));
    const inchange = hauteur === hauteurOrigine(c, origine) && reglages.graviteMontee === origine.graviteMontee;
    reglages.categories[c].vitesse = lire(`vitesse-${c}`, origine.categories[c].vitesse);
    reglages.categories[c].vitesseSaut = inchange
      ? origine.categories[c].vitesseSaut
      : Math.round(vitessePourHauteur(hauteur, reglages.graviteMontee));
  }
  const { conduit, odile } = origine;
  Object.assign(reglages.conduit, {
    poussee: lire('poussee-force', conduit.poussee),
    cout: lire('poussee-cout', conduit.cout),
    gravite: lire('conduit-gravite', conduit.gravite),
    chuteMax: lire('conduit-chute', conduit.chuteMax),
  });
  reglages.odile.vitesse = odile.vitesse.map((v, i) => lire(`odile-${i}`, v)) as unknown as ParCoup;
}

/** Ce que donnent les réglages du moment, mesuré avec la vraie physique. */
export function resultat(categorie: Categorie, reglages: Reglages): string {
  const { hauteur, longueur } = mesurerSaut(categorie, reglages);
  const marche = Math.floor((hauteur - 0.5) / TUILE);
  return `monte une marche de ${marche} tuile${marche > 1 ? 's' : ''}, saute ${Math.floor(longueur)} px de long`;
}

/** Le texte du bouton « Copier mes réglages ». */
export function texteACopier(valeurs: Valeurs, reglages: Reglages, curseurs = CURSEURS, titre = 'étape 3'): string {
  const lignes = [`Mes réglages, Kaka's Adventures, ${titre}`];
  let groupe = '';
  for (const c of curseurs) {
    if (c.groupe !== groupe) {
      groupe = c.groupe;
      lignes.push('', groupe);
    }
    const valeur = valeurs[c.id]!;
    const change = valeur === c.origine ? '' : ` (changé, avant : ${c.origine})`;
    lignes.push(`- ${c.nom} : ${valeur} ${c.unite}${change}`);
  }
  lignes.push('', 'Résultat');
  for (const c of CATEGORIES) lignes.push(`- ${NOMS[c]} : ${resultat(c, reglages)}`);
  return lignes.join('\n');
}
