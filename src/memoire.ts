// Ce que le navigateur retient : un record par niveau, les niveaux gagnés, l'aventure en cours et le choix du son. Jamais bloquant, rien n'est envoyé nulle part.

const CASE_AVENTURE = 'kaka-aventure';
const CASE_GAGNES = 'kaka-gagnes';
/** Celle d'avant, quand les niveaux s'ouvraient un par un. On la lit encore, on n'y écrit plus. */
const ANCIENNE_CASE_NIVEAUX = 'kaka-niveaux';
const CASE_SON = 'kaka-son';

/** Le seul accès à la mémoire. Navigation privée, mémoire pleine ou interdite : on fait sans. */
type Memoire = Pick<Storage, 'getItem' | 'setItem'>;
const duNavigateur = (): Memoire => window.localStorage;

function lire(cle: string, memoire: () => Memoire): string | null {
  try {
    return memoire().getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle: string, valeur: string, memoire: () => Memoire): void {
  try {
    memoire().setItem(cle, valeur);
  } catch {
    // Tant pis : le record ne vivra que le temps de la visite.
  }
}

/** Un nombre entier positif. 0 si la mémoire contient n'importe quoi. */
function lireNombre(cle: string, memoire: () => Memoire): number {
  const lu = Number(lire(cle, memoire) ?? 0);
  return Number.isSafeInteger(lu) && lu > 0 ? lu : 0;
}

/** Les niveaux déjà gagnés : un petit cœur sous leur porte, et rien d'autre. Tous les niveaux sont ouverts à tout le monde. */
export class NiveauxGagnes {
  private readonly rangs: Set<number>;

  constructor(private readonly memoire: () => Memoire = duNavigateur) {
    this.rangs = new Set((lire(CASE_GAGNES, memoire) ?? '').split(',').filter((r) => /^\d$/.test(r)).map(Number));
    // L'ancienne case comptait les niveaux ouverts : le troisième ne s'ouvrait qu'en ayant gagné les deux premiers.
    for (let i = 0; i + 1 < Math.min(9, lireNombre(ANCIENNE_CASE_NIVEAUX, memoire)); i++) this.rangs.add(i);
  }

  a(rang: number): boolean {
    return this.rangs.has(rang);
  }

  gagner(rang: number): void {
    if (this.rangs.has(rang)) return;
    this.rangs.add(rang);
    ecrire(CASE_GAGNES, [...this.rangs].sort().join(','), this.memoire);
  }
}

/** Une vie réussie : son score et ses grains. */
export interface VieReussie {
  score: number;
  grains: number;
}

/**
 * L'aventure : trois vies à la suite. Seules les fins heureuses comptent.
 * Elle reste en mémoire d'une visite à l'autre. Sans mémoire, elle vit le temps de la visite.
 */
export class Aventure {
  private vies: VieReussie[];

  constructor(private readonly total: number, private readonly memoire: () => Memoire = duNavigateur) {
    this.vies = Aventure.relire(lire(CASE_AVENTURE, memoire), total);
  }

  /** « 9850/41,8200/38 » : une vie par virgule. N'importe quoi d'autre vaut zéro aventure. */
  private static relire(texte: string | null, total: number): VieReussie[] {
    if (!texte || !/^\d{1,9}\/\d{1,4}(,\d{1,9}\/\d{1,4})*$/.test(texte)) return [];
    const vies = texte.split(',').map((v) => v.split('/').map(Number)).map(([score, grains]) => ({ score: score!, grains: grains! }));
    // Une aventure finie ne se reprend pas : la suivante repart de zéro.
    return vies.length < total ? vies : [];
  }

  /** Le rang du niveau à jouer : 0 pour la première vie. */
  get rang(): number {
    return Math.min(this.vies.length, this.total - 1);
  }
  /** Y a-t-il de quoi reprendre ? */
  get enCours(): boolean {
    return this.vies.length > 0 && this.vies.length < this.total;
  }
  get finie(): boolean {
    return this.vies.length >= this.total;
  }
  get score(): number {
    return this.vies.reduce((somme, v) => somme + v.score, 0);
  }
  get grains(): number {
    return this.vies.reduce((somme, v) => somme + v.grains, 0);
  }

  repartir(): void {
    this.vies = [];
    this.retenir();
  }

  /** La vie de rang `rang` se finit bien. Une vie déjà comptée ne se compte pas deux fois. */
  reussir(rang: number, vie: VieReussie): void {
    if (rang !== this.vies.length || this.finie) return;
    this.vies.push(vie);
    this.retenir();
  }

  private retenir(): void {
    ecrire(CASE_AVENTURE, this.finie ? '' : this.vies.map((v) => `${v.score}/${v.grains}`).join(','), this.memoire);
  }
}

/** Un grain valait 100 points avant d'en valoir 200. Un record sans barème noté à côté date de cette époque. */
const ANCIEN_GRAIN = 100;

/** Le meilleur score d'un niveau, dans la case donnée par sa fiche. 0 s'il n'y en a pas, ou si la mémoire contient n'importe quoi. */
export class MeilleurScore {
  private meilleur: number;
  /** Ce que valait un grain le jour de ce record. */
  private parGrain = ANCIEN_GRAIN;

  constructor(private readonly memoire: () => Memoire = duNavigateur, private readonly case_ = 'kaka-record') {
    this.meilleur = lireNombre(case_, memoire);
    // « 14500/200 » : ce record-là, à 200 points le grain. Si le record n'est plus le même, une page plus ancienne l'a battu.
    const [score, grain] = (lire(this.caseBareme, memoire) ?? '').split('/').map(Number);
    if (score === this.meilleur && grain! > 0) this.parGrain = grain!;
  }

  private get caseBareme(): string {
    return `${this.case_}-bareme`;
  }

  get valeur(): number {
    return this.meilleur;
  }

  /** Vrai si ce score bat le record. Il est alors retenu, avec ce que valait un grain ce jour-là. */
  proposer(score: number, parGrain: number): boolean {
    if (score <= this.meilleur) return false;
    [this.meilleur, this.parGrain] = [score, parGrain];
    ecrire(this.case_, String(score), this.memoire);
    ecrire(this.caseBareme, `${score}/${parGrain}`, this.memoire);
    return true;
  }

  /**
   * Ce record prouve-t-il une victoire ? Une partie perdue ne compte que ses grains : au-dessus du total des grains, elle a été gagnée.
   * C'est ce qui donne son cœur à un niveau gagné avant que les cœurs existent. On compte au barème du jour du record.
   */
  prouveUneVictoire(grains: number): boolean {
    return this.meilleur > grains * this.parGrain;
  }
}

export const lireSon = (memoire: () => Memoire = duNavigateur): boolean => lire(CASE_SON, memoire) !== 'non';
export const retenirSon = (actif: boolean, memoire: () => Memoire = duNavigateur): void => ecrire(CASE_SON, actif ? 'oui' : 'non', memoire);
