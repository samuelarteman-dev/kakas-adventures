// Pose les décors à l'écran : fonds à trois vitesses, murs, eau, pluie et tuiles qui changent.
import { Calque, hasard } from '../dessins/calque';
import { FOND_H, FOND_L, peindreFonds, peindreTerrain, THEMES, VITESSES, type Theme } from '../dessins/decors';
import { dessinerMontant, estFestival, peindreParoi, type DecorFestival } from '../dessins/fonds-festival';
import { estStation } from '../dessins/fonds-station';
import { dessinerObjetTombe, dessinerTable, objetTombe } from '../dessins/objets-perdus';
import { aUneParoi, avancerParoi, batirParoi } from '../dessins/parois';
import type { Paroi } from '../dessins/paroi';
import { dessinerObjetPerdu, objetPerdu } from '../dessins/sol-festival';
import { GRAND_MOMENT, quartierEn } from '../niveau/quartiers';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { profondeur, sensDuCourant } from '../regles/eau';
import { tuileEn, TUILES, type Monde, type NomDecor, type Point, type Zone } from '../regles/monde';
import { dessinerChasseDenHaut } from './chasse-den-haut';
import { rebondDuDrop, type Fete } from './fete';
import { dessinerHabitants, dessinerLampes, SEUL, type Vie } from './habitants';
import { caler, coller, enTranches, image, rect, versToile, type Ctx } from './images';
import { animerFond } from './vie';
import { animerMursStation } from './murs-station';
import { animerParoi } from './vie-egouts';
import { animerFestival } from './vie-festival';
import { animerStation, CALME, type Ambiance } from './vie-station';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;

/** Hauteur d'une zone ordinaire, en tuiles : c'est par là qu'on entre dans une montée. */
const ENTREE = 14;

/** Les pièces dont le mur est plein : inutile de peindre ce qu'il y a derrière. */
const AVEUGLES: ReadonlySet<NomDecor> = new Set<NomDecor>(['cabine', 'salleOdile']);

/** Largeur d'une tranche de murs, en px. */
const TRANCHE = 1024;

/** Les fonds et les murs d'une zone coûtent quelques millisecondes : on les peint une fois. */
export class Decor {
  private readonly fonds = new Map<NomDecor, HTMLCanvasElement[]>();
  private readonly terrains = new Map<Zone, HTMLCanvasElement[]>();
  /** Au festival : les parois en plastique, peintes à la vitesse de Kaka. */
  private readonly parois = new Map<Zone, HTMLCanvasElement[]>();
  /** Aux niveaux 1 et 2 : la paroi, et ce qui vit dedans. */
  private readonly murales = new Map<Zone, { paroi: Paroi; tranches: HTMLCanvasElement[] }>();

  constructor(private readonly modele: Monde) {}

  /** Peint un morceau de décor d'avance, pendant l'écran titre ou l'ouverture : un par image. Faux s'il n'y a plus rien à faire. */
  preparerUneZone(): boolean {
    for (const zone of this.modele.zones) {
      if (!this.terrains.has(zone)) return this.terrain(zone), true;
      if (!this.fonds.has(zone.decor)) return this.fond(zone.decor), true;
      if (estFestival(zone.decor) && !this.parois.has(zone)) return this.paroi(zone), true;
      if (aUneParoi(zone.decor) && !this.murales.has(zone)) {
        // Un quartier à la fois : le mur d'une zone longue figerait l'image.
        if (!avancerParoi(this.modele, zone)) this.murale(zone);
        return true;
      }
    }
    return false;
  }

  /** La paroi d'une zone des niveaux 1 et 2. Rien si elle n'en a pas. */
  murale(zone: Zone): { paroi: Paroi; tranches: HTMLCanvasElement[] } | undefined {
    if (!aUneParoi(zone.decor)) return undefined;
    let m = this.murales.get(zone);
    if (!m) {
      const paroi = batirParoi(this.modele, zone);
      this.murales.set(zone, (m = { paroi, tranches: enTranches(paroi.calque, TRANCHE) }));
    }
    return m;
  }

  fond(decor: NomDecor): HTMLCanvasElement[] {
    let plans = this.fonds.get(decor);
    if (!plans) this.fonds.set(decor, (plans = peindreFonds(decor).map(versToile)));
    return plans;
  }

  /** La première zone qui a ce décor : les scènes y retournent. */
  zone(decor: NomDecor): Zone {
    return this.modele.zones.find((z) => z.decor === decor)!;
  }

  /** Les murs peints d'une petite zone, d'un seul tenant, pour les scènes qui s'y passent. */
  murs(decor: NomDecor): HTMLCanvasElement {
    return this.terrain(this.zone(decor))[0]!;
  }

  private terrain(zone: Zone): HTMLCanvasElement[] {
    let tranches = this.terrains.get(zone);
    if (!tranches) this.terrains.set(zone, (tranches = enTranches(peindreTerrain(this.modele, zone), TRANCHE)));
    return tranches;
  }

  private paroi(zone: Zone): HTMLCanvasElement[] {
    if (!estFestival(zone.decor)) return [];
    let tranches = this.parois.get(zone);
    if (!tranches) {
      const peinte = peindreParoi(this.modele, zone);
      this.parois.set(zone, (tranches = peinte ? enTranches(peinte.calque, TRANCHE) : []));
    }
    return tranches;
  }

  private visibles(camera: Point): Zone[] {
    return this.modele.zones.filter((z) => {
      const [x, y] = [z.col * TUILE - camera.x, z.lig * TUILE - camera.y];
      return x < VUE_LARGEUR && y < VUE_HAUTEUR && x + z.colonnes * TUILE > 0 && y + z.lignes * TUILE > 0;
    });
  }

  dessinerFonds(ctx: Ctx, camera: Point, temps: number, pluie: number, ambiance: Ambiance = CALME, fete?: Fete, vie: Vie = SEUL): void {
    rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#000000');
    for (const zone of this.visibles(camera)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y, zone.colonnes * TUILE, zone.lignes * TUILE);
      ctx.clip();
      const descend = zone.role === 'chute' || zone.role === 'montee';
      const murale = this.murale(zone);
      const pluieIci = zone.role === 'arrivee' ? 0 : pluie;
      this.fond(zone.decor).forEach((plan, i) => {
        // Le mur peint remplace le plan le plus proche, et cache tout s'il n'a pas d'ouverture. Le cargo garde son or.
        if (murale && (AVEUGLES.has(zone.decor) || (i === 2 && zone.decor !== 'cargo'))) return;
        const vitesse = VITESSES[i]!;
        const x = -modulo(caler((camera.x - zone.col * TUILE) * vitesse), FOND_L);
        const y = descend ? -modulo(caler((camera.y - zone.lig * TUILE) * vitesse), FOND_H) : 0;
        for (let dx = x; dx < VUE_LARGEUR; dx += FOND_L) {
          for (let dy = y; dy < VUE_HAUTEUR; dy += FOND_H) {
            ctx.drawImage(plan, dx, dy);
            if (estFestival(zone.decor)) continue;
            if (estStation(zone.decor)) animerStation(ctx, zone.decor, i, dx, dy, temps, ambiance);
            else animerFond(ctx, zone.decor, i, dx, dy, temps);
          }
        }
        if (fete && estFestival(zone.decor)) animerFestival(ctx, zone, i, camera, fete);
        // La pluie tombe entre les plans : on la voit faiblir avec le chrono.
        if (i === 1 && !murale) dessinerPluie(ctx, camera, temps, pluieIci, THEMES[zone.decor].pluie);
      });
      if (murale) {
        this.collerTranches(ctx, murale.tranches, zone, camera);
        const ici = GRAND_MOMENT.has(zone.decor) ? vie : { ...vie, depuis: Infinity };
        if (estStation(zone.decor)) animerMursStation(ctx, murale.paroi, zone, camera, temps, ici, ambiance);
        else animerParoi(ctx, murale.paroi, zone, camera, temps, ici);
        dessinerLampes(ctx, murale.paroi, zone, camera, temps, ici.depuis);
        dessinerHabitants(ctx, murale.paroi, zone, camera, temps, ici);
        dessinerChasseDenHaut(ctx, murale.paroi, zone, camera, ici.depuis);
        dessinerPluie(ctx, camera, temps, pluieIci, THEMES[zone.decor].pluie, 0.55);
      }
      if (fete && estFestival(zone.decor)) {
        this.collerTranches(ctx, this.paroi(zone), zone, camera);
        animerFestival(ctx, zone, 3, camera, fete);
      }
      ctx.restore();
    }
    this.dessinerPassages(ctx, camera);
  }

  /** Un gros pilier au changement de zone : deux décors différents se raccordent derrière lui. */
  private dessinerPassages(ctx: Ctx, camera: Point): void {
    for (const zone of this.modele.zones) {
      if (!zone.pilier) continue;
      const x = zone.col * TUILE - camera.x - 14;
      // On entre dans une montée par le bas.
      const y = (zone.role === 'montee' ? zone.lig + zone.lignes - ENTREE : zone.lig) * TUILE - camera.y;
      if (x < -30 || x > VUE_LARGEUR || y > VUE_HAUTEUR || y < -VUE_HAUTEUR) continue;
      const { metal, contour } = THEMES[zone.decor];
      if (estFestival(zone.decor)) {
        coller(ctx, image(`montant ${zone.decor}`, () => dessinerMontant(zone.decor as DecorFestival)), x, y);
        continue;
      }
      if (estStation(zone.decor)) {
        coller(ctx, image(`sas ${zone.decor}`, () => dessinerCadreDeSas(THEMES[zone.decor])), x - 4, y + 32);
        continue;
      }
      rect(ctx, x, y, 28, 160, contour);
      rect(ctx, x + 2, y, 24, 160, metal[0]);
      rect(ctx, x + 7, y, 9, 160, metal[1]);
      rect(ctx, x + 9, y, 2, 160, metal[2]);
      for (let i = 38; i < 160; i += 38) {
        rect(ctx, x - 2, y + i, 32, 8, contour);
        rect(ctx, x - 1, y + i + 1, 30, 6, metal[1]);
        rect(ctx, x - 1, y + i + 1, 30, 1, metal[2]);
      }
    }
  }

  dessinerMurs(ctx: Ctx, camera: Point): void {
    for (const zone of this.visibles(camera)) this.collerTranches(ctx, this.terrain(zone), zone, camera);
  }

  /** Le morceau visible, en pixels entiers de l'image : elle glisse sans jamais se déformer. */
  private collerTranches(ctx: Ctx, tranches: readonly HTMLCanvasElement[], zone: Zone, camera: Point): void {
    tranches.forEach((toile, i) => {
      const [zx, zy] = [zone.col * TUILE + i * TRANCHE - camera.x, zone.lig * TUILE - camera.y];
      const [x, y] = [Math.max(0, Math.floor(-zx)), Math.max(0, Math.floor(-zy))];
      const l = Math.min(VUE_LARGEUR + 1 - Math.max(0, Math.floor(zx)), toile.width - x);
      const h = Math.min(VUE_HAUTEUR + 1, toile.height - y);
      if (l > 0 && h > 0) ctx.drawImage(toile, x, y, l, h, zx + x, zy + y, l, h);
    });
  }
}

function dessinerPluie(ctx: Ctx, camera: Point, temps: number, force: number, couleur: string, opacite = 1): void {
  const nombre = Math.round(90 * force);
  ctx.fillStyle = couleur;
  ctx.globalAlpha = (0.35 + 0.4 * force) * opacite;
  for (let i = 0; i < nombre; i++) {
    const vitesse = 250 + hasard(i, 1) * 130;
    const longueur = 5 + Math.floor(hasard(i, 2) * 9 * (0.4 + force));
    const y = modulo(hasard(i, 3) * 260 + temps * vitesse - camera.y * 0.5, 260) - 30;
    const x = modulo(hasard(i, 4) * 420 - camera.x * 0.5 - y * 0.12, 420) - 18;
    ctx.fillRect(caler(x), caler(y), 1, longueur);
  }
  ctx.globalAlpha = 1;
}

/** Appelle `dessin` pour chaque tuile visible, avec sa place à l'écran et le thème de sa zone. */
export function parTuile(
  monde: Monde,
  camera: Point,
  dessin: (tuile: ReturnType<typeof tuileEn>, x: number, y: number, theme: Theme, col: number, lig: number) => void,
): void {
  for (let lig = Math.floor(camera.y / TUILE); lig * TUILE < camera.y + VUE_HAUTEUR; lig++) {
    for (let col = Math.floor(camera.x / TUILE); col * TUILE < camera.x + VUE_LARGEUR; col++) {
      const tuile = tuileEn(monde, col, lig);
      if (tuile === TUILES.VIDE || tuile === TUILES.TUYAU) continue;
      const zone = monde.zones.find((z) => col >= z.col && col < z.col + z.colonnes && lig >= z.lig && lig < z.lig + z.lignes);
      dessin(tuile, col * TUILE - camera.x, lig * TUILE - camera.y, THEMES[(zone ?? monde.zones[0]!).decor], col, lig);
    }
  }
}

export function dessinerEau(ctx: Ctx, monde: Monde, camera: Point, temps: number, reglages: Reglages, devant: boolean): void {
  parTuile(monde, camera, (tuile, x, y, { eau }, col, lig) => {
    const p = profondeur(tuile, reglages);
    if (p === 0) return;
    const haut = y + TUILE - p;
    const surface = profondeur(tuileEn(monde, col, lig - 1), reglages) === 0;
    // Devant Kaka, une ligne sur trois : on le voit sous l'eau, sans perdre son brun.
    if (devant) for (let j = 1; j < p; j += 3) rect(ctx, x, haut + j, TUILE, 1, eau.fond);
    else rect(ctx, x, haut, TUILE, p, eau.fond);
    if (!devant && !surface) {
      // Plus c'est profond, plus c'est sombre.
      ctx.globalAlpha = 0.2;
      for (let i = 0; i < TUILE; i += 2) rect(ctx, x + i, y + (i % 4 ? 2 : 0), 2, TUILE - (i % 4 ? 2 : 0), '#0A1440');
      ctx.globalAlpha = 1;
    }
    if (surface && !devant) rect(ctx, x, haut, TUILE, Math.min(4, p), eau.clair);
    if (surface) {
      for (let i = 0; i < TUILE; i += 2) {
        const vague = Math.sin((col * TUILE + i) * 0.28 + temps * 4) > 0.2 ? 0 : 1;
        if (vague === 0 && !devant) rect(ctx, x + i, haut - 1, 2, 1, eau.clair);
        rect(ctx, x + i, haut - 1 + vague, 2, 1, eau.surface);
      }
    }
    if (devant) return;
    const sens = sensDuCourant(tuile);
    if (sens === 0) {
      if (p === TUILE && hasard(col, lig, 5) > 0.4) rect(ctx, x + 3 + Math.sin(temps + col) * 3, y + 9, 6, 1, eau.clair);
      return;
    }
    // Des traits d'écume filent dans le sens du courant, à sa vitesse.
    const avance = modulo(temps * reglages.courant * sens * 1.5, TUILE);
    const demi = p === TUILE ? 2 : 1;
    for (let i = -demi; i <= demi; i++) {
      const dx = modulo(avance + (demi - Math.abs(i)) * sens, TUILE);
      rect(ctx, x + dx, haut + p / 2 + i, 3, 1, eau.surface);
    }
  });
}

/** Les tuiles qui changent en cours de partie : bouchons, marches, grilles, porte, sortie. */
export function dessinerTuilesVives(ctx: Ctx, monde: Monde, modele: Monde, camera: Point, temps: number, fete?: Fete): void {
  parTuile(monde, camera, (tuile, x, y, theme, col, lig) => {
    const [sombre, moyen, clair] = theme.metal;
    const voisine = (dx: number, dy = 0): string => tuileEn(monde, col + dx, lig + dy);
    switch (tuile) {
      case TUILES.PLATEFORME:
      case TUILES.MARCHE: {
        if (fete) {
          // Un objet perdu, posé en travers. Il saute un peu au drop : ses bords, eux, ne bougent pas.
          let [debut, fin] = [col, col + 1];
          while (tuileEn(monde, debut - 1, lig) === tuile) debut--;
          while (tuileEn(monde, fin, lig) === tuile) fin++;
          const decor = monde.zones.find((z) => debut >= z.col && debut < z.col + z.colonnes && lig >= z.lig && lig < z.lig + z.lignes)!.decor as DecorFestival;
          const quoi = objetPerdu(decor, debut, lig, fin - debut);
          const toile = image(`objet perdu ${quoi} ${fin - debut}`, () => dessinerObjetPerdu(quoi, (fin - debut) * TUILE));
          ctx.drawImage(toile, (col - debut) * TUILE, 0, TUILE, toile.height, x, y + caler(rebondDuDrop(fete)), TUILE, toile.height);
          break;
        }
        const zone = monde.zones.find((z) => col >= z.col && col < z.col + z.colonnes && lig >= z.lig && lig < z.lig + z.lignes);
        const quartier = quartierEn(zone, { x: col * TUILE });
        if (quartier) {
          let [debut, fin] = [col, col + 1];
          while (tuileEn(monde, debut - 1, lig) === tuile) debut--;
          while (tuileEn(monde, fin, lig) === tuile) fin++;
          if (tuile === TUILES.MARCHE) {
            coller(ctx, tranche(image('table pliante', dessinerTable), (col - debut) % 2), x, y);
            break;
          }
          const quoi = objetTombe(quartier.cle, debut - zone!.col, lig - zone!.lig);
          const toile = image(`objet tombé ${quoi} ${fin - debut}`, () => dessinerObjetTombe(quoi, (fin - debut) * TUILE));
          ctx.drawImage(toile, (col - debut) * TUILE, 0, TUILE, toile.height, x, y, TUILE, toile.height);
          break;
        }
        rect(ctx, x, y, TUILE, 7, theme.contour);
        rect(ctx, x, y + 1, TUILE, 5, moyen);
        rect(ctx, x, y + 1, TUILE, 1, clair);
        rect(ctx, x, y + 5, TUILE, 1, sombre);
        if (voisine(-1) !== tuile) rect(ctx, x, y, 3, 8, theme.contour), rect(ctx, x + 1, y + 1, 1, 6, clair);
        if (voisine(1) !== tuile) rect(ctx, x + 13, y, 3, 8, theme.contour), rect(ctx, x + 14, y + 1, 1, 6, moyen);
        if (tuile === TUILES.MARCHE) rect(ctx, x + 7, y + 2, 2, 2, sombre);
        break;
      }
      case TUILES.MARCHE_BASCULEE: {
        // La marche pend sur sa charnière.
        const pivot = voisine(-1) === tuile ? -1 : 1;
        for (let i = 0; i < 15; i++) {
          const dx = 8 + Math.round(Math.sin(temps * 9) * i * 0.12) * pivot;
          rect(ctx, x + dx - 3, y + i, 6, 1, theme.contour);
          rect(ctx, x + dx - 2, y + i, 4, 1, i < 2 ? clair : moyen);
        }
        break;
      }
      case TUILES.GRILLE:
        for (let i = 1; i < TUILE; i += 5) {
          rect(ctx, x + i - 1, y, 4, TUILE, theme.contour);
          rect(ctx, x + i, y, 2, TUILE, '#8E93A8');
          rect(ctx, x + i, y, 1, TUILE, '#D5D9E8');
        }
        if (voisine(0, -1) !== tuile) rect(ctx, x, y, TUILE, 3, '#8E93A8'), rect(ctx, x, y + 3, TUILE, 1, theme.contour);
        break;
      case TUILES.SORTIE:
        if (theme === THEMES.cargo) {
          // La porte du sas, d'un seul tenant : huit tuiles de haut.
          if (voisine(0, -1) !== tuile) coller(ctx, image('porte du sas', dessinerPorteDeSas), x, y);
          break;
        }
        for (let i = 1; i < TUILE; i += 5) {
          rect(ctx, x + i - 1, y, 4, TUILE, '#14040A');
          rect(ctx, x + i, y, 2, TUILE, '#77757F');
          rect(ctx, x + i, y, 1, TUILE, '#D9D2C8');
        }
        if (lig % 2 === 0) rect(ctx, x, y + 5, TUILE, 4, '#14040A'), rect(ctx, x, y + 6, TUILE, 2, '#77757F');
        break;
      case TUILES.BOUCHON:
        coller(ctx, image(`bouchon ${lig % 2}`, () => dessinerBouchon(lig % 2)), x, y);
        break;
      case TUILES.PORTE_OUVERTE:
        if (voisine(0, -1) !== tuile) {
          rect(ctx, x, y, TUILE, 12, theme.contour);
          for (let i = 1; i < TUILE; i += 5) rect(ctx, x + i, y, 3, 14, '#77757F'), rect(ctx, x + i, y + 13, 3, 2, '#D9D2C8');
        }
        rect(ctx, x + 14, y, 2, TUILE, theme.contour);
        rect(ctx, x, y, 2, TUILE, theme.contour);
        break;
      case TUILES.MUR:
        // La porte s'est refermée derrière Kaka.
        if (tuileEn(modele, col, lig) === TUILES.PORTE_OUVERTE) {
          rect(ctx, x, y, TUILE, TUILE, '#2B2A33');
          rect(ctx, x + 1, y, 14, TUILE - 1, '#4F4D58');
          rect(ctx, x + 1, y, 1, TUILE - 1, '#77757F');
          rect(ctx, x + 3, y + 3, 2, 2, '#D9D2C8');
          rect(ctx, x + 11, y + 3, 2, 2, '#D9D2C8');
        }
        break;
    }
  });
}

/** Une tuile découpée dans un dessin plus large. */
const tranches = new Map<string, HTMLCanvasElement>();
function tranche(toile: HTMLCanvasElement, n: number): HTMLCanvasElement {
  let t = tranches.get(`${n}`);
  if (!t) {
    t = Object.assign(document.createElement('canvas'), { width: TUILE, height: toile.height });
    t.getContext('2d')!.drawImage(toile, -n * TUILE, 0);
    tranches.set(`${n}`, t);
  }
  return t;
}

/** Du papier mouillé, tassé en boule. */
function dessinerBouchon(rang: number): Calque {
  const c = new Calque(TUILE, TUILE).rect(0, 0, 16, 16, '#A9A593');
  for (let i = 0; i < 9; i++) {
    const [cx, cy, r] = [2 + hasard(i, rang, 1) * 12, 2 + hasard(i, rang, 2) * 12, 3 + hasard(i, rang, 3) * 3];
    c.ovale(cx, cy, r, r * 0.8, '#D8D4C4').ovale(cx - 0.6, cy - 0.8, r - 1, r * 0.8 - 1, i % 2 ? '#F1EEE2' : '#FFFFFF');
  }
  return c.rect(0, 0, 1, 16, '#6F6C5E').rect(15, 0, 1, 16, '#6F6C5E');
}

/** Entre deux modules de la station : un cadre épais, avec son joint et ses bandes de danger. 36 × 128. */
function dessinerCadreDeSas({ metal: [sombre, moyen, clair], contour }: Theme): Calque {
  const c = new Calque(36, 128).rect(0, 0, 36, 128, contour).rect(1, 0, 34, 128, moyen).rect(2, 0, 2, 128, clair).rect(31, 0, 4, 128, sombre);
  // La rainure où la porte dort.
  c.rect(12, 0, 12, 128, contour).rect(13, 0, 10, 128, sombre).rect(17, 0, 2, 128, contour);
  for (let y = 6; y < 128; y += 20) c.rect(6, y, 3, 3, sombre).point(6, y, clair).rect(27, y, 3, 3, sombre).point(27, y, clair);
  for (const y of [40, 84]) {
    c.rect(1, y, 34, 9, contour);
    for (let i = 0; i < 34; i++) for (let j = 0; j < 7; j++) c.point(1 + i, y + 1 + j, (i + j) % 10 < 5 ? '#E8B02A' : '#2A2620');
  }
  return c;
}

/** Le sas de sortie, fermé : deux vantaux, un petit hublot, un volant. 16 × 128. */
function dessinerPorteDeSas(): Calque {
  const c = new Calque(16, 128).rect(0, 0, 16, 128, '#0E1A22').rect(1, 0, 14, 128, '#6E8E9E').rect(1, 0, 2, 128, '#C9E2EE').rect(12, 0, 3, 128, '#4A6676');
  for (let y = 0; y < 128; y += 16) c.rect(1, y, 14, 1, '#4A6676').rect(1, y + 1, 14, 1, '#A4C6D8');
  c.rect(1, 63, 14, 2, '#0E1A22').ovale(7.5, 34, 5, 7, '#0E1A22').ovale(7.5, 34, 4, 6, '#FFC61A').ovale(6.5, 32, 2, 3, '#FFF3A8');
  c.ovale(7.5, 84, 5.5, 5.5, '#0E1A22').ovale(7.5, 84, 4.5, 4.5, '#D8202A').ovale(7.5, 84, 2.4, 2.4, '#0E1A22').rect(3, 83, 10, 2, '#FF8A78').rect(7, 79, 2, 10, '#FF8A78');
  for (const y of [8, 108]) for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) c.point(1 + i, y + j, (i + j) % 8 < 4 ? '#E8B02A' : '#2A2620');
  return c;
}
