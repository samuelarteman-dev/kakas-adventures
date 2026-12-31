// L'atelier du luthier : les cordes pincées, les voix et les ondes dont se servent tous les instruments des concerts.
import { frequence } from './instruments';

const cordes = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
/** Une corde pincée : un peu de souffle qui tourne en rond et perd ses aigus à chaque tour. `eclat` : 0 sourde, 1 claire. */
export function cordePincee(ctx: BaseAudioContext, hauteur: number, duree: number, eclat: number, amorti: number): AudioBuffer {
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
export const VOYELLES = { o: [430, 820, 2600], a: [760, 1250, 2700], i: [300, 2200, 3000], u: [330, 700, 2400] } as const;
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

export function onduler(ctx: BaseAudioContext, cible: AudioParam, quand: number, duree: number, vitesse: number, force: number, retard = 0): void {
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

/** Une note de synthé : des ondes désaccordées, un filtre qui s'ouvre puis se referme. */
export function synthe(ctx: BaseAudioContext, sorties: readonly AudioNode[], f: number, quand: number, duree: number, volume: number, o: {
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

export function pincer(ctx: BaseAudioContext, sorties: readonly AudioNode[], tampon: AudioBuffer, quand: number, duree: number, volume: number, relache = 0.04): void {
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
