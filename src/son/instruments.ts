// Les instruments : comment chaque note et chaque coup de batterie sonnent. Tout est calculé, rien n'est enregistré.
import type { Morceau, Timbre } from './morceaux';

const bruitBlanc = new WeakMap<BaseAudioContext, AudioBuffer>();
/** Deux secondes de souffle, la matière première de l'eau, de la pluie et des chocs. */
export function souffleBlanc(ctx: BaseAudioContext): AudioBuffer {
  let tampon = bruitBlanc.get(ctx);
  if (!tampon) {
    tampon = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const donnees = tampon.getChannelData(0);
    for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1;
    bruitBlanc.set(ctx, tampon);
  }
  return tampon;
}

export interface Ton {
  /** Fréquence de départ et d'arrivée, en Hz. */
  de: number;
  a?: number;
  duree: number;
  volume: number;
  forme?: OscillatorType;
  attaque?: number;
  /** Coupe les aigus au-dessus de cette fréquence. */
  filtre?: number;
}

/** Une note qui glisse et s'éteint. */
export function ton(ctx: BaseAudioContext, sortie: AudioNode, quand: number, { de, a = de, duree, volume, forme = 'sine', attaque = 0.005, filtre }: Ton): void {
  const source = ctx.createOscillator();
  source.type = forme;
  source.frequency.setValueAtTime(de, quand);
  if (a !== de) source.frequency.exponentialRampToValueAtTime(a, quand + duree);
  brancher(ctx, sortie, source, quand, duree, volume, attaque, filtre ? { type: 'lowpass', de: filtre, a: filtre, q: 0.7 } : undefined);
}

export interface Souffle {
  de: number;
  a?: number;
  duree: number;
  volume: number;
  q?: number;
  type?: BiquadFilterType;
  attaque?: number;
}

/** Un souffle filtré : eau, choc, frottement. */
export function souffle(ctx: BaseAudioContext, sortie: AudioNode, quand: number, { de, a = de, duree, volume, q = 1, type = 'bandpass', attaque = 0.005 }: Souffle): void {
  const source = ctx.createBufferSource();
  source.buffer = souffleBlanc(ctx);
  source.loop = true;
  brancher(ctx, sortie, source, quand, duree, volume, attaque, { type, de, a, q });
}

function brancher(
  ctx: BaseAudioContext, sortie: AudioNode, source: OscillatorNode | AudioBufferSourceNode, quand: number, duree: number, volume: number, attaque: number,
  filtre?: { type: BiquadFilterType; de: number; a: number; q: number } | undefined,
): void {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, quand);
  gain.gain.exponentialRampToValueAtTime(volume, quand + Math.min(attaque, duree * 0.5));
  gain.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
  let avant: AudioNode = source;
  if (filtre) {
    const f = ctx.createBiquadFilter();
    f.type = filtre.type;
    f.Q.value = filtre.q;
    f.frequency.setValueAtTime(filtre.de, quand);
    if (filtre.a !== filtre.de) f.frequency.exponentialRampToValueAtTime(filtre.a, quand + duree);
    avant = avant.connect(f);
  }
  avant.connect(gain).connect(sortie);
  source.start(quand);
  source.stop(quand + duree + 0.02);
}

export const frequence = (hauteur: number): number => 440 * 2 ** ((hauteur - 69) / 12);

/** Une note tenue : attaque, tenue, relâche. Pour les violons, les cuivres et les nappes. */
function tenue(ctx: BaseAudioContext, sortie: AudioNode, f: number, quand: number, duree: number, volume: number, o: { formes: readonly (readonly [OscillatorType, number])[]; attaque: number; relache: number; filtre: number; vibrato?: number }): void {
  const gain = ctx.createGain();
  const filtre = ctx.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.value = o.filtre;
  const fin = quand + duree + o.relache;
  const attaque = Math.min(o.attaque, duree * 0.6);
  gain.gain.setValueAtTime(0, quand);
  gain.gain.linearRampToValueAtTime(volume, quand + attaque);
  gain.gain.setValueAtTime(volume, Math.max(quand + attaque, quand + duree - 0.02));
  gain.gain.linearRampToValueAtTime(0, fin);
  filtre.connect(gain).connect(sortie);
  for (const [forme, desaccord] of o.formes) {
    const source = ctx.createOscillator();
    source.type = forme;
    source.frequency.value = f;
    source.detune.value = desaccord;
    if (o.vibrato) {
      const onde = ctx.createOscillator();
      const force = ctx.createGain();
      onde.frequency.value = 5.4;
      force.gain.setValueAtTime(0, quand);
      force.gain.linearRampToValueAtTime(o.vibrato, quand + 0.35);
      onde.connect(force).connect(source.detune);
      onde.start(quand);
      onde.stop(fin);
    }
    source.connect(filtre);
    source.start(quand);
    source.stop(fin + 0.01);
  }
}

export function jouerNote(ctx: BaseAudioContext, sortie: AudioNode, timbre: Timbre, hauteur: number, quand: number, duree: number, volume: number): void {
  const f = frequence(hauteur);
  switch (timbre) {
    case 'violon':
      return tenue(ctx, sortie, f, quand, duree, volume * 0.6, { formes: [['sawtooth', -5], ['triangle', 4]], attaque: 0.09, relache: 0.16, filtre: 2600, vibrato: 14 });
    case 'nappe':
      return tenue(ctx, sortie, f, quand, duree, volume, { formes: [['sawtooth', -8], ['sawtooth', 8]], attaque: 0.35, relache: 0.4, filtre: 900 });
    case 'harpe':
      ton(ctx, sortie, quand, { de: f, duree: 1.1, volume, forme: 'triangle' });
      return ton(ctx, sortie, quand, { de: f * 2, duree: 0.4, volume: volume * 0.3 });
    case 'basse':
      ton(ctx, sortie, quand, { de: f, duree: Math.max(0.22, duree * 1.05), volume, forme: 'triangle', attaque: 0.01 });
      // Les petits haut-parleurs n'ont pas de graves : on ajoute l'octave au-dessus.
      return ton(ctx, sortie, quand, { de: f * 2, duree: Math.max(0.16, duree * 0.7), volume: volume * 0.3, forme: 'square', filtre: 900 });
    case 'goutte':
      // Une goutte d'eau accordée : elle monte d'un rien en tombant.
      ton(ctx, sortie, quand, { de: f * 0.97, a: f * 1.003, duree: 0.34, volume, forme: 'triangle' });
      return ton(ctx, sortie, quand, { de: f * 4, duree: 0.07, volume: volume * 0.35 });
    case 'claquement':
      return ton(ctx, sortie, quand, { de: f, duree: 0.1, volume, forme: 'square', filtre: 2200 });
    case 'cuivre':
      return tenue(ctx, sortie, f, quand, duree, volume * 0.55, { formes: [['sawtooth', -10], ['sawtooth', 9], ['square', 0]], attaque: 0.05, relache: 0.09, filtre: 1500 });
    case 'gronde':
      ton(ctx, sortie, quand, { de: f, duree: duree * 1.1, volume, forme: 'sawtooth', attaque: 0.01, filtre: 620 });
      return ton(ctx, sortie, quand, { de: f * 2, duree, volume: volume * 0.4, forme: 'square', attaque: 0.01, filtre: 900 });
    case 'scie':
      // Une scie musicale : une lame qui tremble large, et qui arrive toujours un peu par en dessous.
      tenue(ctx, sortie, f, quand, duree, volume * 0.62, { formes: [['sine', -7], ['triangle', 6]], attaque: 0.12, relache: 0.22, filtre: 3200, vibrato: 34 });
      return ton(ctx, sortie, quand, { de: f * 0.94, a: f, duree: 0.16, volume: volume * 0.16 });
    case 'bip':
      ton(ctx, sortie, quand, { de: f, duree: Math.max(0.12, duree * 1.1), volume, forme: 'triangle' });
      return ton(ctx, sortie, quand, { de: f, duree: Math.max(0.07, duree * 0.5), volume: volume * 0.3, forme: 'square', filtre: 2600 });
    case 'automate':
      // Une boîte à musique sans âme : une note sèche, et le petit clic du mécanisme.
      ton(ctx, sortie, quand, { de: f, duree: 0.13, volume, forme: 'square', filtre: 3000 });
      return ton(ctx, sortie, quand, { de: f * 3, duree: 0.03, volume: volume * 0.4 });
  }
}

function frapper(ctx: BaseAudioContext, sortie: AudioNode, signe: string, quand: number): void {
  if (signe === 'k') {
    ton(ctx, sortie, quand, { de: 150, a: 45, duree: 0.2, volume: 0.42 });
    souffle(ctx, sortie, quand, { de: 1800, duree: 0.02, volume: 0.1 });
  } else if (signe === 's') {
    souffle(ctx, sortie, quand, { de: 1900, a: 1300, duree: 0.13, volume: 0.2, q: 0.7 });
    ton(ctx, sortie, quand, { de: 230, a: 150, duree: 0.08, volume: 0.14, forme: 'triangle' });
  } else if (signe === 'h') souffle(ctx, sortie, quand, { de: 7500, duree: 0.045, volume: 0.07, type: 'highpass' });
  else if (signe === 't') ton(ctx, sortie, quand, { de: 170, a: 70, duree: 0.26, volume: 0.3, forme: 'triangle' });
}

/** Programme tout ce qui commence entre `de` et `a`, en s depuis le début du morceau. Boucle à l'infini. */
export function programmer(ctx: BaseAudioContext, sortie: AudioNode, morceau: Morceau, origine: number, de: number, a: number): void {
  const boucle = morceau.longueur * morceau.pas;
  for (let tour = Math.floor(de / boucle); tour * boucle < a; tour++) {
    const base = tour * boucle;
    const dedans = (pas: number): boolean => base + pas * morceau.pas >= de && base + pas * morceau.pas < a;
    for (const { timbre, volume, notes } of morceau.voix) {
      for (const n of notes) {
        if (dedans(n.debut)) jouerNote(ctx, sortie, timbre, n.hauteur, origine + base + n.debut * morceau.pas, n.duree * morceau.pas, volume);
      }
    }
    const { batterie } = morceau;
    if (!batterie) continue;
    for (let pas = 0; pas < morceau.longueur; pas++) {
      if (!dedans(pas)) continue;
      const mesure = batterie[Math.floor(pas / 16) % batterie.length]!;
      frapper(ctx, sortie, mesure[pas % 16]!, origine + base + pas * morceau.pas);
    }
  }
}
