// La paroi d'une zone : le mur peint derrière Kaka, à sa vitesse, sur toute la longueur. Aucun écran ne ressemble au précédent.
// Ici, la méthode : poser des détails sans qu'ils se cachent, sans qu'ils se répètent, et assez pour chaque écran.
// Ce qu'on y voit est ailleurs : paroi-egouts.ts, paroi-station.ts. Le festival a la sienne, dans fonds-festival.ts.
import type { NomQuartier, Quartier } from '../niveau/quartiers';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { tuileEn, TUILES, type Monde, type Zone } from '../regles/monde';
import { Calque, hasard } from './calque';

/** Une chose posée sur le mur. `quoi` : son nom, le même dessin porte toujours le même. `lire` : il y a quelque chose à lire. */
export interface Detail { x: number; y: number; quoi: string; dessin: Calque; lire?: true }
/** Un être vivant : il est dessiné à part, à chaque image. (x, y) : entre ses pieds, en px de la zone. */
export interface Habitant { x: number; y: number; qui: string; n: number }
/** Une lampe : elle éclaire, elle tremble quand on tire la chasse. */
export interface Lampe { x: number; y: number; r: number; teinte: string }
/** Une bouche d'où sort quelque chose au grand moment : l'eau de la chasse, ou le soleil. `r` : un hublot, et ce qu'on y voit. */
export interface Bouche { x: number; y: number; r?: number; dehors?: 'Terre' | 'étoiles' }

export interface Paroi {
  calque: Calque;
  details: readonly Detail[];
  habitants: readonly Habitant[];
  lampes: readonly Lampe[];
  bouches: readonly Bouche[];
}

/** Un détail à poser : son dessin, et la bande où il a sa place, en px depuis le haut de la zone. */
export interface Modele { quoi: string; dessin: () => Calque; lire?: true; haut?: number; bas?: number   /** Il flotte : il peut passer devant une vitre. */
  flotte?: true;
}

/** Deux écrans qui se suivent ne montrent jamais deux fois le même détail. */
export const ECART = { x: 2 * VUE_LARGEUR, y: 2 * VUE_HAUTEUR } as const;

/** On cherche une place libre de six en six px. */
const PAS_DE_POSE = 6;

type Boite = { x: number; y: number; l: number; h: number };
const croise = (a: Boite, b: Boite): number => Math.max(0, Math.min(a.x + a.l, b.x + b.l) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Voit-on au moins les trois quarts de cette boîte depuis une caméra posée là ? */
export const vu = (b: Boite, x: number, y: number): boolean => croise(b, { x, y, l: VUE_LARGEUR, h: VUE_HAUTEUR }) >= b.l * b.h * 0.75;
/** L'accent d'une majuscule dépasse au-dessus : il ne compte pas dans la place prise. */
const boite = ({ x, y, dessin: { l, h, depasse } }: Detail): Boite => ({ x, y: y + depasse, l, h: h - depasse });
export const detailsVus = (details: readonly Detail[], x: number, y: number): Detail[] => details.filter((d) => vu(boite(d), x, y));

/** Une place prise. Sur une vitre, on a quand même le droit de coller un mot. */
type Prise = Boite & { vitre: boolean };

export class Chantier implements Paroi {
  readonly calque: Calque;
  readonly details: Detail[] = [];
  readonly habitants: Habitant[] = [];
  readonly lampes: Lampe[] = [];
  readonly bouches: Bouche[] = [];
  /** Les places prises par ce qui n'est pas un détail : un habitant, une fenêtre. */
  private readonly prises: Prise[] = [];
  readonly l: number;
  readonly h: number;
  private n = 0;

  /** `avant` : les détails de la zone d'avant, ramenés dans ce repère. On ne les répète pas de l'autre côté du mur. */
  constructor(readonly monde: Monde, readonly zone: Zone, private readonly avant: readonly { quoi: string; x: number; y: number }[] = []) {
    [this.l, this.h] = [zone.colonnes * TUILE, zone.lignes * TUILE];
    this.calque = new Calque(this.l, this.h);
  }

  /** Cette place est-elle à l'air libre ? */
  libre(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.l && y < this.h && tuileEn(this.monde, this.zone.col + Math.floor(x / TUILE), this.zone.lig + Math.floor(y / TUILE)) === TUILES.VIDE;
  }

  /** Quelle part de cette boîte le terrain cache-t-il ? On compte case par case : c'est exact, et vite fait. */
  cache({ x, y, l, h }: Boite): number {
    let cachee = 0;
    for (let lig = Math.floor(y / TUILE); lig * TUILE < y + h; lig++) for (let col = Math.floor(x / TUILE); col * TUILE < x + l; col++) {
      if (!this.libre(col * TUILE, lig * TUILE)) cachee += croise({ x, y, l, h }, { x: col * TUILE, y: lig * TUILE, l: TUILE, h: TUILE });
    }
    return cachee / (l * h);
  }

  /** Le sol sous ce point, en px : là où un habitant pose les pieds. Les plateformes ne comptent pas : il est derrière. */
  sol(x: number, depuis = 90): number {
    let y = depuis;
    const passe = (): boolean => ([TUILES.VIDE, TUILES.PLATEFORME, TUILES.TUYAU] as string[]).includes(tuileEn(this.monde, this.zone.col + Math.floor(x / TUILE), this.zone.lig + Math.floor(y / TUILE)));
    while (y < this.h && passe()) y += TUILE;
    return Math.floor(y / TUILE) * TUILE;
  }

  /** Une place que rien d'autre ne doit prendre. Sur une vitre, on a quand même le droit de coller un mot. */
  reserver(x: number, y: number, l: number, h: number, vitre = false): this {
    this.prises.push({ x, y, l, h, vitre });
    return this;
  }

  /** Les endroits où ce détail existe déjà, dans cette zone et dans celle d'avant. */
  private memes(quoi: string): { x: number; y: number }[] {
    return [...this.details, ...this.avant].filter((d) => d.quoi === quoi);
  }

  /** Ce détail tient-il là ? Il ne se répète pas, n'en couvre aucun autre, et le terrain ne le cache pas. */
  private tient(b: Boite, lire: boolean, cache: number, memes: readonly { x: number; y: number }[], details: readonly Detail[], prises: readonly Prise[], flotte = lire): boolean {
    if (b.x < 0 || b.x + b.l > this.l || b.y < 0 || b.y + b.h > this.h) return false;
    if (memes.some((d) => Math.abs(d.x - b.x) <= ECART.x && Math.abs(d.y - b.y) <= ECART.y)) return false;
    // Deux choses à lire ne se touchent pas : il reste quelques pixels de mur entre elles.
    const large = { x: b.x - 4, y: b.y - 4, l: b.l + 8, h: b.h + 8 };
    if (prises.some((p) => !(flotte && p.vitre) && croise(p, b) > (lire ? 0.01 : 0.06) * b.l * b.h)) return false;
    if (details.some((d) => (lire && d.lire ? croise(boite(d), large) > 0 : croise(boite(d), b) > (lire || d.lire ? 0.01 : 0.06) * Math.min(b.l * b.h, d.dessin.l * d.dessin.h)))) return false;
    return this.cache(b) <= cache;
  }

  /** Pose un détail, exactement là. Refuse s'il n'y tient pas. */
  poser(quoi: string, x: number, y: number, dessin: Calque, lire = false, cache = lire ? 0.02 : 0.2, flotte = lire): boolean {
    const b = { x: Math.round(x), y: Math.round(y), l: dessin.l, h: dessin.h - dessin.depasse };
    if (!this.tient(b, lire, cache, this.memes(quoi), this.details, this.prises, flotte)) return false;
    this.details.push({ x: b.x, y: b.y - dessin.depasse, quoi, dessin, ...(lire && { lire: true }) });
    this.calque.coller(dessin, b.x, b.y - dessin.depasse);
    return true;
  }

  /** Pose un détail au plus près de l'endroit voulu, en cherchant tout autour. */
  pres(quoi: string, x: number, y: number, dessin: Calque, lire?: boolean, [dx, dy]: readonly [number, number] = [120, 70]): boolean {
    const places: [number, number][] = [];
    for (let j = -dy; j <= dy; j += 6) for (let i = -dx; i <= dx; i += 6) places.push([i, j]);
    places.sort((a, b) => Math.hypot(a[0], a[1] * 1.5) - Math.hypot(b[0], b[1] * 1.5));
    return places.some(([i, j]) => this.poser(quoi, x + i, y + j, dessin, lire));
  }

  /** Écrit ailleurs un mot à qui `remplir` a seulement gardé une place. Les autres détails ne bougent pas : à nous de vérifier qu'il n'en couvre aucun. */
  recrire(quoi: string, x: number, y: number, dessin: Calque): void {
    const detail = this.details.find((d) => d.quoi === quoi);
    if (!detail) return;
    Object.assign(detail, { x, y: y - dessin.depasse, dessin });
    this.calque.coller(dessin, x, y - dessin.depasse);
  }

  /** Installe un habitant, et lui garde sa place. */
  habiter(qui: string, x: number, y: number, l = 34, h = 50): this {
    this.habitants.push({ qui, x: Math.round(x), y: Math.round(y), n: this.n++ });
    return this.reserver(x - l / 2, y - h, l, h);
  }

  /** Installe un habitant qui peut se pousser : une bête du mur laisse leur place aux plaques. */
  installer(qui: string, x: number, y: number, l = 24, h = 30, [dx, dy]: readonly [number, number] = [90, 40]): this {
    const places: [number, number][] = [];
    for (let j = -dy; j <= dy; j += 6) for (let i = -dx; i <= dx; i += 6) places.push([x + i, y + j]);
    places.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
    const seul = places.find(([i, j]) => {
      const b = { x: i - l / 2, y: j - h, l, h };
      return this.cache(b) === 0 && !this.details.some((d) => croise(boite(d), b) > 0) && !this.prises.some((p) => croise(p, b) > 0);
    });
    return seul ? this.habiter(qui, seul[0], seul[1], l, h) : this;
  }

  lampe(x: number, y: number, r: number, teinte: string): this {
    this.lampes.push({ x, y, r, teinte });
    return this;
  }

  /**
   * Remplit un quartier : partout où la caméra verrait moins de `min` détails, dont `aLire` à lire, on pose ce qui tient.
   * On part de la gauche, et on prend les modèles dans l'ordre : rien ne se répète avant deux écrans.
   */
  remplir(q: Quartier, modeles: readonly Modele[], { min, aLire = 2, haut, bas, graine = 1 }: { min: number; aLire?: number; haut: number; bas: number; graine?: number }): void {
    const [x0, x1] = [q.debut * TUILE, Math.min(this.l, q.fin * TUILE)];
    const faits = modeles.map((m) => ({ ...m, image: undefined as Calque | undefined }));
    // On ne commence pas toujours par le même mot : sinon, on ne lirait que les premiers de la liste.
    let [rang, essais] = [Math.floor(hasard(graine, modeles.length, 13) * modeles.length), 0];
    /** Essaie toutes les places de l'écran, dans un ordre qui a l'air du hasard, avec chaque modèle à son tour. */
    const places = (cx: number, cy: number, voulu: readonly (typeof faits)[number][]): boolean => {
      // Seuls les voisins comptent : on ne regarde pas toute la zone à chaque essai.
      const ecran = { x: cx - 8, y: cy - 8, l: VUE_LARGEUR + 16, h: VUE_HAUTEUR + 16 };
      const [details, prises] = [this.details.filter((d) => croise(boite(d), ecran) > 0), this.prises.filter((p) => croise(p, ecran) > 0)];
      for (let i = 0; i < voulu.length; i++) {
        const m = voulu[(rang + i) % voulu.length]!;
        const memes = this.memes(m.quoi);
        // Déjà là, si près que nulle part ne convient ?
        if (memes.some((d) => d.x >= cx + VUE_LARGEUR - ECART.x && d.x <= cx + ECART.x && Math.abs(d.y - cy) <= ECART.y - VUE_HAUTEUR)) continue;
        const image = (m.image ??= m.dessin());
        const [g0, g1] = [Math.max(x0, cx + 2), Math.min(x1, cx + VUE_LARGEUR) - image.l - 2];
        const [h0, h1] = [Math.max(m.haut ?? haut, cy), Math.min(m.bas ?? bas, cy + VUE_HAUTEUR) - image.h + image.depasse];
        if (g1 < g0 || h1 < h0) continue;
        const [nx, ny] = [Math.floor((g1 - g0) / PAS_DE_POSE) + 1, Math.floor((h1 - h0) / PAS_DE_POSE) + 1];
        const total = nx * ny;
        const depart = Math.floor(hasard(essais++, graine) * total);
        // 389 et 397 sont premiers : on passe partout une fois, sans aller tout droit.
        const saut = total % 389 ? 389 : 397;
        for (let k = 0; k < total; k++) {
          const n = (depart + k * saut) % total;
          const b = { x: Math.round(g0 + (n % nx) * PAS_DE_POSE), y: Math.round(h0 + Math.floor(n / nx) * PAS_DE_POSE), l: image.l, h: image.h - image.depasse };
          if (!this.tient(b, m.lire ?? false, m.lire ? 0.02 : 0.2, memes, details, prises, m.flotte ?? m.lire)) continue;
          this.poser(m.quoi, b.x, b.y, image, m.lire, undefined, m.flotte ?? m.lire);
          rang = (rang + i + 1) % voulu.length;
          return true;
        }
      }
      return false;
    };
    const lisibles = faits.filter((m) => m.lire);
    for (let cy = 0; cy <= Math.max(0, this.h - VUE_HAUTEUR); cy += 24) for (let cx = Math.max(0, x0 - VUE_LARGEUR + 64); cx <= Math.min(this.l - VUE_LARGEUR, x1 - 32); cx += 8) {
      for (let k = 0; k < 6 && detailsVus(this.details, cx, cy).filter((d) => d.lire).length < aLire; k++) if (!places(cx, cy, lisibles)) break;
      for (let k = 0; k < 10 && detailsVus(this.details, cx, cy).length < min; k++) if (!places(cx, cy, faits)) break;
    }
  }
}

/** Peint un quartier sur le mur de sa zone. */
export type Peintre = (c: Chantier, q: Quartier) => void;
export type Peintres = Partial<Record<NomQuartier, Peintre>>;
