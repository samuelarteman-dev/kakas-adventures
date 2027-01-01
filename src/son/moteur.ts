// Le son du jeu : une musique à la fois, des bruitages, et la pluie qui faiblit avec le chrono.
import type { ChoixDuSon } from '../memoire';
import { DROP } from '../regles/battement';
import { BRUITAGES, type NomBruit } from './bruitages';
import { CONCERTS, estConcert, type Concert, type NomConcert } from './concerts';
import { programmer, souffleBlanc } from './instruments';
import { MORCEAUX, type NomMorceau } from './morceaux';
import { brouhaha, programmerConcert, Table } from './orchestre';
import { VOISINS_ENTENDUS } from './voisins';

export type NomMusique = NomMorceau | NomConcert;

/** Les notes sont programmées un peu d'avance : une image lente ne troue pas la musique. En s. */
const AVANCE = 0.4;
const VOLUME = 1.3;
const VOLUME_MUSIQUE = 0.62;
const VOLUME_PLUIE = 0.11;
const VOLUME_CONCERT = 0.62;
const VOLUME_FOULE = 0.075;
const VOLUME_VOISIN = 0.55;
/** Un voisin de la colonne : on l'entend une seconde, à travers sa fenêtre. En s, puis en Hz. */
const [CHEZ_LE_VOISIN, A_TRAVERS_LA_FENETRE] = [1, 1900];
/** Le filtre des toilettes : les aigus restent de l'autre côté de la porte. En Hz. */
const [GRAND_OUVERT, A_TRAVERS_LA_PORTE] = [20000, 330];
/** Au-delà de ce décalage avec la partie, on recale d'un coup. En dessous, on rattrape sans que ça s'entende. En s. */
const DECALAGE = 0.15;
const RATTRAPAGE = 0.08;

/** Ce que la musique doit savoir de la partie pour rester avec elle. */
export interface Suivi {
  temps: number;
  /** L'heure d'un drop commandé, en s de la partie. */
  drop: number | undefined;
  /** De 0 à 1 : où en est Kaka (voir eclat.ts). */
  eclat: number;
}

interface Lecture {
  nom: NomMusique;
  sortie: GainNode;
  origine: number;
  /** Tout ce qui précède est déjà programmé, en s depuis l'origine. */
  fait: number;
  /** Pour un concert : sa partition, sa table de mixage, et s'il suit l'horloge de la partie. `pointe` : l'heure où sonnera la première note pas encore programmée. */
  concert?: { partition: Concert; table: Table; cale: boolean; pointe: number };
}

export class Son {
  private ctx: AudioContext | undefined;
  private general: GainNode | undefined;
  /** Deux robinets, un par réglage : la musique d'un côté, les bruitages, la pluie et la foule de l'autre. */
  private robinets: Record<keyof ChoixDuSon, GainNode> | undefined;
  private pluieGain: GainNode | undefined;
  /** Les bruits passent par là : un seul fil à couper pour un silence total. */
  private bruits: GainNode | undefined;
  private lecture: Lecture | undefined;
  /** La porte des toilettes, un filtre par robinet : toutes les musiques passent par l'un, la foule et les bruits lointains par l'autre. */
  private portes: Record<keyof ChoixDuSon, BiquadFilterNode> | undefined;
  private foules: GainNode | undefined;
  private suivi: Suivi | undefined;
  private etouffe = false;
  private dernier = 0;

  constructor(private choix: ChoixDuSon) {}

  /** À appeler au chargement, puis à chaque appui : les navigateurs refusent tout son avant le premier. */
  demarrer(): void {
    if (!this.ctx) {
      try {
        this.creer();
      } catch {
        // Pas de son sur ce navigateur : le jeu se joue très bien muet.
        this.ctx = undefined;
        return;
      }
    }
    this.reprendre();
  }

  /** Le navigateur laisse-t-il sortir le son ? Tant que non, chaque appui retente sa chance. */
  get musele(): boolean {
    return this.ctx?.state !== 'running';
  }

  private creer(): void {
    const ctx = new AudioContext();
    const limiteur = ctx.createDynamicsCompressor();
    limiteur.threshold.value = -14;
    limiteur.ratio.value = 6;
    limiteur.connect(ctx.destination);
    this.general = ctx.createGain();
    this.general.gain.value = VOLUME;
    this.general.connect(limiteur);
    const robinet = (ouvert: boolean): GainNode => {
      const gain = ctx.createGain();
      gain.gain.value = ouvert ? 1 : 0;
      gain.connect(this.general!);
      return gain;
    };
    this.robinets = { musique: robinet(this.choix.musique), bruitages: robinet(this.choix.bruitages) };
    this.bruits = ctx.createGain();
    this.bruits.connect(this.robinets.bruitages);

    const pluie = ctx.createBufferSource();
    pluie.buffer = souffleBlanc(ctx);
    pluie.loop = true;
    const filtre = ctx.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = 2600;
    filtre.Q.value = 0.4;
    this.pluieGain = ctx.createGain();
    this.pluieGain.gain.value = 0;
    pluie.connect(filtre).connect(this.pluieGain).connect(this.robinets.bruitages);
    pluie.start();

    const porte = (vers: GainNode): BiquadFilterNode => {
      const filtre = ctx.createBiquadFilter();
      filtre.type = 'lowpass';
      filtre.Q.value = 0.9;
      filtre.frequency.value = this.etouffe ? A_TRAVERS_LA_PORTE : GRAND_OUVERT;
      filtre.connect(vers);
      return filtre;
    };
    this.portes = { musique: porte(this.robinets.musique), bruitages: porte(this.robinets.bruitages) };
    this.ctx = ctx;
  }

  /** Ouvre ou ferme chaque robinet. Pendant la pause, le changement s'entendra à la reprise. */
  regler(choix: ChoixDuSon): void {
    this.choix = { musique: choix.musique, bruitages: choix.bruitages };
    if (!this.ctx) return;
    for (const quoi of ['musique', 'bruitages'] as const) this.robinets![quoi].gain.setTargetAtTime(this.choix[quoi] ? 1 : 0, this.ctx.currentTime, 0.03);
  }

  /** Pendant la pause, ou quand l'onglet est caché, tout se tait. */
  suspendre(): void {
    void this.ctx?.suspend().catch(() => undefined);
  }

  reprendre(): void {
    void this.ctx?.resume().catch(() => undefined);
  }

  /** Change de musique. La même continue sans repartir du début. `depart` : où un concert est pris en route, en s. */
  musique(nom: NomMusique | undefined, depart = 0): void {
    if (!this.ctx || nom === this.lecture?.nom) return;
    this.eteindre(0.12);
    if (!nom) return;
    const maintenant = this.ctx.currentTime;
    if (estConcert(nom)) return this.ouvrirConcert(nom, depart);
    const sortie = this.ctx.createGain();
    sortie.gain.value = VOLUME_MUSIQUE;
    sortie.connect(this.portes!.musique);
    this.lecture = { nom, sortie, origine: maintenant + 0.15, fait: 0 };
  }

  /** La musique en cours s'efface. `douceur` en s. */
  private eteindre(douceur: number): void {
    if (!this.lecture) return;
    const { sortie, concert } = this.lecture;
    const maintenant = this.ctx!.currentTime;
    sortie.gain.cancelScheduledValues(maintenant);
    sortie.gain.setTargetAtTime(0, maintenant, douceur);
    window.setTimeout(() => (concert?.table.fermer(), sortie.disconnect()), 1200);
    this.lecture = undefined;
  }

  /** Un concert calé prend la partie en marche, au battement près : son premier temps fort est celui du premier drop. */
  private ouvrirConcert(nom: NomConcert, depart = 0): void {
    const { ctx, suivi } = this;
    const partition = CONCERTS[nom];
    const sortie = ctx!.createGain();
    sortie.gain.value = VOLUME_CONCERT;
    sortie.connect(this.portes!.musique);
    const cale = Boolean((partition.fete || partition.mesure) && suivi);
    // Avant que Kaka bouge, l'horloge de la partie est arrêtée : le concert tourne tout seul, huit secondes avant son drop.
    const ici = cale ? suivi!.temps - DROP.premier : partition.fete ? -DROP.premier : depart - 0.12;
    const temps = partition.pas * 4;
    const fait = cale && suivi!.temps > 0.3 ? Math.ceil(ici / temps) * temps : ici;
    this.lecture = { nom, sortie, origine: ctx!.currentTime - ici, fait, concert: { partition, table: new Table(ctx!, sortie, partition), cale, pointe: ctx!.currentTime } };
    this.dernier = ctx!.currentTime;
  }

  /** À chaque image : l'horloge de la partie, ou rien hors du jeu. */
  suivre(suivi: Suivi | undefined): void {
    this.suivi = suivi;
  }

  /** La porte des toilettes se ferme, ou s'ouvre d'un coup. */
  etouffer(oui: boolean): void {
    if (oui === this.etouffe) return;
    this.etouffe = oui;
    if (!this.portes) return;
    for (const { frequency } of Object.values(this.portes)) frequency.setTargetAtTime(oui ? A_TRAVERS_LA_PORTE : GRAND_OUVERT, this.ctx!.currentTime, oui ? 0.06 : 0.012);
  }

  /** `force` de 0 à 1 : personne, ou tout le festival. */
  foule(force: number): void {
    if (!this.ctx || (force === 0 && !this.foules)) return;
    this.foules ??= brouhaha(this.ctx, this.portes!.bruitages);
    this.foules.gain.setTargetAtTime(VOLUME_FOULE * force, this.ctx.currentTime, 0.25);
  }

  /** Repart du début, même si c'est déjà ce morceau. */
  recommencerMusique(nom: NomMusique, depart = 0): void {
    this.musique(undefined);
    this.musique(nom, depart);
  }

  /** À chaque image : programme les notes à venir. */
  avancer(): void {
    const { ctx, lecture } = this;
    if (!ctx || !lecture || ctx.state !== 'running') return;
    if (lecture.concert && this.recaler(lecture as Lecture & { nom: NomConcert })) return this.avancer();
    if (lecture.concert?.partition.elan) return this.accelerer(ctx, lecture, lecture.concert);
    const ici = ctx.currentTime - lecture.origine;
    const jusque = ici + AVANCE;
    if (jusque <= lecture.fait) return;
    const de = Math.max(lecture.fait, ici);
    if (lecture.concert) {
      const { partition, table, cale } = lecture.concert;
      const { origine } = lecture;
      programmerConcert(table, partition, { de, a: jusque, instant: (t) => origine + t, ...(cale && partition.fete && { partie: DROP.premier, demande: this.suivi?.drop }), eclat: this.suivi?.eclat ?? 0 });
    } else programmer(ctx, lecture.sortie, MORCEAUX[lecture.nom as NomMorceau], lecture.origine, de, jusque);
    lecture.fait = jusque;
  }

  /** Un morceau qui s'emballe : chaque tranche se joue à l'allure du moment, à la suite de la précédente. */
  private accelerer(ctx: AudioContext, lecture: Lecture, concert: NonNullable<Lecture['concert']>): void {
    const { partition, table } = concert;
    const eclat = this.suivi?.eclat ?? 0;
    const allure = 1 + partition.elan! * eclat;
    const [de, depuis, jusque] = [lecture.fait, Math.max(concert.pointe, ctx.currentTime), ctx.currentTime + AVANCE];
    if (jusque <= depuis) return;
    const a = de + (jusque - depuis) * allure;
    programmerConcert(table, partition, { de, a, instant: (t) => depuis + (t - de) / allure, eclat });
    [lecture.fait, concert.pointe] = [a, jusque];
  }

  /** Une seconde de la musique d'un voisin. La nôtre lui laisse la place. */
  voisin(rang: number): void {
    const { ctx, lecture } = this;
    const partition = VOISINS_ENTENDUS[rang];
    if (!ctx || !this.choix.musique || ctx.state !== 'running' || !partition) return;
    const ici = ctx.currentTime + 0.01;
    const [fenetre, sortie] = [ctx.createBiquadFilter(), ctx.createGain()];
    fenetre.type = 'lowpass';
    fenetre.frequency.value = A_TRAVERS_LA_FENETRE;
    sortie.gain.setValueAtTime(0, ici);
    sortie.gain.linearRampToValueAtTime(VOLUME_VOISIN, ici + 0.06);
    sortie.gain.setValueAtTime(VOLUME_VOISIN, ici + CHEZ_LE_VOISIN - 0.2);
    sortie.gain.linearRampToValueAtTime(0, ici + CHEZ_LE_VOISIN + 0.12);
    fenetre.connect(sortie).connect(this.robinets!.musique);
    const table = new Table(ctx, fenetre, partition);
    programmerConcert(table, partition, { de: 0, a: CHEZ_LE_VOISIN, instant: (t) => ici + t });
    if (lecture) {
      lecture.sortie.gain.setTargetAtTime(VOLUME_CONCERT * 0.45, ici, 0.04);
      lecture.sortie.gain.setTargetAtTime(VOLUME_CONCERT, ici + CHEZ_LE_VOISIN, 0.15);
    }
    window.setTimeout(() => (table.fermer(), sortie.disconnect()), 2500);
  }

  /** Un coup qui porte fige la partie quelques centièmes : la musique la rattrape en douceur. Rend vrai si elle a dû repartir. */
  private recaler(lecture: Lecture & { nom: NomConcert }): boolean {
    const { suivi } = this;
    const { partition, cale } = lecture.concert!;
    const maintenant = this.ctx!.currentTime;
    const ecoule = maintenant - this.dernier;
    this.dernier = maintenant;
    if (!(partition.fete || partition.mesure) || !suivi) return false;
    const ecart = maintenant - (suivi.temps - DROP.premier) - lecture.origine;
    if (!cale || Math.abs(ecart) > DECALAGE) {
      const { nom } = lecture;
      this.eteindre(0.03);
      this.ouvrirConcert(nom);
      return true;
    }
    lecture.origine += Math.sign(ecart) * Math.min(Math.abs(ecart), ecoule * RATTRAPAGE);
    return false;
  }

  /** `force` : 1 pour le volume normal. `loin` : de l'autre côté de la porte, avec la musique. */
  bruit(nom: NomBruit, force = 1, loin = false): void {
    if (!this.ctx || !this.choix.bruitages || this.ctx.state === 'suspended') return;
    let sortie: AudioNode = loin ? this.portes!.bruitages : this.bruits!;
    if (force !== 1) {
      const gain = this.ctx.createGain();
      gain.gain.value = force;
      gain.connect(sortie);
      sortie = gain;
    }
    BRUITAGES[nom](this.ctx, sortie, this.ctx.currentTime + 0.005);
  }

  /** Coupe tout, musique et bruits en cours, à l'instant même. Ce qui viendra après s'entendra. */
  couper(): void {
    if (!this.ctx) return;
    this.lecture?.sortie.disconnect();
    this.lecture?.concert?.table.fermer();
    this.lecture = undefined;
    this.bruits!.disconnect();
    this.bruits = this.ctx.createGain();
    this.bruits.connect(this.robinets!.bruitages);
  }

  /** `force` de 0 à 1 : tout l'orage, ou plus une goutte. */
  pluie(force: number): void {
    if (this.ctx) this.pluieGain!.gain.setTargetAtTime(VOLUME_PLUIE * force, this.ctx.currentTime, 0.3);
  }
}
