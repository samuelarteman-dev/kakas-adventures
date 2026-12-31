// L'orchestre du festival : ce qui fait sonner chaque instrument des concerts, et la table de mixage qui les réunit.
// Tout est calculé. Les cordes sont simulées, la distorsion est une vraie distorsion.
import { DROP, dropEn } from '../regles/battement';
import type { Concert, Kit, NoteConcert, Peau, TimbreConcert, VoixConcert } from './concerts';
import { frequence, souffle, souffleBlanc, ton } from './instruments';

/** Écrase les crêtes du signal : c'est ce que fait un ampli poussé trop fort. */
export function courbe(force: number): Float32Array<ArrayBuffer> {
  const points = new Float32Array(1025);
  for (let i = 0; i < points.length; i++) {
    const x = (i / 512) - 1;
    points[i] = Math.tanh(x * force) / Math.tanh(force);
  }
  return points;
}

const cordes = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
/** Une corde pincée : un peu de souffle qui tourne en rond et perd ses aigus à chaque tour. `eclat` : 0 sourde, 1 claire. */
function cordePincee(ctx: BaseAudioContext, hauteur: number, duree: number, eclat: number, amorti: number): AudioBuffer {
  let deja = cordes.get(ctx);
  if (!deja) cordes.set(ctx, (deja = new Map()));
  const nom = `${hauteur} ${duree} ${eclat} ${amorti}`;
  let tampon = deja.get(nom);
  if (tampon) return tampon;
  const n = Math.floor(ctx.sampleRate * duree);
  tampon = ctx.createBuffer(1, n, ctx.sampleRate);
  const y = tampon.getChannelData(0);
  const lisse = 0.35 + eclat * 0.5;
  // Le filtre retarde un peu le son : on le retire de la longueur de la corde, sinon elle sonne faux.
  const tour = ctx.sampleRate / frequence(hauteur) - (1 - lisse) / lisse;
  let [passe, doux, graine] = [0, 0, hauteur * 7919 + 1];
  for (let i = 0; i < n; i++) {
    let attaque = 0;
    if (i < tour) {
      graine = (graine * 16807) % 2147483647;
      doux += ((graine / 1073741824 - 1) - doux) * (0.25 + eclat * 0.7);
      attaque = doux * 0.6;
    }
    const la = i - tour;
    const j = Math.floor(la);
    const retour = la >= 1 ? y[j]! * (1 - (la - j)) + y[j + 1]! * (la - j) : 0;
    passe += (retour - passe) * lisse;
    y[i] = attaque + passe * amorti;
  }
  deja.set(nom, tampon);
  return tampon;
}

/** Les bosses de la bouche, voyelle par voyelle, en Hz. */
const VOYELLES = { o: [430, 820, 2600], a: [760, 1250, 2700], i: [300, 2200, 3000], u: [330, 700, 2400] } as const;
export interface Chanteur { de: number; a?: number; duree: number; volume: number; voyelle?: keyof typeof VOYELLES; vers?: keyof typeof VOYELLES; attaque?: number; choeur?: number; vibre?: number }
/** Une voix, ou toute une foule qui chante la même note, chacun un peu à côté. */
export function chanter(ctx: BaseAudioContext, sortie: AudioNode, quand: number, { de, a = de, duree, volume, voyelle = 'o', vers = voyelle, attaque = 0.05, choeur = 1, vibre = 0 }: Chanteur): void {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, quand);
  gain.gain.exponentialRampToValueAtTime(volume, quand + Math.min(attaque, duree / 2));
  gain.gain.setValueAtTime(volume, quand + Math.max(attaque, duree * 0.7));
  gain.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
  gain.connect(sortie);
  const gorge = ctx.createGain();
  VOYELLES[voyelle].forEach((f, i) => {
    const bosse = ctx.createBiquadFilter();
    bosse.type = 'bandpass';
    bosse.Q.value = [5, 7, 9][i]!;
    bosse.frequency.setValueAtTime(f, quand);
    if (vers !== voyelle) bosse.frequency.linearRampToValueAtTime(VOYELLES[vers][i]!, quand + duree * 0.6);
    const part = ctx.createGain();
    part.gain.value = [1.5, 1, 0.35][i]!;
    gorge.connect(bosse).connect(part).connect(gain);
  });
  for (let i = 0; i < choeur; i++) {
    const cordeVocale = ctx.createOscillator();
    cordeVocale.type = 'sawtooth';
    const depart = quand + (choeur > 1 ? (i * 0.017) % 0.05 : 0);
    cordeVocale.frequency.setValueAtTime(de, depart);
    if (a !== de) cordeVocale.frequency.exponentialRampToValueAtTime(a, quand + duree);
    cordeVocale.detune.value = choeur > 1 ? ((i * 37) % 53) - 26 : 0;
    if (vibre) onduler(ctx, cordeVocale.detune, quand, duree, 5.6, vibre);
    const part = ctx.createGain();
    part.gain.value = 1 / Math.sqrt(choeur);
    cordeVocale.connect(part).connect(gorge);
    cordeVocale.start(depart);
    cordeVocale.stop(quand + duree + 0.02);
  }
}

function onduler(ctx: BaseAudioContext, cible: AudioParam, quand: number, duree: number, vitesse: number, force: number, retard = 0): void {
  const onde = ctx.createOscillator();
  const part = ctx.createGain();
  onde.frequency.value = vitesse;
  part.gain.setValueAtTime(0, quand);
  part.gain.setValueAtTime(0, quand + retard);
  part.gain.linearRampToValueAtTime(force, quand + retard + 0.15);
  onde.connect(part).connect(cible);
  onde.start(quand);
  onde.stop(quand + duree + 0.02);
}

type Voie = 'net' | 'pompe' | 'ampli' | 'acide' | 'broyeur';
/** La table de mixage d'un morceau. Tout passe par `coupe` : un fil à couper pour le battement de silence. */
export class Table {
  readonly entree: GainNode;
  readonly coupe: GainNode;
  private readonly pas: number;
  private readonly voies = new Map<Voie, AudioNode>();
  private echo: DelayNode | undefined;
  private readonly envois = new Map<number, GainNode>();
  constructor(readonly ctx: BaseAudioContext, sortie: AudioNode, { pas, niveau }: Pick<Concert, 'pas' | 'niveau'>) {
    this.pas = pas;
    this.entree = ctx.createGain();
    this.entree.gain.value = niveau;
    this.coupe = ctx.createGain();
    this.entree.connect(this.coupe).connect(sortie);
  }

  voie(nom: Voie): AudioNode {
    const deja = this.voies.get(nom);
    if (deja) return deja;
    const { ctx } = this;
    const neuve = ctx.createGain();
    if (nom === 'ampli') this.saturer(neuve, 5, 22, [['highpass', 85, 0.7], ['peaking', 1500, 0.8, 4], ['lowpass', 4600, 0.6]], 0.2);
    else if (nom === 'acide') this.saturer(neuve, 2.4, 3.2, [['highpass', 60, 0.7], ['lowpass', 6500, 0.7]], 0.62);
    else if (nom === 'broyeur') this.saturer(neuve, 3, 9, [['lowpass', 3600, 0.7]], 0.36);
    else neuve.connect(this.entree);
    this.voies.set(nom, neuve);
    return neuve;
  }

  /** Une vraie distorsion : on pousse le signal, on l'écrase, puis un haut-parleur coupe ce qui grince. */
  private saturer(depuis: GainNode, pousse: number, force: number, filtres: readonly (readonly [BiquadFilterType, number, number, number?])[], sortie: number): void {
    const { ctx } = this;
    depuis.gain.value = pousse;
    const ecrase = ctx.createWaveShaper();
    ecrase.curve = courbe(force);
    ecrase.oversample = '2x';
    let bout: AudioNode = depuis.connect(ecrase);
    for (const [type, f, q, gain] of filtres) {
      const filtre = ctx.createBiquadFilter();
      filtre.type = type;
      filtre.frequency.value = f;
      filtre.Q.value = q;
      if (gain) filtre.gain.value = gain;
      bout = bout.connect(filtre);
    }
    const niveau = ctx.createGain();
    niveau.gain.value = sortie;
    bout.connect(niveau).connect(this.entree);
  }

  /** L'écho : trois doubles croches de retard, et chaque retour un peu plus sourd. */
  versEcho(part: number): AudioNode {
    const { ctx } = this;
    const deja = this.envois.get(part);
    if (deja) return deja;
    if (!this.echo) {
      const retard = ctx.createDelay(2);
      retard.delayTime.value = this.pas * 3;
      const [retour, sourd] = [ctx.createGain(), ctx.createBiquadFilter()];
      retour.gain.value = 0.42;
      sourd.type = 'lowpass';
      sourd.frequency.value = 2600;
      retard.connect(sourd).connect(retour).connect(retard);
      sourd.connect(this.entree);
      this.echo = retard;
    }
    const envoi = ctx.createGain();
    envoi.gain.value = part;
    envoi.connect(this.echo);
    this.envois.set(part, envoi);
    return envoi;
  }

  /** Le morceau est fini : on débranche tout, l'écho compris. */
  fermer(): void {
    this.echo?.disconnect();
    this.coupe.disconnect();
  }

  /** À chaque coup de grosse caisse, les nappes s'effacent puis reviennent. */
  pomper(quand: number): void {
    const { gain } = this.voie('pompe') as GainNode;
    gain.setValueAtTime(0.25, quand);
    gain.linearRampToValueAtTime(1, quand + this.pas * 3);
  }
}

/** Une note de synthé : des ondes désaccordées, un filtre qui s'ouvre puis se referme. */
function synthe(ctx: BaseAudioContext, sorties: readonly AudioNode[], f: number, quand: number, duree: number, volume: number, o: {
  ondes: readonly (readonly [OscillatorType, number])[]; attaque?: number; relache?: number; filtre: readonly [de: number, a: number, temps: number]; q?: number; pince?: boolean; glisse?: number | undefined; vibre?: number;
}): void {
  const { attaque = 0.005, relache = 0.05, q = 0.8 } = o;
  const [gain, filtre] = [ctx.createGain(), ctx.createBiquadFilter()];
  const fin = quand + duree + relache;
  gain.gain.setValueAtTime(0.0001, quand);
  gain.gain.linearRampToValueAtTime(volume, quand + Math.min(attaque, duree * 0.6));
  if (o.pince) gain.gain.exponentialRampToValueAtTime(0.0001, fin);
  else {
    gain.gain.setValueAtTime(volume, quand + Math.max(attaque, duree));
    gain.gain.linearRampToValueAtTime(0, fin);
  }
  filtre.type = 'lowpass';
  filtre.Q.value = q;
  filtre.frequency.setValueAtTime(o.filtre[0], quand);
  filtre.frequency.exponentialRampToValueAtTime(o.filtre[1], quand + o.filtre[2]);
  filtre.connect(gain);
  for (const s of sorties) gain.connect(s);
  for (const [forme, desaccord] of o.ondes) {
    const onde = ctx.createOscillator();
    onde.type = forme;
    onde.detune.value = desaccord;
    if (o.glisse) {
      onde.frequency.setValueAtTime(o.glisse, quand);
      onde.frequency.exponentialRampToValueAtTime(f, quand + Math.min(duree * 0.9, 0.06));
    } else onde.frequency.value = f;
    if (o.vibre) onduler(ctx, onde.detune, quand, duree + relache, 5.2, o.vibre, 0.12);
    onde.connect(filtre);
    onde.start(quand);
    onde.stop(fin + 0.02);
  }
}

function pincer(ctx: BaseAudioContext, sorties: readonly AudioNode[], tampon: AudioBuffer, quand: number, duree: number, volume: number, relache = 0.04): void {
  const [source, gain] = [ctx.createBufferSource(), ctx.createGain()];
  source.buffer = tampon;
  gain.gain.setValueAtTime(volume, quand);
  gain.gain.setValueAtTime(volume, quand + duree);
  gain.gain.linearRampToValueAtTime(0, quand + duree + relache);
  source.connect(gain);
  for (const s of sorties) gain.connect(s);
  source.start(quand);
  source.stop(quand + duree + relache + 0.01);
}

/** Joue une note de concert. `duree` en s. `eclat` : de 0 à 1, la trance s'éclaire quand Kaka grimpe. `balai` : où en est le filtre acide. */
function jouer(table: Table, { timbre, volume: v, pompe, echo }: VoixConcert, note: NoteConcert, quand: number, duree: number, eclat: number, balai: number): void {
  const { ctx } = table;
  const f = frequence(note.hauteur);
  const volume = v * (note.force ?? 1);
  if (volume < 0.002) return;
  const glisse = note.glisse === undefined ? undefined : frequence(note.glisse);
  const vers = (voie: Voie): AudioNode[] => [table.voie(voie), ...(echo ? [table.versEcho(echo)] : [])];
  const net = vers(pompe ? 'pompe' : 'net');
  switch (timbre) {
    case 'refrain':
      // La foule : les graves des gars, les aigus des filles, et ceux qui ne connaissent pas l'air.
      for (const s of net) {
        chanter(ctx, s, quand, { de: f, duree: duree * 0.98, volume, voyelle: 'o', attaque: 0.07, choeur: 4, vibre: 9 });
        if (s === net[0]) chanter(ctx, s, quand + 0.015, { de: f / 2, duree: duree * 0.96, volume: volume * 0.9, voyelle: 'o', attaque: 0.09, choeur: 3 });
      }
      return;
    case 'large':
      return synthe(ctx, net, f, quand, duree, volume, { ondes: [['sawtooth', -14], ['sawtooth', 0], ['sawtooth', 13]], attaque: 0.02, relache: 0.18, filtre: [3800, 2200, duree] });
    case 'sourde':
      synthe(ctx, net, f, quand, duree, volume * 0.5, { ondes: [['sawtooth', 0]], relache: 0.06, filtre: [900, 420, 0.25] });
      return ton(ctx, net[0]!, quand, { de: f, duree: duree * 1.1, volume: volume * 0.8, attaque: 0.01 });
    case 'piano': {
      // Un piano de house : brillant, court, un peu bon marché.
      synthe(ctx, net, f, quand, duree, volume, { ondes: [['sawtooth', -3], ['triangle', 4]], relache: 0.32, pince: true, filtre: [Math.min(9000, f * 9), f * 2.2, 0.28] });
      ton(ctx, net[0]!, quand, { de: f * 3, duree: 0.12, volume: volume * 0.32 });
      return souffle(ctx, net[0]!, quand, { de: 3200, duree: 0.012, volume: volume * 0.5 });
    }
    case 'rebond':
      synthe(ctx, net, f, quand, duree, volume * 0.62, { ondes: [['sawtooth', 0], ['square', -1200]], relache: 0.05, pince: true, filtre: [1500, 260, 0.13], q: 5 });
      return ton(ctx, net[0]!, quand, { de: f, duree: duree * 1.2, volume: volume * 0.7 });
    case 'sifflet':
      for (const s of net) ton(ctx, s, quand, { de: f * 0.96, a: f, duree: 0.05, volume: volume * 0.4 });
      synthe(ctx, net, f, quand, duree, volume, { ondes: [['sine', 0], ['triangle', 7]], attaque: 0.02, relache: 0.09, filtre: [5000, 4000, duree], vibre: 22 });
      return souffle(ctx, net[0]!, quand, { de: f, duree, volume: volume * 0.5, q: 14 });
    case 'perle': {
      const haut = 500 * 2 ** (1.2 + eclat * 3.4);
      return synthe(ctx, net, f, quand, duree, volume * (0.75 + eclat * 0.4), { ondes: [['sawtooth', -9], ['sawtooth', 9]], relache: 0.13, pince: true, filtre: [haut, Math.max(320, haut * 0.22), 0.14], q: 3 });
    }
    case 'voile':
      return synthe(ctx, net, f, quand, duree, volume * (0.6 + eclat * 0.7), { ondes: [['sawtooth', -15], ['sawtooth', -5], ['sawtooth', 6], ['sawtooth', 15]], attaque: 0.3, relache: 0.4, filtre: [700 + eclat * 1500, 900 + eclat * 2600, duree] });
    case 'roule':
      synthe(ctx, net, f, quand, duree, volume * 0.6, { ondes: [['sawtooth', 0]], relache: 0.02, pince: true, filtre: [900 + eclat * 500, 280, 0.09], q: 2 });
      return ton(ctx, net[0]!, quand, { de: f, duree: duree * 0.95, volume: volume * 0.55 });
    case 'acide': {
      // Le filtre siffle, s'ouvre et se referme sur chaque note : c'est lui qui miaule.
      const ouvre = (500 + balai * 2100) * (0.7 + (note.force ?? 1) * 0.9);
      return synthe(ctx, vers('acide'), f, quand, duree * (glisse ? 1.15 : 0.72), volume, { ondes: [['sawtooth', 0]], relache: 0.03, filtre: [ouvre, 240 + balai * 260, glisse ? 0.2 : 0.13], q: 17, glisse });
    }
    case 'tole':
      for (const [r, part] of [[1, 1], [1.483, 0.8], [2.71, 0.6], [3.93, 0.4]] as const) for (const s of net) ton(ctx, s, quand, { de: f * r, duree: 0.2, volume: volume * part, forme: 'square', filtre: 5200 });
      return;
    case 'sirene': {
      const [onde, gain, filtre] = [ctx.createOscillator(), ctx.createGain(), ctx.createBiquadFilter()];
      onde.type = 'sawtooth';
      onde.frequency.setValueAtTime(glisse ?? f, quand);
      onde.frequency.exponentialRampToValueAtTime(f, quand + duree);
      onduler(ctx, onde.detune, quand, duree, 7, 45);
      filtre.type = 'bandpass';
      filtre.frequency.value = 1500;
      filtre.Q.value = 0.8;
      gain.gain.setValueAtTime(0, quand);
      gain.gain.linearRampToValueAtTime(volume, quand + 0.12);
      gain.gain.setValueAtTime(volume, quand + duree - 0.1);
      gain.gain.linearRampToValueAtTime(0, quand + duree);
      onde.connect(filtre).connect(gain);
      for (const s of net) gain.connect(s);
      onde.start(quand);
      onde.stop(quand + duree + 0.01);
      return;
    }
    case 'aspirateur':
      // Le son des hangars : trois octaves de scies qui tombent sur la note.
      return synthe(ctx, net, f, quand, duree, volume, { ondes: [['sawtooth', -1212], ['sawtooth', -11], ['sawtooth', 12], ['square', 1205]], relache: 0.06, filtre: [4200, 1100, 0.2], q: 2, glisse: f * 1.26 });
    case 'fusee':
      return synthe(ctx, net, f, quand, duree, volume, { ondes: [['square', 0], ['sawtooth', 1200]], relache: 0.02, pince: true, filtre: [5200, 2400, 0.05] });
    case 'saturee':
      return pincer(ctx, vers('ampli'), cordePincee(ctx, note.hauteur, 2.2, 0.8, 0.997), quand, duree * 0.96, volume);
    case 'etouffee':
      return pincer(ctx, vers('ampli'), cordePincee(ctx, note.hauteur, 0.4, 0.4, 0.955), quand, Math.min(duree, 0.1), volume * 1.3, 0.02);
    case 'solo':
      synthe(ctx, vers('ampli'), f, quand, duree * 0.96, volume, { ondes: [['sawtooth', 0], ['triangle', 3]], attaque: 0.01, relache: 0.05, filtre: [3600, 2400, 0.3], vibre: duree > 0.3 ? 24 : 0, glisse: f * 0.944 });
      return;
    case 'corde':
      pincer(ctx, net, cordePincee(ctx, note.hauteur - 12, 1.6, 0.45, 0.996), quand, duree * 0.95, volume * 0.9);
      return pincer(ctx, net, cordePincee(ctx, note.hauteur, 1.6, 0.3, 0.996), quand, duree * 0.95, volume * 0.5);
    case 'folk':
      return pincer(ctx, net, cordePincee(ctx, note.hauteur, 2.4, 0.62, 0.9975), quand, duree * 1.6, volume, 0.35);
    case 'bouche':
      // Quelqu'un qui sifflote, avec l'air qui passe entre les dents.
      synthe(ctx, net, f, quand, duree * 0.95, volume, { ondes: [['sine', 0]], attaque: 0.05, relache: 0.08, filtre: [6000, 5000, duree], vibre: 18, glisse: f * 0.97 });
      return souffle(ctx, net[0]!, quand, { de: f, duree, volume: volume * 0.7, q: 22, attaque: 0.05 });
    case 'harmonica': {
      // Deux lames qui battent, une bouche qui s'ouvre et se ferme, et une main qui tremble devant.
      const [gain, main, filtre] = [ctx.createGain(), ctx.createGain(), ctx.createBiquadFilter()];
      filtre.type = 'bandpass';
      filtre.Q.value = 1.1;
      filtre.frequency.setValueAtTime(900, quand);
      filtre.frequency.linearRampToValueAtTime(1900, quand + Math.min(0.25, duree * 0.4));
      filtre.frequency.linearRampToValueAtTime(1100, quand + duree);
      gain.gain.setValueAtTime(0, quand);
      gain.gain.linearRampToValueAtTime(volume, quand + 0.07);
      gain.gain.setValueAtTime(volume * 0.9, quand + duree * 0.8);
      gain.gain.linearRampToValueAtTime(0, quand + duree + 0.09);
      main.gain.value = 0.8;
      if (duree > 0.6) onduler(ctx, main.gain, quand, duree + 0.1, 5.4, 0.24, 0.25);
      for (const [r, d, part] of [[1, -6, 0.6], [1, 7, 0.6], [2, 3, 0.3], [0.5, 0, 0.18]] as const) {
        const [lame, niveau] = [ctx.createOscillator(), ctx.createGain()];
        lame.type = r === 1 ? 'sawtooth' : 'square';
        lame.detune.value = d;
        lame.frequency.setValueAtTime((glisse ?? f * 0.98) * r, quand);
        lame.frequency.linearRampToValueAtTime(f * r, quand + (glisse ? 0.22 : 0.05));
        niveau.gain.value = part;
        lame.connect(niveau).connect(filtre);
        lame.start(quand);
        lame.stop(quand + duree + 0.12);
      }
      filtre.connect(main).connect(gain);
      for (const s of net) gain.connect(s);
      return souffle(ctx, net[0]!, quand, { de: 2600, duree: Math.min(duree, 0.5), volume: volume * 0.12, attaque: 0.04 });
    }
  }
}

/** Le claquement aigu qui fait sentir la grosse caisse sur un téléphone. */
const clac = (ctx: BaseAudioContext, s: AudioNode, t: number, volume: number): void => {
  souffle(ctx, s, t, { de: 4200, duree: 0.012, volume, type: 'highpass', attaque: 0.001 });
  ton(ctx, s, t, { de: 2400, a: 500, duree: 0.014, volume: volume * 0.8, forme: 'square', attaque: 0.001 });
};

const GROSSES_CAISSES: Record<Kit, (table: Table, t: number, v: number) => void> = {
  stade: ({ ctx, entree }, t, v) => {
    ton(ctx, entree, t, { de: 130, a: 42, duree: 0.34, volume: 0.6 * v });
    souffle(ctx, entree, t, { de: 260, duree: 0.12, volume: 0.3 * v });
    clac(ctx, entree, t, 0.16 * v);
  },
  maison: ({ ctx, entree }, t, v) => {
    ton(ctx, entree, t, { de: 190, a: 47, duree: 0.24, volume: 0.62 * v, attaque: 0.002 });
    clac(ctx, entree, t, 0.2 * v);
  },
  transe: ({ ctx, entree }, t, v) => {
    ton(ctx, entree, t, { de: 260, a: 50, duree: 0.17, volume: 0.58 * v, attaque: 0.002 });
    clac(ctx, entree, t, 0.17 * v);
  },
  sec: ({ ctx, entree }, t, v) => {
    ton(ctx, entree, t, { de: 210, a: 52, duree: 0.13, volume: 0.62 * v, attaque: 0.001, forme: 'triangle' });
    clac(ctx, entree, t, 0.24 * v);
  },
  broyeur: (table, t, v) => {
    const { ctx } = table;
    ton(ctx, table.voie('broyeur'), t, { de: 330, a: 52, duree: 0.23, volume: 0.62 * v, attaque: 0.001 });
    clac(ctx, table.entree, t, 0.15 * v);
  },
  groupe: ({ ctx, entree }, t, v) => {
    ton(ctx, entree, t, { de: 120, a: 50, duree: 0.2, volume: 0.62 * v });
    souffle(ctx, entree, t, { de: 180, duree: 0.09, volume: 0.35 * v });
    clac(ctx, entree, t, 0.22 * v);
  },
  balais: ({ ctx, entree }, t, v) => ton(ctx, entree, t, { de: 100, a: 55, duree: 0.16, volume: 0.3 * v }),
};

function frapper(table: Table, kit: Kit, peau: Peau, t: number, v: number): void {
  const { ctx, entree: e } = table;
  switch (peau) {
    case 'k': return GROSSES_CAISSES[kit](table, t, v);
    case 'c':
      // Plusieurs mains, jamais tout à fait ensemble.
      for (const d of kit === 'stade' ? [0, 0.009, 0.017, 0.031, 0.044] : [0, 0.011, 0.022]) souffle(ctx, e, t + d, { de: 1500 + d * 9000, duree: kit === 'stade' ? 0.11 : 0.07, volume: 0.26 * v, q: 1.4, attaque: 0.001 });
      return;
    case 's':
      souffle(ctx, e, t, { de: kit === 'groupe' ? 1700 : 2300, a: 1200, duree: kit === 'groupe' ? 0.2 : 0.1, volume: 0.36 * v, q: 0.6, attaque: 0.001 });
      ton(ctx, e, t, { de: kit === 'groupe' ? 250 : 320, a: 160, duree: 0.11, volume: 0.26 * v, forme: 'triangle', attaque: 0.001 });
      if (kit === 'groupe') souffle(ctx, e, t, { de: 6000, duree: 0.09, volume: 0.1 * v, type: 'highpass' });
      return;
    case 'h': return souffle(ctx, e, t, { de: kit === 'sec' ? 9500 : 8200, duree: kit === 'balais' ? 0.07 : 0.035, volume: (kit === 'balais' ? 0.03 : 0.075) * v, type: 'highpass', attaque: kit === 'balais' ? 0.02 : 0.001 });
    case 'o': return souffle(ctx, e, t, { de: 7200, duree: kit === 'broyeur' ? 0.09 : 0.15, volume: 0.1 * v, type: 'highpass', attaque: 0.002 });
    case 'r': {
      const envoi = table.versEcho(0.35);
      for (const s of [e, envoi]) {
        ton(ctx, s, t, { de: 1750, a: 1500, duree: 0.03, volume: 0.17 * v, forme: 'triangle', attaque: 0.001 });
        ton(ctx, s, t, { de: 480, duree: 0.02, volume: 0.13 * v, forme: 'square', attaque: 0.001 });
      }
      return;
    }
    case 'm':
      for (const f of [587, 845, 1240]) ton(ctx, e, t, { de: f, duree: 0.09, volume: 0.05 * v, forme: 'square', filtre: 4000, attaque: 0.001 });
      return;
    case 't':
      ton(ctx, e, t, { de: 210, a: 90, duree: 0.24, volume: 0.36 * v, forme: 'triangle' });
      return souffle(ctx, e, t, { de: 500, duree: 0.06, volume: 0.14 * v });
    case 'b':
      for (const d of [0, 0.014]) souffle(ctx, e, t + d, { de: 9000, duree: 0.05, volume: 0.05 * v, type: 'highpass', q: 3 });
      return;
    case 'y':
      souffle(ctx, e, t, { de: 5200, duree: kit === 'transe' ? 0.12 : 1.3, volume: (kit === 'transe' ? 0.05 : 0.13) * v, type: 'highpass', attaque: 0.002 });
  }
}

/** La montée du drop : un souffle qui grimpe, une caisse claire qui s'emballe. Un battement de vide. Puis tout tombe d'un coup. */
function amener(table: Table, heure: number, instant: (t: number) => number): void {
  const { ctx, entree, coupe } = table;
  const debut = heure - DROP.silence - DROP.montee;
  const [t0, vide, chute] = [instant(debut), instant(heure - DROP.silence), instant(heure)];
  souffle(ctx, entree, t0, { de: 400, a: 7000, duree: vide - t0 + 0.02, volume: 0.24, q: 0.9, attaque: 1.2 });
  ton(ctx, entree, t0, { de: 180, a: 1400, duree: vide - t0, volume: 0.06, forme: 'sawtooth', attaque: 1, filtre: 3000 });
  // Quatre coups, puis huit, puis seize.
  for (let i = 0, t = 0; t < DROP.montee - 0.01; i++) {
    const part = t / DROP.montee;
    souffle(ctx, entree, t0 + t, { de: 1500 + part * 1800, duree: 0.07, volume: 0.14 + part * 0.2, q: 0.7, attaque: 0.001 });
    ton(ctx, entree, t0 + t, { de: 200 + part * 160, a: 140, duree: 0.05, volume: 0.1 + part * 0.1, forme: 'triangle' });
    t += part < 0.5 ? 0.25 : part < 0.75 ? 0.125 : 0.0625;
  }
  coupe.gain.setValueAtTime(1, vide);
  coupe.gain.linearRampToValueAtTime(0, vide + 0.03);
  coupe.gain.setValueAtTime(0, chute - 0.004);
  coupe.gain.linearRampToValueAtTime(1, chute);
  ton(ctx, entree, chute, { de: 120, a: 32, duree: 1.1, volume: 0.5 });
  souffle(ctx, entree, chute, { de: 4200, duree: 1.8, volume: 0.2, type: 'highpass', attaque: 0.002 });
}

export interface Fenetre {
  /** De quel instant à quel autre du morceau, en s. */
  de: number;
  a: number;
  /** L'instant où ça sonne vraiment, en s de l'horloge du son. */
  instant(t: number): number;
  /** L'horloge de la partie quand le morceau est à zéro. Absente : pas de drop. */
  partie?: number;
  /** Un drop commandé, en s de l'horloge de la partie. */
  demande?: number | undefined;
  eclat?: number;
}

/** Programme tout ce qui commence dans la fenêtre. Boucle à l'infini, dans les deux sens. */
export function programmerConcert(table: Table, concert: Concert, { de, a, instant, partie, demande, eclat = 0 }: Fenetre): void {
  const { pas, longueur, voix, kit, batterie } = concert;
  const boucle = longueur * pas;
  const fete = (t: number): { montee: number; silence: boolean } => (partie === undefined ? { montee: 0, silence: false } : dropEn(t + partie + 1e-4, demande));
  // Pendant la montée, la grosse caisse et la basse se retirent. Pendant le silence, tout le monde.
  const grave = new Set<TimbreConcert>(['rebond', 'roule', 'sourde', 'corde']);
  for (let tour = Math.floor(de / boucle); tour * boucle < a; tour++) {
    const base = tour * boucle;
    const dedans = (debut: number): boolean => base + debut * pas >= de && base + debut * pas < a;
    for (const v of voix) for (const n of v.notes) {
      if (!dedans(n.debut)) continue;
      const t = base + n.debut * pas;
      const { montee, silence } = fete(t);
      if (silence || (montee > 0 && grave.has(v.timbre))) continue;
      jouer(table, v, n, instant(t), n.duree * pas, eclat, 0.5 - 0.5 * Math.cos((n.debut / longueur) * 2 * Math.PI));
    }
    if (!batterie || !kit) continue;
    for (let i = 0; i < longueur; i++) {
      if (!dedans(i)) continue;
      const t = base + i * pas;
      const { montee, silence } = fete(t);
      if (silence) continue;
      for (const [peau, mesures] of Object.entries(batterie) as [Peau, readonly string[]][]) {
        const signe = mesures[Math.floor(i / 16) % mesures.length]![i % 16];
        if (signe === '-' || (montee > 0 && peau !== 'h' && peau !== 'o')) continue;
        frapper(table, kit, peau, instant(t), signe === 'x' ? 1 : 0.5);
        if (peau === 'k') table.pomper(instant(t));
      }
    }
  }
  if (partie === undefined) return;
  // Les montées qui commencent dans la fenêtre.
  const avance = DROP.montee + DROP.silence;
  const heures = [...(demande === undefined ? [] : [demande])];
  for (let h = DROP.premier; h - avance < a + partie; h += DROP.tous) if (demande === undefined || Math.abs(h - demande) > 6) heures.push(h);
  for (const h of heures) if (h - avance - partie >= de && h - avance - partie < a) amener(table, h, (t) => instant(t - partie));
}

/** Le bruit de fond d'un festival : des milliers de gens, loin. Rend de quoi régler sa force. */
export function brouhaha(ctx: BaseAudioContext, sortie: AudioNode): GainNode {
  const force = ctx.createGain();
  force.gain.value = 0;
  for (const [f, q, part, vitesse] of [[520, 1.1, 0.5, 0.21], [980, 0.8, 0.42, 0.34], [1900, 1.2, 0.16, 0.47]] as const) {
    const [source, filtre, gain, houle, creux] = [ctx.createBufferSource(), ctx.createBiquadFilter(), ctx.createGain(), ctx.createOscillator(), ctx.createGain()];
    source.buffer = souffleBlanc(ctx);
    source.loop = true;
    source.playbackRate.value = 0.7 + part;
    filtre.type = 'bandpass';
    filtre.frequency.value = f;
    filtre.Q.value = q;
    gain.gain.value = part;
    houle.frequency.value = vitesse;
    creux.gain.value = part * 0.35;
    houle.connect(creux).connect(gain.gain);
    source.connect(filtre).connect(gain).connect(force);
    source.start();
    houle.start();
  }
  force.connect(sortie);
  return force;
}
