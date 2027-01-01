// Les messages à l'écran, chacun son tour. Sans navigateur, donc testable.
import type { NomAffaire } from '../dessins/affaires';
import type { Reglages } from '../reglages';
import { AFFAIRES } from '../regles/monde';
import type { Evenement } from '../regles/partie';
import { TEXTES, TEXTES_FESTIVAL, TEXTES_STATION } from '../textes';

type Table = Readonly<Partial<Record<Evenement, string>>>;

/** Ce qui s'affiche quand Kaka trouve l'une des affaires de Kévin perdues dans ce niveau. */
export const messagesDeKevin = (affaires: readonly NomAffaire[]): Table => Object.fromEntries(affaires.map((nom, i) => [AFFAIRES[i]!, TEXTES.affaires[nom]]));

/** Les mêmes à tous les niveaux. */
export const MESSAGES_COMMUNS: Table = {
  aideLingette: TEXTES.aideLingette,
  passageMoyen: TEXTES.passageMoyen,
  passagePetit: TEXTES.passagePetit,
  mortEau: TEXTES.mortEau,
  mortChoc: TEXTES.mortChoc,
  trognon: TEXTES.trognon,
  graineVie: TEXTES.graineVie,
  derniereChance: TEXTES.derniereChance,
  aideLest: TEXTES.aideLest,
  aideLestPose: TEXTES.aideLestPose,
  aideLestRepris: TEXTES.aideLestRepris,
  aideLestRat: TEXTES.aideLestRat,
};
/** Les mêmes, quand on joue avec les boutons de l'écran. */
const AU_DOIGT: Table = { aideLest: TEXTES.aideLestAuDoigt };
export const MESSAGES_EGOUTS: Table = {
  ...MESSAGES_COMMUNS,
  aideAvance: TEXTES.aideAvance,
  aideSaut: TEXTES.aideSaut,
  aideEau: TEXTES.aideEau,
  aideFeuille: TEXTES.aideFeuille,
  aideRat: TEXTES.aideRat,
  passage: TEXTES.passage,
  pluieFaiblit: TEXTES.pluieFaiblit,
  raoulArrive: `${TEXTES.raoulArrive}\n${TEXTES.raoulReplique}`,
  raoulVaincu: TEXTES.raoulVaincu,
};
export const MESSAGES_STATION: Table = {
  ...MESSAGES_COMMUNS,
  aideAvance: TEXTES_STATION.aideDepart,
  aideSaut: TEXTES_STATION.aideSaut,
  aideEau: TEXTES_STATION.aideBulle,
  aideFeuille: TEXTES_STATION.aideConduit,
  aidePoussee: TEXTES_STATION.aidePoussee,
  aideRat: TEXTES_STATION.aideAspirobot,
  passage: TEXTES_STATION.passage,
  pluieFaiblit: TEXTES_STATION.cargo,
  odileArrive: `${TEXTES_STATION.odileArrive}\n${TEXTES_STATION.odileReplique}`,
  odileCombat: TEXTES_STATION.odileCombat,
  odileTombe: TEXTES_STATION.odileTombe,
  odileVaincue: TEXTES_STATION.odileVaincue,
};
export const MESSAGES_FESTIVAL: Table = {
  ...MESSAGES_COMMUNS,
  aideAvance: TEXTES_FESTIVAL.aideDepart,
  aideFesses: TEXTES_FESTIVAL.aideFesses,
  aideOmbre: TEXTES_FESTIVAL.aideOmbre,
  aideChasse: TEXTES_FESTIVAL.aideChasse,
  // Le repère posé devant la porte du carré VIP.
  aidePoussee: TEXTES_FESTIVAL.carreVip,
  aideEau: TEXTES_FESTIVAL.aideMarche,
  aideRat: TEXTES_FESTIVAL.aideMouche,
  aideLingette: TEXTES_FESTIVAL.aidePQ,
  aideGlisse: TEXTES_FESTIVAL.aideGlisse,
  aideNuage: TEXTES_FESTIVAL.aideNuage,
  ruee: TEXTES_FESTIVAL.ruee,
  montee: TEXTES_FESTIVAL.montee,
  passage: TEXTES_FESTIVAL.passage,
  pluieFaiblit: TEXTES_FESTIVAL.benne,
  zonzonArrive: `${TEXTES_FESTIVAL.zonzonArrive}\n${TEXTES_FESTIVAL.zonzonReplique}`,
  zonzonCombat: TEXTES_FESTIVAL.zonzonCombat,
  zonzonVaincue: TEXTES_FESTIVAL.zonzonVaincue,
  colombinArrive: `${TEXTES_FESTIVAL.colombinArrive}\n${TEXTES_FESTIVAL.colombinReplique}`,
  colombinCombat: TEXTES_FESTIVAL.colombinCombat,
  colombinVaincu: TEXTES_FESTIVAL.colombinVaincu,
};
/** Ceux-là n'attendent pas : ils effacent tout le reste. */
const URGENTS: readonly Evenement[] = [
  ...AFFAIRES,
  'mortEau', 'mortChoc', 'derniereChance', 'aideLingette', 'raoulVaincu', 'odileTombe', 'odileVaincue',
  'aideLestPose', 'aideLestRepris', 'aideLestRat',
  'aideOmbre', 'aideChasse', 'aideGlisse', 'aideNuage', 'ruee', 'montee', 'zonzonVaincue', 'colombinVaincu',
];
/** Kaka a regrossi : ces deux-là ne sont plus vrais. */
const PERIMES: readonly (string | undefined)[] = [TEXTES.passageMoyen, TEXTES.passagePetit];

export class Messages {
  private file: string[] = [];
  private age = 0;

  constructor(private readonly table: Table = MESSAGES_EGOUTS) {}

  annoncer(evenement: Evenement, auDoigt = false): void {
    const texte = (auDoigt && AU_DOIGT[evenement]) || this.table[evenement];
    if (!texte) return;
    if (URGENTS.includes(evenement)) this.vider();
    if (evenement === 'trognon') {
      if (PERIMES.includes(this.actuel)) this.age = 0;
      this.file = this.file.filter((t) => !PERIMES.includes(t));
    }
    if (this.file.length === 0) this.age = 0;
    if (!this.file.includes(texte)) this.file.push(texte);
  }

  /** Un message reste moins longtemps quand un autre attend derrière lui. */
  avancer(ecoule: number, reglages: Reglages): void {
    this.age += ecoule;
    const duree = this.file.length > 1 ? reglages.dureeMessageMin : reglages.dureeMessage;
    if (this.file.length === 0 || this.age < duree) return;
    this.file.shift();
    this.age = 0;
  }

  vider(): void {
    this.file = [];
    this.age = 0;
  }

  get actuel(): string | undefined {
    return this.file[0];
  }
}
