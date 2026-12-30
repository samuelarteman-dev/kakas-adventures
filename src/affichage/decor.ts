// Pose les décors à l'écran : fonds à trois vitesses, murs, eau, pluie et tuiles qui changent.
import { Calque, hasard } from '../dessins/calque';
import { FOND_H, FOND_L, peindreFonds, peindreTerrain, THEMES, VITESSES, type Theme } from '../dessins/decors';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { profondeur, sensDuCourant } from '../regles/eau';
import { tuileEn, TUILES, type Monde, type Point, type Zone } from '../regles/monde';
import { caler, coller, enTranches, image, rect, versToile, type Ctx } from './images';
import { animerFond } from './vie';

const themeDe = (numero: number): Theme => THEMES[numero] ?? THEMES[1]!;
const modulo = (a: number, n: number): number => ((a % n) + n) % n;

/** Largeur d'une tranche de murs, en px. */
const TRANCHE = 1024;

/** Les fonds et les murs d'une zone coûtent quelques millisecondes : on les peint une fois. */
export class Decor {
  private readonly fonds = new Map<number, HTMLCanvasElement[]>();
  private readonly terrains = new Map<number, HTMLCanvasElement[]>();

  constructor(private readonly modele: Monde) {}

  /** Peint une zone d'avance, pendant l'écran titre ou l'ouverture. Faux s'il n'y a plus rien à faire. */
  preparerUneZone(): boolean {
    const zone = this.modele.zones.find((z) => !this.terrains.has(z.numero));
    if (!zone) return false;
    this.terrain(zone);
    this.fond(zone.numero);
    return true;
  }

  fond(numero: number): HTMLCanvasElement[] {
    let plans = this.fonds.get(numero);
    if (!plans) this.fonds.set(numero, (plans = peindreFonds(numero).map(versToile)));
    return plans;
  }

  /** Les murs peints d'une petite zone, d'un seul tenant, pour les scènes qui s'y passent. */
  murs(numero: number): HTMLCanvasElement {
    return this.terrain(this.modele.zones.find((z) => z.numero === numero)!)[0]!;
  }

  private terrain(zone: Zone): HTMLCanvasElement[] {
    let tranches = this.terrains.get(zone.numero);
    if (!tranches) this.terrains.set(zone.numero, (tranches = enTranches(peindreTerrain(this.modele, zone), TRANCHE)));
    return tranches;
  }

  private visibles(camera: Point): Zone[] {
    return this.modele.zones.filter((z) => {
      const [x, y] = [z.col * TUILE - camera.x, z.lig * TUILE - camera.y];
      return x < VUE_LARGEUR && y < VUE_HAUTEUR && x + z.colonnes * TUILE > 0 && y + z.lignes * TUILE > 0;
    });
  }

  dessinerFonds(ctx: Ctx, camera: Point, temps: number, pluie: number): void {
    rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#000000');
    for (const zone of this.visibles(camera)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y, zone.colonnes * TUILE, zone.lignes * TUILE);
      ctx.clip();
      const colonne = zone.numero === 2;
      this.fond(zone.numero).forEach((plan, i) => {
        const vitesse = VITESSES[i]!;
        const x = -modulo(caler((camera.x - zone.col * TUILE) * vitesse), FOND_L);
        const y = colonne ? -modulo(caler((camera.y - zone.lig * TUILE) * vitesse), FOND_H) : 0;
        for (let dx = x; dx < VUE_LARGEUR; dx += FOND_L) {
          for (let dy = y; dy < VUE_HAUTEUR; dy += FOND_H) {
            ctx.drawImage(plan, dx, dy);
            animerFond(ctx, zone.numero, i, dx, dy, temps);
          }
        }
        // La pluie tombe entre les plans : on la voit faiblir avec le chrono.
        if (i === 1) dessinerPluie(ctx, camera, temps, zone.numero === 6 ? 0 : pluie, themeDe(zone.numero).pluie);
      });
      ctx.restore();
    }
    this.dessinerPassages(ctx, camera);
  }

  /** Un gros pilier au changement de zone : deux décors différents se raccordent derrière lui. */
  private dessinerPassages(ctx: Ctx, camera: Point): void {
    for (const numero of [3, 4]) {
      const zone = this.modele.zones.find((z) => z.numero === numero);
      if (!zone) continue;
      const x = zone.col * TUILE - camera.x - 14;
      const y = zone.lig * TUILE - camera.y;
      if (x < -30 || x > VUE_LARGEUR || y > VUE_HAUTEUR || y < -VUE_HAUTEUR) continue;
      const { metal, contour } = themeDe(numero);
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
    for (const zone of this.visibles(camera)) {
      // Le morceau visible, en pixels entiers de l'image : elle glisse sans jamais se déformer.
      this.terrain(zone).forEach((toile, i) => {
        const [zx, zy] = [zone.col * TUILE + i * TRANCHE - camera.x, zone.lig * TUILE - camera.y];
        const [x, y] = [Math.max(0, Math.floor(-zx)), Math.max(0, Math.floor(-zy))];
        const l = Math.min(VUE_LARGEUR + 1 - Math.max(0, Math.floor(zx)), toile.width - x);
        const h = Math.min(VUE_HAUTEUR + 1, toile.height - y);
        if (l > 0 && h > 0) ctx.drawImage(toile, x, y, l, h, zx + x, zy + y, l, h);
      });
    }
  }
}

function dessinerPluie(ctx: Ctx, camera: Point, temps: number, force: number, couleur: string): void {
  const nombre = Math.round(90 * force);
  ctx.fillStyle = couleur;
  ctx.globalAlpha = 0.35 + 0.4 * force;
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
      dessin(tuile, col * TUILE - camera.x, lig * TUILE - camera.y, themeDe(zone?.numero ?? 1), col, lig);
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
export function dessinerTuilesVives(ctx: Ctx, monde: Monde, modele: Monde, camera: Point, temps: number): void {
  parTuile(monde, camera, (tuile, x, y, theme, col, lig) => {
    const [sombre, moyen, clair] = theme.metal;
    const voisine = (dx: number, dy = 0): string => tuileEn(monde, col + dx, lig + dy);
    switch (tuile) {
      case TUILES.PLATEFORME:
      case TUILES.MARCHE: {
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

/** Du papier mouillé, tassé en boule. */
function dessinerBouchon(rang: number): Calque {
  const c = new Calque(TUILE, TUILE).rect(0, 0, 16, 16, '#A9A593');
  for (let i = 0; i < 9; i++) {
    const [cx, cy, r] = [2 + hasard(i, rang, 1) * 12, 2 + hasard(i, rang, 2) * 12, 3 + hasard(i, rang, 3) * 3];
    c.ovale(cx, cy, r, r * 0.8, '#D8D4C4').ovale(cx - 0.6, cy - 0.8, r - 1, r * 0.8 - 1, i % 2 ? '#F1EEE2' : '#FFFFFF');
  }
  return c.rect(0, 0, 1, 16, '#6F6C5E').rect(15, 0, 1, 16, '#6F6C5E');
}
