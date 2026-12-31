// Niveau 3, « Le festival ». Étape 2 : tout se joue, rien n'est encore habillé.
// La réincarnation, l'ouverture et les fins sont de simples écrans de texte, les musiques sont empruntées aux autres niveaux.
import { MESSAGES_FESTIVAL } from '../affichage/messages';
import { REGLAGES_FESTIVAL } from '../reglages';
import { ecranDeFin, ecranDeTitre, ecranDeVoyage } from '../scenes/texte';
import type { NomMusique } from '../son/moteur';
import { TEXTES, TEXTES_FESTIVAL } from '../textes';
import { FESTIVAL_MONDE } from './festival-monde';
import type { Fiche, SceneDeFin } from './fiche';

/** Durée d'un écran de texte, en s. */
const LECTURE = 4;

const fin = (type: keyof typeof TEXTES_FESTIVAL.fins, musique: NomMusique, etiquette?: string): SceneDeFin => ({
  ...TEXTES_FESTIVAL.fins[type],
  duree: LECTURE,
  reperes: [],
  musique: () => musique,
  // Tout s'efface quand l'écran de score écrit le titre et le texte à son tour.
  dessiner: (ctx, t) => ecranDeFin(ctx, t, t < LECTURE ? TEXTES_FESTIVAL.fins[type] : undefined, etiquette),
});

export const FESTIVAL: Fiche = {
  nom: TEXTES.festival,
  affiche: { decor: 'couchant', sousTitre: TEXTES_FESTIVAL.phrase },
  monde: FESTIVAL_MONDE,
  reglages: REGLAGES_FESTIVAL,
  habits: { rat: 'rat', goutte: 'javel', lingette: 'en PQ', passage: 'rouleau de PQ', kakette: 'à la porte' },
  boss: [
    { nom: TEXTES_FESTIVAL.zonzonArrive, replique: TEXTES_FESTIVAL.zonzonReplique, attend: 'au plafond', musique: 'acide' },
    { nom: TEXTES_FESTIVAL.colombinArrive, replique: TEXTES_FESTIVAL.colombinReplique, attend: 'au sol', musique: 'rock' },
  ],
  chrono: 'benne',
  reincarnation: {
    duree: LECTURE,
    pose: 0.5,
    reperes: [],
    musique: () => 'valse',
    dessiner: (ctx, t) => ecranDeVoyage(ctx, t, TEXTES_FESTIVAL.reincarnation),
  },
  ouverture: { duree: LECTURE, reperes: [], dessiner: (ctx, t) => ecranDeTitre(ctx, t, TEXTES.festival, TEXTES_FESTIVAL.phrase) },
  fins: { entier: fin('entier', 'finGuitare'), grain: fin('grain', 'finRock'), engrais: fin('engrais', 'finHarmonica', TEXTES_FESTIVAL.sac) },
  messages: MESSAGES_FESTIVAL,
  musiques: { titre: 'hymne', ouverture: 'hymne', parcours: 'house', zones: { 3: 'trance', 4: 'trance', 5: 'hardcore', 6: 'hardcore' }, victoire: 'hymne' },
  bruits: {
    fesses: 'installe',
    contraction: 'couic',
    effort: 'effort',
    lache: 'soupir',
    chasse: 'chasseGeante',
    vague: 'vague',
    cri: 'cri',
    marcheEnCaca: 'floc',
    emballage: 'paquet',
    mouche: 'splatch',
    nuage: 'nuageVert',
    ruee: 'charge',
    montee: 'vanne',
    zonzonArrive: 'porte',
    zonzonPrevient: 'disque',
    zonzonPique: 'pique',
    diode: 'diode',
    enceinteEnPanne: 'panne',
    zonzonVaincue: 'disque',
    colombinArrive: 'ressort',
    colombinSiffle: 'glisse',
    colombinAbat: 'claque',
    colombinPenche: 'penche',
    colombinRebond: 'atterrissage',
    bain: 'bain',
    colombinVaincu: 'bain',
  },
  caseRecord: 'kaka-record-3',
};
