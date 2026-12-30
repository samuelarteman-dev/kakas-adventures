// Ce que le navigateur retient : le record et le choix du son. Jamais bloquant, rien n'est envoyé nulle part.

const CASE_RECORD = 'kaka-record';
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

/** Le meilleur score. 0 s'il n'y en a pas, ou si la mémoire contient n'importe quoi. */
export class MeilleurScore {
  private meilleur: number;

  constructor(private readonly memoire: () => Memoire = duNavigateur) {
    const lu = Number(lire(CASE_RECORD, memoire) ?? 0);
    this.meilleur = Number.isSafeInteger(lu) && lu > 0 ? lu : 0;
  }

  get valeur(): number {
    return this.meilleur;
  }

  /** Vrai si ce score bat le record. Il est alors retenu. */
  proposer(score: number): boolean {
    if (score <= this.meilleur) return false;
    this.meilleur = score;
    ecrire(CASE_RECORD, String(score), this.memoire);
    return true;
  }
}

export const lireSon = (memoire: () => Memoire = duNavigateur): boolean => lire(CASE_SON, memoire) !== 'non';
export const retenirSon = (actif: boolean, memoire: () => Memoire = duNavigateur): void => ecrire(CASE_SON, actif ? 'oui' : 'non', memoire);
