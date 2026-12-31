// Les décors du niveau 2 : la cabine, le conduit, le labo, la serre, la salle d'ODILE et le cargo.
// Ce qui bouge est dans « affichage/vie-station.ts ». Aucun texte, aucun drapeau, aucune marque.
import { TUILE } from '../reglages';
import type { NomDecor } from '../regles/monde';
import { Calque, degrade, depuisTexte, hasard } from './calque';

type Trio = readonly [sombre: string, moyen: string, clair: string];
export type DecorStation = Extract<NomDecor, 'cabine' | 'conduit' | 'labo' | 'serre' | 'salleOdile' | 'cargo'>;
export const estStation = (decor: NomDecor): decor is DecorStation => decor in TOLES;

// Les lieux animés : place dans le plan de fond, en px.

/** Hublots : x, y, rayon, et ce qu'on y voit. Une seule Terre à l'écran à la fois : il n'y en a qu'une. */
export const HUBLOTS: Record<'conduit' | 'cargo', readonly (readonly [number, number, number, 'Terre' | 'étoiles'])[]> = {
  conduit: [[108, 92, 44, 'étoiles'], [364, 92, 44, 'étoiles']],
  cargo: [[292, 78, 28, 'Terre']],
};
/** Les gyrophares du plan du milieu, pour les pièces sans mur et pour les scènes. */
export const GYROPHARES: Partial<Record<DecorStation, readonly (readonly [number, number])[]>> = {
  salleOdile: [[20, 40], [276, 40]],
  cargo: [[100, 34], [356, 34]],
};
export const ECRANS = { salleOdile: [[196, 66]] } as const;
export const VENTILATEURS = [[108, 92, 34], [406, 92, 34]] as const;
export const VOYANTS = [[262, 60], [292, 60], [322, 60]] as const;
/** Au fond du labo, des cuves qui luisent : x, couleur. Leurs bulles montent. */
export const CUVES = [[26, '#3EC890'], [90, '#8E66C4'], [170, '#3EC890'], [234, '#4E8AC0'], [298, '#C8668E'], [378, '#3EC890'], [442, '#8E66C4']] as const;
/** Les lampes d'or du cargo s'allument l'une après l'autre. */
export const LAMPES_CARGO = [20, 84, 148, 212, 276, 340, 404, 468] as const;

const ovaleCreux = (c: Calque, x: number, y: number, r: number, epais: number, teinte: string): void => {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= (r + 0.3) ** 2 && i * i + j * j > (r - epais + 0.3) ** 2) c.point(x + i, y + j, teinte);
};

/** Le cadre d'un hublot, avec ses boulons. Le dedans se peint à part : la Terre y tourne. */
export function hublot(c: Calque, x: number, y: number, r: number, [sombre, moyen, clair]: Trio): void {
  c.ovale(x + 1, y + 2, r + 7, r + 7, sombre).ovale(x, y, r + 6, r + 6, moyen);
  ovaleCreux(c, x, y, r + 6, 1, sombre);
  ovaleCreux(c, x, y, r + 1, 2, sombre);
  for (let a = 3.3; a < 5.4; a += 0.01) c.point(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), clair);
  for (let i = 0; i < 8; i++) c.rect(x + Math.cos(i * 0.785 + 0.39) * (r + 3.6) - 0.5, y + Math.sin(i * 0.785 + 0.39) * (r + 3.6) - 0.5, 2, 2, sombre);
}

/** Un panneau aux coins ronds, un peu en relief. */
function panneau(c: Calque, x: number, y: number, l: number, h: number, fond: string, ombre: string, clair: string): void {
  c.rect(x + 2, y, l - 4, h, fond).rect(x, y + 2, l, h - 4, fond).rect(x + 1, y + 1, l - 2, h - 2, fond);
  c.rect(x + 2, y, l - 4, 1, clair).rect(x, y + 2, 1, h - 4, clair).point(x + 1, y + 1, clair);
  c.rect(x + 2, y + h - 1, l - 4, 1, ombre).rect(x + l - 1, y + 2, 1, h - 4, ombre).point(x + l - 2, y + h - 2, ombre);
}

/** Un câble qui pend entre deux attaches. */
function cable(c: Calque, x1: number, x2: number, y: number, creux: number, teinte: string, clair?: string): void {
  for (let x = x1; x <= x2; x++) {
    const p = (x - x1) / (x2 - x1);
    const yy = y + Math.sin(p * Math.PI) * creux;
    c.rect(x, yy, 1, 2, teinte);
    if (clair) c.point(x, yy, clair);
  }
}

function tuyau(c: Calque, y: number, h: number, [sombre, moyen, clair]: Trio, pas: number, decale = 0): void {
  c.rect(0, y, c.l, h, moyen).rect(0, y, c.l, 1, sombre).rect(0, y + 1, c.l, Math.max(1, Math.round(h * 0.2)), clair).rect(0, y + h - 2, c.l, 2, sombre);
  for (let x = decale; x < c.l; x += pas) c.rect(x, y - 1, 5, h + 2, sombre).rect(x + 1, y, 3, h, moyen).rect(x + 1, y, 3, 2, clair);
}

const socleDeGyrophare = (c: Calque, places: readonly (readonly [number, number])[], [sombre, moyen, clair]: Trio): void => {
  for (const [x, y] of places) c.rect(x - 7, y - 5, 15, 4, sombre).rect(x - 6, y - 5, 13, 3, moyen).rect(x - 6, y - 5, 13, 1, clair).rect(x - 1, y - 14, 3, 9, sombre).rect(x - 1, y - 14, 1, 9, moyen);
};

export function peindreStation(decor: DecorStation, loin: Calque, milieu: Calque, pres: Calque): void {
  PEINTRES[decor](loin, milieu, pres);
}

const PEINTRES: Record<DecorStation, (loin: Calque, milieu: Calque, pres: Calque) => void> = {
  /** Par la porte du fond : le reste de l'appartement. C'est le même, en plus petit. */
  cabine(loin, milieu, pres) {
    degrade(loin, ['#120C12', '#1C131B', '#2A1D27', '#1C131B']);
    for (let x = 0; x < loin.l; x += 64) for (let y = 4; y < 256; y += 42) {
      const allume = hasard(x, y, 601) > 0.72;
      panneau(loin, x + 3, y, 58, 38, allume ? '#4A323A' : '#2E212B', '#120C12', allume ? '#7A5A5C' : '#46343E');
      if (allume) loin.rect(x + 12, y + 8, 18, 9, '#C88A62').rect(x + 12, y + 8, 18, 1, '#FFD8A8').rect(x + 36, y + 8, 14, 22, '#38262F');
    }
    for (let x = 0; x < milieu.l; x += 128) {
      milieu.rect(x, 0, 16, 256, '#120C12').rect(x + 1, 0, 14, 256, '#54404A').rect(x + 1, 0, 3, 256, '#8A6C70').rect(x + 11, 0, 4, 256, '#38282F');
      for (let y = 20; y < 256; y += 40) milieu.rect(x - 2, y, 20, 6, '#120C12').rect(x - 1, y + 1, 18, 4, '#6A5058').rect(x - 1, y + 1, 18, 1, '#A88480');
      cable(milieu, x + 16, x + 127, 44, 12, '#120C12', '#6A5058');
      milieu.rect(x + 68, 44, 1, 14, '#120C12').forme([[x + 60, 66], [x + 65, 57], [x + 73, 57], [x + 78, 66]], '#A8684E').rect(x + 62, 66, 15, 2, '#FFE0B0');
    }
    tuyau(pres, 16, 7, ['#1A1016', '#7E5C60', '#C89C90'], 128, 40);
  },

  /** Le long tuyau de verre et de tôle, entre deux mondes. */
  conduit(loin, milieu, pres) {
    degrade(loin, ['#0A0F2A', '#121A42', '#1A2558', '#121A42', '#0A0F2A']);
    for (let y = 0; y < loin.h; y += 32) loin.rect(0, y, loin.l, 1, '#0A0F2A').rect(0, y + 1, loin.l, 1, '#24316C');
    for (let x = 0; x < loin.l; x += 32) for (let y = 0; y < loin.h; y += 32) loin.rect(x + ((y / 32) % 2) * 16, y + 1, 1, 31, '#0E1538').point(x + 4 + ((y / 32) % 2) * 16, y + 5, '#33448A').point(x + 28 + ((y / 32) % 2) * 16, y + 5, '#33448A');
    for (const [x, y, r] of HUBLOTS.conduit) {
      loin.ovale(x, y, r + 14, r + 14, '#1C2760');
      hublot(loin, x, y, r, ['#0A0F2A', '#33458E', '#7F96DC']);
    }
    // Les grands anneaux qui tiennent le tuyau, bombés comme des côtes.
    for (let x = 0; x < milieu.l; x += 128) {
      for (let y = 0; y < milieu.h; y++) {
        const creux = Math.round(9 * Math.sin((y / milieu.h) * Math.PI));
        const g = x + 6 - creux;
        ['#0A0F2A', '#26336E', '#4A5EA8', '#3B4C92', '#2C3B7C', '#26336E', '#1C2760', '#0A0F2A'].forEach((t, k) => milieu.rect(g + k * 2 + (g < 0 ? milieu.l : 0), y, 2, 1, t));
        if (y % 32 === 13) milieu.rect(g + 6 + (g < 0 ? milieu.l : 0), y, 3, 3, '#8FA6E0').rect(g + 7 + (g < 0 ? milieu.l : 0), y + 1, 2, 2, '#1C2760');
      }
    }
    for (const [y, t] of [[46, '#26336E'], [50, '#33458E'], [176, '#26336E']] as const) for (let x = 0; x < milieu.l; x += 128) cable(milieu, x + 14, x + 126, y, 7, t, '#4A5EA8');
    // Des trappes, et une grille d'aération qui attend son heure.
    for (const x of [44, 300]) panneau(milieu, x, 158, 34, 26, '#1C2760', '#0A0F2A', '#33458E'), milieu.rect(x + 6, 164, 22, 2, '#0A0F2A').rect(x + 6, 169, 22, 2, '#0A0F2A').rect(x + 6, 174, 22, 2, '#0A0F2A');
    tuyau(pres, 18, 9, ['#0E1538', '#2C3B7C', '#6B82C8'], 96, 20);
    for (let x = 40; x < pres.l; x += 170) pres.rect(x, 26, 2, 14, '#2C3B7C').rect(x + 26, 26, 2, 14, '#2C3B7C').rect(x, 39, 28, 3, '#4A5EA8').rect(x, 39, 28, 1, '#8FA6E0');
  },

  /** Derrière les baies : la grande salle des cuves. On n'a pas dit ce qui y pousse. */
  labo(loin, milieu, pres) {
    degrade(loin, ['#050C0E', '#081618', '#0C2022', '#081618', '#050C0E']);
    for (let x = 0; x < loin.l; x += 32) loin.rect(x, 0, 1, 256, '#061012').rect(x + 1, 0, 1, 256, '#12302F');
    for (let y = 24; y < 256; y += 40) loin.rect(0, y, loin.l, 1, '#061012').rect(0, y + 1, loin.l, 1, '#12302F');
    for (const [x, teinte] of CUVES) {
      // Une cuve, et la lueur qu'elle jette autour.
      for (let y = 40; y < 150; y++) for (let i = -26; i < 26; i++) if (Math.hypot(i, (y - 92) * 0.5) < 25 && ((i + y) & 1) === 0 && Math.abs(i) > 10) loin.point(x + i, y, '#163C38');
      loin.rect(x - 11, 56, 22, 76, '#050C0E').rect(x - 10, 57, 20, 74, '#0E2A2A').rect(x - 9, 64, 18, 66, teinte);
      for (let y = 64; y < 130; y++) for (let i = -9; i < 9; i++) if (Math.abs(i) > 5 || y > 112 ? ((i + y) & 1) === 0 : hasard(i, y, x) > 0.94) loin.point(x + i, y, '#0E2A2A');
      loin.rect(x - 7, 60, 1, 66, '#D8FFF0').rect(x - 13, 50, 26, 7, '#35585A').rect(x - 13, 50, 26, 1, '#8AB8AC').rect(x - 13, 130, 26, 8, '#35585A').rect(x - 13, 130, 26, 1, '#8AB8AC');
    }
    for (let x = 40; x < milieu.l; x += 170) {
      // Des passerelles et des échelles, en ombre chinoise.
      milieu.rect(x, 0, 4, 256, '#0A1A1C').rect(x + 22, 0, 4, 256, '#0A1A1C').rect(x, 0, 1, 256, '#2A5654');
      for (let y = 6; y < 256; y += 12) milieu.rect(x + 4, y, 18, 2, '#0A1A1C').rect(x + 4, y, 18, 1, '#1E4442');
    }
    milieu.rect(0, 108, milieu.l, 4, '#0A1A1C').rect(0, 108, milieu.l, 1, '#35585A').rect(0, 90, milieu.l, 1, '#1E4442');
    for (let x = 0; x < milieu.l; x += 20) milieu.rect(x, 90, 1, 18, '#1E4442');
    tuyau(pres, 16, 6, ['#071012', '#3E6462', '#8AB8AC'], 110, 60);
  },

  /** Derrière la verrière : la nuit, les étoiles, et les étagères d'en face, toutes roses. */
  serre(loin, milieu, pres) {
    degrade(loin, ['#07040F', '#100A22', '#1C1038', '#321A54', '#4A2468']);
    for (let i = 0; i < 150; i++) loin.point(hasard(i, 621) * loin.l, hasard(i, 622) * 120, i % 6 ? (i % 2 ? '#8A7AC8' : '#C8A8E8') : '#FFFFFF');
    for (let x = 0; x < loin.l; x += 128) {
      // Les arceaux de la grande serre, au loin.
      for (let i = 0; i <= 128; i++) { const y = 74 - Math.sin((i / 128) * Math.PI) * 52; loin.rect(x + i, y, 1, 2, '#4A3870').point(x + i, y, '#8A74C0'); if (i % 32 === 0) loin.rect(x + i, y, 1, 200, '#2E2050'); }
    }
    for (let y = 98, n = 0; y < 256; y += 30, n++) {
      loin.rect(0, y + 13, loin.l, 3, '#1A1032').rect(0, y + 13, loin.l, 1, '#5A4488');
      for (let x = (n % 2) * 9; x < loin.l; x += 18) loin.ovale(x + 6, y + 8, 6, 5, '#1A4238').ovale(x + 10, y + 5, 4, 4, '#2A6650').rect(x + 7, y + 1, 2, 2, hasard(x, y, 623) > 0.5 ? '#F07AC0' : '#B08AF4');
      loin.rect(0, y - 6, loin.l, 1, '#F08AD0').rect(0, y - 5, loin.l, 2, '#6A2E6A');
    }
    for (let i = 0; i < 16; i++) {
      const [x, h] = [i * 32 + hasard(i, 631) * 12, 50 + hasard(i, 632) * 50];
      for (let k = 0; k < h; k++) milieu.rect(x + Math.sin(k * 0.05 + i) * 6, 214 - k, 2, 1, '#0E1A24');
      for (let k = 14; k < h; k += 9) for (const c of [-1, 1]) milieu.ovale(x + Math.sin(k * 0.05 + i) * 6 + c * 7, 214 - k, 7, 2.6, k % 2 ? '#12282C' : '#183630');
    }
    tuyau(pres, 16, 5, ['#0E0818', '#54407E', '#A890D8'], 80, 30);
  },

  /** Une pièce si propre qu'elle fait peur. */
  salleOdile(loin, milieu, pres) {
    degrade(loin, ['#EAF7FD', '#D6EDF8', '#C2E2F2', '#A9D2E6']);
    for (let x = 0; x < loin.l; x += 64) for (let y = 4; y < 216; y += 50) panneau(loin, x + 1, y, 62, 48, '#DCF0F9', '#A4CDE2', '#F8FDFF');
    for (const [x, y, r] of VENTILATEURS) loin.ovale(x, y, r + 5, r + 5, '#7FB2CC').ovale(x, y, r + 4, r + 4, '#C2E2F2').ovale(x, y, r, r, '#5F96B4').ovale(x, y, r - 1, r - 1, '#76AAC6');
    // Les armoires où ODILE range ses pensées.
    for (const x of [236, 266, 296]) {
      milieu.rect(x + 7, 42, 26, 112, '#5F96B4').rect(x + 8, 43, 24, 110, '#A4CDE2').rect(x + 8, 43, 1, 110, '#F8FDFF');
      for (let y = 48; y < 148; y += 10) milieu.rect(x + 11, y, 18, 7, '#6FA3BE').rect(x + 11, y, 18, 1, '#5F96B4').rect(x + 12, y + 5, 16, 1, '#8FC0D8');
    }
    // Le règlement, en image : tout est permis, sauf lui.
    for (const x of [178, 474]) {
      milieu.ovale(x, 118, 15, 15, '#5F96B4').ovale(x, 118, 14, 14, '#D0545C').ovale(x, 118, 11, 11, '#F4FBFE');
      milieu.coller(SILHOUETTE(), x - 7, 111);
      for (let i = -9; i <= 9; i++) milieu.rect(x + i - 1, 118 + i, 3, 1, '#D0545C');
    }
    for (const [x, y] of ECRANS.salleOdile) milieu.rect(x - 2, y - 2, 32, 24, '#5F96B4').rect(x, y, 28, 20, '#16303E');
    // Les bidons de désinfectant, alignés au cordeau.
    for (let i = 0; i < 5; i++) milieu.rect(20 + i * 15, 132, 12, 22, '#5F96B4').rect(21 + i * 15, 133, 10, 20, '#C9EAF4').rect(21 + i * 15, 140, 10, 8, '#5CC4D4').rect(24 + i * 15, 128, 4, 4, '#5F96B4').rect(21 + i * 15, 133, 2, 20, '#F8FDFF');
    socleDeGyrophare(milieu, GYROPHARES.salleOdile!, ['#5F96B4', '#C2E2F2', '#FFFFFF']);
    // Au plafond, un tuyau givré.
    tuyau(pres, 25, 6, ['#6FA3BE', '#B4DCEE', '#FFFFFF'], 90, 12);
    for (let i = 0; i < 40; i++) pres.rect(hasard(i, 641) * pres.l, 31, 1, 2 + hasard(i, 642) * 7, i % 3 ? '#E8F8FF' : '#C2E2F2');
  },

  /** De l'or, du noir, et tout ce que la station ne veut plus voir. */
  cargo(loin, milieu, pres) {
    degrade(loin, ['#0E0B07', '#17120B', '#231B10', '#2E2414']);
    for (let x = 0; x < loin.l; x += 32) loin.rect(x, 0, 6, 216, '#120E08').rect(x + 6, 0, 1, 216, '#40331A').rect(x + 7, 0, 2, 216, '#1E170D');
    for (let y = 30; y < 216; y += 46) loin.rect(0, y, loin.l, 3, '#120E08').rect(0, y + 3, loin.l, 1, '#40331A');
    for (const [x, y, r] of HUBLOTS.cargo) hublot(loin, x, y, r, ['#120E08', '#8A6420', '#FFE9A0']);
    // Les sacs, sous leur filet, et les caisses.
    for (const [x, y, r] of [[34, 138, 22], [66, 128, 26], [102, 140, 20], [318, 134, 26], [352, 142, 20], [470, 136, 24]] as const) {
      milieu.ovale(x, y, r, r * 0.86, '#0E0B07').ovale(x, y, r - 1, r * 0.86 - 1, '#332814').ovale(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.36, '#4A3A1C').rect(x - 3, y - r * 0.86 - 4, 6, 5, '#332814').rect(x - 4, y - r * 0.86, 8, 2, '#A87C1E');
    }
    for (let x = 10; x < 128; x++) for (let y = 100; y < 170; y++) if (((x + y) % 14 === 0 || (x - y + 140) % 14 === 0) && milieu.lire(x, y)) milieu.point(x, y, '#8A6420');
    for (const [x, y, c] of [[184, 126, 28], [214, 126, 28], [198, 98, 28], [398, 120, 34], [436, 126, 28]] as const) {
      milieu.rect(x, y, c, c, '#0E0B07').rect(x + 1, y + 1, c - 2, c - 2, '#3A2D16').rect(x + 1, y + 1, c - 2, 2, '#8A6420').rect(x + 4, y + 6, c - 8, c - 11, '#2A2010').trait(x + 4, y + 6, x + c - 6, y + c - 7, '#4A3A1C', 2);
      for (const [dx, dy] of [[2, 2], [c - 4, 2], [2, c - 4], [c - 4, c - 4]] as const) milieu.rect(x + dx, y + dy, 2, 2, '#FFD84A');
    }
    socleDeGyrophare(milieu, GYROPHARES.cargo!, ['#120E08', '#8A6420', '#FFD84A']);
    pres.rect(0, 18, pres.l, 6, '#120E08').rect(0, 19, pres.l, 1, '#8A6420').rect(0, 22, pres.l, 1, '#40331A');
    for (const x of LAMPES_CARGO) pres.rect(x - 5, 24, 11, 4, '#120E08').rect(x - 4, 24, 9, 3, '#5A441C');
    for (const x of [52, 244, 436]) for (let k = 0; k < 9; k++) pres.ovale(x, 27 + k * 5, 2, 3, k % 2 ? '#5A441C' : '#8A6420').rect(x, 26 + k * 5, 1, 3, '#120E08');
  },
};

/** Le contour de Kaka, sur le panneau d'interdiction. */
const SILHOUETTE = (): Calque =>
  depuisTexte(['......a.......', '.....aaa......', '.....aaaa.....', '....aaaaaa....', '...aaaaaaa....', '...aaaaaaaa...', '..aaaaaaaaaa..', '..aaaaaaaaaa..', '.aaaaaaaaaaaa.', '.aaaaaaaaaaaa.', '.aaaaaaaaaaaa.', '..aaaaaaaaaa..'], { a: '#8A6A50' });

// Les parois.

/** Un hublot de tôle, une grille, une trappe : ce qu'on trouve dans l'épaisseur des murs. (x, y) : le milieu. */
export function dansLaParoi(c: Calque, decor: DecorStation, x: number, y: number, tirage: number): void {
  const [sombre, moyen, clair] = TOLES[decor];
  if (tirage < 0.34) {
    c.rect(x - 7, y - 6, 14, 12, sombre).rect(x - 6, y - 5, 12, 10, moyen);
    for (let i = -4; i < 4; i += 2) c.rect(x - 5, y + i, 10, 1, sombre);
  } else if (tirage < 0.67) {
    c.ovale(x, y, 6, 6, sombre).ovale(x, y, 5, 5, moyen).ovale(x, y, 3, 3, sombre).rect(x - 3, y - 4, 4, 1, clair).rect(x - 1, y - 3, 2, 7, moyen).rect(x - 3, y - 1, 7, 2, moyen);
  } else {
    c.rect(x - 7, y - 2, 15, 1, sombre).rect(x - 7, y - 1, 15, 3, moyen).rect(x - 7, y - 1, 15, 1, clair).rect(x - 7, y + 2, 15, 1, sombre).rect(x - 3, y - 3, 3, 7, sombre).rect(x - 2, y - 2, 1, 5, clair);
  }
}

const TOLES: Record<DecorStation, Trio> = {
  cabine: ['#A9A18C', '#D8D1BF', '#FFFFFF'],
  conduit: ['#080C20', '#1E2A5A', '#4A5EA8'],
  labo: ['#64867A', '#A9C9BC', '#E4F4EC'],
  serre: ['#2F5628', '#6E9E5E', '#B4DC98'],
  salleOdile: ['#437590', '#8FC4DE', '#E8F8FF'],
  cargo: ['#060503', '#2A2620', '#8A6420'],
};

/** Petites choses au sol. (x, y) : au ras du sol. */
export function auSolDeLaStation(c: Calque, decor: DecorStation, x: number, y: number, tirage: number): void {
  const pose = (lignes: readonly string[], palette: Record<string, string>): void => void c.coller(depuisTexte(lignes, palette), x, y - lignes.length);
  switch (decor) {
    case 'cabine':
      if (tirage > 0.6) return pose(['..aaa.', '.abbba', '.abbba', 'aabbb.', 'abb...', 'aaa...'], { a: '#8FB6CC', b: '#CDE8F4' });
      return pose(['aaaaa', 'abbba', 'aaaaa'], { a: '#C98A98', b: '#F4D0D6' });
    case 'labo':
      if (tirage > 0.5) return pose(['.a.', '.a.', 'aba', 'bbb'], { a: '#9DBDB0', b: '#7ACDB4' });
      return pose(['aaaaaa', 'abbbba'], { a: '#6F9C8A', b: '#DCEFE7' });
    case 'serre':
      if (tirage > 0.6) return pose(['.a..a.', 'aba.ba', '.b.b..', '..b...'], { a: '#5EA64A', b: '#3E7A34' });
      if (tirage > 0.3) return pose(['..a..', '.aba.', '..a..', '..c..', '.cc..', '..c..'], { a: '#F2A8CC', b: '#FFF0F6', c: '#3E7A34' });
      return pose(['a.a.a', '.aaa.', '..a..'], { a: '#5EA64A' });
    case 'cargo':
      return pose(['.aa..', 'abba.', 'abbba'], { a: '#5A441C', b: '#8A6420' });
  }
}

/** Sous un plafond : un tuyau fin et ses colliers, une boucle de câble de temps en temps. */
export function plafondDeLaStation(c: Calque, decor: DecorStation, x: number, y: number, tirage: number): void {
  const [sombre, moyen, clair] = TOLES[decor];
  if (decor === 'serre') {
    for (let i = 0; i < TUILE; i++) {
      const h = hasard(x + i, y, 651);
      if (h > 0.55) c.rect(x + i, y - 1, 1, h > 0.9 ? 6 : h > 0.75 ? 3 : 2, i % 3 ? '#4E8A3E' : '#62A64C');
    }
    return;
  }
  c.rect(x, y, TUILE, 2, moyen).rect(x, y, TUILE, 1, clair).rect(x, y + 2, TUILE, 1, sombre);
  if (tirage > 0.75) c.rect(x + 5, y - 1, 4, 5, sombre).rect(x + 6, y, 2, 3, clair);
  else if (tirage < 0.12) cable(c, x, x + 15, y + 2, 5, sombre, moyen);
}
