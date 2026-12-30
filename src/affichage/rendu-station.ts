// Ce qui n'existe que dans la station : bulles d'eau, souffles, jets de côté, aspirobots renversés, ODILE.
import { dessinerLingette } from '../dessins/bestiaire';
import { halo } from '../dessins/details';
import { dessinerBulleDEau, dessinerDesinfectant, dessinerRenverse, dessinerTeteOdile, dessinerVoyant, TETE, VUES_RENVERSE } from '../dessins/objets-station';
import { TUILE, VUE_LARGEUR, type Reglages } from '../reglages';
import { jetDe, type Jet } from '../regles/ennemis';
import { TUILES, type Monde, type Point } from '../regles/monde';
import { descente, type Odile, type Salle } from '../regles/odile';
import { parTuile } from './decor';
import { caler, coller, image, rect, type Ctx } from './images';

const ENCRE = '#17121C';
const modulo = (a: number, n: number): number => ((a % n) + n) % n;

export function dessinerBulles(ctx: Ctx, centres: readonly Point[], camera: Point, reglages: Reglages, devant: boolean): void {
  const { rayon } = reglages.bulle;
  for (const { x, y } of centres) {
    if (x < camera.x - rayon - 4 || x > camera.x + VUE_LARGEUR + rayon + 4) continue;
    coller(ctx, image(`bulle d'eau ${rayon} ${devant}`, () => dessinerBulleDEau(rayon, devant)), x - camera.x - rayon - 1, y - camera.y - rayon - 1);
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

/** Un aspirobot retourné par un saut : il tourne sur lui-même, ralentit, et s'éteint. */
export const REPOS = 2.2;
export function dessinerAspirobotRetourne(ctx: Ctx, x: number, y: number, age: number): void {
  // Un petit bond, puis il retombe sur le dos.
  const bond = age < 0.3 ? Math.sin((age / 0.3) * Math.PI) * 12 : 0;
  // Trois tours, de plus en plus mous.
  const p = Math.min(1, age / 1.5);
  const vue = Math.floor(modulo(3 * (1 - (1 - p) ** 2), 1) * VUES_RENVERSE);
  const oeil = age > 1.5 ? 'éteint' : age > 0.9 && Math.floor(age * 14) % 2 ? 'pâle' : 'allumé';
  // Éteint, il s'efface : rien ne traîne sous les pieds de Kaka.
  if (age > REPOS - 0.4 && Math.floor(age * 16) % 2) return;
  coller(ctx, image(`renversé ${vue} ${oeil}`, () => dessinerRenverse(vue, oeil)), x - 12, y - 13 - bond);
  if (age > 1.5) for (let i = 0; i < 2; i++) rect(ctx, x - 3 + i * 5 + Math.sin(age * 6 + i) * 2, y - 15 - (age - 1.5) * 16 - i * 4, 2, 2, '#C9D2DC');
}

const PUPILLE = { cherche: ['#58F0A0', '#D8FFE8'], vise: ['#FF9A2A', '#FFE0A8'], aspire: ['#FF3A2A', '#FFC0A8'] } as const;

/** Un segment du bras, pixel par pixel. */
function segment(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, epais: number, teinte: string): void {
  const pas = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2));
  for (let i = 0; i <= pas; i++) rect(ctx, Math.round(x1 + ((x2 - x1) * i) / pas - epais / 2), Math.round(y1 + ((y2 - y1) * i) / pas - epais / 2), epais, epais, teinte);
}

/** Le bras articulé : un chariot sur son rail, une épaule, un coude, un poignet caché derrière la tête. */
function dessinerBras(ctx: Ctx, x: number, plafond: number, y: number, cote: number): void {
  const LONG = 62;
  const [hx, hy, px, py] = [x, plafond + 3, x + 24, y + 18];
  const demi = Math.min(LONG - 1, Math.hypot(px - hx, py - hy) / 2);
  const [cx, cy] = [x + 12 + cote * Math.sqrt(LONG ** 2 - demi ** 2), (hy + py) / 2];
  for (const [epais, teinte] of [[9, ENCRE], [7, '#8FB4C8'], [3, '#C9E2EE']] as const) segment(ctx, cx, cy, px, py, epais, teinte);
  for (const [epais, teinte] of [[9, ENCRE], [7, '#A4C6D8'], [3, '#E4F2F8']] as const) segment(ctx, hx, hy, cx, cy, epais, teinte);
  for (const [ax, ay] of [[hx, hy], [cx, cy]] as const) {
    rect(ctx, ax - 6, ay - 5, 12, 10, ENCRE), rect(ctx, ax - 5, ay - 6, 10, 12, ENCRE);
    rect(ctx, ax - 4, ay - 4, 8, 8, '#D8202A'), rect(ctx, ax - 4, ay - 4, 8, 2, '#FF8A78'), rect(ctx, ax - 1, ay - 1, 2, 2, ENCRE);
  }
}

/** Les lingettes de la salle, le cône de lumière, puis la tête au bout de son bras. */
export function dessinerOdile(ctx: Ctx, odile: Odile, salle: Salle, camera: Point, horloge: number, reglages: Reglages, kakaX: number): void {
  const o = reglages.odile;
  const [gauche, droite, sol, plafond] = [salle.gauche - camera.x, salle.droite - camera.x, salle.sol - camera.y, salle.plafond - camera.y];
  if (gauche > VUE_LARGEUR || gauche < -VUE_LARGEUR * 2) return;
  const x = odile.x - camera.x;
  const { phase } = odile;

  if (phase === 'vise' || phase === 'aspire') {
    const demi = o.cone / 2;
    ctx.fillStyle = phase === 'vise' ? '#FFC46A' : '#FF7A5A';
    for (const [part, force] of [[1, 0.26], [0.62, 0.22]] as const) {
      ctx.globalAlpha = phase === 'vise' ? force : force + 0.1;
      ctx.beginPath();
      ctx.moveTo(x - 18 * part, plafond + 38);
      ctx.lineTo(x + 18 * part, plafond + 38);
      ctx.lineTo(x + demi * part, sol);
      ctx.lineTo(x - demi * part, sol);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    rect(ctx, x - demi, sol - 1, o.cone, 2, phase === 'vise' ? '#FF9A2A' : '#FF3A2A');
    for (const bord of [-demi, demi - 2]) rect(ctx, x + bord, sol - 5, 2, 5, phase === 'vise' ? '#FF9A2A' : '#FF3A2A');
    if (phase === 'aspire') {
      // L'air remonte vers la tête, avec tout ce qui traîne : poussières et bouts de papier.
      for (let i = 0; i < 14; i++) {
        const monte = modulo(horloge * (1.5 + (i % 4) * 0.3) + i * 0.21, 1);
        const large = demi * (1 - monte) + 12 * monte;
        const [tx, ty] = [x + Math.sin(i * 2.4 + monte * 4) * large, sol - monte * (sol - plafond - 40)];
        if (i % 3) rect(ctx, tx, ty, 1, 9, '#FFFFFF');
        else rect(ctx, tx - 1, ty, 3, 2, i % 2 ? '#FFFFFF' : '#C9B48A');
      }
    }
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
  // Au sol, le bouton arrive pile à sa hauteur : son suceur s'est écrasé.
  const hauteur = 40 - 4 * bas;
  const y = plafond + (sol - o.hauteurBouton - plafond) * bas;

  rect(ctx, gauche, plafond, droite - gauche, 4, ENCRE);
  rect(ctx, gauche, plafond, droite - gauche, 3, '#7FA6BC');
  rect(ctx, gauche, plafond, droite - gauche, 1, '#C9E2EE');
  // Le bras tient la tête par l'épaule droite : le bouton, sur le dessus, reste dégagé. Le coude se serre près du mur.
  dessinerBras(ctx, x, plafond, y, Math.max(0, Math.min(1, (droite - x - 20) / 62)));

  const eteinte = phase === 's’éteint' || phase === 'eteinte';
  const secousse = phase === 'tombe' || phase === 'recrache' ? Math.round(Math.sin(horloge * 50)) : 0;
  const tx = x + secousse;
  // Le suceur : il s'ouvre grand pour aspirer, il s'écrase au sol.
  const [bouche, lippe] = [phase === 'aspire' ? 25 : 20, Math.max(2, hauteur - 7 - TETE.h + 2)];
  rect(ctx, tx - bouche - 1, y + 35, bouche * 2 + 2, lippe + 1, ENCRE);
  rect(ctx, tx - bouche, y + 35, bouche * 2, lippe - 1, '#4A5A66');
  if (phase === 'aspire') rect(ctx, tx - bouche + 3, y + 35 + lippe - 3, bouche * 2 - 6, 2, '#FF7A5A');
  // La lingette avalée dépasse encore : c'est elle qui la bouche.
  if (phase === 'tombe' || phase === 'sonnee') for (let i = 0; i < 3; i++) rect(ctx, tx - 14 + i * 9, y + 33 + (i % 2), 7, 4, i % 2 ? '#C5D3CC' : '#F4F7F2');

  // Le bouton d'arrêt d'urgence, sur le dessus, dans son cadre jaune et noir.
  const vif = phase === 'sonnee' && Math.floor(horloge * 6) % 2 === 0;
  if (phase === 'sonnee') {
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(horloge * 18);
    coller(ctx, image('halo 26 #FF5A4A', () => halo(26, '#FF5A4A')), tx - 26, y - 22);
    ctx.globalAlpha = 1;
  }
  const b = o.largeurBouton;
  rect(ctx, tx - b / 2, y, b, 8, ENCRE);
  rect(ctx, tx - b / 2 + 1, y + 1, b - 2, 6, vif ? '#FF6A5A' : eteinte ? '#8A2A30' : '#D8202A');
  rect(ctx, tx - b / 2 + 3, y + 1, b - 6, 2, vif ? '#FFD0C8' : eteinte ? '#A84048' : '#FF8A78');

  const touchee = phase === 'remonte' && Math.floor(horloge * 12) % 2 === 1;
  const mine = eteinte ? 'éteinte' : touchee ? 'touchée' : 'polie';
  coller(ctx, image(`tête d'ODILE ${mine}`, () => dessinerTeteOdile(mine)), tx - TETE.l / 2, y + 7);
  for (let i = 0; i < b + 4; i += 4) rect(ctx, tx - b / 2 - 2 + i, y + 7, 4, 2, i % 8 ? ENCRE : '#FFC61A');

  // L'œil. (ox, oy) : son centre.
  const [ox, oy] = [tx, y + 18];
  if (eteinte) {
    // Une barre de chargement, qui n'avance pas.
    rect(ctx, ox - 11, oy - 3, 22, 6, '#5AF0F0');
    rect(ctx, ox - 10, oy - 2, 20, 4, '#0E2A38');
    rect(ctx, ox - 9, oy - 1, 3, 2, '#5AF0F0');
  } else if (phase === 'tombe' || phase === 'sonnee') {
    // Sonnée : une spirale dans l'œil, et trois étoiles qui tournent.
    for (let i = 0; i < 12; i++) {
      const [a, r] = [i * 0.75 + horloge * 9, 0.8 + i * 0.42];
      rect(ctx, ox + Math.cos(a) * r * 1.5 - 1, oy + Math.sin(a) * r - 1, 2, 2, i > 8 ? '#2E8A66' : '#58F0A0');
    }
    if (phase === 'sonnee') for (let i = 0; i < 3; i++) {
      const a = horloge * 4 + i * 2.09;
      const [ex, ey] = [tx + Math.cos(a) * 36, y - 6 + Math.sin(a) * 5];
      rect(ctx, ex - 2, ey, 5, 1, '#FFE070'), rect(ctx, ex, ey - 2, 1, 5, '#FFE070');
    }
  } else {
    const humeur = phase === 'vise' ? 'vise' : phase === 'aspire' ? 'aspire' : 'cherche';
    const [iris, clair] = PUPILLE[humeur];
    // Elle suit Kaka du regard, sans jamais hausser le ton.
    const vers = Math.max(-6, Math.min(6, (kakaX - odile.x) / 12));
    const r = humeur === 'aspire' ? 5 : 4;
    rect(ctx, ox + vers - r, oy - r + 1, 2 * r, 2 * r - 2, iris), rect(ctx, ox + vers - r + 1, oy - r, 2 * r - 2, 2 * r, iris);
    rect(ctx, ox + vers - 1, oy - 1, 3, 3, '#0E1620'), rect(ctx, ox + vers - 3, oy - 3, 2, 2, clair);
    // Ses paupières : à demi closes quand elle vise, et un clin d'œil de temps en temps.
    const cligne = humeur === 'cherche' && modulo(horloge, 3.1) < 0.12;
    if (cligne) rect(ctx, ox - 13, oy - 6, 27, 12, '#D3E1EA'), rect(ctx, ox - 13, oy, 27, 1, ENCRE);
    else if (humeur === 'vise') rect(ctx, ox - 12, oy - 6, 25, 4, '#D3E1EA'), rect(ctx, ox - 12, oy - 2, 25, 1, ENCRE), rect(ctx, ox - 10, oy + 4, 21, 2, '#D3E1EA');
  }
  // Trois voyants verts : sa barre de vie.
  for (let i = 0; i < 3; i++) {
    const vert = i < odile.voyants;
    coller(ctx, image(`voyant ${vert}`, () => dessinerVoyant(vert)), tx - 11 + i * 8, y + 29);
  }
  // Débranchée, elle fume un peu.
  if (eteinte) for (let i = 0; i < 4; i++) {
    const age = modulo(horloge * 0.5 + i * 0.25, 1);
    ctx.globalAlpha = 0.6 * (1 - age);
    rect(ctx, tx + 20 + Math.sin(age * 6 + i) * 4, y + 6 - age * 34, 3 + age * 4, 3 + age * 3, '#8FA9B8');
  }
  ctx.globalAlpha = 1;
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
