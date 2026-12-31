// Ce que gagnent les fins des niveaux 1 et 2 : des reflets, un premier plan, et des témoins. La mise en scène, elle, ne bouge pas.
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { Calque, eteindre, hasard } from '../dessins/calque';
import { dessinerPersonne, GENS, type Personne } from '../dessins/gens';
import { dessinerRatDebout, RAT_DEBOUT, type Humeur, type Regard, type Tenue } from '../dessins/rats';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';

export type { Humeur } from '../dessins/rats';

// Les reflets.

const BANDE = 80;
let miroir: HTMLCanvasElement | undefined;
interface Miroir { gauche?: number; droite?: number; bas?: number; ecrase?: number; ondule?: number }
/**
 * Retourne dans l'eau, ou sur un sol ciré, ce qui est déjà peint au-dessus de `ligne`.
 * `ecrase` : combien de pixels du monde tiennent dans un pixel de reflet. `ondule` : l'amplitude des rides, 0 pour un sol.
 */
export function reflets(ctx: Ctx, ligne: number, t: number, force: number, { gauche = 0, droite = VUE_LARGEUR, bas = VUE_HAUTEUR, ecrase = 1.7, ondule = 1 }: Miroir = {}): void {
  const h = Math.min(BANDE, bas - ligne);
  miroir ??= Object.assign(document.createElement('canvas'), { width: VUE_LARGEUR, height: BANDE });
  const m = miroir.getContext('2d')!;
  // Une scène peut être décalée tout entière : on lit la toile là où elle a vraiment peint.
  const { a, e, f } = ctx.getTransform();
  m.imageSmoothingEnabled = false;
  m.clearRect(0, 0, VUE_LARGEUR, BANDE);
  m.drawImage(ctx.canvas, e, f + (ligne - h * ecrase) * a, VUE_LARGEUR * a, h * ecrase * a, 0, 0, VUE_LARGEUR, h);
  for (let y = 0; y < h; y++) {
    const ride = Math.round(Math.sin(y * 0.9 + t * 2.6) * ondule * (0.7 + y * 0.05) + Math.sin(y * 0.31 - t * 1.4) * ondule);
    ctx.globalAlpha = force * (1 - 0.55 * (y / h));
    ctx.drawImage(miroir, gauche, h - 1 - y, droite - gauche, 1, gauche + ride, ligne + y, droite - gauche, 1);
  }
  ctx.globalAlpha = 1;
}

// Les témoins.

/** La lumière du lieu descend sur eux : une couleur, et sa force. */
export type Lueur = readonly [string, number];
interface Pose { humeur?: Humeur; regard?: Regard; n?: number; lueur: Lueur }

const agite = (t: number, humeur: Humeur, n: number): { vue: number; saute: number; tremble: number } => ({
  vue: Math.floor(t * (humeur === 'bravo' ? 5 : 1.3) + n * 0.37) % 2,
  saute: humeur === 'bravo' ? Math.abs(Math.sin(t * 7 + n * 1.7)) * 3 : 0,
  tremble: humeur === 'peur' ? Math.round(Math.sin(t * 34 + n)) : 0,
});

/** Un rat debout, les pieds en (x, sol). Il ne fait rien d'autre que regarder. C'est déjà beaucoup. */
export function rat(ctx: Ctx, t: number, tenue: Tenue, x: number, sol: number, { humeur = 'calme', regard = 1, n = x, lueur }: Pose): void {
  const { vue, saute, tremble } = agite(t, humeur, n);
  const toile = image(`témoin ${tenue} ${vue} ${regard} ${humeur} ${lueur}`, () => eteindre(dessinerRatDebout(tenue, vue, regard, humeur), ...lueur));
  coller(ctx, toile, x - RAT_DEBOUT.x + tremble, sol - RAT_DEBOUT.sol - saute);
}

/** Quelqu'un de l'équipage, les pieds en (x, sol). */
export function membreDEquipage(ctx: Ctx, t: number, qui: Personne, x: number, sol: number, { humeur = 'calme', regard = 1, n = x, lueur }: Pose): void {
  const { vue, saute, tremble } = agite(t, humeur, n);
  const toile = image(`témoin ${qui} ${vue} ${regard} ${humeur} ${lueur}`, () => eteindre(dessinerPersonne(qui, vue, regard, humeur), ...lueur));
  coller(ctx, toile, x - GENS.x + tremble, sol - GENS.sol - saute);
}

/** Un parapluie, tenu à bout de patte. */
export function parapluie(ctx: Ctx, x: number, y: number, teinte: 'rouge' | 'jaune'): void {
  coller(ctx, image(`parapluie ${teinte}`, () => {
    const [ombre, plein, clair] = teinte === 'rouge' ? ['#7A2A34', '#B0444A', '#DC8078'] : ['#8A6A24', '#C09A3E', '#E8CE80'];
    const c = new Calque(41, 30).ovale(20, 14, 19, 13, plein!).ovale(14, 12, 8, 10, clair!).ovale(20, 14, 5, 13, plein!).ovale(30, 14, 7, 11, ombre!);
    for (let y = 14; y < 30; y++) for (let x = 0; x < 41; x++) c.point(x, y, 0);
    for (let i = 0; i < 4; i++) for (let k = -4; k <= 4; k++) for (let j = 0; j <= 4 - Math.abs(k); j++) c.point(6 + i * 10 + k, 14 - j, 0);
    return c.rect(20, 0, 1, 2, '#3A2E36').rect(20, 12, 1, 17, '#5A4A50').contour('#17131E');
  }), x - 20, y - 28);
}

// Le premier plan.

/** Des roseaux tout près de l'objectif, presque noirs. `penche` : le vent, de -2 à 2. */
function roseaux(l: number, h: number, nombre: number, graine: number, penche: number, [noir, lueur]: Lisiere): Calque {
  const c = new Calque(l, h);
  for (let i = 0; i < nombre; i++) {
    const pied = 6 + hasard(i, graine) * (l - 12);
    const haut = h * (0.3 + hasard(i, graine + 1) * 0.68);
    const courbe = (hasard(i, graine + 2) - 0.5) * 26 + penche * (2 + haut * 0.025);
    const quenouille = i % 3 === 0;
    const base = quenouille ? 2 : 5;
    for (let k = 0; k <= haut; k++) {
      const p = k / haut;
      const large = quenouille ? 2 : Math.max(1, Math.round(base * (1 - p)));
      const x = pied + courbe * p * p;
      c.rect(x, h - k, large, 1, noir);
      if (!quenouille && p > 0.3) c.point(x + large - 1, h - k, lueur);
    }
    if (quenouille) c.rect(pied + courbe - 2, h - haut - 4, 6, 19, noir).rect(pied + courbe + 3, h - haut - 2, 1, 14, lueur).rect(pied + courbe, h - haut - 11, 2, 8, noir);
  }
  for (let i = 0; i < nombre * 2; i++) c.ovale(hasard(i, graine + 5) * l, h + 2, 9, 7 + hasard(i, graine + 6) * 7, noir);
  return c;
}
type Lisiere = readonly [string, string];
/** Au couchant, le contre-jour les borde d'orange. La nuit, il ne reste qu'un filet bleu. */
export const SOIR: Lisiere = ['#2C1230', '#B0485A'];
export const NUIT: Lisiere = ['#0C0A1E', '#2E3262'];

/** Le bord de l'image au ras de l'eau : des roseaux à droite, de l'herbe à gauche, une libellule. `pres` : la caméra s'est approchée. */
export function bergeDevant(ctx: Ctx, t: number, lisiere: Lisiere, pres = false, gauche = true, droite = 0): void {
  const vent = Math.round(Math.sin(t * 0.9) * 2);
  const e = pres ? 2 : 1;
  const touffe = (nom: string, x: number, y: number, l: number, h: number, n: number, graine: number): void => {
    const toile = image(`roseaux ${nom} ${vent} ${lisiere[0]}`, () => roseaux(l, h, n, graine, vent, lisiere));
    ctx.drawImage(toile, caler(x), caler(y), l * e, h * e);
  };
  if (pres) touffe('droite', 316 + droite, 40, 92, 150, 15, 2101), gauche && touffe('gauche', -96, 130, 84, 74, 13, 2111);
  else touffe('droite', 306, 70, 92, 150, 15, 2101), gauche && touffe('gauche', -30, 150, 84, 74, 13, 2111);
  // Elle ne se pose jamais, elle hésite.
  if (lisiere !== SOIR) return;
  const [x, y] = [(pres ? 334 : 316) + Math.sin(t * 0.8) * 13 + Math.sin(t * 2.3) * 4, 74 + Math.sin(t * 1.7) * 9];
  const bat = Math.floor(t * 12) % 2;
  coller(ctx, image(`libellule du soir ${bat}`, () => {
    const c = new Calque(26, 18);
    for (const s of [-1, 1]) c.trait(12, 8, 12 + s * 4 + 3, 8 - (bat ? 6 : 3), '#E8A8A0', 2).trait(10, 8, 10 + s * 4 - 1, 8 - (bat ? 3 : 6), '#F4C8B0', 2);
    return c.rect(2, 8, 14, 2, '#5A2A5A').rect(3, 8, 3, 1, '#D86A6A').rect(9, 8, 3, 1, '#D86A6A').ovale(18, 8, 3, 3, '#7A3A6A').point(19, 7, '#FFE9C0');
  }), x - 13, y - 9);
}

/** Des herbes hautes et des marguerites, en plein jour, tout en bas de l'image. */
export function herbesDevant(ctx: Ctx, t: number, haut: number): void {
  const vent = Math.round(Math.sin(t * 1.2) * 2);
  coller(ctx, image(`herbes ${haut} ${vent}`, () => {
    const c = new Calque(VUE_LARGEUR + 20, haut + 14);
    for (let i = 0; i < 190; i++) {
      const [x, h] = [hasard(i, 2121) * c.l, haut * (0.3 + hasard(i, 2122) * 0.7)];
      const courbe = (hasard(i, 2123) - 0.5) * 14 + vent * (h / haut);
      for (let k = 0; k <= h; k++) c.rect(x + courbe * (k / h) ** 2, c.h - k, k < h * 0.5 ? 3 : k < h * 0.8 ? 2 : 1, 1, ['#1E4A2E', '#27583A', '#347046'][i % 3]!);
      if (i % 12 === 0) {
        const [fx, fy] = [x + courbe, c.h - h - 1];
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]] as const) c.rect(fx + dx - 1, fy + dy - 1, 3, 3, '#F4F0EC');
        c.rect(fx - 1, fy - 1, 3, 3, '#D88A5A');
      }
    }
    return c;
  }), -10, VUE_HAUTEUR - haut - 14);
}

const sacDevant = (c: Calque, x: number, y: number, rx: number, ry: number): Calque =>
  c.ovale(x, y, rx, ry, '#7A5A24').ovale(x + 1, y + 2, rx - 1, ry - 1, '#1C140A').ovale(x - rx * 0.24, y - ry * 0.3, rx * 0.6, ry * 0.42, '#2A1F0E').rect(x - 8, y - ry - 8, 16, 10, '#1C140A').rect(x - 8, y - ry - 8, 16, 1, '#7A5A24').rect(x - 10, y - ry - 1, 20, 3, '#A87C1E');
/** Une soute chargée : devant l'objectif, un filet, un sac, et une sangle que rien ne retient. */
export function souteDevant(ctx: Ctx, t: number): void {
  coller(ctx, image('filet de la soute', () => {
    const c = new Calque(120, 96);
    sacDevant(c, 84, 110, 36, 34), sacDevant(c, 28, 96, 38, 46);
    for (let i = -8; i < 14; i++) for (let y = 0; y < 96; y++) for (const x of [i * 14 + y * 0.6, i * 14 + 96 - y * 0.6]) if (c.lire(x, y) && c.lire(x, y - 2)) c.rect(x, y, 2, 1, '#6A4E1C');
    return c;
  }), -30, 126);
  coller(ctx, image('sac de la soute', () => sacDevant(new Calque(110, 90), 56, 74, 46, 52)), 304, 140);
  // La sangle ondule comme une algue.
  for (let i = 0; i < 46; i++) {
    const p = i / 46;
    const [x, y] = [362 - p * 40 + Math.sin(p * 5 + t * 0.9) * 14 * p, 20 + p * 62 + Math.cos(p * 4 + t * 0.7) * 8 * p];
    rect(ctx, x, y, 5, 3, '#070503');
    if (i % 6 < 3) rect(ctx, x + 1, y, 2, 2, '#5A421A');
    if (i > 41) rect(ctx, x - 1, y, 7, 4, '#8A6A2A');
  }
}

/** Ce que la station a perdu, tout près de l'objectif : une chaussette, un gobelet, un bout de panneau. */
export function debrisDevant(ctx: Ctx, t: number, x: number, y: number): void {
  const objet = (nom: string, dx: number, dy: number, vitesse: number, peint: () => Calque): void => {
    const toile = image(`débris ${nom}`, peint);
    ctx.save();
    ctx.translate(caler(x + dx), caler(y + dy + Math.sin(t * 0.8 + dx) * 4));
    ctx.rotate(t * vitesse);
    ctx.drawImage(toile, -toile.width / 2, -toile.height / 2);
    ctx.restore();
  };
  objet('chaussette', 0, 0, 0.35, () => {
    const c = new Calque(34, 42).rect(6, 2, 14, 26, '#3E4A7A').rect(6, 22, 24, 14, '#3E4A7A').ovale(26, 29, 6, 7, '#3E4A7A');
    for (let j = 2; j < 24; j += 6) c.rect(6, j, 14, 3, '#7A86B4');
    return c.rect(24, 24, 7, 10, '#5A659A').contour('#0A0E22');
  });
  objet('gobelet', 46, 34, -0.5, () => new Calque(24, 26).rect(4, 4, 15, 18, '#5E6A92').rect(5, 4, 5, 18, '#8A96BA').rect(3, 2, 17, 4, '#A8B4D0').rect(5, 10, 13, 5, '#3E4A7A').contour('#0A0E22'));
}

/** Deux yeux et deux mains à un hublot de la station : tout petits, tout penauds. `salue` : ils font signe. */
export function equipageAuHublot(ctx: Ctx, x: number, y: number, t: number, salue: boolean): void {
  for (const [i, [dx, peau, habit]] of ([[-3, '#C08E7A', '#7A90B8'], [2, '#8A5E54', '#E4ECF0']] as const).entries()) {
    rect(ctx, x + dx, y - 2, 3, 3, peau), rect(ctx, x + dx, y - 3, 3, 1, i ? '#241C2A' : '#5A3A30'), rect(ctx, x + dx - 1, y + 1, 5, 3, habit);
    if (salue && Math.sin(t * 9 + i * 2) > 0) rect(ctx, x + dx + (i ? 4 : -2), y - 3, 1, 3, peau);
  }
}
