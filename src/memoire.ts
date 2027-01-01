// Ce que le navigateur retient : un record par niveau, les niveaux gagnés, les affaires de Kévin, l'aventure en cours, les parties sauvegardées et le choix du son. Jamais bloquant, rien n'est envoyé nulle part.
import { verifier, VERSION, type Retenu } from './regles/sauvegarde';

const CASE_AVENTURE = 'kaka-aventure';
const CASE_GAGNES = 'kaka-gagnes';
/** Celle d'avant, quand les niveaux s'ouvraient un par un. On la lit encore, on n'y écrit plus. */
const ANCIENNE_CASE_NIVEAUX = 'kaka-niveaux';
const CASE_KEVIN = 'kaka-affaires';
const CASE_SON = 'kaka-son';
const CASE_MUSIQUE = 'kaka-musique';
const CASE_BRUITAGES = 'kaka-bruitages';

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

/** Vrai si c'est bien écrit. Sinon tant pis : le record ne vivra que le temps de la visite. */
function ecrire(cle: string, valeur: string, memoire: () => Memoire): boolean {
  try {
    memoire().setItem(cle, valeur);
    return memoire().getItem(cle) === valeur;
  } catch {
    return false;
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

/**
 * Les affaires de Kévin déjà trouvées, par leur nom : « tongDroite,badge ». Trouvée un jour, trouvée pour toujours.
 * Un nom inconnu reste dans la case : il vient d'une page plus récente, qui a plus de niveaux.
 */
export class AffairesDeKevin {
  private readonly noms = new Set<string>();

  constructor(private readonly memoire: () => Memoire = duNavigateur) {
    this.relire();
  }

  /** Un autre onglet a pu en trouver depuis : on ajoute, on n'enlève jamais. */
  private relire(): void {
    for (const nom of (lire(CASE_KEVIN, this.memoire) ?? '').split(',')) if (/^[A-Za-z]{1,40}$/.test(nom)) this.noms.add(nom);
  }

  /** Lesquelles de celles-là sont trouvées. */
  parmi<T extends string>(noms: readonly T[]): T[] {
    this.relire();
    return noms.filter((nom) => this.noms.has(nom));
  }

  /** Écrit tout de suite : la page peut se fermer l'instant d'après. */
  trouver(nom: string): void {
    this.relire();
    this.noms.add(nom);
    ecrire(CASE_KEVIN, [...this.noms].join(','), this.memoire);
  }

  /** Pour la page d'essai seulement : Kévin a tout reperdu. */
  toutOublier(): void {
    this.noms.clear();
    ecrire(CASE_KEVIN, '', this.memoire);
  }
}

/** Une vie réussie : son score et ses grains. */
export interface VieReussie {
  score: number;
  grains: number;
}

/** La même, avec le nom de son niveau. */
export interface VieDAvant extends VieReussie {
  niveau: string;
}

/** Les niveaux dans l'ordre, au temps où l'aventure ne les nommait pas. Cette liste ne change plus jamais. */
const ANCIENS_NIVEAUX: readonly string[] = ['egouts', 'station', 'festival'];

/**
 * L'aventure : une vie par niveau, à la suite. Seules les fins heureuses comptent.
 * Elle reste en mémoire d'une visite à l'autre. Sans mémoire, elle vit le temps de la visite.
 */
export class Aventure {
  private vies: VieDAvant[];

  /** `noms` : les niveaux dans l'ordre où on les joue. */
  constructor(private readonly noms: readonly string[], private readonly memoire: () => Memoire = duNavigateur) {
    this.vies = this.relire();
  }

  /**
   * « 9850/41,8200/38 » : une vie par virgule. N'importe quoi d'autre vaut zéro aventure.
   * Les noms des niveaux sont dans la case d'à côté, derrière une copie de ce texte. Si la copie ne correspond pas, une page plus ancienne a joué depuis.
   */
  private relire(): VieDAvant[] {
    const texte = lire(CASE_AVENTURE, this.memoire);
    if (!texte || !/^\d{1,9}\/\d{1,4}(,\d{1,9}\/\d{1,4})*$/.test(texte)) return [];
    const [copie, noms] = (lire(this.caseNiveaux, this.memoire) ?? '').split('=');
    const niveaux = copie === texte && noms ? noms.split(',') : ANCIENS_NIVEAUX;
    const scores = texte.split(',').map((v) => v.split('/').map(Number));
    if (scores.length > niveaux.length) return [];
    const vies = scores.map(([score, grains], i) => ({ niveau: niveaux[i]!, score: score!, grains: grains! })).filter((v) => this.noms.includes(v.niveau));
    // Une aventure finie ne se reprend pas : la suivante repart de zéro.
    return this.noms.every((nom) => vies.some((v) => v.niveau === nom)) ? [] : vies;
  }

  private get caseNiveaux(): string {
    return `${CASE_AVENTURE}-niveaux`;
  }

  /** Le rang du niveau à jouer : 0 pour la première vie. */
  get rang(): number {
    const suivant = this.noms.findIndex((nom) => !this.vies.some((v) => v.niveau === nom));
    return suivant < 0 ? this.noms.length - 1 : suivant;
  }
  /** Y a-t-il de quoi reprendre ? */
  get enCours(): boolean {
    return this.vies.length > 0 && !this.finie;
  }
  get finie(): boolean {
    return this.vies.length >= this.noms.length;
  }
  get score(): number {
    return this.vies.reduce((somme, v) => somme + v.score, 0);
  }
  get grains(): number {
    return this.vies.reduce((somme, v) => somme + v.grains, 0);
  }
  /** Les vies déjà réussies, avec leur score. */
  get avant(): readonly VieDAvant[] {
    return this.vies;
  }

  repartir(): void {
    this.vies = [];
    this.retenir();
  }

  /** La vie de rang `rang` se finit bien. Une vie déjà comptée ne se compte pas deux fois. */
  reussir(rang: number, { score, grains }: VieReussie): void {
    if (rang !== this.rang || this.finie) return;
    this.vies = [...this.vies, { niveau: this.noms[rang]!, score, grains }];
    this.retenir();
  }

  /** Le joueur recommence cette vie juste après l'avoir réussie : elle ne compte plus. */
  reprendreA(rang: number): void {
    this.vies = this.vies.filter((v) => v.niveau !== this.noms[rang]);
    this.retenir();
  }

  private retenir(): void {
    const texte = this.finie ? '' : this.vies.map((v) => `${v.score}/${v.grains}`).join(',');
    ecrire(CASE_AVENTURE, texte, this.memoire);
    ecrire(this.caseNiveaux, texte && `${texte}=${this.vies.map((v) => v.niveau).join(',')}`, this.memoire);
  }
}

/** Une partie en cours : où elle en était, et ce qui s'est passé avant. */
export interface Sauvegarde {
  version: number;
  mode: 'aventure' | 'seul';
  niveau: string;
  /** En aventure : les vies d'avant, et leur score. */
  avant: readonly VieDAvant[];
  partie: Retenu;
}

/** Les parties sauvegardées : une pour l'aventure, et une par niveau joué seul. */
export class Sauvegardes {
  /** Ce que cette page a écrit. Si le navigateur refuse, la partie vit au moins le temps de la visite. */
  private readonly visite = new Map<string, string>();
  private refuse = false;

  constructor(private readonly memoire: () => Memoire = duNavigateur) {}

  /** Le navigateur a-t-il refusé la dernière fois ? */
  get refusees(): boolean {
    return this.refuse;
  }

  private caseDe(mode: Sauvegarde['mode'], niveau: string): string {
    return `kaka-sauvegarde-${mode === 'aventure' ? 'aventure' : niveau}`;
  }

  /** Vrai si la partie est à l'abri. Rien de neuf depuis la dernière fois : rien à écrire, et un vieil onglet n'écrase pas le travail d'un autre. */
  garder(mode: Sauvegarde['mode'], niveau: string, partie: Retenu, avant: readonly VieDAvant[] = []): boolean {
    const cle = this.caseDe(mode, niveau);
    const texte = JSON.stringify({ version: VERSION, mode, niveau, avant, partie } satisfies Sauvegarde);
    if (!this.refuse && this.visite.get(cle) === texte) return true;
    this.visite.set(cle, texte);
    this.refuse = !ecrire(cle, texte, this.memoire);
    return !this.refuse;
  }

  /** Absente, abîmée, d'une autre version ou d'un autre niveau : rien. En aventure, les vies d'avant doivent être les mêmes qu'à ce jour. */
  lire(mode: Sauvegarde['mode'], niveau: string, avant: readonly VieDAvant[] = []): Retenu | undefined {
    const cle = this.caseDe(mode, niveau);
    const texte = this.refuse ? this.visite.get(cle) : lire(cle, this.memoire);
    if (!texte) return undefined;
    try {
      const lu = JSON.parse(texte) as Partial<Sauvegarde> | null;
      if (lu?.version !== VERSION || lu.mode !== mode || lu.niveau !== niveau) return undefined;
      const scores = (vies: unknown): string => JSON.stringify((vies as VieDAvant[]).map((v) => [v.niveau, v.score, v.grains]));
      if (mode === 'aventure' && scores(lu.avant) !== scores(avant)) return undefined;
      return verifier(lu.partie);
    } catch {
      return undefined;
    }
  }

  effacer(mode: Sauvegarde['mode'], niveau: string): void {
    const cle = this.caseDe(mode, niveau);
    this.visite.delete(cle);
    if (lire(cle, this.memoire)) ecrire(cle, '', this.memoire);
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

/** Ce qu'on entend : la musique, les bruitages, les deux ou rien. */
export interface ChoixDuSon {
  musique: boolean;
  bruitages: boolean;
}

/** Deux réglages dans la pause, et un seul bouton « Son » ailleurs : il coupe tout, puis rend le même mélange. */
export class ReglageDuSon implements ChoixDuSon {
  /** Le dernier mélange qui s'entendait. */
  private melange: ChoixDuSon;
  private actif: ChoixDuSon;

  constructor(private readonly memoire: () => Memoire = duNavigateur) {
    const allume = (cle: string): boolean => lire(cle, memoire) !== 'non';
    const lu = { musique: allume(CASE_MUSIQUE), bruitages: allume(CASE_BRUITAGES) };
    this.melange = lu.musique || lu.bruitages ? lu : { musique: true, bruitages: true };
    // Un son coupé avant que les deux réglages existent reste coupé.
    this.actif = allume(CASE_SON) ? this.melange : { musique: false, bruitages: false };
  }

  get musique(): boolean {
    return this.actif.musique;
  }
  get bruitages(): boolean {
    return this.actif.bruitages;
  }
  get son(): boolean {
    return this.musique || this.bruitages;
  }

  basculer(quoi: keyof ChoixDuSon): void {
    this.regler({ musique: this.musique, bruitages: this.bruitages, [quoi]: !this[quoi] });
  }

  basculerTout(): void {
    this.regler(this.son ? { musique: false, bruitages: false } : this.melange);
  }

  private regler(choix: ChoixDuSon): void {
    this.actif = choix;
    if (this.son) this.melange = choix;
    const mot = (oui: boolean): string => (oui ? 'oui' : 'non');
    ecrire(CASE_SON, mot(this.son), this.memoire);
    ecrire(CASE_MUSIQUE, mot(this.melange.musique), this.memoire);
    ecrire(CASE_BRUITAGES, mot(this.melange.bruitages), this.memoire);
  }
}
