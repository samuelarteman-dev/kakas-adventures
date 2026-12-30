// Ce qui n'existe qu'au festival : trous de cabine, projectiles, mouches, nuages, liquide qui monte, DJ ZONZON et Colombin.
// Étape 2 : des formes simples. Tout se lit dans la partie, rien ici ne change le jeu.
import {
  dessinerCacaOlive, dessinerColombin, dessinerEmballage, dessinerJogging, dessinerMouche, dessinerNuageVert, dessinerPQ, dessinerTabouret, dessinerTrou, dessinerZonzon,
  type PoseColombin,
} from '../dessins/objets-festival';
import { halo } from '../dessins/details';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { corpsDeColombin, largeurDe, lireFosseVIP, type Colombin, type Fosse } from '../regles/colombin';
import { tuileEn, TUILES, zoneEn, type NomBoss, type Point, type Zone } from '../regles/monde';
import { placeDeLaMouche } from '../regles/mouches';
import { lireSalle, type Salle } from '../regles/odile';
import { nuagesEn, phaseDeRuee, surfaceEn, type Partie } from '../regles/partie';
import { boiteQuiTombe, etatDe, flaqueDe, marcheDe, resteDeLaMarche } from '../regles/projectiles';
import { allume } from '../regles/trous';
import { LARGEUR_ENCEINTE, type Zonzon } from '../regles/zonzon';
import { clignement, collerCaca } from './animation';
import { coller, image, rect, type Ctx } from './images';

const JAUNE = { fond: '#F2DE2A', clair: '#FFF06A', surface: '#FFFFDC' };
const OR = '#FFE27A';

export const auFestival = (partie: Partie): boolean => partie.trous.length > 0;

/** Chaque boss a sa salle, qu'on y soit déjà ou qu'on l'ait quittée. */
const antreDe = ({ modele }: Partie, boss: NomBoss): Zone => modele.zones.filter((z) => z.role === 'antre')[modele.regles.boss.indexOf(boss)]!;

/** Derrière les murs : la teinte de la montée, les rais de lumière, et le liquide. */
export function dessinerFondFestival(ctx: Ctx, partie: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  teinterLaMontee(ctx, partie, camera);
  const surface = surfaceEn(partie, reglages);
  for (const trou of partie.trous) {
    const x = trou.x - camera.x;
    if (x < -30 || x > VUE_LARGEUR + 30) continue;
    const haut = Math.max(0, trou.haut - camera.y);
    const bas = Math.min(VUE_HAUTEUR, Math.min(trou.sol, surface ?? Infinity) - camera.y);
    if (bas <= haut) continue;
    if (!allume(trou)) {
      ctx.globalAlpha = 0.28;
      rect(ctx, x - 24, haut, 48, bas - haut, '#05020C');
    } else {
      // Trois bandes l'une dans l'autre : le rai est plus vif au milieu.
      ctx.globalAlpha = 0.17;
      for (const l of [48, 36, 20]) rect(ctx, x - l / 2, haut, l, bas - haut, OR);
      ctx.globalAlpha = 0.5;
      rect(ctx, x - 24, bas - 2, 48, 2, '#FFF8DC');
    }
    ctx.globalAlpha = 1;
  }
  if (surface !== undefined) dessinerLiquide(ctx, partie, surface, camera, horloge, false);
  const { zonzon, modele } = partie;
  if (!zonzon) return;
  const salle = lireSalle(modele, antreDe(partie, 'zonzon'));
  dessinerEnceintes(ctx, zonzon, salle, camera);
  // Elle s'en va par la grille d'aération : le plafond la cache.
  if (zonzon.phase === 'partie') dessinerDJ(ctx, zonzon, salle, camera, horloge, reglages);
}

/** Turquoise en haut, jaune en bas : on sait d'un coup d'œil où l'on en est. */
function teinterLaMontee(ctx: Ctx, { monde }: Partie, camera: Point): void {
  for (const z of monde.zones) {
    if (z.role !== 'montee') continue;
    const [x, y, l, h] = [z.col * TUILE - camera.x, z.lig * TUILE - camera.y, z.colonnes * TUILE, z.lignes * TUILE];
    if (x > VUE_LARGEUR || x + l < 0 || y > VUE_HAUTEUR || y + h < 0) continue;
    const pente = ctx.createLinearGradient(0, y + h * 0.25, 0, y + h);
    pente.addColorStop(0, 'rgba(255, 232, 60, 0)');
    pente.addColorStop(1, 'rgba(255, 232, 60, 0.75)');
    ctx.fillStyle = pente;
    ctx.fillRect(x, Math.max(0, y), l, VUE_HAUTEUR);
  }
}

/** Le liquide de la montée. Devant Kaka, une ligne sur trois : on le voit dessous. */
function dessinerLiquide(ctx: Ctx, { monde, kaka }: Partie, surface: number, camera: Point, horloge: number, devant: boolean): void {
  const zone = zoneEn(monde, kaka);
  if (!zone) return;
  const haut = Math.max(0, surface - camera.y);
  if (haut >= VUE_HAUTEUR) return;
  const libre = (col: number, lig: number): boolean => tuileEn(monde, col, lig) !== TUILES.MUR;
  for (let lig = Math.floor(surface / TUILE); lig * TUILE < camera.y + VUE_HAUTEUR; lig++) {
    for (let col = zone.col; col < zone.col + zone.colonnes; col++) {
      if (!libre(col, lig)) continue;
      const debut = col;
      while (col + 1 < zone.col + zone.colonnes && libre(col + 1, lig)) col++;
      const [x, l] = [debut * TUILE - camera.x, (col - debut + 1) * TUILE];
      const y = Math.max(surface, lig * TUILE) - camera.y;
      const h = (lig + 1) * TUILE - camera.y - y;
      if (devant) for (let j = 1; j < h; j += 3) rect(ctx, x, y + j, l, 1, JAUNE.fond);
      else rect(ctx, x, y, l, h, JAUNE.fond);
      if (lig !== Math.floor(surface / TUILE)) continue;
      if (!devant) rect(ctx, x, y, l, 4, JAUNE.clair);
      for (let i = 0; i < l; i += 2) rect(ctx, x + i, y - 1 + (Math.sin((debut * TUILE + i) * 0.28 + horloge * 4) > 0.2 ? 0 : 1), 2, 1, JAUNE.surface);
    }
  }
  if (devant) return;
  for (let i = 0; i < 14; i++) {
    // Des bulles qui montent, chacune à son allure.
    const part = (horloge * (0.16 + (i % 5) * 0.03) + i * 0.37) % 1;
    const y = surface + 120 * (1 - part) - camera.y;
    const x = zone.col * TUILE + 60 + ((i * 53) % 270) - camera.x;
    if (y < VUE_HAUTEUR) rect(ctx, x, y, 2 + (i % 2), 2 + (i % 2), JAUNE.surface);
  }
}

/** Les deux enceintes suspendues : des plateformes, avec leurs câbles. En panne, il n'en reste rien. */
function dessinerEnceintes(ctx: Ctx, { panne }: Zonzon, { gauche, droite, sol, plafond }: Salle, camera: Point): void {
  for (const cote of [-1, 1] as const) {
    const x = (cote < 0 ? gauche + 64 : droite - 64 - LARGEUR_ENCEINTE) - camera.x;
    if (panne === cote || x < -60 || x > VUE_LARGEUR) continue;
    const [haut, y] = [plafond - camera.y, sol - 32 - camera.y];
    for (const dx of [6, LARGEUR_ENCEINTE - 7]) rect(ctx, x + dx, haut, 1, y - haut, '#1FC46C');
    rect(ctx, x + 2, y + 6, LARGEUR_ENCEINTE - 4, 11, '#0C2A1C');
    for (const dx of [8, 28]) rect(ctx, x + dx, y + 8, 12, 7, '#1FC46C'), rect(ctx, x + dx + 3, y + 10, 6, 3, '#0C2A1C');
  }
}

/** Devant les murs, derrière Kaka : les trous eux-mêmes, ce qui est au sol, les boss. */
export function dessinerSolFestival(ctx: Ctx, partie: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  const { temps, projectiles, trous, modele, nuages, zonzon, colombin } = partie;
  for (const trou of trous) {
    const [x, y] = [trou.x - camera.x, trou.haut - camera.y];
    if (x < -30 || x > VUE_LARGEUR + 30 || y < -10 || y > VUE_HAUTEUR) continue;
    const libre = allume(trou);
    coller(ctx, image(`trou ${libre}`, () => dessinerTrou(libre)), x - 26, y - 9);
  }
  for (const o of modele.objets) {
    if (o.type !== 'emballage' || Math.abs(o.x - camera.x - VUE_LARGEUR / 2) > VUE_LARGEUR) continue;
    collerEmballage(ctx, o.x - camera.x, o.y - camera.y, horloge + o.col);
  }
  for (const p of projectiles) {
    const flaque = flaqueDe(p, temps, reglages);
    if (flaque) {
      // La flaque ronge : contour clair.
      const [x, y, l, h] = [flaque.gauche - camera.x, flaque.haut - camera.y, flaque.droite - flaque.gauche, flaque.bas - flaque.haut];
      rect(ctx, x - 1, y - 1, l + 2, h + 1, '#FFFFFF');
      rect(ctx, x, y, l, h, JAUNE.fond);
      rect(ctx, x, y, l, 1, JAUNE.clair);
      for (let i = 0; i < 3; i++) rect(ctx, x + 5 + i * 9 + Math.sin(horloge * 3 + i) * 2, y + 2, 2, 2, JAUNE.surface);
    }
    const marche = marcheDe(p, temps, reglages);
    if (marche || (p.inoffensif && p.sorte === 'caca' && etatDe(p, temps, reglages).phase === 'au sol')) {
      const reste = resteDeLaMarche(p, temps, reglages);
      // Avant de s'affaisser, la marche tremble.
      const tremble = reste < 1.5 ? Math.round(Math.sin(horloge * 40)) : 0;
      coller(ctx, image('caca olive false', () => dessinerCacaOlive(false)), p.x - 18 - camera.x + tremble, p.sol - 25 - camera.y);
    }
  }
  // Les nuages passent derrière Kaka : il ne disparaît jamais dedans.
  for (const n of nuagesEn(partie, reglages)) {
    const [x, y] = [n.x - camera.x, n.y - camera.y];
    if (x < -40 || x > VUE_LARGEUR + 40) continue;
    const { largeur, hauteur } = reglages.nuage;
    // Il s'efface dans sa dernière demi-seconde.
    const fin = nuages.find((v) => v === n)?.fin ?? Infinity;
    ctx.globalAlpha = Math.max(0, Math.min(1, (fin - temps) / 0.5));
    coller(ctx, image(`nuage vert ${largeur} ${hauteur}`, () => dessinerNuageVert(largeur + 8, hauteur + 6)), x - largeur / 2 - 4 + Math.sin(horloge * 1.3 + n.x) * 2, y - hauteur / 2 - 3);
    ctx.globalAlpha = 1;
  }
  if (zonzon && zonzon.phase !== 'partie') dessinerDJ(ctx, zonzon, lireSalle(modele, antreDe(partie, 'zonzon')), camera, horloge, reglages);
  if (colombin) dessinerRoi(ctx, colombin, lireFosseVIP(modele, antreDe(partie, 'colombin')), camera, horloge, reglages);
}

function collerEmballage(ctx: Ctx, x: number, y: number, horloge: number): void {
  const brille = Math.floor(horloge * 2) % 3 === 0;
  coller(ctx, image(`emballage ${brille}`, () => dessinerEmballage(brille)), x - 5, y - 9);
}

/** Devant Kaka : ce qui tombe, ce qui vole, et la surface du liquide. */
export function dessinerCielFestival(ctx: Ctx, partie: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  const { temps, projectiles, mouches, kaka } = partie;
  const surface = surfaceEn(partie, reglages);
  if (surface !== undefined) dessinerLiquide(ctx, partie, surface, camera, horloge, true);

  for (const m of mouches) {
    if (Math.abs(m.x - camera.x - VUE_LARGEUR / 2) > VUE_LARGEUR) continue;
    const { x, y, sens } = placeDeLaMouche(m, temps, reglages);
    const aile = Math.floor(horloge * 14) % 2 ? 2 : 0;
    ctx.globalAlpha = 0.5;
    coller(ctx, image('nuage de mouche', () => dessinerNuageVert(34, 20)), x - camera.x - 17, y - camera.y - 13);
    ctx.globalAlpha = 1;
    coller(ctx, image(`mouche ${aile}`, () => dessinerMouche(aile)), x - camera.x - 10, y - camera.y - 16, sens < 0);
  }

  for (const p of projectiles) {
    const [e, boite] = [etatDe(p, temps, reglages), boiteQuiTombe(p, temps, reglages)];
    if (!boite || Math.abs(p.x - camera.x - VUE_LARGEUR / 2) > VUE_LARGEUR) continue;
    const [x, y] = [e.x - camera.x, e.y - camera.y];
    switch (p.sorte) {
      case 'pipi': {
        const [haut, l] = [boite.haut - camera.y, reglages.pipi.largeur];
        rect(ctx, x - l / 2 - 1, haut, l + 2, y - haut, '#FFFFFF');
        rect(ctx, x - l / 2, haut, l, y - haut, JAUNE.fond);
        rect(ctx, x - l / 2 + 2, haut, 4, y - haut, JAUNE.clair);
        for (let i = 0; i < 6; i++) {
          const by = haut + ((i * 23 + horloge * 260) % Math.max(1, y - haut));
          rect(ctx, x - 4 + ((i * 5) % 9), by, 2, 3, JAUNE.surface);
        }
        break;
      }
      case 'caca':
        coller(ctx, image('caca olive true', () => dessinerCacaOlive(true)), x - 14, y - 26);
        break;
      case 'pq': {
        const onde = Math.round(Math.sin(((temps - p.depart) / reglages.pq.balancement) * Math.PI * 2) * 2) / 2;
        coller(ctx, image(`feuille de PQ ${onde}`, () => dessinerPQ(onde)), x - 9, y - 10);
        break;
      }
      case 'emballage':
        collerEmballage(ctx, x, y, horloge * 2);
    }
  }

  // La foule arrive : le rouge monte, et il reste. Rien ne clignote.
  const ruee = phaseDeRuee(partie, reglages);
  if (ruee !== 'aucune' && zoneEn(partie.monde, kaka)?.role === 'course') voile(ctx, '#E8384A', ruee === 'ruée' ? 0.1 : 0.05);
  if (partie.planer > 0) voile(ctx, '#4CE070', 0.08 * Math.min(1, partie.planer));
}

const voile = (ctx: Ctx, couleur: string, force: number): void => {
  ctx.globalAlpha = force;
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, couleur);
  ctx.globalAlpha = 1;
};

/** Autour de Kaka : le halo vert quand il plane, qui rétrécit avec le temps qui reste, et les étincelles quand il glisse. */
export function dessinerEtatDeKaka(ctx: Ctx, { kaka, planer, glisse }: Partie, camera: Point, horloge: number, reglages: Reglages): void {
  const [x, y] = [kaka.x - camera.x, kaka.y - camera.y];
  if (planer > 0) {
    const r = 16 + Math.round((planer / reglages.nuage.planer) * 12);
    for (let i = 0; i < 3; i++) coller(ctx, image(`halo vert ${r}`, () => halo(r, '#6FFF8C')), x - r, y - 10 - r);
  }
  if (glisse > 0) for (let i = 0; i < 5; i++) rect(ctx, x - 14 + ((i * 11 + horloge * 60) % 28), y - 1 - (i % 2) * 2, 4, 1, i % 2 ? '#FFFFFF' : '#C9B4FF');
}

/** Le PQ collé à Kaka : deux tours de papier, et un bout qui flotte. */
export function dessinerPQColle(ctx: Ctx, x: number, y: number, horloge: number): void {
  const bout = Math.round(Math.sin(horloge * 9) * 2);
  for (const [dy, l] of [[-14, 18], [-7, 24]] as const) {
    rect(ctx, x - l / 2, y + dy, l, 5, '#FFFFFF');
    rect(ctx, x - l / 2, y + dy + 4, l, 1, '#B8C4D6');
  }
  rect(ctx, x + 10, y - 12 + bout, 9, 4, '#FFFFFF');
}

function dessinerDJ(ctx: Ctx, z: Zonzon, salle: Salle, camera: Point, horloge: number, reglages: Reglages): void {
  if (z.phase === 'absente') return;
  // Couchée, ses 28 px tiennent pile entre son dos et le sol.
  const couchee = z.dos < reglages.zonzon.hauteur;
  const vise = z.phase === 'previent' || z.phase === 'pique' || z.phase === 'rase' || z.phase === 'freine';
  const regard = z.phase === 'pleure' || z.phase === 'partie' ? 'pleure' : vise ? 'vise' : 'tourne';
  const blesse = z.phase === 'pique' || z.phase === 'rase';
  const vue = regard === 'vise' ? Math.floor(horloge * 14) % 2 : Math.floor(horloge * 8) % 8;
  const [x, y] = [z.x - camera.x, salle.sol - z.dos - camera.y];
  if (x < -60 || x > VUE_LARGEUR + 60 || y < -80) return;
  ctx.globalAlpha = 0.45;
  coller(ctx, image('nuage de DJ', () => dessinerNuageVert(104, 52)), x - 52, y - 2 + Math.sin(horloge * 2) * 2);
  // Invincible : un peu transparente, sans clignoter.
  ctx.globalAlpha = z.phase === 'touchee' ? 0.6 : 1;
  coller(ctx, image(`ZONZON ${couchee} ${z.diodes} ${regard} ${vue} ${blesse}`, () => dessinerZonzon(couchee, z.diodes, regard, vue, blesse)), x - 38, y - 3, z.sens < 0);
  ctx.globalAlpha = 1;
}

function dessinerRoi(ctx: Ctx, c: Colombin, fosse: Fosse, camera: Point, horloge: number, reglages: Reglages): void {
  const { sol, mare, droite } = fosse;
  const place = (x: number, y: number): readonly [number, number] => [x - camera.x, y - camera.y];
  if (droite < camera.x - 40 || fosse.gauche > camera.x + VUE_LARGEUR) return;

  const tabouret = droite - 22;
  const [tx, ty] = place(tabouret, sol);
  coller(ctx, image('tabouret', dessinerTabouret), tx - 10, ty - 22);
  const yeux = clignement(horloge, 1.2) ? 'fermes' : 'ouverts';
  if (c.phase === 'pousse' || c.phase === 'accroche') {
    // Elle descend du tabouret, et elle règle ça elle-même.
    const { accroche, pousse } = reglages.colombin;
    const part = c.phase === 'pousse' ? 1 : Math.min(1, Math.max(0, 1 - c.reste / accroche));
    const elan = c.phase === 'pousse' ? Math.sin(Math.min(1, 1 - c.reste / pousse) * Math.PI) * 10 : 0;
    const [kx, ky] = place(tabouret + (mare.droite + 14 - tabouret) * part - elan, sol);
    collerCaca(ctx, { categorie: 'gros', noeud: true, yeux }, kx, ky - 1 - (part < 0.25 ? 20 * (1 - part * 4) : 0), true);
  } else if (c.phase !== 'coule') collerCaca(ctx, { categorie: 'gros', noeud: true, yeux }, tx, ty - 21, true);

  if (c.phase === 'coule') {
    const [jx, jy] = place(Math.min(mare.droite - 13, Math.max(mare.gauche + 13, c.x)), sol);
    coller(ctx, image('jogging', dessinerJogging), jx - 13, jy - 5 + Math.sin(horloge * 2) * 1.5);
    return;
  }
  const colle = (l: number, h: number, pose: PoseColombin, blesse: boolean, x: number, y: number): void =>
    coller(ctx, image(`Colombin ${l} ${h} ${pose} ${blesse}`, () => dessinerColombin(l, h, pose, blesse)), x - 2, y - h - 2, c.sens < 0);

  const l = largeurDe(c, reglages);
  const h = reglages.colombin.hauteur[Math.min(2, c.bains) as 0 | 1 | 2];
  if (c.phase === 'bain' || c.phase === 'ressort') {
    const enfonce = c.phase === 'bain' ? 14 + Math.sin(horloge * 16) * 3 : 14 * Math.min(1, c.reste / reglages.colombin.ressort);
    const [x, y] = place(c.x, sol + enfonce);
    colle(l, h, c.phase === 'bain' ? 'bras levés' : 'debout', false, x - l / 2, y);
    return;
  }
  if (c.phase === 'accroche' || c.phase === 'pousse') {
    // Minuscule. Il coule à mesure que Kakette pousse.
    const [x, y] = place(c.x, sol + 8 + (c.phase === 'pousse' ? 14 * (1 - c.reste / reglages.colombin.pousse) : Math.sin(horloge * 12)));
    colle(24, 20, 'bras levés', false, x - 12, y);
    return;
  }
  const corps = corpsDeColombin(c, fosse, reglages);
  if (!corps) {
    // Il attend, derrière la porte qui n'est pas encore fermée.
    const [x, y] = place(c.x, sol);
    colle(l, h, 'debout', false, x - l / 2, y);
    return;
  }
  const [x, y] = place(corps.gauche, corps.bas);
  const allonge = c.phase === 'abat' || c.phase === 'penche';
  const marche = c.phase === 'marche' ? Math.round(Math.abs(Math.sin(c.x * 0.16)) * 2) : 0;
  const blesse = c.phase === 'marche' || c.phase === 'abat';
  colle(corps.droite - corps.gauche, corps.bas - corps.haut, allonge ? 'allongé' : c.phase === 'leve' ? 'bras levés' : 'debout', blesse, x, y - marche);
}

/** Kakette, à la porte. Elle y va à pied dès que Colombin a coulé. `depuis` : le temps écoulé depuis. */
export function placeDeKakette(partie: Partie, porte: Point, depuis: number): Point | undefined {
  const { colombin, modele, kaka } = partie;
  if (colombin?.phase !== 'coule') return undefined;
  const { mare, droite } = lireFosseVIP(modele, antreDe(partie, 'colombin'));
  // Déjà passé la sortie : elle l'attend dehors.
  if (kaka.x > droite) return porte;
  return { x: Math.min(porte.x, mare.droite + 14 + depuis * 130), y: porte.y };
}

/** Une petite benne à ordures : elle remonte la rangée, et ses phares s'allument quand elle approche. 15 × 10. */
export function dessinerBenne(ctx: Ctx, x: number, y: number, horloge: number, reste: number): void {
  const cahot = Math.floor(horloge * 6) % 2 ? 0 : 1;
  rect(ctx, x, y + 1 - cahot + 1, 9, 6, '#3FAE5A');
  rect(ctx, x, y + 2 - cahot, 9, 1, '#A8F0B4');
  rect(ctx, x + 3, y + 3 - cahot, 1, 4, '#1E6A34');
  rect(ctx, x + 6, y + 3 - cahot, 1, 4, '#1E6A34');
  rect(ctx, x + 10, y + 3 - cahot, 4, 5, '#F0B020');
  rect(ctx, x + 11, y + 4 - cahot, 3, 2, '#BDE8FF');
  rect(ctx, x + 1, y + 8, 3, 3, '#0A0810');
  rect(ctx, x + 10, y + 8, 3, 3, '#0A0810');
  if (reste < 0.5) rect(ctx, x + 14, y + 6 - cahot, 1 + Math.round((0.5 - reste) * 4), 2, '#FFF3A8');
}
