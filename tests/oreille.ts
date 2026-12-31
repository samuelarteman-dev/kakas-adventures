// Une oreille de laboratoire : elle note tout ce que le jeu demande au navigateur pour faire un son, puis en tire une empreinte.
// Deux empreintes égales : le même son, au réglage près.
import { DROP } from '../src/regles/battement';
import type { Concert } from '../src/son/concerts';
import { programmerConcert, Table } from '../src/son/orchestre';

/** Une empreinte de 106 bits : deux fois cyrb53, avec deux graines. */
function hacher(suite: ArrayLike<number>): string {
  return [1, 2].map((graine) => {
    let [a, b] = [0xdeadbeef ^ graine, 0x41c6ce57 ^ graine];
    for (let i = 0; i < suite.length; i++) {
      a = Math.imul(a ^ suite[i]!, 2654435761);
      b = Math.imul(b ^ suite[i]!, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }).join('-');
}
const octets = (v: Float32Array): Uint8Array => new Uint8Array(v.buffer, v.byteOffset, v.byteLength);

const court = (v: unknown): unknown => (typeof v === 'number' ? Number(v.toPrecision(9)) : v);

export class Oreille {
  readonly journal: string[] = [];
  private noeuds = 0;
  readonly ctx: BaseAudioContext;

  constructor() {
    const fabriquer = (type: string): unknown => this.noeud(type);
    this.ctx = new Proxy({}, {
      get: (_, nom: string) => {
        if (nom === 'sampleRate') return 8000;
        if (nom === 'currentTime') return 0;
        if (nom === 'createBuffer') return (_canaux: number, longueur: number) => {
          const donnees = new Float32Array(longueur);
          return { duration: longueur / 8000, getChannelData: () => donnees, empreinte: () => hacher(octets(donnees)) };
        };
        return () => fabriquer(nom.replace('create', ''));
      },
    }) as BaseAudioContext;
  }

  private noeud(type: string): AudioNode {
    const nom = `${type}#${this.noeuds++}`;
    this.journal.push(`+${nom}`);
    const params = new Map<string, unknown>();
    const noeud: unknown = new Proxy({ nom }, {
      get: (_, cle: string) => {
        if (cle === 'nom') return nom;
        if (cle === 'connect') return (vers: { nom: string }) => (this.journal.push(`${nom}>${vers.nom}`), vers);
        if (cle === 'start' || cle === 'stop' || cle === 'disconnect') return (...a: unknown[]) => void this.journal.push(`${nom}.${cle}(${a.map(court).join()})`);
        // Un réglage : le volume, la fréquence…
        let p = params.get(cle);
        if (!p) {
          const chemin = `${nom}.${cle}`;
          p = new Proxy({ nom: chemin }, {
            get: (_c, methode: string) => (methode === 'nom' ? chemin : methode === 'value' ? 0 : (...a: unknown[]) => (this.journal.push(`${chemin}.${methode}(${a.map(court).join()})`), p)),
            set: (_c, methode: string, v) => (this.journal.push(`${chemin}.${methode}=${court(v)}`), true),
          });
          params.set(cle, p);
        }
        return p;
      },
      set: (_, cle: string, v: { empreinte?: () => string } | Float32Array | number | string) => {
        const valeur = v instanceof Float32Array ? hacher(octets(v)) : typeof v === 'object' ? v.empreinte?.() : court(v);
        this.journal.push(`${nom}.${cle}=${valeur}`);
        return true;
      },
    });
    return noeud as AudioNode;
  }

  sortie(): AudioNode {
    return this.noeud('sortie');
  }

  get empreinte(): string {
    return `${this.journal.length} ${hacher(new TextEncoder().encode(this.journal.join('\n')))}`;
  }
}

/** Le hasard se répète tant que la fonction dure. */
export function sansHasard<T>(faire: () => T): T {
  const vrai = Math.random;
  let graine = 1;
  Math.random = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646;
  try {
    return faire();
  } finally {
    Math.random = vrai;
  }
}

/** Une boucle entière d'un concert, avec sa montée et son drop s'il se joue pendant la partie. */
export const ecouterConcert = (concert: Concert): string => sansHasard(() => {
  const o = new Oreille();
  const table = new Table(o.ctx, o.sortie(), concert);
  programmerConcert(table, concert, { de: 0, a: concert.longueur * concert.pas, instant: (t) => t + 1, ...(concert.fete && { partie: DROP.premier }), eclat: 0.5 });
  return o.empreinte;
});
export const ecouterBruit = (bruit: (ctx: BaseAudioContext, sortie: AudioNode, t: number) => void): string => sansHasard(() => {
  const o = new Oreille();
  bruit(o.ctx, o.sortie(), 1);
  return o.empreinte;
});
