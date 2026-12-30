// Ce qui n'existe que dans la station : bulles d'eau, souffles, jets de côté, ODILE. Des formes simples, pour l'instant.
import { dessinerGoutte, dessinerLingette } from '../dessins/bestiaire';
import { Calque } from '../dessins/calque';
import { TUILE, VUE_LARGEUR, type Reglages } from '../reglages';
import { jetDe, type Jet } from '../regles/ennemis';
import { TUILES, type Monde, type Point } from '../regles/monde';
import { descente, type Odile, type Salle } from '../regles/odile';
import { parTuile } from './decor';
import { caler, coller, image, rect, type Ctx } from './images';

const ENCRE = '#17121C';
const modulo = (a: number, n: number): number => ((a % n) + n) % n;

/** Robot aspirateur, 22 × 13 : tout rond, un œil lumineux. */
export function dessinerAspirobot(pas: number): Calque {
  const c = new Calque(22, 13);
  c.ovale(11, 7, 9, 4.6, '#8E97A6').ovale(11, 5.6, 8, 3, '#DDE3EA').rect(3, 8, 16, 2, '#5E6675');
  c.rect(15, 5, 3, 3, '#1B2118').rect(16, 5, 2, 2, '#58F0C0');
  c.rect(4 + pas, 11, 3, 1, '#3A404C').rect(14 - pas, 11, 3, 1, '#3A404C');
  return c.contour(ENCRE);
}

/** Débouche-toilettes planté par sa ventouse, 24 × 42. Le manche s'allume au passage de Kaka. */
export function dessinerDebouche(allume: boolean): Calque {
  const [bois, clair] = allume ? ['#FFC61A', '#FFF3A8'] : ['#8A6A44', '#B08E62'];
  const c = new Calque(24, 42);
  c.rect(10, 1, 4, 30, bois!).rect(11, 1, 1, 30, clair!).ovale(12, 1.5, 2.6, 1.4, clair!);
  for (let i = 0; i < 9; i++) {
    const demi = 3 + Math.round(6 * Math.sqrt(i / 8));
    c.rect(12 - demi, 31 + i, 2 * demi, 1, i < 2 ? '#F06A5A' : '#C2362E');
  }
  return c.rect(3, 40, 18, 1, '#7E1A1A').contour(ENCRE);
}

/** Les gouttes de désinfectant ont la forme des gouttes de javel, en bleu vert. */
export function dessinerDesinfectant(): Calque {
  const modele = dessinerGoutte();
  const c = new Calque(modele.l, modele.h);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) if (modele.lire(x, y)) c.point(x, y, y > 7 ? '#12B8C8' : '#5AF0F0');
  return c.point(2, 6, '#FFFFFF').point(2, 7, '#FFFFFF').contour('#0A4A58');
}

function dessinerBulle(rayon: number, devant: boolean): Calque {
  const c = new Calque(2 * rayon + 3, 2 * rayon + 3);
  const m = rayon + 1;
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const d = Math.hypot(x - m, y - m);
      if (d > rayon + 0.4) continue;
      if (d > rayon - 1) c.point(x, y, '#E8FAFF');
      // Devant Kaka, une trame légère : on le voit au travers.
      else if (devant ? (x + y) % 4 === 0 && x % 2 === 0 : (x + y) % 2 === 0) c.point(x, y, devant ? '#9CDCFA' : '#3E9BDC');
      else if (!devant) c.point(x, y, '#5CB4EA');
    }
  }
  return c.rect(m - rayon * 0.5, m - rayon * 0.62, 5, 2, '#FFFFFF').rect(m - rayon * 0.62, m - rayon * 0.45, 2, 3, '#FFFFFF');
}

export function dessinerBulles(ctx: Ctx, centres: readonly Point[], camera: Point, reglages: Reglages, devant: boolean): void {
  const { rayon } = reglages.bulle;
  for (const { x, y } of centres) {
    if (x < camera.x - rayon - 4 || x > camera.x + VUE_LARGEUR + rayon + 4) continue;
    coller(ctx, image(`bulle d'eau ${rayon} ${devant}`, () => dessinerBulle(rayon, devant)), x - camera.x - rayon - 1, y - camera.y - rayon - 1);
  }
}

/** L'air se voit à ses traits, qui filent dans le sens du souffle et à sa vitesse. */
export function dessinerSouffles(ctx: Ctx, monde: Monde, camera: Point, temps: number, reglages: Reglages): void {
  parTuile(monde, camera, (tuile, x, y, theme, col, lig) => {
    const haut = tuile === TUILES.SOUFFLE_HAUT;
    const sens = tuile === TUILES.SOUFFLE_DROITE ? 1 : tuile === TUILES.SOUFFLE_GAUCHE ? -1 : 0;
    if (!haut && sens === 0) return;
    ctx.globalAlpha = 0.12;
    rect(ctx, x, y, TUILE, TUILE, '#FFFFFF');
    ctx.globalAlpha = 0.75;
    const vitesse = haut ? reglages.souffle.haut : reglages.souffle.cote;
    for (let i = 0; i < 2; i++) {
      // Chaque file de tuiles a son propre décalage, pour que l'air ne marche pas au pas.
      const file = haut ? col * 7 + i * 5 : lig * 5 + i * 9;
      const avance = modulo(temps * vitesse + file * 3, TUILE);
      if ((haut ? lig + col : col + lig) % 2 === i % 2) continue;
      // Un trait clair doublé d'un trait sombre : il se lit sur toutes les couleurs.
      const [tx, ty] = haut ? [x + 3 + i * 8, y + TUILE - avance - 4] : [x + (sens > 0 ? avance : TUILE - avance) - 4, y + 4 + i * 7];
      rect(ctx, tx + (haut ? 1 : 0), ty + (haut ? 0 : 1), haut ? 1 : 8, haut ? 7 : 1, theme.contour);
      rect(ctx, tx, ty, haut ? 1 : 8, haut ? 7 : 1, '#FFFFFF');
    }
    ctx.globalAlpha = 1;
  });
}

/** Jet de côté : une ombre grandit sur le mur d'en face, la buse s'allume, puis il part. */
export function dessinerJets(ctx: Ctx, jets: readonly Jet[], temps: number, camera: Point, reglages: Reglages): void {
  for (const jet of jets) {
    const sens = Math.sign(jet.mur - jet.x);
    const [bx, by] = [jet.x - camera.x, jet.y - camera.y];
    if (Math.max(jet.x, jet.mur) < camera.x - 20 || Math.min(jet.x, jet.mur) > camera.x + VUE_LARGEUR + 20) continue;
    const { annonce, x } = jetDe(jet, temps, reglages);
    rect(ctx, bx - (sens > 0 ? 4 : 0), by - 6, 4, 12, ENCRE);
    rect(ctx, bx - (sens > 0 ? 2 : 1), by - 4, 3, 8, annonce > 0 ? '#5AF0F0' : '#6E8E98');
    if (annonce === 0) continue;
    const ombre = 4 + Math.round(6 * annonce) * 2;
    ctx.globalAlpha = 0.45 + 0.4 * annonce;
    rect(ctx, jet.mur - camera.x - (sens > 0 ? 2 : 1), by - ombre / 2, 3, ombre, '#0B0616');
    ctx.globalAlpha = 1;
    if (x === undefined) continue;
    const toile = image('désinfectant', dessinerDesinfectant);
    ctx.save();
    ctx.translate(caler(x - camera.x), caler(by));
    ctx.rotate((-sens * Math.PI) / 2);
    ctx.drawImage(toile, -toile.width / 2, -toile.height / 2);
    ctx.restore();
  }
}

const OEIL = { cherche: '#58F0A0', vise: '#FF9A2A', aspire: '#FF3A2A', dort: '#2A3A44' } as const;

/** Les lingettes de la salle, le cône de lumière, puis la tête au bout de son bras. */
export function dessinerOdile(ctx: Ctx, odile: Odile, salle: Salle, camera: Point, horloge: number, reglages: Reglages): void {
  const o = reglages.odile;
  const [gauche, sol, plafond] = [salle.gauche - camera.x, salle.sol - camera.y, salle.plafond - camera.y];
  if (gauche > VUE_LARGEUR || gauche < -VUE_LARGEUR * 2) return;
  const x = odile.x - camera.x;
  const { phase } = odile;

  if (phase === 'vise' || phase === 'aspire') {
    const demi = o.cone / 2;
    ctx.globalAlpha = phase === 'vise' ? 0.35 : 0.5;
    ctx.fillStyle = phase === 'vise' ? '#FFC46A' : '#FF7A5A';
    ctx.beginPath();
    ctx.moveTo(x - 12, plafond + 36);
    ctx.lineTo(x + 12, plafond + 36);
    ctx.lineTo(x + demi, sol);
    ctx.lineTo(x - demi, sol);
    ctx.fill();
    ctx.globalAlpha = 1;
    rect(ctx, x - demi, sol - 1, o.cone, 2, phase === 'vise' ? '#FF9A2A' : '#FF3A2A');
    // L'air remonte vers la tête.
    if (phase === 'aspire') for (let i = 0; i < 9; i++) rect(ctx, x - 20 + i * 5 * (0.6 + 0.1 * (i % 3)), sol - modulo(horloge * 190 + i * 23, sol - plafond - 40), 1, 8, '#FFFFFF');
  }

  o.lingettes.forEach((place, i) => {
    const etat = odile.lingettes[i];
    if (etat === undefined || etat === 'avalée') return;
    ctx.globalAlpha = etat === 'usée' ? 0.3 : 1;
    const onde = etat === 'usée' ? 0 : Math.floor(horloge * 6 + i) % 6;
    coller(ctx, image(`lingette ${onde}`, () => dessinerLingette(onde)), gauche + place - 11, sol - 9);
    ctx.globalAlpha = 1;
  });

  const bas = descente(odile, reglages);
  // Au sol, le bouton arrive pile à sa hauteur : la tête s'est un peu tassée.
  const hauteur = 40 - 4 * bas;
  const y = plafond + (sol - o.hauteurBouton - plafond) * bas;
  const l = o.largeur;
  rect(ctx, x - 5, plafond, 10, Math.max(0, y - plafond + 6), ENCRE);
  rect(ctx, x - 3, plafond, 6, Math.max(0, y - plafond + 6), '#8FB4C8');
  const secousse = phase === 'tombe' || phase === 'recrache' ? Math.round(Math.sin(horloge * 50)) : 0;
  // Le bouton d'arrêt d'urgence, sur le dessus.
  const vif = phase === 'sonnee' && Math.floor(horloge * 6) % 2 === 0;
  rect(ctx, x - o.largeurBouton / 2 + secousse, y, o.largeurBouton, 8, ENCRE);
  rect(ctx, x - o.largeurBouton / 2 + 1 + secousse, y + 1, o.largeurBouton - 2, 6, vif ? '#FF6A5A' : '#D8202A');
  rect(ctx, x - l / 2 + secousse, y + 7, l, hauteur - 7, ENCRE);
  rect(ctx, x - l / 2 + 1 + secousse, y + 8, l - 2, hauteur - 9, '#E4EEF4');
  rect(ctx, x - l / 2 + 1 + secousse, y + hauteur - 8, l - 2, 7, '#5E7C8E');
  // Invincible, elle clignote.
  if (phase === 'remonte' && Math.floor(horloge * 12) % 2) rect(ctx, x - l / 2 + 1, y + 8, l - 2, hauteur - 9, '#FFFFFF');
  const eteinte = phase === 's’éteint' || phase === 'eteinte';
  const oeil = eteinte || phase === 'sonnee' || phase === 'tombe' ? OEIL.dort : phase === 'vise' ? OEIL.vise : phase === 'aspire' ? OEIL.aspire : OEIL.cherche;
  rect(ctx, x - 13 + secousse, y + 12, 26, 14, ENCRE);
  rect(ctx, x - 11 + secousse, y + 14, 22, 10, eteinte ? '#0E2A38' : '#24323C');
  if (eteinte) {
    // Une barre de chargement, qui n'avance pas.
    rect(ctx, x - 9, y + 17, 18, 4, '#5AF0F0');
    rect(ctx, x - 8, y + 18, 16, 2, '#0E2A38');
    rect(ctx, x - 8, y + 18, 2, 2, '#5AF0F0');
  } else rect(ctx, x - 4 + secousse, y + 15, 8, 8, oeil);
  // Trois voyants verts : sa barre de vie.
  for (let i = 0; i < 3; i++) {
    rect(ctx, x - 28 + secousse + (i === 2 ? 46 : i * 7), y + 13, 6, 6, ENCRE);
    rect(ctx, x - 27 + secousse + (i === 2 ? 46 : i * 7), y + 14, 4, 4, i < odile.voyants ? '#3AF07A' : '#3A4650');
  }
}

/** Le petit cargo du compteur : sa flamme grandit à mesure que le départ approche. */
export function dessinerCargo(ctx: Ctx, x: number, y: number, horloge: number, reste: number): void {
  const flamme = 1 + Math.round((1 - reste) * 5);
  rect(ctx, x + 5, y + 2, 8, 6, '#C8A03A');
  rect(ctx, x + 5, y + 2, 8, 1, '#FFE9A0');
  rect(ctx, x + 13, y + 3, 2, 4, '#FFE9A0');
  rect(ctx, x + 10, y + 4, 2, 2, '#7CC6F2');
  rect(ctx, x + 4, y + 3, 1, 4, '#8E97A6');
  const tremble = Math.floor(horloge * 10) % 2;
  rect(ctx, x + 4 - flamme, y + 4, flamme, 2, '#FF9A2A');
  rect(ctx, x + 4 - Math.max(1, flamme - 2 + tremble), y + 4, Math.max(1, flamme - 2 + tremble), 1, '#FFF3A8');
}

/** La lumière vire à l'orange, et bat de plus en plus vite. */
export function dessinerAlerte(ctx: Ctx, phase: number, reste: number, hauteur: number): void {
  const force = Math.max(0, 1 - reste / 0.6);
  if (force === 0) return;
  ctx.globalAlpha = force * (0.12 + 0.08 * Math.sin(phase));
  rect(ctx, 0, 0, VUE_LARGEUR, hauteur, '#FF8A1A');
  ctx.globalAlpha = 1;
}
