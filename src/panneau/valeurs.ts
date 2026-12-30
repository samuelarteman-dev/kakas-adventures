// Les valeurs du panneau de réglages, sans navigateur : bornes, calculs et texte à copier.
import { CATEGORIES, REGLAGES_ORIGINE, TUILE, type Categorie, type Reglages } from '../reglages';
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

export type Valeurs = Record<string, number>;

export function valeursOrigine(): Valeurs {
  return Object.fromEntries(CURSEURS.map((c) => [c.id, c.origine]));
}

/** Reporte les curseurs dans les réglages du jeu. */
export function appliquer(valeurs: Valeurs, reglages: Reglages): void {
  const lire = (id: string): number => valeurs[id]!;
  reglages.graviteMontee = lire('gravite-montee');
  reglages.graviteDescente = lire('gravite-descente');
  reglages.chuteMax = lire('chute-max');
  reglages.pertePieds = lire('perte-pieds');
  reglages.perteCorps = lire('perte-corps');
  for (const c of CATEGORIES) {
    const hauteur = lire(`hauteur-${c}`);
    const inchange = hauteur === hauteurOrigine(c) && reglages.graviteMontee === O.graviteMontee;
    reglages.categories[c].vitesse = lire(`vitesse-${c}`);
    reglages.categories[c].vitesseSaut = inchange
      ? O.categories[c].vitesseSaut
      : Math.round(vitessePourHauteur(hauteur, reglages.graviteMontee));
  }
}

/** Ce que donnent les réglages du moment, mesuré avec la vraie physique. */
export function resultat(categorie: Categorie, reglages: Reglages): string {
  const { hauteur, longueur } = mesurerSaut(categorie, reglages);
  const marche = Math.floor((hauteur - 0.5) / TUILE);
  return `monte une marche de ${marche} tuile${marche > 1 ? 's' : ''}, saute ${Math.floor(longueur)} px de long`;
}

/** Le texte du bouton « Copier mes réglages ». */
export function texteACopier(valeurs: Valeurs, reglages: Reglages): string {
  const lignes = ["Mes réglages, Kaka's Adventures, étape 2"];
  let groupe = '';
  for (const c of CURSEURS) {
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
