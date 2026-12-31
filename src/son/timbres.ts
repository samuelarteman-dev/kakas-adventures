// Les instruments des égouts et de la station. Ceux du festival restent dans orchestre.ts : ils sont validés, on n'y touche plus.
import { souffle, ton } from './instruments';
import { chanter, cordePincee, onduler, pincer, synthe, VOYELLES } from './lutherie';

export type TimbreEgouts =
  | 'sub' | 'gratte' // le dub : une basse énorme, une guitare à contretemps
  | 'marimba' | 'gouttelette' | 'pizz' // la chute
  | 'tuba' | 'trompette' | 'accordeon' // la fanfare
  | 'rhodes' | 'plainte' | 'mur' // le trip-hop, et le club derrière le mur
  | 'slap' | 'wah' | 'section' | 'poing' // le disco-funk
  | 'archet' | 'violoncelle' | 'harpe'; // la ballade et la valse
export type TimbreStation =
  | 'nylon' | 'flute' | 'ronde' // la bossa-nova
  | 'cristal' | 'brume' // l'apesanteur
  | 'bipette' | 'verre' | 'bulle' | 'pouls' // le laboratoire
  | 'vibra' | 'theremine' | 'fleurs' // la serre
  | 'robot' | 'piston' | 'laser'; // ODILE
export type TimbreAilleurs = TimbreEgouts | TimbreStation;
export type KitAilleurs = 'dub' | 'fanfare' | 'trip' | 'disco' | 'salon' | 'verre' | 'machine';
/** d claquement de doigts, u claves, v craquement de vinyle, g bongo. */
export type PeauAilleurs = 'd' | 'u' | 'v' | 'g';

/** Une note prête à jouer. `f` : sa fréquence, en Hz. `glisse` : celle d'où elle arrive. */
export interface Frappe {
  f: number;
  hauteur: number;
  glisse: number | undefined;
}

export function jouerAilleurs(ctx: BaseAudioContext, sorties: readonly AudioNode[], timbre: TimbreAilleurs, { f, hauteur, glisse }: Frappe, quand: number, duree: number, volume: number, eclat: number): void {
  const [sec] = sorties as readonly [AudioNode];
  switch (timbre) {
    case 'sub':
      // Écrite une octave au-dessus de ce qu'elle fait trembler. Les petits haut-parleurs, eux, entendent la note du haut.
      ton(ctx, sec, quand, { de: f / 2, duree: duree * 1.15, volume, attaque: 0.012 });
      return synthe(ctx, sorties, f, quand, duree, volume * 0.32, { ondes: [['triangle', 0], ['square', -1200]], relache: 0.08, filtre: [520, 260, 0.18] });
    case 'gratte':
      return pincer(ctx, sorties, cordePincee(ctx, hauteur, 0.4, 0.85, 0.985), quand, Math.min(duree, 0.07), volume, 0.03);
    case 'marimba':
      ton(ctx, sec, quand, { de: f, duree: 0.42, volume, attaque: 0.002 });
      ton(ctx, sec, quand, { de: f * 3.93, duree: 0.07, volume: volume * 0.4, attaque: 0.001 });
      return souffle(ctx, sec, quand, { de: 1800, duree: 0.012, volume: volume * 0.35, attaque: 0.001 });
    case 'gouttelette':
      for (const s of sorties) {
        ton(ctx, s, quand, { de: f * 0.62, a: f, duree: 0.05, volume: volume * 0.5, attaque: 0.002 });
        ton(ctx, s, quand + 0.03, { de: f * 0.99, a: f, duree: 0.36, volume, forme: 'triangle', attaque: 0.004 });
      }
      return ton(ctx, sec, quand + 0.02, { de: f * 4, duree: 0.06, volume: volume * 0.3 });
    case 'pizz':
      ton(ctx, sec, quand, { de: f, duree: 0.24, volume: volume * 0.8 });
      return pincer(ctx, sorties, cordePincee(ctx, hauteur, 0.8, 0.35, 0.985), quand, Math.min(duree, 0.3), volume * 0.9, 0.08);
    case 'tuba':
      synthe(ctx, sorties, f, quand, duree, volume * 0.6, { ondes: [['sawtooth', 0], ['square', 4]], attaque: 0.03, relache: 0.06, filtre: [240, 520, 0.06], glisse });
      return ton(ctx, sec, quand, { de: f, duree: duree * 1.15, volume: volume * 0.8, attaque: 0.02 });
    case 'trompette':
      return synthe(ctx, sorties, f, quand, duree * 0.92, volume, { ondes: [['sawtooth', -5], ['sawtooth', 7]], attaque: 0.025, relache: 0.05, filtre: [900, 3100, 0.07], q: 1.6, vibre: duree > 0.35 ? 26 : 0, glisse: glisse ?? f * 0.965 });
    case 'accordeon':
      // Deux anches presque accordées : c'est leur dispute qui fait danser.
      return synthe(ctx, sorties, f, quand, duree * 0.95, volume, { ondes: [['sawtooth', -11], ['sawtooth', 12], ['square', 1200], ['square', 0]], attaque: 0.04, relache: 0.06, filtre: [2200, 3000, duree] });
    case 'rhodes':
      for (const s of sorties) ton(ctx, s, quand, { de: f, duree: Math.max(0.9, duree * 1.3), volume, attaque: 0.006 });
      ton(ctx, sec, quand, { de: f * 2, duree: 0.5, volume: volume * 0.22 });
      return ton(ctx, sec, quand, { de: f * 7, duree: 0.06, volume: volume * 0.2, attaque: 0.001 });
    case 'plainte':
      // Une trompette bouchée, tard, dans une pièce trop grande.
      return synthe(ctx, sorties, f, quand, duree * 0.96, volume, { ondes: [['triangle', 0], ['sawtooth', 5]], attaque: 0.11, relache: 0.2, filtre: [500, 1500, Math.max(0.3, duree * 0.6)], q: 2.4, vibre: 20, glisse: glisse ?? f * 0.95 });
    case 'mur': {
      // Le club, de l'autre côté : plus que des graves, de plus en plus forts à mesure qu'on approche.
      const fort = volume * eclat * eclat;
      if (fort < 0.004) return;
      ton(ctx, sec, quand, { de: 92, a: 42, duree: 0.24, volume: fort });
      ton(ctx, sec, quand + duree / 2, { de: f / 2, duree: duree * 0.5, volume: fort * 0.7, attaque: 0.02 });
      return souffle(ctx, sec, quand, { de: 170, duree: 0.1, volume: fort * 0.6, q: 0.8 });
    }
    case 'slap':
      pincer(ctx, sorties, cordePincee(ctx, hauteur - 12, 0.7, 0.9, 0.992), quand, duree * 0.85, volume, 0.02);
      souffle(ctx, sec, quand, { de: 3400, duree: 0.012, volume: volume * 0.4, attaque: 0.001 });
      return synthe(ctx, sorties, f / 2, quand, duree * 0.85, volume * 0.55, { ondes: [['sawtooth', 0]], relache: 0.02, pince: true, filtre: [1700, 260, 0.1], q: 3 });
    case 'wah':
      return synthe(ctx, sorties, f, quand, duree, volume, { ondes: [['sawtooth', 0], ['square', 6]], attaque: 0.002, relache: 0.03, pince: true, filtre: [520, 2900, 0.06], q: 7 });
    case 'section':
      return synthe(ctx, sorties, f, quand, duree * 0.97, volume, { ondes: [['sawtooth', -13], ['sawtooth', -4], ['sawtooth', 6], ['sawtooth', 1212]], attaque: 0.05, relache: 0.18, filtre: [2600, 4600, 0.2], vibre: 9 });
    case 'poing':
      return synthe(ctx, sorties, f, quand, duree * 0.8, volume, { ondes: [['sawtooth', -8], ['sawtooth', 9], ['square', 0]], attaque: 0.012, relache: 0.05, filtre: [700, 3800, 0.05], q: 1.4 });
    case 'archet':
      // Quatre violons qui ne sont jamais tout à fait d'accord, et le crin qui frotte.
      synthe(ctx, sorties, f, quand, duree * 1.02, volume, { ondes: [['sawtooth', -10], ['sawtooth', -3], ['sawtooth', 5], ['triangle', 11]], attaque: 0.1, relache: 0.24, filtre: [1200, 3000, Math.max(0.25, duree * 0.5)], q: 0.9, vibre: 13, ...(glisse && { glisse }) });
      return souffle(ctx, sec, quand, { de: f * 3, duree: Math.min(0.4, duree), volume: volume * 0.1, q: 3, attaque: 0.05 });
    case 'violoncelle':
      return synthe(ctx, sorties, f, quand, duree * 1.02, volume, { ondes: [['sawtooth', -7], ['sawtooth', 4], ['triangle', 0]], attaque: 0.16, relache: 0.3, filtre: [480, 1150, Math.max(0.3, duree * 0.5)], q: 1.1, vibre: 10 });
    case 'harpe':
      return pincer(ctx, sorties, cordePincee(ctx, hauteur, 2.2, 0.6, 0.998), quand, Math.max(duree, 0.7), volume, 0.5);
    case 'nylon':
      return pincer(ctx, sorties, cordePincee(ctx, hauteur, 1.8, 0.5, 0.9965), quand, duree * 1.1, volume, 0.06);
    case 'flute':
      synthe(ctx, sorties, f, quand, duree * 0.96, volume, { ondes: [['sine', 0], ['triangle', 4]], attaque: 0.06, relache: 0.1, filtre: [2400, 3400, duree], vibre: 15, glisse });
      return souffle(ctx, sec, quand, { de: f, duree: duree * 0.9, volume: volume * 0.5, q: 10, attaque: 0.04 });
    case 'ronde':
      ton(ctx, sec, quand, { de: f * 0.985, a: f, duree: duree * 1.1, volume: volume * 0.7, attaque: 0.01 });
      return pincer(ctx, sorties, cordePincee(ctx, hauteur, 1.4, 0.3, 0.994), quand, duree * 0.95, volume * 0.9, 0.08);
    case 'cristal':
      for (const s of sorties) ton(ctx, s, quand, { de: f, duree: 0.9, volume, attaque: 0.006 });
      ton(ctx, sec, quand, { de: f * 2.76, duree: 0.34, volume: volume * 0.24 });
      return ton(ctx, sec, quand, { de: f * 5.4, duree: 0.12, volume: volume * 0.1 });
    case 'brume':
      return synthe(ctx, sorties, f, quand, duree, volume, { ondes: [['sawtooth', -17], ['sawtooth', -6], ['sawtooth', 7], ['triangle', 15]], attaque: duree * 0.4, relache: 1.3, filtre: [360, 1500, duree * 0.8], q: 0.7 });
    case 'bipette':
      return synthe(ctx, sorties, f, quand, 0.05, volume, { ondes: [['square', 0]], attaque: 0.002, relache: 0.03, filtre: [4200, 2600, 0.05] });
    case 'verre':
      for (const [r, d, part] of [[1, 0.8, 1], [2.32, 0.42, 0.42], [4.25, 0.2, 0.22], [6.63, 0.09, 0.12]] as const) for (const s of sorties) ton(ctx, s, quand, { de: f * r, duree: d, volume: volume * part, attaque: 0.001 });
      return;
    case 'bulle':
      return sorties.forEach((s) => ton(ctx, s, quand, { de: f * 0.5, a: f * 1.5, duree: 0.09, volume, attaque: 0.01 }));
    case 'pouls':
      ton(ctx, sec, quand, { de: f / 2, duree: duree * 1.3, volume, attaque: 0.006 });
      return synthe(ctx, sorties, f, quand, duree, volume * 0.35, { ondes: [['square', 0]], relache: 0.03, pince: true, filtre: [700, 240, 0.09], q: 2 });
    case 'vibra': {
      // Une lame de métal, et le disque qui tourne devant son tube.
      const disque = ctx.createGain();
      disque.gain.value = 0.72;
      onduler(ctx, disque.gain, quand, 1.7, 5.2, 0.26);
      for (const s of sorties) disque.connect(s);
      ton(ctx, disque, quand, { de: f, duree: 1.7, volume, attaque: 0.003 });
      return ton(ctx, disque, quand, { de: f * 4, duree: 0.3, volume: volume * 0.22, attaque: 0.002 });
    }
    case 'theremine': {
      const [onde, gain] = [ctx.createOscillator(), ctx.createGain()];
      onde.type = 'sine';
      // La main cherche la note dans le vide, et la trouve toujours un peu tard.
      onde.frequency.setValueAtTime(glisse ?? f * 0.94, quand);
      onde.frequency.exponentialRampToValueAtTime(f, quand + Math.min(0.28, duree * 0.4));
      onduler(ctx, onde.detune, quand, duree + 0.2, 6.1, 34, 0.1);
      gain.gain.setValueAtTime(0, quand);
      gain.gain.linearRampToValueAtTime(volume, quand + 0.1);
      gain.gain.setValueAtTime(volume, quand + duree);
      gain.gain.linearRampToValueAtTime(0, quand + duree + 0.16);
      onde.connect(gain);
      for (const s of sorties) gain.connect(s);
      onde.start(quand);
      onde.stop(quand + duree + 0.2);
      return;
    }
    case 'fleurs':
      // Un chœur de gorges très petites. Les notes courtes s'ouvrent grand, les longues font la moue.
      return sorties.forEach((s) => chanter(ctx, s, quand, { de: f * 0.97, a: f, duree: Math.max(0.16, duree * 0.95), volume, voyelle: duree > 0.3 ? 'o' : 'a', vers: 'a', attaque: 0.025, choeur: 3, vibre: 12 }));
    case 'robot': {
      // Une seule voix, sans souffle et sans âme : elle change de voyelle à chaque note, parce qu'on le lui a demandé.
      const bouches = Object.keys(VOYELLES) as (keyof typeof VOYELLES)[];
      for (const s of sorties) chanter(ctx, s, quand, { de: f, duree: duree * 0.92, volume, voyelle: bouches[hauteur % 4]!, vers: bouches[(hauteur + 1) % 4]!, attaque: 0.012 });
      return ton(ctx, sec, quand, { de: f / 2, duree: duree * 0.9, volume: volume * 0.16, forme: 'square', filtre: 1400 });
    }
    case 'piston':
      synthe(ctx, sorties, f, quand, duree * 0.8, volume, { ondes: [['square', 0], ['sawtooth', -1200]], relache: 0.02, pince: true, filtre: [1500, 180, 0.07], q: 6 });
      return souffle(ctx, sec, quand, { de: 5200, duree: 0.014, volume: volume * 0.14, type: 'highpass', attaque: 0.001 });
    case 'laser':
      return sorties.forEach((s) => ton(ctx, s, quand, { de: f * 3, a: f, duree: 0.13, volume, forme: 'square', filtre: 3600, attaque: 0.002 }));
  }
}

type Caisse = (ctx: BaseAudioContext, sortie: AudioNode, t: number, v: number) => void;
/** Le coup, puis le petit claquement qui le fait entendre sur un téléphone. */
const caisse = (de: number, a: number, duree: number, volume: number, clac: number): Caisse => (ctx, s, t, v) => {
  ton(ctx, s, t, { de, a, duree, volume: volume * v, attaque: 0.002 });
  souffle(ctx, s, t, { de: 3800, duree: 0.012, volume: clac * v, type: 'highpass', attaque: 0.001 });
};
export const CAISSES_AILLEURS: Readonly<Record<KitAilleurs, Caisse>> = {
  dub: caisse(105, 38, 0.36, 0.62, 0.08),
  fanfare: caisse(120, 62, 0.24, 0.5, 0.1),
  trip: caisse(125, 43, 0.28, 0.58, 0.1),
  disco: caisse(180, 47, 0.2, 0.62, 0.2),
  salon: caisse(96, 56, 0.16, 0.34, 0.03),
  verre: caisse(160, 50, 0.15, 0.5, 0.1),
  machine: caisse(230, 46, 0.17, 0.62, 0.22),
};

export function frapperAilleurs(ctx: BaseAudioContext, s: AudioNode, peau: PeauAilleurs, t: number, v: number): void {
  switch (peau) {
    case 'd':
      souffle(ctx, s, t, { de: 2500, duree: 0.035, volume: 0.3 * v, q: 3, attaque: 0.001 });
      return ton(ctx, s, t, { de: 2100, a: 1500, duree: 0.03, volume: 0.12 * v, attaque: 0.001 });
    case 'u':
      return ton(ctx, s, t, { de: 2350, duree: 0.05, volume: 0.13 * v, forme: 'triangle', attaque: 0.001 });
    case 'v':
      for (const d of [0, 0.031, 0.074]) souffle(ctx, s, t + d, { de: 3000 + d * 40000, duree: 0.006, volume: 0.09 * v * (1 - d * 8), q: 2, attaque: 0.001 });
      return;
    case 'g':
      return ton(ctx, s, t, { de: v > 0.7 ? 330 : 430, a: v > 0.7 ? 240 : 380, duree: 0.12, volume: 0.28 * v, attaque: 0.002 });
  }
}
