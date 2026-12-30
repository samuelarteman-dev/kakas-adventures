// Ce que le navigateur retient : un record par niveau, les niveaux ouverts et le choix du son. Jamais bloquant, rien n'est envoyé nulle part.

const CASE_NIVEAUX = 'kaka-niveaux';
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

/** Les niveaux déjà ouverts. Le premier l'est toujours, les autres se gagnent. */
export class NiveauxOuverts {
  private ouverts: number;

  /** `total` : le nombre de niveaux du jeu. */
  constructor(private readonly total: number, private readonly memoire: () => Memoire = duNavigateur) {
    this.ouverts = Math.min(total, Math.max(1, lireNombre(CASE_NIVEAUX, memoire)));
  }

  get nombre(): number {
    return this.ouverts;
  }

  /** Le niveau de rang `rang` (0 pour le premier) vient d'être gagné : le suivant s'ouvre, s'il existe. */
  gagner(rang: number): void {
    const nombre = Math.min(this.total, rang + 2);
    if (nombre <= this.ouverts) return;
    this.ouverts = nombre;
    ecrire(CASE_NIVEAUX, String(nombre), this.memoire);
  }
}

/**
 * Ce record prouve-t-il une victoire ? Une partie perdue ne compte que ses grains : au-dessus du total des grains, elle a été gagnée.
 * Sans ça, celui qui a fini le dernier niveau devrait le regagner le jour où un nouveau niveau arrive.
 */
export const prouveUneVictoire = (record: number, grains: number, parGrain: number): boolean => record > grains * parGrain;

/** Le meilleur score d'un niveau, dans la case donnée par sa fiche. 0 s'il n'y en a pas, ou si la mémoire contient n'importe quoi. */
export class MeilleurScore {
  private meilleur: number;

  constructor(private readonly memoire: () => Memoire = duNavigateur, private readonly case_ = 'kaka-record') {
    this.meilleur = lireNombre(case_, memoire);
  }

  get valeur(): number {
    return this.meilleur;
  }

  /** Vrai si ce score bat le record. Il est alors retenu. */
  proposer(score: number): boolean {
    if (score <= this.meilleur) return false;
    this.meilleur = score;
    ecrire(this.case_, String(score), this.memoire);
    return true;
  }
}

export const lireSon = (memoire: () => Memoire = duNavigateur): boolean => lire(CASE_SON, memoire) !== 'non';
export const retenirSon = (actif: boolean, memoire: () => Memoire = duNavigateur): void => ecrire(CASE_SON, actif ? 'oui' : 'non', memoire);
