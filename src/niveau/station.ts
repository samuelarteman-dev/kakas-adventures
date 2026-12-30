// Niveau 2, « La station ». Étape 2 : tout se joue, rien n'est encore habillé.
// L'ouverture et les fins sont de simples écrans de texte, les musiques sont empruntées aux égouts.
import { MESSAGES_STATION } from '../affichage/messages';
import { REGLAGES_STATION } from '../reglages';
import { ecranDeTexte } from '../scenes/texte';
import type { NomMorceau } from '../son/morceaux';
import { TEXTES, TEXTES_STATION } from '../textes';
import type { Fiche, SceneDeFin } from './fiche';
import { STATION_MONDE } from './station-monde';

/** Durée d'un écran de texte, en s. */
const LECTURE = 3.5;

const fin = (type: keyof typeof TEXTES_STATION.fins, musique: NomMorceau): SceneDeFin => ({
  ...TEXTES_STATION.fins[type],
  duree: LECTURE,
  reperes: [],
  musique,
  // Le titre s'efface quand l'écran de score l'écrit à son tour.
  dessiner: (ctx, t) => ecranDeTexte(ctx, t, t < LECTURE ? TEXTES_STATION.fins[type].titre : ''),
});

export const STATION: Fiche = {
  nom: TEXTES.station,
  monde: STATION_MONDE,
  reglages: REGLAGES_STATION,
  habits: { rat: 'aspirobot', goutte: 'désinfectant', lingette: 'dans l’air', passage: 'débouche-toilettes', kakette: 'en apesanteur' },
  boss: { nom: TEXTES_STATION.odileArrive, replique: TEXTES_STATION.odileReplique },
  chrono: 'cargo',
  ouverture: { duree: LECTURE, reperes: [], dessiner: (ctx, t) => ecranDeTexte(ctx, t, TEXTES.station, TEXTES_STATION.phrase) },
  fins: { entier: fin('entier', 'ballade'), grain: fin('grain', 'ballade'), etoile: fin('etoile', 'adieu') },
  messages: MESSAGES_STATION,
  musiques: { ouverture: 'ballade', parcours: 'egouts', boss: 'raoul', victoire: 'ballade' },
  caseRecord: 'kaka-record-2',
};
