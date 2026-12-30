// Le son du jeu : une musique à la fois, des bruitages, et la pluie qui faiblit avec le chrono.
import { BRUITAGES, type NomBruit } from './bruitages';
import { programmer, souffleBlanc } from './instruments';
import { MORCEAUX, type NomMorceau } from './morceaux';

/** Les notes sont programmées un peu d'avance : une image lente ne troue pas la musique. En s. */
const AVANCE = 0.4;
const VOLUME = 1.3;
const VOLUME_MUSIQUE = 0.62;
const VOLUME_PLUIE = 0.11;

interface Lecture {
  nom: NomMorceau;
  sortie: GainNode;
  origine: number;
  /** Tout ce qui précède est déjà programmé, en s depuis l'origine. */
  fait: number;
}

export class Son {
  private ctx: AudioContext | undefined;
  private general: GainNode | undefined;
  private pluieGain: GainNode | undefined;
  /** Les bruits passent par là : un seul fil à couper pour un silence total. */
  private bruits: GainNode | undefined;
  private lecture: Lecture | undefined;

  constructor(private allume: boolean) {}

  get actif(): boolean {
    return this.allume;
  }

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
    this.general.gain.value = this.allume ? VOLUME : 0;
    this.general.connect(limiteur);
    this.bruits = ctx.createGain();
    this.bruits.connect(this.general);

    const pluie = ctx.createBufferSource();
    pluie.buffer = souffleBlanc(ctx);
    pluie.loop = true;
    const filtre = ctx.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = 2600;
    filtre.Q.value = 0.4;
    this.pluieGain = ctx.createGain();
    this.pluieGain.gain.value = 0;
    pluie.connect(filtre).connect(this.pluieGain).connect(this.general);
    pluie.start();
    this.ctx = ctx;
  }

  basculer(): void {
    this.allume = !this.allume;
    if (this.ctx) this.general!.gain.setTargetAtTime(this.allume ? VOLUME : 0, this.ctx.currentTime, 0.03);
  }

  /** Pendant la pause, ou quand l'onglet est caché, tout se tait. */
  suspendre(): void {
    void this.ctx?.suspend().catch(() => undefined);
  }

  reprendre(): void {
    void this.ctx?.resume().catch(() => undefined);
  }

  /** Change de musique. La même continue sans repartir du début. */
  musique(nom: NomMorceau | undefined): void {
    if (!this.ctx || nom === this.lecture?.nom) return;
    const maintenant = this.ctx.currentTime;
    if (this.lecture) {
      const { sortie } = this.lecture;
      sortie.gain.cancelScheduledValues(maintenant);
      sortie.gain.setTargetAtTime(0, maintenant, 0.12);
      window.setTimeout(() => sortie.disconnect(), 1200);
      this.lecture = undefined;
    }
    if (!nom) return;
    const sortie = this.ctx.createGain();
    sortie.gain.value = VOLUME_MUSIQUE;
    sortie.connect(this.general!);
    this.lecture = { nom, sortie, origine: maintenant + 0.15, fait: 0 };
  }

  /** Repart du début, même si c'est déjà ce morceau. */
  recommencerMusique(nom: NomMorceau): void {
    this.musique(undefined);
    this.musique(nom);
  }

  /** À chaque image : programme les notes à venir. */
  avancer(): void {
    const { ctx, lecture } = this;
    if (!ctx || !lecture || ctx.state !== 'running') return;
    const ici = ctx.currentTime - lecture.origine;
    const jusque = ici + AVANCE;
    if (jusque <= lecture.fait) return;
    programmer(ctx, lecture.sortie, MORCEAUX[lecture.nom], lecture.origine, Math.max(lecture.fait, ici), jusque);
    lecture.fait = jusque;
  }

  /** `force` : 1 pour le volume normal. */
  bruit(nom: NomBruit, force = 1): void {
    if (!this.ctx || !this.allume || this.ctx.state === 'suspended') return;
    let sortie: AudioNode = this.bruits!;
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
    this.lecture = undefined;
    this.bruits!.disconnect();
    this.bruits = this.ctx.createGain();
    this.bruits.connect(this.general!);
  }

  /** `force` de 0 à 1 : tout l'orage, ou plus une goutte. */
  pluie(force: number): void {
    if (this.ctx) this.pluieGain!.gain.setTargetAtTime(VOLUME_PLUIE * force, this.ctx.currentTime, 0.3);
  }
}
