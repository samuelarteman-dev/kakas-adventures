// Tout ce qui vit sur l'écran titre : le couple, les fesses, le reflet du logo et la goutte qui s'en détache. Que des règles.
import { hasard } from '../dessins/calque';
import { VieDuCouple, type BruitDuTitre, type Confort } from './vie-du-couple';
import { entre, part } from './mouvement';

/** Le reflet glisse sur le logo toutes les 6 s environ. */
export const REFLET = { premier: 2.4, ecart: [5.6, 6.5], duree: 0.9 } as const;
/** Sous quelles lettres la goutte se forme : là où rien ne l'empêche de tomber dans l'eau. */
export const SOUS_LES_LETTRES = [{ x: 81, y: 88 }, { x: 302, y: 81 }] as const;
/** Une goutte : elle enfle, s'étire, tombe. Un « ploc » toutes les 3 à 5 s. */
export const GOUTTE = { premiere: 0.9, ecart: [3, 5], enfle: 0.9, etire: 0.4, gravite: 430, ploc: 0.75, eau: 163 } as const;

export interface Goutte { ou: number; age: number }

export class VieDuTitre {
  temps = 0;
  readonly couple: VieDuCouple;
  /** Âge du reflet, en s. Rien s'il n'y en a pas. */
  reflet: number | undefined;
  goutte: Goutte | undefined;
  private prochainReflet: number = REFLET.premier;
  private prochaineGoutte: number = GOUTTE.premiere;
  private tirages = 0;

  constructor(private readonly graine: number, readonly confort: Confort = { calme: false }) {
    this.couple = new VieDuCouple(graine, confort);
  }

  private entre([min, max]: readonly [number, number]): number {
    return entre(min, max, hasard(this.graine % 9973, ++this.tirages));
  }

  /** Le moment où elle touche l'eau, depuis sa naissance. */
  static chute(ou: number): number {
    return GOUTTE.enfle + GOUTTE.etire + Math.sqrt((2 * (GOUTTE.eau - SOUS_LES_LETTRES[ou]!.y)) / GOUTTE.gravite);
  }

  /** Fait passer le temps. Rend ce qu'on doit entendre. */
  avancer(dt: number): BruitDuTitre[] {
    this.temps += dt;
    const bruits = this.couple.avancer(dt);
    if (this.reflet !== undefined && (this.reflet += dt) > REFLET.duree) this.reflet = undefined;
    if (this.temps >= this.prochainReflet) {
      this.reflet = 0;
      this.prochainReflet += this.entre(REFLET.ecart);
    }
    if (this.goutte) {
      const plouf = VieDuTitre.chute(this.goutte.ou);
      if (this.goutte.age < plouf && this.goutte.age + dt >= plouf) bruits.push('ploc');
      this.goutte.age += dt;
      if (this.goutte.age > plouf + GOUTTE.ploc) this.goutte = undefined;
    }
    if (this.temps >= this.prochaineGoutte) {
      this.goutte = { ou: this.entre([0, 2]) >= 1 ? 1 : 0, age: 0 };
      this.prochaineGoutte += this.entre(GOUTTE.ecart);
    }
    return bruits;
  }

  /** La goutte du moment : sa taille quand elle enfle, sa hauteur quand elle tombe, puis l'âge du « ploc ». */
  etatDeLaGoutte(): { x: number; y: number; enfle: number; etire: number; ploc: number } | undefined {
    if (!this.goutte) return undefined;
    const { ou, age } = this.goutte;
    const { x, y } = SOUS_LES_LETTRES[ou]!;
    const { enfle, etire, gravite, eau } = GOUTTE;
    const tombe = Math.max(0, age - enfle - etire);
    return { x, y: Math.min(eau, y + (gravite * tombe * tombe) / 2), enfle: part(age, 0, enfle), etire: tombe > 0 ? 0 : part(age, enfle, enfle + etire), ploc: Math.max(0, age - VieDuTitre.chute(ou)) };
  }
}
