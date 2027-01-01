// Niveau 3, « Le festival » : ses scènes, ses fins, ses musiques, ses bruits.
import { MESSAGES_FESTIVAL } from '../affichage/messages';
import { REGLAGES_FESTIVAL } from '../reglages';
import { FINS_FESTIVAL, OUVERTURE_FESTIVAL, REINCARNATION_FESTIVAL, REPERES_OUVERTURE_FESTIVAL, REPERES_REINCARNATION_FESTIVAL } from '../scenes/deroule';
import { dessinerEngraisFestival, dessinerEntierFestival, dessinerGrainFestival } from '../scenes/fins-festival';
import { dessinerOuvertureFestival } from '../scenes/ouverture-festival';
import { dessinerReincarnationFestival } from '../scenes/reincarnation-festival';
import { TEXTES, TEXTES_FESTIVAL } from '../textes';
import { FESTIVAL_MONDE } from './festival-monde';
import type { Fiche } from './fiche';

/** L'hymne est pris en route : son grand refrain arrive à 16 s, pile sur le feu d'artifice. */
const ENTREE = 16 - OUVERTURE_FESTIVAL.refrain;

export const FESTIVAL: Fiche = {
  cle: 'festival',
  nom: TEXTES.festival,
  affiche: { decor: 'prairie', sousTitre: TEXTES_FESTIVAL.phrase },
  monde: FESTIVAL_MONDE,
  reglages: REGLAGES_FESTIVAL,
  habits: { rat: 'rat', goutte: 'javel', lingette: 'en PQ', passage: 'rouleau de PQ', kakette: 'à la porte' },
  boss: [
    { nom: TEXTES_FESTIVAL.zonzonArrive, replique: TEXTES_FESTIVAL.zonzonReplique, attend: 'au plafond', musique: 'acide' },
    { nom: TEXTES_FESTIVAL.colombinArrive, replique: TEXTES_FESTIVAL.colombinReplique, attend: 'au sol', musique: 'rock' },
  ],
  chrono: 'benne',
  reincarnation: {
    duree: REINCARNATION_FESTIVAL.duree,
    pose: REINCARNATION_FESTIVAL.duree,
    reperes: REPERES_REINCARNATION_FESTIVAL,
    // Le concert a déjà commencé : on l'entend de très loin, et de plus en plus fort.
    musique: () => 'hymne',
    depart: ENTREE - REINCARNATION_FESTIVAL.duree,
    etouffe: () => true,
    dessiner: dessinerReincarnationFestival,
  },
  ouverture: {
    duree: OUVERTURE_FESTIVAL.duree,
    reperes: REPERES_OUVERTURE_FESTIVAL,
    depart: ENTREE,
    etouffe: (t) => t >= OUVERTURE_FESTIVAL.porte,
    dessiner: dessinerOuvertureFestival,
  },
  fins: {
    entier: { ...FINS_FESTIVAL.entier, ...TEXTES_FESTIVAL.fins.entier, musique: () => 'finGuitare', dessiner: dessinerEntierFestival },
    grain: { ...FINS_FESTIVAL.grain, ...TEXTES_FESTIVAL.fins.grain, musique: () => 'finRock', dessiner: dessinerGrainFestival },
    engrais: { ...FINS_FESTIVAL.engrais, ...TEXTES_FESTIVAL.fins.engrais, musique: () => 'finHarmonica', dessiner: dessinerEngraisFestival },
  },
  affaires: ['botteGauche', 'bracelet', 'cleDeLaCabine'],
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
  foule: (etape, t) => (etape === 'titre' ? 0.25 : etape === 'ouverture' ? 1 : etape === 'reincarnation' ? 0.6 * Math.min(1, t / 3) : 0),
  caseRecord: 'kaka-record-3',
};
