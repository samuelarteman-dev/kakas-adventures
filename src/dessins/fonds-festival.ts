// Les fonds du festival : le ciel de nuit, ce qui dépasse derrière les parois, et les parois elles-mêmes, en plastique translucide.
// Règle : le fond reste plus sombre et moins vif que l'action. Ce qui bouge est dans affichage/vie-festival.ts.
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type NomDecor, type Zone } from '../regles/monde';
import { Calque, couleur, degrade, eteindre, hasard } from './calque';
import { AFFICHE, dessinerAffiche, dessinerPanneau, ecrireAuMur, estUnePhrase, nomsDeLAffiche, pencher, PANNEAUX, POSES, poserGraffitis, type Ecrit, type Rectangle, smileyCaca, type Encres, type Graffiti } from './graffitis';
import { ecrire, largeurTexte } from './police';

export type DecorFestival = Extract<NomDecor, 'cuvette' | 'rangee' | 'paroi' | 'sousLeToit' | 'ruee' | 'carreVip' | 'porte'>;

export interface Teintes {
  ciel: readonly string[];
  /** Ce qui dépasse derrière la paroi : sombre, puis bord éclairé. */
  loin: readonly [string, string];
  /** La lumière derrière la paroi : une couleur par mesure. */
  lumieres: readonly [string, string, string, string];
  /** La foule en ombre chinoise, et ses petites lumières. */
  ombre: string;
  lueur: string;
  /** Les joints de la paroi, et son bord éclairé. */
  joint: string;
  bord: string;
  encres: Encres;
}

export const TEINTES: Record<DecorFestival, Teintes> = {
  cuvette: {
    ciel: ['#0B0A2A', '#151240', '#251B58', '#3A2668'], loin: ['#141036', '#4A3A88'], lumieres: ['#1B6068', '#6C3566', '#1F5878', '#55377A'],
    ombre: '#0D1734', lueur: '#8FE6E0', joint: '#0F2A3C', bord: '#7FC4C8', encres: { clairs: ['#BFEDE8', '#F2B4D4', '#D8D0F8'], creux: '#0D1C34', opacite: 0.5 },
  },
  rangee: {
    ciel: ['#070B22', '#0E1534', '#182248', '#243058'], loin: ['#0C1430', '#38508C'], lumieres: ['#22505E', '#3D3872', '#2A5C58', '#523866'],
    ombre: '#0A1230', lueur: '#FFD98A', joint: '#101E3A', bord: '#7CA8C8', encres: { clairs: ['#C8D8FF', '#A8E8DC', '#F0D8A8'], creux: '#0A1430', opacite: 0.48 },
  },
  // La montée répète son fond de haut en bas : la dernière bande rejoint la première.
  paroi: {
    ciel: ['#0A0E26', '#10163A', '#161C4A', '#10163A', '#0A0E26'], loin: ['#0A0F28', '#2C3C78'], lumieres: ['#1C6A7C', '#4A3E92', '#1E7468', '#6A3A84'],
    ombre: '#080C20', lueur: '#6FE6F0', joint: '#070A1A', bord: '#4E6494', encres: { clairs: ['#B8D4F0', '#A8F0E0', '#E0C0F0'], creux: '#0A1024', opacite: 0.5 },
  },
  sousLeToit: {
    ciel: ['#030806', '#06120D', '#0A1F16'], loin: ['#04100B', '#17573A'], lumieres: ['#0F4A30', '#0B3A40', '#1A4A26', '#0E3440'],
    ombre: '#020A06', lueur: '#5AF0A0', joint: '#020604', bord: '#1F9A5C', encres: { clairs: ['#7CD0A0'], creux: '#04120C', opacite: 0.4 },
  },
  ruee: {
    ciel: ['#0A0A28', '#14123C', '#211A52', '#33205E'], loin: ['#100E30', '#4A3E8C'], lumieres: ['#24307A', '#5A2466', '#1E4484', '#4A2A80'],
    ombre: '#0A0A26', lueur: '#FF9AB0', joint: '#0E1036', bord: '#7C80D0', encres: { clairs: ['#C0C8FF', '#F0B0D0', '#A8E0F0'], creux: '#0C0C2C', opacite: 0.48 },
  },
  carreVip: {
    ciel: ['#140622', '#220C38', '#32134E'], loin: ['#180828', '#6A3A8C'], lumieres: ['#3E1A5A', '#4E1C4C', '#33205E', '#4A2444'],
    ombre: '#12061E', lueur: '#FFE08A', joint: '#160624', bord: '#A878C8', encres: { clairs: ['#E8C8F8'], creux: '#160824', opacite: 0.35 },
  },
  porte: {
    ciel: ['#8FB8D8', '#C4CFE0', '#F2D8C8', '#FFDDA8', '#FFE8B8'], loin: ['#7C8CB0', '#E8D0C0'], lumieres: ['#FFE0B0', '#FFE4C0', '#FFDCB4', '#FFE8C8'],
    ombre: '#8890B0', lueur: '#FFF6DC', joint: '#9A8AA8', bord: '#FFF6E2', encres: { clairs: ['#A89AB8'], creux: '#8878A0', opacite: 0.4 },
  },
};

export const estFestival = (decor: NomDecor): decor is DecorFestival => decor in TEINTES;

/** Là où la paroi commence, sous l'ouverture du ciel. En px depuis le haut de la zone. */
export const HAUT_DE_PAROI = 50;
/** Le sol des zones ordinaires, en px. */
export const SOL = 10 * TUILE;

/** Une tente vue de loin, 2 px de bord éclairé d'un côté. */
export function tente(c: Calque, x: number, sol: number, l: number, h: number, teinte: string, clair: string): void {
  c.forme([[x - l / 2, sol], [x, sol - h], [x + l / 2, sol]], teinte).trait(x, sol - h, x + l / 2, sol, clair).trait(x, sol - h, x - l * 0.12, sol, clair);
}

/** La grande roue, sans ses nacelles : elles tournent à part. */
export const ROUE = { x: 118, y: 62, r: 44, nacelles: 10 } as const;
function grandeRoue(c: Calque, [corps, clair]: readonly [string, string]): void {
  const { x, y, r, nacelles } = ROUE;
  for (let a = 0; a < 6.283; a += 0.012) for (const d of [r, r - 5]) c.point(x + Math.cos(a) * d, y + Math.sin(a) * d, d === r ? clair : corps);
  for (let i = 0; i < nacelles; i++) c.trait(x, y, x + Math.cos((i / nacelles) * 6.283) * r, y + Math.sin((i / nacelles) * 6.283) * r, corps);
  c.trait(x, y, x - 24, y + 100, corps, 3).trait(x, y, x + 24, y + 100, corps, 3).ovale(x, y, 4, 4, clair);
}

/** Une tour de scène en treillis. */
export function treillis(c: Calque, x: number, haut: number, bas: number, l: number, corps: string, clair: string): void {
  c.rect(x, haut, 2, bas - haut, corps).rect(x + l - 2, haut, 2, bas - haut, corps).rect(x, haut, 1, bas - haut, clair);
  for (let y = haut; y < bas; y += l) c.trait(x, y, x + l - 1, Math.min(bas, y + l), corps).trait(x + l - 1, y, x, Math.min(bas, y + l), corps);
}
function poutre(c: Calque, x1: number, x2: number, y: number, h: number, corps: string, clair: string): void {
  c.rect(x1, y, x2 - x1, 2, corps).rect(x1, y + h - 2, x2 - x1, 2, corps).rect(x1, y, x2 - x1, 1, clair);
  for (let x = x1; x < x2; x += h) c.trait(x, y, x + h, y + h - 1, corps).trait(x + h, y, x, y + h - 1, corps);
}

/** Entre deux zones : un montant de scène, avec son projecteur. 28 × 160. */
export function dessinerMontant(decor: DecorFestival): Calque {
  const { joint, bord, lueur } = TEINTES[decor];
  const c = new Calque(28, 160);
  treillis(c, 2, 0, 160, 24, joint, bord);
  treillis(c, 3, 0, 160, 22, joint, bord);
  for (const y of [34, 96]) c.rect(0, y, 28, 9, joint).rect(1, y + 1, 26, 1, bord).rect(3, y + 4, 2, 2, bord).rect(23, y + 4, 2, 2, bord);
  return c.rect(8, 44, 12, 9, joint).rect(9, 45, 10, 1, bord).rect(9, 53, 10, 3, lueur).rect(0, 154, 28, 6, joint).rect(0, 154, 28, 1, bord);
}

/** Une guirlande qui pend entre deux points. Rend la place des ampoules ou des fanions. */
export function guirlande(c: Calque, x1: number, x2: number, y: number, creux: number, fil: string, pas: number): (readonly [number, number])[] {
  const points: (readonly [number, number])[] = [];
  for (let x = x1; x <= x2; x++) {
    const p = (x - x1) / (x2 - x1);
    const yy = y + creux * 4 * p * (1 - p);
    c.point(x, yy, fil);
    if ((x - x1) % pas === Math.floor(pas / 2)) points.push([x, Math.round(yy)]);
  }
  return points;
}

/** Les trois plans qui défilent derrière la paroi : le ciel, ce qui dépasse, et ce qui pend dans l'ouverture. */
export function peindreFestival(decor: DecorFestival, [loin, milieu, pres]: readonly [Calque, Calque, Calque]): void {
  const { ciel, loin: teintes, joint, bord } = TEINTES[decor];
  const [corps, clair] = teintes;
  degrade(loin, ciel, 0, decor === 'paroi' ? loin.h : decor === 'porte' ? 170 : 130);
  if (decor !== 'paroi') loin.rect(0, decor === 'porte' ? 170 : 130, loin.l, loin.h, ciel.at(-1)!);
  if (decor !== 'porte' && decor !== 'sousLeToit' && decor !== 'carreVip') {
    for (let i = 0; i < 130; i++) loin.point(hasard(i, 1, 55) * 512, hasard(i, 2, 55) * (decor === 'paroi' ? 256 : 110), hasard(i, 3, 55) > 0.7 ? '#E8E4FF' : '#7A78B8');
  }
  switch (decor) {
    case 'cuvette': {
      grandeRoue(milieu, teintes);
      // Deux tours de lumière, et l'arche d'entrée.
      treillis(milieu, 250, 18, 170, 12, corps, clair);
      treillis(milieu, 404, 18, 170, 12, corps, clair);
      poutre(milieu, 250, 416, 18, 12, corps, clair);
      milieu.rect(276, 30, 114, 18, corps).rect(276, 30, 114, 1, clair);
      ecrire(milieu, 'BIENVENUE', 333 - largeurTexte('BIENVENUE') / 2, 36, clair);
      milieu.coller(smileyCaca(16, clair, corps), 246, 0).coller(smileyCaca(16, clair, corps), 402, 0);
      for (const x of [40, 200, 470]) tente(milieu, x, 90, 70, 58, corps, clair);
      for (const [x1, x2] of [[0, 170], [170, 342], [342, 512]] as const) {
        guirlande(pres, x1, x2, 10, 6, '#2A2458', 14).forEach(([x, y], i) => pres.forme([[x - 4, y], [x + 4, y], [x, y + 8]], ['#A84C82', '#2C8C94', '#8A78C0'][i % 3]!));
      }
      break;
    }
    case 'rangee': {
      // Le camping : des tentes de toutes les tailles, des arbres, et un drapeau planté de travers.
      for (let i = 0; i < 9; i++) tente(milieu, 20 + i * 58, 104, 64 + hasard(i, 8) * 40, 52 + hasard(i, 9) * 18, corps, clair);
      for (const x of [96, 330]) milieu.rect(x - 2, 30, 5, 100, corps).ovale(x, 26, 24, 17, corps).ovale(x - 14, 36, 16, 12, corps).ovale(x + 15, 35, 17, 13, corps);
      milieu.trait(236, 100, 244, 12, corps, 2).forme([[244, 12], [272, 16], [262, 24], [272, 32], [243, 30]], corps).coller(smileyCaca(12, clair, corps), 247, 15);
      for (const [x1, x2] of [[0, 128], [128, 300], [300, 512]] as const) guirlande(pres, x1, x2, 12, 7, '#1C2448', 16).forEach(([x, y]) => pres.rect(x, y + 1, 1, 2, '#1C2448').rect(x - 1, y + 3, 3, 4, '#B08A50').point(x, y + 4, '#FFE8B0'));
      break;
    }
    case 'ruee':
      // La grande scène, tout près : poutres, projecteurs, murs de son.
      treillis(milieu, 30, 0, 200, 16, corps, clair);
      treillis(milieu, 286, 0, 200, 16, corps, clair);
      poutre(milieu, 30, 302, 14, 16, corps, clair);
      for (let i = 0; i < 7; i++) milieu.rect(56 + i * 34, 30, 10, 8, corps).rect(58 + i * 34, 38, 6, 2, clair);
      for (const x of [330, 440]) for (let y = 6; y < 180; y += 26) milieu.rect(x, y, 44, 25, corps).rect(x, y, 44, 1, clair).ovale(x + 13, y + 13, 8, 8, joint).ovale(x + 31, y + 13, 8, 8, joint);
      for (let x = 0; x < 512; x += 128) pres.rect(x, 0, 128, 3, '#1A1644').rect(x + 60, 3, 8, 5, '#1A1644').rect(x + 61, 8, 6, 2, '#8A5CA0');
      break;
    case 'paroi':
      for (const x of [18, 200, 420]) treillis(milieu, x, 0, 256, 16, corps, clair);
      pres.rect(120, 0, 2, 256, '#141A3C').rect(388, 0, 2, 256, '#141A3C');
      break;
    case 'sousLeToit':
      for (let y = 0; y < 256; y += 8) milieu.rect(0, y, 512, 1, corps);
      for (let x = 32; x < 512; x += 64) pres.rect(x, 0, 2, 26, '#0A2416').rect(x - 5, 26, 12, 8, '#0A2416').rect(x - 3, 34, 8, 2, '#2FA868');
      break;
    case 'carreVip':
      // De lourds rideaux.
      for (let x = 0; x < 512; x++) {
        const pli = Math.sin(x * 0.2) + Math.sin(x * 0.071) * 0.6;
        milieu.rect(x, 32, 1, 160, pli > 0.7 ? '#4A2068' : pli > -0.2 ? '#341450' : '#240A3A');
      }
      for (let x = 0; x < 512; x += 64) for (let i = 0; i < 64; i++) pres.rect(x + i, 32, 1, 6 + Math.round(Math.sin((i / 64) * Math.PI) * 9), i % 6 < 3 ? '#6A4A1C' : '#8A6428');
      break;
    case 'porte': {
      // Le petit matin : des collines, le campement qui dort, et la scène éteinte au loin.
      for (let x = 0; x < 512; x++) {
        milieu.rect(x, 116 + Math.sin(x * 0.0245) * 9 + Math.sin(x * 0.061) * 3, 1, 140, '#A8B0B8');
        milieu.rect(x, 134 + Math.sin(x * 0.0368 + 2) * 6, 1, 122, '#8FA88C');
      }
      for (let i = 0; i < 16; i++) tente(milieu, 16 + i * 32, 142 + (i % 3) * 5, 22, 13, ['#C88A9A', '#7CA8B4', '#D8B07C'][i % 3]!, '#FFF0DC');
      treillis(milieu, 210, 84, 128, 8, corps, clair);
      treillis(milieu, 270, 84, 128, 8, corps, clair);
      poutre(milieu, 210, 278, 84, 8, corps, clair);
      for (const [x1, x2] of [[0, 256], [256, 512]] as const) guirlande(pres, x1, x2, 40, 16, '#A89AB0', 24).forEach(([x, y], i) => i % 3 && pres.forme([[x - 4, y], [x + 4, y], [x, y + 8]], i % 2 ? '#E0A0B0' : '#90B8C0'));
      break;
    }
  }
  if (decor === 'sousLeToit') loin.rect(0, 32, 512, 1, bord);
}

/** Une paroi peinte : à la vitesse de Kaka, juste derrière lui. */
export interface Paroi {
  calque: Calque;
  graffitis: readonly Graffiti[];
  /** Les affiches de concert, et les noms qu'on y lit sous DJ ZONZON. */
  affiches?: readonly { x: number; y: number; noms: readonly string[] }[];
}

/** Une enceinte du mur du son : sa boîte, et ses membranes. */
export interface Enceinte { x: number; y: number; l: number; h: number; membranes: readonly (readonly [number, number, number])[] }

/** Le mur du son, empilé jusqu'en haut : chaque rangée a ses caisses. En px de la zone. */
export function empilerEnceintes(zone: Zone): Enceinte[] {
  const pile: Enceinte[] = [];
  const RANGEES = [[96, 96, 96], [144, 144], [72, 144, 72], [48, 96, 96, 48], [72, 72, 72, 72]] as const;
  const bas = (zone.lignes - 4) * TUILE;
  for (let y = bas, n = 0; y > 150; n++) {
    const h = [72, 88, 64, 80][n % 4]!;
    y -= h;
    let x = 3 * TUILE;
    for (const l of RANGEES[n % RANGEES.length]!) {
      const r = Math.min(l * 0.5, h) * 0.5 - 8;
      // Une grande caisse a deux membranes, une petite en a une grosse et un aigu.
      const membranes = l >= 144 ? [[x + l * 0.27, y + h / 2, r] as const, [x + l * 0.73, y + h / 2, r] as const] : l >= 96 ? [[x + l / 2, y + h / 2, Math.min(h, l) * 0.5 - 9] as const] : [[x + l / 2, y + h * 0.6, Math.min(l * 0.5 - 7, h * 0.32)] as const, [x + l / 2, y + 12, 5] as const];
      pile.push({ x, y, l, h, membranes });
      x += l;
    }
  }
  return pile;
}

function peindreMurDuSon(c: Calque, zone: Zone): void {
  for (const { x, y, l, h, membranes } of empilerEnceintes(zone)) {
    const ton = hasard(x, y, 21);
    c.rect(x, y, l, h, '#070A1A').rect(x + 1, y + 1, l - 2, h - 2, ton > 0.5 ? '#141B3A' : '#171638').rect(x + 1, y + 1, l - 2, 1, '#34427A').rect(x + 1, y + 1, 1, h - 2, '#2A3464');
    // La grille : une trame de points.
    for (let j = y + 5; j < y + h - 4; j += 3) for (let i = x + 5 + (j % 2); i < x + l - 4; i += 3) c.point(i, j, '#0D1230');
    for (const [cx, cy] of [[x + 4, y + 4], [x + l - 6, y + 4], [x + 4, y + h - 6], [x + l - 6, y + h - 6]] as const) c.rect(cx, cy, 2, 2, '#4E5E94');
    for (const [mx, my, r] of membranes) c.ovale(mx, my, r + 3, r + 3, '#060818').ovale(mx, my, r + 2, r + 2, '#26305E').ovale(mx, my, r + 1, r + 1, '#060818');
    // Une poignée, et une diode.
    if (l > 60) c.rect(x + l / 2 - 8, y + h - 9, 16, 4, '#060818').rect(x + l / 2 - 7, y + h - 8, 14, 1, '#34427A');
  }
}

/** Les phrases déjà écrites dans chaque zone, en px du monde. */
const ecrits = new WeakMap<Zone, readonly Ecrit[]>();
/** Les phrases des zones d'avant, dans le repère de celle-ci : une blague ne revient pas de l'autre côté d'une porte. */
function phrasesDAvant(monde: Monde, zone: Zone): Ecrit[] {
  return monde.zones.slice(0, monde.zones.indexOf(zone)).flatMap((z) => {
    if (!ecrits.has(z)) peindreParoi(monde, z);
    return (ecrits.get(z) ?? []).map((e) => ({ ...e, x: e.x - zone.col * TUILE, y: e.y - zone.lig * TUILE }));
  });
}

/** Ce qu'on voit dans chaque zone, posé sur la paroi : panneaux, affiches et objets du lieu. */
export function peindreParoi(monde: Monde, zone: Zone): Paroi | undefined {
  const paroi = peindre(monde, zone);
  ecrits.set(zone, (paroi?.graffitis ?? []).filter(estUnePhrase).map(({ x, y, quoi, dessin: { l, h } }) => ({ x: x + zone.col * TUILE, y: y + zone.lig * TUILE, l, h, quoi })));
  return paroi;
}
function peindre(monde: Monde, zone: Zone): Paroi | undefined {
  const decor = zone.decor as DecorFestival;
  const { joint, bord, encres } = TEINTES[decor];
  const [l, h] = [zone.colonnes * TUILE, zone.lignes * TUILE];
  const c = new Calque(l, h);
  const libre = (x: number, y: number): boolean => tuileEn(monde, zone.col + Math.floor(x / TUILE), zone.lig + Math.floor(y / TUILE)) === TUILES.VIDE;
  /** Ne garde que ce qui tombe devant du vide. */
  if (decor === 'paroi') {
    peindreMurDuSon(c, zone);
    const ronds = empilerEnceintes(zone).flatMap((e) => e.membranes);
    const graffitis = poserGraffitis(monde, zone, 31, encres, [3 * TUILE + 2, (zone.colonnes - 3) * TUILE - 2], [150, (zone.lignes - 4) * TUILE - 4], [], { avant: phrasesDAvant(monde, zone), ronds, devant: [] });
    for (const g of graffitis) c.coller(g.dessin, g.x, g.y);
    return { calque: c, graffitis };
  }
  if (decor === 'cuvette' || decor === 'rangee' || decor === 'ruee') {
    const PANNEAU = 112;
    // Un plastique un peu fumé, des joints verticaux, et un reflet de travers.
    c.rect(0, HAUT_DE_PAROI, l, SOL - HAUT_DE_PAROI + 48, couleur(joint, 0.14));
    for (let x = 0; x < l; x += PANNEAU) {
      for (let y = HAUT_DE_PAROI + 6; y < SOL + 48; y++) for (let i = 0; i < 9; i++) c.point(x + 26 + i + (SOL - y) * 0.35, y, couleur(bord, i === 0 || i === 8 ? 0.05 : 0.09));
      c.rect(x, HAUT_DE_PAROI, 5, SOL - HAUT_DE_PAROI + 48, joint).rect(x + 1, HAUT_DE_PAROI, 1, SOL - HAUT_DE_PAROI + 48, couleur(bord, 0.6));
      for (const y of [HAUT_DE_PAROI + 12, HAUT_DE_PAROI + 62]) c.rect(x + 2, y, 2, 2, bord);
    }
    // Le rail du haut : au-dessus, c'est le ciel.
    c.rect(0, HAUT_DE_PAROI, l, 6, joint).rect(0, HAUT_DE_PAROI + 1, l, 1, bord).rect(0, HAUT_DE_PAROI + 4, l, 1, couleur(bord, 0.3));
    const bois = { cuvette: ['#3A2450', '#6A4478', '#D8B8DC'], rangee: ['#2A2A50', '#50507C', '#C4CCF0'], ruee: ['#30224C', '#5A3E78', '#D8C0E8'] }[decor] as unknown as readonly [string, string, string];
    const accroches: (Rectangle & { dessin: Calque })[] = [];
    /** Un objet du décor, posé là où rien ne le cache, au plus près de l'endroit voulu. */
    const accrocher = (x: number, y: number, dessin: Calque, graffiti?: true): void => {
      for (let essai = 0; essai < 20; essai++) {
        const ici = { x: Math.round(x + essai * 16), y: Math.round(y), l: dessin.l, h: dessin.h };
        const coins = [[ici.x, y], [ici.x + ici.l, y], [ici.x, y + ici.h], [ici.x + ici.l, y + ici.h], [ici.x + ici.l / 2, y + ici.h / 2]] as const;
        if (ici.x + ici.l > l || !coins.every(([a, b]) => libre(Math.min(l - 1, a), Math.min(SOL - 1, b)))) continue;
        if (accroches.some((r) => ici.x < r.x + r.l && r.x < ici.x + ici.l && ici.y < r.y + r.h && r.y < ici.y + ici.h)) continue;
        accroches.push({ ...ici, dessin, ...(graffiti && { graffiti }) });
        return;
      }
    };
    // L'affiche déchirée d'abord, puis les panneaux et les autocollants. Les graffitis remplissent ce qui reste : trois jours de festival.
    const gabarit = new Calque(AFFICHE.l, 92);
    for (let x = decor === 'cuvette' ? 330 : 220, i = 0; x < l - 80; x += 620, i++) accrocher(x, HAUT_DE_PAROI + 10 + (i % 2) * 8, pencher(gabarit, i % 2 ? 0.06 : -0.05));
    const affiches = accroches.length;
    if (decor === 'cuvette') accrocher(500, HAUT_DE_PAROI + 12, eteindre(dessinerPlan(), joint, 0.58));
    if (decor === 'rangee') for (let x = 420, i = 0; x < l; x += 640, i++) accrocher(x, HAUT_DE_PAROI + 14, eteindre(reveil(), joint, 0.35));
    for (let x = 150, i = zone.numero; x < l - 60; x += 268, i++) accrocher(x, HAUT_DE_PAROI + 12 + (i % 3) * 14, pencher(dessinerPanneau(PANNEAUX[i % PANNEAUX.length]!, [0, 3, 2, 1, 2, 0][i % 6]!, bois), (i % 2 ? 1 : -1) * 0.07));
    for (let x = 60, i = 0; x < l - 30; x += 190, i++) accrocher(x + hasard(i, zone.numero) * 60, HAUT_DE_PAROI + 14 + hasard(i, 77) * 60, eteindre(smileyCaca(18, '#E8C23A', '#5A3A10', '#2A1C10'), joint, 0.4), true);
    // Chaque affiche se pousse un peu, juste assez pour que ses noms se lisent. Panneaux et autocollants, eux, ne bougent pas.
    const autres = accroches.slice(affiches);
    const posees = accroches.slice(0, affiches).flatMap((ici, i) => {
      const pente = i % 2 ? 0.06 : -0.05;
      const place = placerAffiche(monde, zone, ici, pente, RESTES[decor][i]!, autres);
      if (!place) return [];
      const dessin = pencher(eteindre(dessinerAffiche(place.noms, zone.numero + i), joint, 0.4), pente);
      return [{ x: place.x, y: place.y, l: dessin.l, h: dessin.h, dessin, noms: place.noms }];
    });
    const colles = [...posees, ...autres];
    const graffitis = poserGraffitis(monde, zone, zone.numero * 7 + 3, encres, [6, l - 6], [HAUT_DE_PAROI + 8, SOL - 4], accroches, { avant: phrasesDAvant(monde, zone), ronds: [], devant: colles });
    for (const { x, y, dessin } of [...graffitis, ...colles]) c.coller(dessin, x, y);
    return { calque: c, graffitis: [...graffitis, ...autres.filter((a) => a.graffiti).map(({ x, y, dessin }) => ({ x, y, dessin, quoi: 'autocollant' }))], affiches: posees.map(({ x, y, noms }) => ({ x, y, noms })) };
  }
  if (decor === 'sousLeToit') {
    // Les platines, au fond de la scène. La DJ, elle, vole.
    const [x, y] = [l / 2, SOL];
    c.rect(x - 58, y - 34, 116, 34, '#030806').rect(x - 57, y - 33, 114, 32, '#0A1F16').rect(x - 57, y - 33, 114, 1, '#2BE07E').rect(x - 64, y - 38, 128, 5, '#030806').rect(x - 63, y - 37, 126, 2, '#17573A');
    for (const cote of [-1, 1]) c.ovale(x + cote * 34, y - 40, 20, 3.5, '#030806').ovale(x + cote * 34, y - 41, 18, 2.6, '#134A32');
    c.rect(x - 11, y - 43, 22, 5, '#030806').rect(x - 10, y - 42, 20, 3, '#17573A').coller(smileyCaca(20, '#2FA868', '#04120C'), x - 11, y - 28);
    for (const cote of [-1, 1]) {
      const bx = cote < 0 ? 4 : l - 44;
      for (let j = 0; j < 3; j++) c.rect(bx, y - 34 - j * 34, 40, 33, '#030806').rect(bx + 1, y - 33 - j * 34, 38, 31, '#0A1A13').rect(bx + 1, y - 33 - j * 34, 38, 1, '#17573A');
    }
    return { calque: c, graffitis: [] };
  }
  if (decor === 'carreVip') {
    // Un palmier en plastique, avec son étiquette, et des cordons dorés. Le canapé et le néon sont à part.
    palmier(c, 40, SOL);
    palmier(c, l - 120, SOL, 0.8);
    for (let x = 78; x < 250; x += 44) {
      c.rect(x, SOL - 30, 3, 30, '#6A4A1C').rect(x, SOL - 30, 1, 30, '#C8983C').ovale(x + 1, SOL - 32, 3, 3, '#C8983C').rect(x - 3, SOL - 2, 9, 2, '#6A4A1C');
      if (x + 44 < 250) for (let i = 3; i < 44; i++) c.rect(x + i, SOL - 27 + Math.sin(((i - 3) / 41) * Math.PI) * 11, 1, 3, '#7A2444');
    }
    c.coller(pencher(ecrireAuMur('Zone calme', 'autocollant', 1, 200, couleur('#8A6AA0'), couleur('#1C0A2C')), -0.03), 96, 62);
    return { calque: c, graffitis: [] };
  }
  return undefined;
}

/** Ce qui reste de chaque affiche, sous DJ ZONZON, dans l'ordre où on les croise. Les trois têtes de la nuit reviennent plus souvent. */
export const RESTES: Record<'cuvette' | 'rangee' | 'ruee', readonly (readonly string[])[]> = {
  cuvette: [['MASSIVE ÉTRON']],
  rangee: [['DEPECHE MERDE'], ['RAGE AGAINST', 'THE LATRINE'], ['MASSIVE ÉTRON', 'PINK FLUSH'], ['LES CHEMICAL CABINES', 'AC/DCACA']],
  ruee: [['RAGE AGAINST', 'THE LATRINE'], ['PETS SHOP BOYS', 'DAFT PROUT'], ['DEPECHE MERDE', 'RADIOCACA']],
};
/** Au plus près de sa place, là où rien ne passe devant ses noms. S'il n'y a pas la place pour deux lignes, la déchirure en laisse une. */
function placerAffiche(monde: Monde, zone: Zone, { x, y }: Rectangle, pente: number, reste: readonly string[], autres: readonly Rectangle[]): { x: number; y: number; noms: readonly string[] } | undefined {
  const cache = (px: number, py: number): boolean =>
    tuileEn(monde, zone.col + Math.floor(px / TUILE), zone.lig + Math.floor(py / TUILE)) !== TUILES.VIDE ||
    monde.objets.some((o) => POSES.includes(o.type) && Math.abs(o.x - zone.col * TUILE - px) < 8 && Math.abs(o.y - zone.lig * TUILE - 8 - py) < 10);
  const places: [number, number][] = [];
  for (let dy = -10; dy <= 8; dy += 2) for (let dx = -160; dx <= 160; dx += 4) if (y + dy >= HAUT_DE_PAROI + 8) places.push([x + dx, y + dy]);
  places.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
  const marge = pente < 0 ? Math.ceil(-pente * AFFICHE.l) : 0;
  for (const noms of [reste, reste.slice(0, 1)]) for (const [ax, ay] of places) {
    if (ax < 6 || ax + AFFICHE.l > zone.colonnes * TUILE - 6 || autres.some((r) => ax < r.x + r.l && r.x < ax + AFFICHE.l && ay < r.y + r.h && r.y < ay + 92 + marge)) continue;
    const lisible = nomsDeLAffiche(noms).every((n) => {
      for (let i = 0; i <= n.l; i += 3) for (let j = 0; j <= n.h; j += 3) if (cache(ax + n.x + i, ay + marge + pente * (n.x + i) + n.y + j)) return false;
      return true;
    });
    if (lisible) return { x: ax, y: ay, noms };
  }
  return undefined;
}

/** Le plan du site, sous plastique. Presque tout y mène aux toilettes. 74 × 62. */
function dessinerPlan(): Calque {
  const c = new Calque(74, 62).rect(0, 0, 74, 62, '#1C2A40').rect(1, 1, 72, 60, '#C8D8C0').rect(1, 1, 72, 11, '#2C6A70');
  ecrire(c, 'PLAN DU SITE', 37 - largeurTexte('PLAN DU SITE') / 2, 3, '#F4FFF0');
  c.trait(6, 54, 30, 34, '#A89A78', 3).trait(30, 34, 66, 46, '#A89A78', 3).trait(30, 34, 40, 16, '#A89A78', 3);
  tente(c, 14, 32, 14, 9, '#A84C82', '#E8A0C4');
  tente(c, 20, 28, 10, 7, '#2C8C94', '#90D0D0');
  c.rect(50, 18, 18, 11, '#3A3468').rect(52, 20, 14, 5, '#FFD23A').rect(58, 40, 8, 11, '#3E7AC0').rect(60, 42, 4, 7, '#A8D0F0');
  // « Vous êtes ici » : au fond du trou.
  return c.ovale(62, 45, 6, 8, '#C82A3A').ovale(62, 45, 4, 6, '#C8D8C0').rect(59, 41, 6, 9, '#3E7AC0').coller(smileyCaca(8, '#E8C23A', '#5A3A10'), 6, 46);
}

/** Un réveil. Il est midi, et personne n'est debout. 30 × 34. */
function reveil(): Calque {
  const c = new Calque(30, 34);
  for (const cote of [-1, 1]) c.ovale(15 + cote * 8, 6, 5, 4, '#C8983C').trait(15 + cote * 9, 28, 15 + cote * 12, 32, '#8A6428', 2);
  c.ovale(15, 18, 13, 13, '#6A2A50').ovale(15, 18, 10, 10, '#E8E4F4').rect(14, 9, 2, 10, '#2A1C40').rect(15, 10, 2, 9, '#A84C82');
  for (const [x, y] of [[15, 9], [24, 18], [15, 27], [6, 18]] as const) c.point(x, y, '#2A1C40');
  return c;
}

function palmier(c: Calque, x: number, sol: number, taille = 1): void {
  const haut = sol - 92 * taille;
  for (let y = haut; y < sol - 10; y++) c.rect(x - 3 + Math.sin(y * 0.02) * 2, y, 6, 1, (y - haut) % 8 < 2 ? '#3A2A34' : '#5A4450');
  for (const [dx, dy] of [[-34, 6], [-28, -12], [-10, -22], [12, -21], [30, -9], [33, 10]] as const) {
    for (let i = 0; i <= 20; i++) {
      const p = i / 20;
      const [fx, fy] = [x + dx * taille * p, haut + dy * taille * p + 14 * taille * p * p];
      c.trait(fx, fy, fx - dx * 0.06, fy + 7 * taille * Math.sin(p * Math.PI), i % 2 ? '#1F5A48' : '#2E7A5C');
    }
  }
  c.rect(x - 10, sol - 14, 20, 14, '#6A4A1C').rect(x - 10, sol - 14, 20, 2, '#C8983C').rect(x + 6, sol - 40, 9, 6, '#E8E4F4').rect(x + 8, sol - 38, 5, 1, '#6A5A80');
}
