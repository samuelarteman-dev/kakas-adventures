// Niveau 2, « La station ».
import { MESSAGES_STATION } from '../affichage/messages';
import { REGLAGES_STATION } from '../reglages';
import { ETOILE, FINS_STATION, OUVERTURE_STATION, REINCARNATION, REPERES_OUVERTURE_STATION, REPERES_REINCARNATION } from '../scenes/deroule';
import { dessinerEntierStation, dessinerEtoile, dessinerGrainStation } from '../scenes/fins-station';
import { dessinerOuvertureStation } from '../scenes/ouverture-station';
import { dessinerReincarnation } from '../scenes/reincarnation';
import { TEXTES, TEXTES_STATION } from '../textes';
import type { Fiche } from './fiche';
import { STATION_MONDE } from './station-monde';

export const STATION: Fiche = {
  cle: 'station',
  nom: TEXTES.station,
  affiche: { decor: 'espace', sousTitre: TEXTES_STATION.phrase },
  monde: STATION_MONDE,
  reglages: REGLAGES_STATION,
  habits: { rat: 'aspirobot', goutte: 'désinfectant', lingette: 'dans l’air', passage: 'débouche-toilettes', kakette: 'en apesanteur' },
  boss: [{ nom: TEXTES_STATION.odileArrive, replique: TEXTES_STATION.odileReplique, attend: 'au plafond', musique: 'procedure' }],
  chrono: 'cargo',
  reincarnation: {
    duree: REINCARNATION.duree,
    pose: REINCARNATION.titre + 0.3,
    reperes: REPERES_REINCARNATION,
    // La ballade de la première vie porte le cœur jusqu'à la vitre, puis elle s'éteint avec lui.
    musique: (t) => (t < REINCARNATION.eclat ? 'ballade' : undefined),
    dessiner: dessinerReincarnation,
  },
  ouverture: { duree: OUVERTURE_STATION.duree, reperes: REPERES_OUVERTURE_STATION, enchaine: OUVERTURE_STATION.equipage, dessiner: dessinerOuvertureStation },
  fins: {
    entier: { ...FINS_STATION.entier, ...TEXTES_STATION.fins.entier, musique: () => 'valse', dessiner: dessinerEntierStation },
    grain: { ...FINS_STATION.grain, ...TEXTES_STATION.fins.grain, musique: () => 'valse', dessiner: dessinerGrainStation },
    etoile: {
      ...FINS_STATION.etoile,
      ...TEXTES_STATION.fins.etoile,
      silence: ETOILE.silence,
      // La musique du moment joue jusqu'à la porte, puis le vide la coupe. Au sol, il y a de l'air : la ballade revient, au ralenti.
      musique: (t) => (t < ETOILE.silence ? 'la même' : t < ETOILE.sol ? undefined : 'adieu'),
      dessiner: dessinerEtoile,
    },
  },
  affaires: ['badge', 'bouton', 'chaussette'],
  messages: MESSAGES_STATION,
  musiques: {
    ouverture: 'valse',
    parcours: 'bossa',
    victoire: 'valse',
    quartiers: { cabine: 'bossa', conduit: 'apesanteur', paillasses: 'eprouvettes', quarantaine: 'eprouvettes', cantine: 'eprouvettes', semis: 'serre', jungle: 'serre', compost: 'serre', cargo: 'valse' },
  },
  bruits: { rat: 'aspirobot', sortieOuverte: 'sas' },
  caseRecord: 'kaka-record-2',
};
