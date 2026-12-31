// Deux joueurs dans un long couloir plat, sous les fesses : l'un fonce sans regarder, l'autre regarde le sol et réagit en 0,45 seconde.
import { copierReglages, PAS, REGLAGES_FESTIVAL, TUILE, type Reglages } from '../src/reglages';
import { boiteKaka, seTouchent } from '../src/regles/ennemis';
import { coeurDeLaVague, placeDeLaVague } from '../src/regles/chasse';
import type { Commandes } from '../src/regles/kaka';
import { assembler, type Monde } from '../src/regles/monde';
import { avancerPartie, creerPartie, dansLaVague, type Evenement, type Partie } from '../src/regles/partie';
import { blesse, boiteQuiTombe, dureeDeChute, etendueDe, fenetreDe, type Projectile } from '../src/regles/projectiles';
import type { Temperament } from '../src/regles/fesses';
import { DROITE, RIEN } from './outils';

/** Un couloir plat de 600 tuiles. `h` : la cohue. */
export function couloir(repere: 'f' | 'h', colonnes = 600): Monde {
  const plein = '#'.repeat(colonnes);
  const vide = '.'.repeat(colonnes);
  const rangees = [vide, vide, vide, vide, vide, vide, `${repere}${vide.slice(1)}`, vide, vide, `..D${vide.slice(3)}`, plein, plein, plein, plein];
  return assembler([{ numero: 1, nom: 'Couloir', role: 'course', decor: 'rangee', texte: rangees.join('\n'), col: 0, lig: 0 }], { boss: [], hasard: true, rate: { chrono: 'engrais', vies: 'engrais' } });
}

/** Les réglages du jeu, avec un seul tempérament si on veut. */
export function reglagesAvec(seul?: Temperament): Reglages {
  const r = copierReglages(REGLAGES_FESTIVAL);
  r.chrono = { duree: 1e6, alerte: 0 };
  if (seul) r.fesses.temperaments = { presse: 0, fontaine: 0, constipe: 0, raveuse: 0, punk: 0, licorne: 0, [seul]: 1 };
  return r;
}

export const REACTION = 0.45;
const cle = (p: Projectile): string => `${p.de} ${p.depart} ${p.x}`;

export type Joueur = (p: Partie, r: Reglages) => Commandes;
export const fonceur: Joueur = () => DROITE;

/** Il ne connaît que les ombres vues depuis 0,45 s. Il préfère avancer, sinon s'arrêter, sinon reculer, et saute par-dessus la vague. */
export const prudent: Joueur = (p, r) => {
  const { kaka, temps, projectiles, fesses } = p;
  const demi = 10 + 3;
  const vues = projectiles.filter((q) => blesse(q) && q.annonce !== undefined && temps - q.annonce >= REACTION && temps < fenetreDe(q, r)[1]);
  const { vitesse } = r.categories.gros;
  const vague = fesses?.vague;
  /** Le temps que met Kaka à être touché s'il part de ce côté, ou l'infini. */
  const touche = (sens: number): number => {
    let pire = Infinity;
    for (let t = 0; t < 2.6; t += 0.05) {
      const x = kaka.x + sens * vitesse * t;
      for (const q of vues) {
        const [, fin] = fenetreDe(q, r);
        const debut = q.depart + dureeDeChute({ ...q, sol: p.kaka.y - 24 }, r);
        const quand = temps + t;
        if (quand < debut - 0.06 || quand > fin + 0.06) continue;
        const e = etendueDe(q, r);
        if (x + demi > e.gauche && x - demi < e.droite) pire = Math.min(pire, t);
      }
      if (pire < Infinity) break;
    }
    return pire;
  };
  // La vague : il la voit arriver, se tourne vers elle et saute.
  if (vague) {
    const ecart = (kaka.x - placeDeLaVague(vague, temps, r)) * vague.sens;
    if (ecart > -30 && ecart < 130) {
      const sens = -vague.sens;
      const ok = touche(0) === Infinity || touche(sens) === Infinity;
      const bouge = ok && touche(sens) === Infinity && ecart < 90 ? sens : 0;
      return { gauche: bouge < 0, droite: bouge > 0, saut: (kaka.auSol && !kaka.sautTenu && ecart < 72 && ecart > 0) || (!kaka.auSol && kaka.vy < 0) };
    }
  }
  const choix = [1, 0, -1].map((sens) => [sens, touche(sens)] as const);
  const sur = choix.find(([, t]) => t === Infinity) ?? [...choix].sort((a, b) => b[1] - a[1])[0]!;
  return { gauche: sur[0] < 0, droite: sur[0] > 0, saut: false };
};

export interface Bilan { tuiles: number; coups: number; vagues: number; chasses: number; duree: number; plaintes: string[] }

/** Joue `tuiles` tuiles, ou `dureeMax` secondes. Kaka ne meurt jamais : on compte les coups, on ne joue pas sa vie. */
export function jouerCouloir(joueur: Joueur, rythme: 'f' | 'h', graine: number, r: Reglages, { tuiles = 300, dureeMax = 240 } = {}, regarder?: (p: Partie, e: Evenement[]) => void): Bilan {
  const p = creerPartie(MONDES[rythme], r, 100, graine);
  p.lancee = true;
  const depart = p.kaka.x;
  const [touches, vagues, plaintes]: [Set<string>, Set<number>, string[]] = [new Set(), new Set(), []];
  let chasses = 0;
  while ((p.kaka.x - depart) / TUILE < tuiles && p.temps < dureeMax) {
    Object.assign(p.kaka, { taille: 100, invincible: 0 });
    const avant = p.lingettes.length;
    const e = avancerPartie(p, joueur(p, r), r);
    // Un PQ colle au bras : le joueur le secoue tout de suite, ce n'est pas un coup.
    if (avant !== p.lingettes.length) p.lingettes = [];
    p.glisse = 0;
    const boite = boiteKaka(p.kaka, r);
    for (const q of p.projectiles) {
      if (!blesse(q) || touches.has(cle(q))) continue;
      const b = boiteQuiTombe(q, p.temps, r);
      if (b && seTouchent(boite, b)) {
        touches.add(cle(q));
        plaintes.push(`${p.temps.toFixed(2)} ${q.sorte} ombre ${(p.temps - q.annonce!).toFixed(2)}`);
      }
    }
    if (dansLaVague(p, r)) vagues.add(p.fesses!.vague!.depart);
    chasses += e.filter((x) => x === 'chasse').length;
    regarder?.(p, e);
  }
  return { tuiles: (p.kaka.x - depart) / TUILE, coups: touches.size, vagues: vagues.size, chasses, duree: p.temps, plaintes };
}
export const MONDES = { f: couloir('f'), h: couloir('h') } as const;
export { coeurDeLaVague, PAS, RIEN };
