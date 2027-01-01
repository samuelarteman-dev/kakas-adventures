// Niveau 1, « Les égouts ».
import { MESSAGES_EGOUTS } from '../affichage/messages';
import { REGLAGES_ORIGINE } from '../reglages';
import { EPURATION, FINS, OUVERTURE, REPERES_OUVERTURE } from '../scenes/deroule';
import { dessinerFin } from '../scenes/fins';
import { dessinerOuverture } from '../scenes/ouverture';
import type { NomMusique } from '../son/moteur';
import { TEXTES } from '../textes';
import type { Fiche, SceneDeFin } from './fiche';
import { NIVEAU } from './niveau';

const fin = (type: keyof typeof FINS, musique: NomMusique): SceneDeFin => ({
  ...FINS[type],
  ...TEXTES.fins[type],
  musique: () => musique,
  dessiner: (ctx, t, categorie, decor) => dessinerFin(ctx, type, t, categorie, decor),
});

export const EGOUTS: Fiche = {
  cle: 'egouts',
  nom: TEXTES.egouts,
  affiche: { decor: 'galerie', sousTitre: TEXTES.sousTitre },
  monde: NIVEAU,
  reglages: REGLAGES_ORIGINE,
  habits: { rat: 'rat', goutte: 'javel', lingette: 'dans l’eau', passage: 'bouée', kakette: 'sur un nénuphar' },
  boss: [{ nom: TEXTES.raoulArrive, replique: TEXTES.raoulReplique, attend: 'au sol', musique: 'funk' }],
  chrono: 'pluie',
  ouverture: { duree: OUVERTURE.duree, reperes: REPERES_OUVERTURE, dessiner: dessinerOuverture },
  fins: {
    entier: fin('entier', 'ballade'),
    grain: fin('grain', 'ballade'),
    // La pluie s'arrête pour de bon, juste avant l'épuration.
    epuration: { ...fin('epuration', 'ballade'), pluie: (t) => Math.max(0, 0.6 * (1 - t / EPURATION.arret)) },
    gameover: fin('gameover', 'adieu'),
  },
  affaires: ['tongDroite', 'telephone', 'addition'],
  messages: MESSAGES_EGOUTS,
  musiques: {
    ouverture: 'ballade',
    parcours: 'dub',
    victoire: 'ballade',
    // L'air de la ballade revient dans tous, déguisé.
    quartiers: { siphon: 'gouttes', colonne: 'gouttes', quais: 'dub', villeDesRats: 'fanfare', marche: 'fanfare', champignons: 'tripHop', jouets: 'tripHop', file: 'tripHop', riviere: 'ballade' },
  },
  caseRecord: 'kaka-record',
};
