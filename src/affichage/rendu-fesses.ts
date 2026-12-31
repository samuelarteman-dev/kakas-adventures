// Les fesses à l'écran, ce qui en tombe, l'ombre qui prévient, la chaîne et la vague. Tout se lit dans la partie.
import { dessinerChaine, dessinerPaire, dessinerSursaut, dessinerVague, PAIRE, PETITE, type NomPaire } from '../dessins/fesses';
import { dessinerCacaOlive, dessinerEmballage, dessinerPaillettes, dessinerPQ } from '../dessins/objets-festival';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { placeDeLaVague } from '../regles/chasse';
import { demonstrationEn, ECHELLE } from '../regles/demonstration';
import { depasse, type Paire } from '../regles/fesses';
import { tuileEn, TUILES, type Monde, type Point } from '../regles/monde';
import { marchesEn, type Partie } from '../regles/partie';
import { boiteQuiTombe, dureeDeChute, etatDe, etendueDe, flaqueDe, ombreEn, resteDeLaMarche, type Projectile } from '../regles/projectiles';
import type { Fete } from './fete';
import { caler, coller, image, rect, type Ctx } from './images';

export const JAUNE = { fond: '#F2DE2A', clair: '#FFF06A', surface: '#FFFFDC' };

/** Se dandiner : de quel côté, et de combien, en px. Après un drop, deux fois plus fort. */
function dandiner({ phase, battement, drop, silence }: Fete): { cote: number; dx: number; dy: number } {
  if (silence) return { cote: 0, dx: 0, dy: 0 };
  const force = drop < 4 ? 2 : 1;
  const onde = Math.sin(phase * Math.PI) * (battement % 2 ? -1 : 1);
  return { cote: Math.abs(onde) < 0.4 ? 0 : Math.sign(onde) * Math.min(2, force), dx: onde * 2.5 * force, dy: -Math.abs(onde) * 1.5 * force };
}

interface Geste { serre: boolean; effort: boolean; soulage: number }
/** Ce qu'elle fait en ce moment, d'après les ombres qu'elle a déjà posées. `soulage` : depuis combien de temps elle a lâché, en s. */
function gesteDe(p: Paire, projectiles: readonly Projectile[], temps: number): Geste {
  const siens = projectiles.filter((q) => q.de === p.numero);
  return {
    serre: siens.some((q) => temps < q.depart),
    effort: p.nom === 'constipe' && p.phase === 'agit' && (p.reste > 0 || siens.some((q) => temps < q.depart)),
    soulage: Math.min(Infinity, ...siens.filter((q) => temps >= q.depart).map((q) => temps - q.depart)),
  };
}

function collerPaire(ctx: Ctx, nom: NomPaire, x: number, bas: number, geste: Geste, fete: Fete, temps: number): void {
  const { cote, dx, dy } = dandiner(fete);
  const { serre, effort } = geste;
  const tic = Math.floor(temps * 2) % 2;
  const balance = serre ? 0 : cote;
  const { milieu, bas: pied } = nom === 'siffleuse' ? PETITE : PAIRE;
  const toile = image(`paire ${nom} ${balance} ${serre} ${effort} ${tic}`, () => dessinerPaire(nom, { balance, serre, effort, tic }));
  // Il pousse : tout tremble. Puis le soulagement : elle rebondit.
  const tremble = effort ? Math.sin(temps * 95) * 1.2 : 0;
  const rebond = geste.soulage < 0.5 ? Math.sin(geste.soulage * 26) * 3 * (1 - geste.soulage / 0.5) : 0;
  coller(ctx, toile, x - milieu + (serre ? 0 : dx) + tremble, bas - pied + (serre ? -2 : dy) + rebond);
}

/** En haut de l'image, il fait un peu plus sombre quand quelqu'un s'installe. Puis la paire, et la chaîne. */
export function dessinerFesses(ctx: Ctx, partie: Partie, camera: Point, fete: Fete, reglages: Reglages): void {
  const { fesses: f, temps, projectiles } = partie;
  if (!f) return;
  const part = Math.max(0, ...f.paires.map((p) => depasse(p, temps, reglages) / reglages.fesses.hauteur));
  if (part > 0) {
    for (const [h, force] of [[96, 0.1], [72, 0.14], [48, 0.18]] as const) {
      ctx.globalAlpha = force * part;
      rect(ctx, 0, 0, VUE_LARGEUR, h, '#04020C');
    }
    ctx.globalAlpha = 1;
  }
  const haut = f.haut - camera.y;
  for (const p of f.paires) {
    const x = f.milieu + p.ecart - camera.x;
    collerPaire(ctx, p.nom, x, haut + depasse(p, temps, reglages), gesteDe(p, projectiles, temps), fete, temps);
    if (p.phase === 'fuit') coller(ctx, image('sursaut', dessinerSursaut), x - 6, haut + 60 - (temps - p.debut) * 20);
  }
  if (f.chasse) {
    // La chaîne descend, la main tire, tout remonte d'un coup. Toujours du côté d'où viendra la vague.
    const age = temps - f.chasse.debut;
    const meneuse = f.paires[0];
    const x = Math.min(VUE_LARGEUR - 40, Math.max(14, f.milieu - camera.x + (meneuse?.ecart ?? 0) - f.chasse.sens * 112));
    const sort = Math.min(1, age / 0.14) * (age > 1 ? Math.max(0, 1 - (age - 1) / 0.3) : 1);
    const tire = age < 0.2 ? 0 : age < 0.32 ? ((age - 0.2) / 0.12) * 14 : age < 0.7 ? 14 : Math.max(0, 14 - (age - 0.7) * 60);
    const main = age > 0.08 && age < 0.85;
    coller(ctx, image(`chaîne ${main}`, () => dessinerChaine(main)), x - 14, haut - 128 + 96 * sort + tire);
  }
}

/** Tout ce qui peut recevoir une ombre sous ce projectile : le sol, mais aussi les plateformes et les marches qu'il traverse. */
function surfacesSous(monde: Monde, { gauche, droite }: { gauche: number; droite: number }, haut: number, sol: number): [number, number, number][] {
  const suite: [number, number, number][] = [];
  const porte = (col: number, lig: number): boolean => { const t = tuileEn(monde, col, lig); return t === TUILES.MUR || t === TUILES.PLATEFORME; };
  for (let lig = Math.max(1, Math.floor(haut / TUILE)); lig * TUILE <= sol + 1; lig++) {
    let debut: number | undefined;
    for (let col = Math.floor(gauche / TUILE); col <= Math.floor((droite - 1) / TUILE) + 1; col++) {
      const dessus = col * TUILE < droite && porte(col, lig) && !porte(col, lig - 1);
      if (dessus) debut ??= col;
      else if (debut !== undefined) {
        suite.push([debut * TUILE, col * TUILE, lig * TUILE]);
        debut = undefined;
      }
    }
  }
  if (!suite.some(([, , y]) => Math.abs(y - sol) < 2)) suite.push([gauche - 2, droite + 2, sol]);
  return suite;
}

/** Une ombre ovale, au ras du sol : son bord clair montre tout de suite où ça va tomber, son cœur se remplit jusqu'à l'impact. */
function collerOmbre(ctx: Ctx, x: number, y: number, l: number, part: number, brille: boolean): void {
  const H = 4;
  const ligne = (demi: number, j: number, h: number): number => demi * Math.sqrt(Math.max(0, 1 - (j / (h + 0.6)) ** 2));
  for (let j = -H; j <= H; j++) {
    const d = ligne(l / 2 + 1, j, H);
    rect(ctx, x - d, y + j, d * 2, 1, brille ? '#FFB8EC' : '#FFF8DC');
  }
  for (let j = -H + 1; j <= H - 1; j++) {
    const d = ligne(l / 2 - 0.5, j, H - 1);
    rect(ctx, x - d, y + j, d * 2, 1, brille ? '#5A2A5E' : '#3A3048');
  }
  for (let j = -H + 1; j <= H - 1; j++) {
    const d = ligne((l / 2 - 0.5) * Math.max(0.2, part), j, H - 1);
    rect(ctx, x - d, y + j, d * 2, 1, brille ? '#2A0E30' : '#04020C');
  }
}

/** Devant tout le décor : chaque ombre, exactement là où ça tombera. */
export function dessinerOmbres(ctx: Ctx, partie: Partie, camera: Point, reglages: Reglages): void {
  const { projectiles, temps, monde, modele } = partie;
  const marches = marchesEn(partie, reglages);
  for (const p of projectiles) {
    if (!ombreEn(p, temps, reglages) || Math.abs(p.x - camera.x - VUE_LARGEUR / 2) > VUE_LARGEUR) continue;
    const { gauche, droite } = etendueDe(p, reglages);
    const part = (temps - p.annonce!) / (p.depart + dureeDeChute(p, reglages) - p.annonce!);
    const brille = p.sorte === 'paillettes';
    const sol = brille ? p.sol + reglages.paillettes.hauteur : p.sol;
    for (const [x1, x2, y] of [...surfacesSous(monde ?? modele, { gauche, droite }, p.haut, sol), ...marches.filter((m) => m.gauche < droite && m.droite > gauche).map((m) => [m.gauche, m.droite, m.haut] as const)]) {
      if (y - camera.y < 0 || y - camera.y > VUE_HAUTEUR + 6) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(caler(x1 - 2 - camera.x), caler(y - 8 - camera.y), caler(x2 - x1 + 4), 16);
      ctx.clip();
      collerOmbre(ctx, p.x - camera.x, y - 1 - camera.y, droite - gauche, part, brille);
      ctx.restore();
    }
  }
}

/** Un projectile en l'air. `e` : son échelle, deux fois plus petite derrière la grille. */
export function dessinerProjectile(ctx: Ctx, p: Projectile, temps: number, camera: Point, horloge: number, reglages: Reglages, e = 1): void {
  const [etat, boite] = [etatDe(p, temps, reglages), boiteQuiTombe(p, temps, reglages)];
  if (p.sorte === 'paillettes') {
    if (etat.phase === 'tombe') coller(ctx, image(`paillettes ${Math.floor(horloge * 6) % 4}`, () => dessinerPaillettes(34, 26, Math.floor(horloge * 6) % 4)), etat.x - camera.x - 17, etat.y - camera.y - 13);
    return;
  }
  if (!boite || Math.abs(p.x - camera.x - VUE_LARGEUR / 2) > VUE_LARGEUR) return;
  const [x, y] = [etat.x - camera.x, etat.y - camera.y];
  const poser = (toile: HTMLCanvasElement, bas: number): void => {
    if (e === 1) return coller(ctx, toile, x - toile.width / 2, y - toile.height + bas);
    ctx.drawImage(toile, caler(x - (toile.width / 2) * e), caler(y - (toile.height - bas) * e), toile.width * e, toile.height * e);
  };
  switch (p.sorte) {
    case 'pipi': {
      // Le jet part de la paire, et rejoint l'axe de son ombre dans les 60 premiers pixels.
      const [haut, l] = [boite.haut - camera.y, reglages.pipi.largeur * e];
      const depart = (p.origine ?? etat.x) - etat.x;
      const debut = p.haut - camera.y;
      for (let j = Math.max(haut, -4); j < Math.min(y, VUE_HAUTEUR); j += 2) {
        const part = Math.min(1, Math.max(0, (j - debut) / 60));
        const cx = x + depart * (1 - part) ** 2 + Math.sin(j * 0.12 - horloge * 22) * 0.7;
        const h = Math.min(2, y - j);
        rect(ctx, cx - l / 2 - 1, j, l + 2, h, '#FFFFFF');
        rect(ctx, cx - l / 2, j, l, h, JAUNE.fond);
        rect(ctx, cx - l / 2 + 2 * e, j, 4 * e, h, JAUNE.clair);
      }
      for (let i = 0; i < 8; i++) {
        const by = haut + ((i * 23 + horloge * 260) % Math.max(1, y - haut));
        if (by > debut + 56 || e < 1) rect(ctx, x - 4 * e + ((i * 5) % 9) * e, by, 2, e < 1 ? 1 : 3, JAUNE.surface);
      }
      // Des éclaboussures là où il touche.
      if (etat.phase === 'au sol' && y > haut) for (let i = 0; i < 6; i++) {
        const a = (horloge * 5 + i * 0.37) % 1;
        rect(ctx, x + (i - 2.5) * 6 * a * 1.6 * e, y - Math.sin(a * Math.PI) * 9 * e - 1, 2, 2, i % 2 ? JAUNE.surface : JAUNE.fond);
      }
      break;
    }
    case 'caca': {
      const l = p.largeur ?? 20;
      poser(image(`caca olive tombe ${l}`, () => dessinerCacaOlive(true, l)), 2);
      break;
    }
    case 'pq': {
      const onde = Math.round(Math.sin(((temps - p.depart) / reglages.pq.balancement) * Math.PI * 2) * 2) / 2;
      poser(image(`feuille de PQ ${onde}`, () => dessinerPQ(onde)), 2);
      break;
    }
    case 'emballage':
      poser(image(`emballage ${Math.floor(horloge * 4) % 3 === 0}`, () => dessinerEmballage(Math.floor(horloge * 4) % 3 === 0)), 1);
  }
}

/** Ce qui reste au sol : la flaque, et la marche en caca. */
export function dessinerRestes(ctx: Ctx, p: Projectile, temps: number, camera: Point, horloge: number, reglages: Reglages, e = 1): void {
  const flaque = flaqueDe(p, temps, reglages);
  if (flaque) {
    // La flaque ronge : contour clair.
    const [gauche, droite] = [p.x + (flaque.gauche - p.x) * e, p.x + (flaque.droite - p.x) * e];
    const [x, l, h] = [gauche - camera.x, droite - gauche, Math.max(3, (flaque.bas - flaque.haut) * e)];
    const y = flaque.bas - h - camera.y;
    rect(ctx, x + 1, y - 1, l - 2, 1, '#FFFFFF');
    rect(ctx, x - 1, y, l + 2, h, '#FFFFFF');
    rect(ctx, x, y, l, h, JAUNE.fond);
    rect(ctx, x + 1, y, l - 2, 1, JAUNE.clair);
    for (let i = 0; i < l / 10; i++) rect(ctx, x + 4 + i * 9 + Math.sin(horloge * 3 + i) * 2, y + 2, 2, 1, JAUNE.surface);
    return;
  }
  if (p.sorte !== 'caca' || p.coule || etatDe(p, temps, reglages).phase !== 'au sol') return;
  const l = p.largeur ? reglages.fesses.constipe.largeurMarche : reglages.caca.largeurMarche;
  // Avant de s'affaisser, la marche tremble.
  const tremble = resteDeLaMarche(p, temps, reglages) < 1.5 ? Math.round(Math.sin(horloge * 40)) : 0;
  const toile = image(`caca olive posé ${l}`, () => dessinerCacaOlive(false, l));
  const [x, y] = [p.x - camera.x + tremble, p.sol - camera.y];
  if (e === 1) coller(ctx, toile, x - toile.width / 2, y - 25);
  else ctx.drawImage(toile, caler(x - (toile.width / 2) * e), caler(y - 25 * e), toile.width * e, toile.height * e);
}

/** La vague de la chasse, au ras du sol. Et tout ce qu'elle éclabousse. */
export function dessinerLaVague(ctx: Ctx, { fesses, temps }: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  const vague = fesses?.vague;
  if (!vague) return;
  const x = placeDeLaVague(vague, temps, reglages) - camera.x;
  if (x < -40 || x > VUE_LARGEUR + 40) return;
  const y = vague.sol - camera.y;
  const vue = Math.floor(horloge * 12) % 4;
  coller(ctx, image(`vague ${vue}`, () => dessinerVague(vue)), x - 30, y - 20, vague.sens < 0);
  for (let i = 0; i < 7; i++) {
    const a = (horloge * 2.6 + i * 0.31) % 1;
    rect(ctx, x + vague.sens * (18 - a * 46 + i * 2), y - 14 - Math.sin(a * Math.PI) * 14, 2, 2, i % 2 ? '#FFFFFF' : '#9CE4FF');
  }
}

/** Zone 1 : une cabine de démonstration. Tout le cycle, en deux fois plus petit, et sans danger. */
export function dessinerDemonstration(ctx: Ctx, { modele, temps }: Partie, camera: Point, horloge: number, fete: Fete, reglages: Reglages): void {
  const d = demonstrationEn(modele, temps, reglages);
  if (!d || d.droite < camera.x - 20 || d.gauche > camera.x + VUE_LARGEUR + 20) return;
  const [g, l, haut, sol] = [d.gauche - camera.x, d.droite - d.gauche, d.haut - camera.y, d.sol - camera.y];
  // Le fond de la cabine : du plastique, et un plafond ouvert.
  rect(ctx, g, haut, l, sol - haut, '#0E2C3E');
  for (let x = 8; x < l; x += 16) rect(ctx, g + x, haut, 1, sol - haut, '#184458');
  rect(ctx, g, haut, l, 2, '#4C9CA8');
  ctx.save();
  ctx.beginPath();
  ctx.rect(caler(g), caler(haut + 2), l, sol - haut - 2);
  ctx.clip();
  for (const p of d.projectiles) dessinerRestes(ctx, p, temps, camera, horloge, reglages, ECHELLE);
  for (const p of d.projectiles) dessinerProjectile(ctx, p, temps, camera, horloge, reglages, ECHELLE);
  const { milieu, bas } = PAIRE;
  const { cote, dx } = dandiner(fete);
  const toile = image(`paire regulier ${d.contracte ? 0 : cote} ${d.contracte} false 0`, () => dessinerPaire('regulier', { balance: d.contracte ? 0 : cote, serre: d.contracte, tic: 0 }));
  ctx.drawImage(toile, caler(d.x + d.ecart - camera.x - milieu * ECHELLE + dx * 0.5), caler(haut - bas * ECHELLE + d.descente * reglages.fesses.hauteur * ECHELLE), toile.width * ECHELLE, toile.height * ECHELLE);
  if (d.chasse) {
    const chaine = image('chaîne true', () => dessinerChaine(true));
    ctx.drawImage(chaine, caler(g + 2), caler(haut - 14), chaine.width * ECHELLE, chaine.height * ECHELLE);
  }
  if (d.vague !== undefined) {
    const vue = Math.floor(horloge * 12) % 4;
    const vague = image(`vague ${vue}`, () => dessinerVague(vue));
    ctx.drawImage(vague, caler(d.vague - camera.x - 15), caler(sol - 10), vague.width * ECHELLE, vague.height * ECHELLE);
  }
  ctx.restore();
  for (const p of d.projectiles) if (ombreEn(p, temps, reglages)) {
    const { gauche, droite } = etendueDe(p, reglages);
    collerOmbre(ctx, p.x - camera.x, sol - 1, (droite - gauche) * ECHELLE, (temps - p.annonce!) / (p.depart + dureeDeChute(p, reglages) - p.annonce!), false);
  }
}
