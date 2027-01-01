// Les mouches mélomanes, et le nuage vert qu'elles laissent. Elles dansent sur le battement du jeu.
import { TUILE, type Reglages } from '../reglages';
import type { Boite } from './ennemis';
import type { Monde, Point } from './monde';

/** Une mouche vivante. Sa place se calcule avec l'heure. */
export interface Mouche {
  /** Milieu de sa promenade, et sa hauteur la plus basse, en px. */
  readonly x: number;
  readonly y: number;
  /** Les voisines dansent en décalé, selon leur colonne. */
  readonly decalage: number;
  /** La crotte qu'elle a sentie : son numéro, sa place, et de quand à quand elle y reste, en temps de jeu. */
  readonly appat?: { readonly lest: number; readonly x: number; readonly y: number; readonly debut: number; readonly fin: number };
}

/** Elle rejoint la crotte, puis revient danser, en s. */
export const TRAJET = 0.6;
/** Tant qu'elle mange, elle oublie tout le reste. */
export const occupee = ({ appat }: Mouche, temps: number): boolean => appat !== undefined && temps < appat.fin;

/** Un nuage vert. Celui du décor ne s'en va jamais. */
export interface Nuage extends Point {
  fin: number;
  /** Celui de la Licorne brille. */
  paillettes?: true;
}

export function creerMouches(modele: Monde): Mouche[] {
  return modele.objets.filter((o) => o.type === 'mouche').map((o) => ({ x: o.x, y: o.y, decalage: (o.col % 3) / 3 }));
}

export function creerNuages(modele: Monde): Nuage[] {
  return modele.objets.filter((o) => o.type === 'nuage').map((o) => ({ x: o.x, y: o.y - TUILE / 2, fin: Infinity }));
}

/** Où est la mouche : milieu et bas du corps, en px, et de quel côté elle va. */
export function placeDeLaMouche(mouche: Mouche, temps: number, { mouche: m }: Reglages): Point & { sens: -1 | 1 } {
  const demi = (m.course - m.largeur) / 2;
  const t = (temps * m.vitesse) / (4 * demi);
  const part = t - Math.floor(t);
  const x = part < 0.25 ? 4 * part : part < 0.75 ? 2 - 4 * part : 4 * part - 4;
  const danse = (1 - Math.cos((temps / m.periode + mouche.decalage) * Math.PI * 2)) / 2;
  const ici = { x: mouche.x + x * demi, y: mouche.y - 4 - danse * m.danse, sens: part >= 0.25 && part < 0.75 ? -1 : 1 } as const;
  const { appat } = mouche;
  if (!appat || temps >= appat.fin + TRAJET) return ici;
  const doux = (v: number): number => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
  const pres = doux((temps - appat.debut) / TRAJET) * (1 - doux((temps - appat.fin) / TRAJET));
  return { x: ici.x + (appat.x - ici.x) * pres, y: ici.y + (appat.y - ici.y) * pres, sens: pres < 0.9 && temps < appat.fin ? (appat.x < ici.x ? -1 : 1) : ici.sens };
}

export function boiteMouche({ x, y }: Point, { mouche: m }: Reglages): Boite {
  return { gauche: x - m.largeur / 2, droite: x + m.largeur / 2, haut: y - m.hauteur, bas: y };
}

export function boiteNuage({ x, y }: Point, { nuage: n }: Reglages): Boite {
  return { gauche: x - n.largeur / 2, droite: x + n.largeur / 2, haut: y - n.hauteur / 2, bas: y + n.hauteur / 2 };
}
