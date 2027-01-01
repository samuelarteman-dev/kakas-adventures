// Pour la page d'essai : se retrouver devant chaque passage, chaque mur à casser et chaque endroit à lest, à la bonne taille.
import type { Reglages } from '../reglages';
import { creerKaka } from '../regles/kaka';
import { piedsEn, type Monde } from '../regles/monde';
import { commencerZone, type Partie } from '../regles/partie';

export interface Secret {
  nom: string;
  zone: number;
  /** Là où Kaka a les pieds, en cases de sa zone. */
  devant: readonly [col: number, lig: number];
}
const PETIT = 33;
const GROS = 100;
/** Par niveau, sous sa clé. Un niveau absent n'a pas de boutons, c'est tout. */
export const SECRETS: Readonly<Record<string, { titre: string; taille: number; lieux: readonly Secret[] }[]>> = {
  egouts: [
    {
      titre: 'Passages de petit', taille: PETIT, lieux: [
        { nom: 'Coude noyé', zone: 1, devant: [31, 9] },
        { nom: 'Gaine', zone: 2, devant: [19, 13] },
        { nom: 'Terrasse : 1', zone: 3, devant: [91, 8] },
        { nom: 'Butte aux grilles', zone: 4, devant: [52, 9] },
      ],
    },
    { titre: 'Murs à casser', taille: GROS, lieux: [{ nom: 'Placard', zone: 3, devant: [124, 7] }, { nom: 'Butte', zone: 4, devant: [19, 9] }, { nom: 'Remise : 2', zone: 4, devant: [137, 9] }] },
    { titre: 'Endroits à lest', taille: GROS, lieux: [{ nom: 'Bloc au rat', zone: 3, devant: [12, 9] }, { nom: 'Flaque', zone: 3, devant: [166, 7] }, { nom: 'Rebord : 3', zone: 4, devant: [206, 9] }] },
  ],
  station: [
    {
      titre: 'Passages de petit', taille: PETIT, lieux: [
        { nom: 'Conduit', zone: 2, devant: [19, 4] },
        { nom: 'Paillasse : 1', zone: 3, devant: [16, 9] },
        { nom: 'Escalier', zone: 3, devant: [62, 9] },
        { nom: 'Dernier bac', zone: 4, devant: [190, 9] },
      ],
    },
    { titre: 'Murs à casser', taille: GROS, lieux: [{ nom: 'Longue paillasse', zone: 3, devant: [175, 9] }, { nom: 'Premier bac', zone: 4, devant: [33, 9] }, { nom: 'Petit sas : 2', zone: 4, devant: [126, 9] }] },
    { titre: 'Endroits à lest', taille: GROS, lieux: [{ nom: 'Cabine', zone: 1, devant: [4, 9] }, { nom: 'Bouée du labo', zone: 3, devant: [102, 9] }, { nom: 'Cheminée : 3', zone: 4, devant: [62, 9] }] },
  ],
  festival: [
    { titre: 'Passage de petit', taille: PETIT, lieux: [{ nom: 'Pelouse : 1', zone: 5, devant: [72, 11] }] },
    { titre: 'Mur à casser', taille: GROS, lieux: [{ nom: 'Dans le mur : 2', zone: 3, devant: [5, 46] }] },
    { titre: 'Endroit à lest', taille: GROS, lieux: [{ nom: 'Porte : 3', zone: 7, devant: [3, 9] }] },
  ],
};

export function commencerDevant(modele: Monde, reglages: Reglages, { zone: numero, devant }: Secret, taille: number, graine?: number): Partie {
  const partie = commencerZone(modele, reglages, numero, taille, graine);
  const zone = modele.zones.find((z) => z.numero === numero)!;
  const position = piedsEn(zone.col + devant[0], zone.lig + devant[1]);
  partie.kaka = creerKaka(position, taille);
  partie.passage = { position, taille };
  // Ce qui s'est déjà dit en route ne se répète pas : un message cacherait l'entrée.
  partie.faits = new Set([...partie.faits, ...modele.objets.flatMap((o, i) => (o.zone === numero && o.x <= position.x && (o.type === 'ruee' || o.type.startsWith('aide')) ? [i] : []))]);
  return partie;
}
