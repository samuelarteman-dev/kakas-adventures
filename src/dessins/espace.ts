// Le dehors : la station et son cargo vus de loin, le ciel entier, et les lieux où se jouent les scènes du niveau 2.
// Comme partout dans la station : aucun texte, aucun drapeau, aucune marque.
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { Calque, degrade, hasard } from './calque';
import { hublot } from './fonds-station';
import { peindreTerre } from './terre';

const NUIT = '#060A1C';

/** Le ciel noir et ses étoiles, avec un voile de Voie lactée. */
export function cielNoir(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      const voile = Math.abs(y - 150 + x * 0.42) / 46;
      const lait = voile < 1 && hasard(x >> 1, y >> 1, 801) > 0.55 + voile * 0.45;
      const etoile = hasard(x, y, 802);
      c.point(x, y, etoile > 0.9985 ? '#FFFFFF' : etoile > 0.994 ? '#8FA0D8' : lait && (x + y) % 2 === 0 ? '#141B40' : '#080C20');
    }
  }
  return c;
}

/** Hauteur du ciel entre la rivière et le vide, en px. */
export const ASCENSION = 1100;
/** Du couchant au noir complet, d'un seul tenant. Le bas se raccorde au ciel de la rivière. */
export function cielEntier(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR + ASCENSION);
  degrade(c, ['#080C20', '#080C20', '#0B1130', '#141C4C', '#262C6E', '#43368A', '#5E3A88', '#7A3B7C', '#7A3B7C'], 0, c.h - 200);
  return c.rect(0, c.h - 200, c.l, 200, '#7A3B7C');
}

/** Un gros nuage pommelé, éclairé par en dessous. */
export function nuage(graine: number): Calque {
  const [l, h] = [120 + Math.floor(hasard(graine, 811) * 80), 44];
  const c = new Calque(l, h);
  const boules = Array.from({ length: 9 }, (_, i) => {
    const p = (i + 0.5) / 9;
    return [14 + p * (l - 28), 26 - Math.sin(p * Math.PI) * (6 + hasard(graine, i, 812) * 6), 9 + Math.sin(p * Math.PI) * (6 + hasard(graine, i, 813) * 5)] as const;
  });
  for (const [x, y, r] of boules) c.ovale(x, y + 3, r, r * 0.8, '#C97FA6');
  for (const [x, y, r] of boules) c.ovale(x, y, r, r * 0.8, '#F0B6C8');
  for (const [x, y, r] of boules) c.ovale(x - 1, y - 2, r - 2, r * 0.8 - 3, '#FCDDE0');
  for (const [x, y, r] of boules) if (r > 13) c.ovale(x - 3, y - 5, r * 0.5, r * 0.3, '#FFF4F0');
  return c;
}

/** Où sont, sur le dessin de la station, le hublot des toilettes et l'amarrage du cargo. */
export const STATION_DEHORS = { l: 252, h: 150, hublot: [58, 75], amarre: [240, 75] } as const;

/** La station vue de loin : un module par zone du niveau, dans l'ordre. */
export function stationDehors(): Calque {
  const c = new Calque(STATION_DEHORS.l, STATION_DEHORS.h);
  // La poutre et ses quatre panneaux solaires.
  c.rect(113, 6, 5, 138, '#5B6A8A').rect(113, 6, 1, 138, '#B4C4E8');
  for (let y = 8; y < 144; y += 6) c.rect(114, y, 3, 1, '#2A3458');
  for (const y of [10, 104]) for (const x of [58, 122]) panneauSolaire(c, x, y, 50, 36);
  /** Un module rond, couché : le jour vient d'en haut. */
  const module = (x: number, y: number, l: number, h: number, [clair, moyen, sombre]: readonly [string, string, string]): void => {
    for (let j = 0; j < h; j++) {
      const p = j / h;
      c.rect(x + (j === 0 || j === h - 1 ? 2 : 0), y + j, l - (j === 0 || j === h - 1 ? 4 : 0), 1, p < 0.12 ? '#FFFFFF' : p < 0.4 ? clair : p < 0.75 ? moyen : sombre);
    }
    for (let i = 10; i < l - 4; i += 14) c.rect(x + i, y, 1, h, sombre);
  };
  module(28, 60, 62, 31, ['#F6F2E7', '#D8D0BC', '#8FA9B8']);
  module(90, 68, 40, 15, ['#5668A8', '#32427C', '#141C44']);
  for (let x = 95; x < 128; x += 8) c.rect(x, 73, 4, 3, '#9CDCFA');
  module(130, 58, 40, 35, ['#E4F4EC', '#A9C9BC', '#64867A']);
  // La serre et son dôme de verre.
  c.ovale(188, 62, 17, 17, '#4E8A3E').ovale(187, 60, 15, 15, '#A5CF84').ovale(184, 56, 9, 8, '#E4F7C4');
  for (const x of [178, 188, 198]) c.rect(x, 47 + Math.abs(x - 187) * 0.5, 1, 16, '#D4EBC0');
  module(170, 62, 36, 27, ['#C8E8AC', '#7FB069', '#3F6B34']);
  for (let x = 176; x < 202; x += 9) c.rect(x, 72, 5, 3, '#FFB0D8');
  module(206, 58, 28, 35, ['#E8F8FF', '#8FC4DE', '#437590']);
  c.rect(216, 70, 8, 4, '#16303E').rect(219, 71, 2, 2, '#FF3A2A');
  // Le collier d'amarrage.
  c.rect(234, 64, 6, 23, '#2A2620').rect(235, 65, 3, 21, '#A87C1E').rect(235, 65, 3, 2, '#FFE9A0');
  // Une parabole et des antennes : la station écoute, mais personne n'appelle.
  c.rect(20, 73, 8, 5, '#5B6A8A').ovale(16, 75, 5, 11, '#8FA0C8').ovale(14, 75, 4, 9, '#D8E2F8').rect(6, 75, 9, 1, '#B4C4E8').point(5, 75, '#FF5A4A');
  c.rect(148, 40, 1, 18, '#B4C4E8').rect(145, 44, 7, 1, '#B4C4E8').rect(220, 44, 1, 14, '#B4C4E8').point(220, 43, '#FF5A4A');
  // Les hublots. Le premier est celui des toilettes.
  for (const [x, y, r] of [[STATION_DEHORS.hublot[0], 75, 6], [40, 75, 4], [77, 75, 4], [146, 74, 5], [160, 74, 4]] as const) c.ovale(x, y, r + 1, r + 1, '#4E6E86').ovale(x, y, r, r, '#FFE9A0').ovale(x - 1, y - 1, r * 0.5, r * 0.5, '#FFFBE8');
  return c.contour(NUIT);
}

function panneauSolaire(c: Calque, x: number, y: number, l: number, h: number): void {
  c.rect(x, y, l, h, '#C8A85A').rect(x + 1, y + 1, l - 2, h - 2, '#233F86');
  for (let i = 1; i < l - 6; i += 8) for (let j = 2; j < h - 6; j += 8) c.rect(x + i, y + j, 7, 7, (i + j) % 3 ? '#2C4C9C' : '#3A5EB4').rect(x + i, y + j, 7, 1, '#5C86D8');
  c.rect(x, y + h / 2 - 1, l, 2, '#C8A85A');
}

/** Le cargo à déchets, 96 × 48 : noir et or, un hublot, un moteur à gauche. */
export const CARGO_DEHORS = { hublot: [56, 23], moteur: [6, 24] } as const;
export function cargoDehors(): Calque {
  const c = new Calque(96, 48);
  c.rect(4, 15, 10, 18, '#5B6A8A').rect(4, 15, 10, 3, '#B4C4E8').rect(4, 28, 10, 5, '#2A3458').rect(1, 13, 5, 22, '#3A2D16').rect(1, 13, 5, 3, '#A87C1E');
  for (let j = 0; j < 38; j++) {
    const p = j / 38;
    const recul = Math.round(9 * Math.abs(p - 0.5) ** 2 * 4);
    c.rect(13, 5 + j, 66 + 14 - recul, 1, p < 0.08 ? '#FFE9A0' : p < 0.35 ? '#5A441C' : p < 0.75 ? '#3A2D16' : '#1A1408');
  }
  for (const x of [22, 38, 74]) c.rect(x, 5, 3, 38, '#A87C1E').rect(x, 5, 1, 38, '#FFD84A');
  // Des sacs sanglés sur le toit : on n'a pas réussi à fermer.
  for (const [x, r] of [[30, 6], [48, 5], [66, 6]] as const) c.ovale(x, 5, r, r * 0.7, '#2A2010').ovale(x - 1, 4, r - 2, r * 0.5, '#4A3A1C');
  const [hx, hy] = CARGO_DEHORS.hublot;
  c.ovale(hx, hy, 11, 11, '#FFD84A').ovale(hx, hy, 10, 10, '#8A6420').ovale(hx, hy, 8, 8, '#FFF3C0');
  return c.contour(NUIT);
}

// Les lieux des scènes, peints une fois.

/** La coque blanche de la station, collée au nez, et le hublot des toilettes tout éclairé. */
export const GROS_HUBLOT = { x: 192, y: 104, r: 54 } as const;
export function coqueDePres(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#FFFFFF', '#F1ECDF', '#DDD5C2', '#B9B3A8']);
  for (const [x, l] of [[-10, 110], [102, 180], [284, 110]] as const) {
    for (const [y, h] of [[-8, 60], [54, 108], [164, 70]] as const) {
      c.rect(x + l, y, 2, h + 2, '#9A978E').rect(x, y + h, l + 2, 2, '#9A978E').rect(x, y, l, 1, '#FFFFFF');
      for (let i = 8; i < l; i += 16) c.rect(x + i, y + 4, 2, 2, '#B9B3A2').rect(x + i, y + h - 6, 2, 2, '#B9B3A2');
    }
  }
  // Une rampe jaune, et l'usure des petits cailloux du ciel.
  c.rect(0, 178, c.l, 6, '#8E7638').rect(0, 178, c.l, 4, '#F2C230').rect(0, 178, c.l, 1, '#FFF3A8');
  for (let i = 0; i < 40; i++) c.rect(hasard(i, 821) * c.l, hasard(i, 822) * c.h, 2, 1, '#A8A294');
  const { x, y, r } = GROS_HUBLOT;
  hublot(c, x, y, r, ['#4E6E86', '#A9C7D6', '#FFFFFF']);
  // Dedans, la lumière jaune des toilettes, et le rouleau.
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < (r - 0.5) ** 2) c.point(x + i, y + j, (i + j) % 40 === 0 || (i - j) % 40 === 0 ? '#F0DDA8' : j < -10 ? '#FFF6DC' : '#FFEDC0');
  c.ovale(x + 20, y + 4, 11, 11, '#C9B48A').ovale(x + 20, y + 4, 10, 10, '#FFFFFF').ovale(x + 20, y + 4, 3, 3, '#C9B48A').rect(x + 10, y + 4, 7, 26, '#FFFFFF').rect(x + 10, y + 12, 7, 1, '#E8E0CC').rect(x + 10, y + 20, 7, 1, '#E8E0CC');
  c.ovale(x - 16, y + 26, 20, 8, '#9CCBE6').ovale(x - 16, y + 24, 20, 8, '#E3EFF5').ovale(x - 16, y + 24, 13, 4.5, '#5F8096');
  return c;
}

/** Les toilettes de la station. Le hublot et le conduit ont leur place à part : ils bougent. */
export const TOILETTES = { hublot: [166, 92, 50], conduit: [346, 126, 15, 36], rouleau: [288, 54], sangle: [236, 21] } as const;
export function toilettesDeLaStation(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#FFFFFF', '#F7F2E6', '#EFE8D8', '#E2D9C4']);
  // Des panneaux capitonnés, rivetés dans les coins.
  for (let x = -20; x < c.l; x += 62) {
    for (let y = 22; y < 190; y += 58) {
      c.rect(x, y, 60, 56, '#D8D0BC').rect(x + 1, y + 1, 58, 53, (x + y) % 4 ? '#F9F5EB' : '#F3EDDF').rect(x + 1, y + 1, 58, 1, '#FFFFFF').rect(x + 1, y + 1, 1, 53, '#FFFFFF');
      for (const [dx, dy] of [[4, 4], [53, 4], [4, 48], [53, 48]] as const) c.rect(x + dx, y + dy, 2, 2, '#B9B09A');
    }
  }
  // Plafond et plancher : la même tôle, parce qu'ici personne ne sait lequel est lequel.
  for (const [y, sens] of [[0, 1], [194, -1]] as const) {
    c.rect(0, y, c.l, 22, '#7FB4D6').rect(0, y, c.l, 20, '#B9DDF0').rect(0, sens > 0 ? 20 : 194, c.l, 2, '#4E6E86').rect(0, sens > 0 ? 3 : 200, c.l, 2, '#FFFFFF');
    for (let x = 10; x < c.l; x += 34) c.rect(x, y + 8, 22, 3, '#7FB4D6').rect(x, y + 13, 22, 3, '#7FB4D6');
  }
  // L'armoire à pharmacie et le petit miroir.
  c.rect(20, 66, 40, 44, '#8FA9B8').rect(21, 67, 38, 42, '#E3EFF5').rect(39, 67, 1, 42, '#A9C7D6').rect(35, 84, 2, 8, '#5F9CC4').rect(43, 84, 2, 8, '#5F9CC4');
  c.rect(24, 124, 32, 40, '#8FB6CC').rect(26, 126, 28, 36, '#CDE8F4').trait(32, 154, 46, 134, '#FFFFFF', 2);
  const [hx, hy, r] = TOILETTES.hublot;
  hublot(c, hx, hy, r, ['#8FB6CC', '#C4E0EE', '#FFFFFF']);
  // Le dérouleur, et le mur du fond d'où sort le conduit.
  const [px, py] = TOILETTES.rouleau;
  c.rect(px - 14, py - 14, 28, 5, '#8FA9B8').rect(px - 14, py - 14, 28, 2, '#FFFFFF').rect(px - 2, py - 10, 4, 10, '#8FA9B8');
  const [cx, cy, rx, ry] = TOILETTES.conduit;
  c.rect(cx + 4, 22, 34, 172, '#7FA0B4').rect(cx + 6, 22, 32, 172, '#C4DCE8').rect(cx + 6, 22, 2, 172, '#FFFFFF');
  c.ovale(cx, cy, rx + 9, ry + 9, '#4E6E86').ovale(cx - 1, cy, rx + 8, ry + 8, '#DDEBF2').ovale(cx - 2, cy - 1, rx + 5, ry + 5, '#FFFFFF').ovale(cx, cy, rx + 1, ry + 1, '#4E6E86').ovale(cx, cy, rx, ry, '#0E1A2E');
  for (let i = 1; i < 4; i++) c.ovale(cx + i * 2, cy, rx - i * 4, ry - i * 8, ['#142440', '#0A1224', '#04070F'][i - 1]!);
  // Trois boutons de réglage, dont un énorme.
  c.rect(74, 146, 22, 34, '#8FA9B8').rect(75, 147, 20, 32, '#F5FAFC').ovale(85, 156, 5, 5, '#96101E').ovale(85, 155.5, 4, 4, '#F06A5A').rect(78, 166, 5, 4, '#5FD0B0').rect(87, 166, 5, 4, '#F2C230').rect(78, 173, 14, 2, '#C4DCE8');
  return c;
}

/** Le bout du conduit par-dessus lequel on disparaît : la lèvre de droite. */
export function levreDuConduit(): Calque {
  const [cx, cy, rx, ry] = TOILETTES.conduit;
  const entier = toilettesDeLaStation();
  const c = new Calque(VUE_LARGEUR - cx, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) if ((x / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) c.point(x, y, entier.lire(x + cx, y));
  return c;
}

/** La soute du cargo : noir, or, et un hublot énorme. */
export const SOUTE = { hublot: [262, 90, 54], porte: 40, sol: 184 } as const;
export function souteDuCargo(): Calque {
  const c = new Calque(VUE_LARGEUR, VUE_HAUTEUR);
  degrade(c, ['#0E0B07', '#1A150C', '#2A2010', '#1A150C']);
  for (let x = 60; x < c.l; x += 46) c.rect(x, 18, 8, 168, '#120E08').rect(x + 8, 18, 1, 168, '#5A441C').rect(x + 9, 18, 2, 168, '#231B10');
  for (const y of [52, 128]) c.rect(56, y, c.l, 4, '#120E08').rect(56, y + 4, c.l, 1, '#5A441C');
  // Des caisses et des sacs arrimés, dans les coins.
  for (const [x, y, r] of [[352, 168, 24], [372, 150, 20], [326, 176, 15], [100, 176, 17], [122, 180, 12]] as const) c.ovale(x, y, r, r * 0.86, '#0A0805').ovale(x, y, r - 1, r * 0.86 - 1, '#3A2D16').ovale(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.34, '#5A441C').rect(x - 3, y - r * 0.86 - 3, 6, 4, '#3A2D16').rect(x - 4, y - r * 0.86, 8, 2, '#D8A93A');
  for (const [x, y, k] of [[66, 156, 28], [70, 130, 26]] as const) {
    c.rect(x, y, k, k, '#0A0805').rect(x + 1, y + 1, k - 2, k - 2, '#4A3A1C').rect(x + 1, y + 1, k - 2, 2, '#A87C1E').rect(x + 4, y + 6, k - 8, k - 11, '#2A2010').trait(x + 4, y + 6, x + k - 6, y + k - 7, '#5A441C', 2);
    for (const [dx, dy] of [[2, 2], [k - 4, 2], [2, k - 4], [k - 4, k - 4]] as const) c.rect(x + dx, y + dy, 2, 2, '#FFD84A');
  }
  // Le plafond, le plancher, et leur filet d'or.
  c.rect(0, 0, c.l, 18, '#0A0805').rect(0, 16, c.l, 1, '#5A441C').rect(0, 18, c.l, 2, '#D8A93A').rect(0, 184, c.l, 32, '#0A0805').rect(0, 184, c.l, 2, '#FFD84A').rect(0, 186, c.l, 3, '#A87C1E');
  for (let x = 8; x < c.l; x += 40) c.rect(x, 194, 32, 14, '#1A150C').rect(x, 194, 32, 1, '#40331A');
  const [hx, hy, r] = SOUTE.hublot;
  hublot(c, hx, hy, r, ['#120E08', '#A87C1E', '#FFE9A0']);
  // La porte du sas, ouverte, à gauche.
  c.rect(0, 40, SOUTE.porte + 12, 144, '#0A0805').rect(0, 44, SOUTE.porte + 6, 140, '#D8A93A').rect(0, 44, SOUTE.porte + 6, 2, '#FFF3C0');
  for (let y = 44; y < 184; y++) for (let x = SOUTE.porte; x < SOUTE.porte + 6; x++) if ((x + y) % 12 < 6) c.point(x, y, '#1A150C');
  c.rect(0, 50, SOUTE.porte, 134, '#8FC4DE').rect(0, 50, SOUTE.porte, 3, '#437590').rect(0, 90, SOUTE.porte, 1, '#74A8C4').rect(0, 134, SOUTE.porte, 1, '#74A8C4').rect(18, 50, 1, 134, '#74A8C4');
  return c;
}

/** La Terre dans le hublot de la soute. `p` de 0 à 1 : un liseré en bas, puis toute la vitre. */
export function terreQuiMonte(r: number, p: number): Calque {
  const c = new Calque(2 * r + 1, 2 * r + 1);
  const dans = (x: number, y: number): boolean => (x - r) ** 2 + (y - r) ** 2 <= (r + 0.3) ** 2;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.l; x++) if (dans(x, y)) c.point(x, y, hasard(x + Math.round(p * 60), y, 831) > 0.988 ? '#DDE8FF' : y < r ? '#0A1028' : '#10183C');
  const rayon = r * (1.6 + p * 1.2);
  return peindreTerre(c, r * (1.25 - 0.2 * p), r * 2.02 + rayon - r * (0.12 + 2.6 * p), rayon, 0.32 + p * 0.06, dans);
}

/** Le flanc du cargo, tout près, et son hublot où Kakette regarde. */
export const FLANC = { x: 66, y: 108, r: 36 } as const;
export function flancDuCargo(): Calque {
  const c = new Calque(150, VUE_HAUTEUR);
  for (let y = 0; y < c.h; y++) {
    // Une coque bombée : elle s'arrête en courbe sur le vide.
    const bord = 134 - ((y - 108) / 108) ** 2 * 34;
    for (let x = 0; x < bord; x++) c.point(x, y, x > bord - 2 ? '#FFE9A0' : x > bord - 8 ? '#A87C1E' : x > bord - 22 && (x + y) % 2 === 0 ? '#5A441C' : '#2A2010');
  }
  for (const y of [26, 184]) for (let x = 0; x < 150; x++) if (c.lire(x, y)) c.rect(x, y, 1, 5, '#A87C1E').point(x, y, '#FFD84A').point(x, y + 5, '#0E0B07');
  for (let y = 10; y < c.h; y += 24) for (const x of [8, 118]) if (c.lire(x + 6, y)) c.rect(x, y, 3, 3, '#8A6420').point(x, y, '#FFE9A0');
  hublot(c, FLANC.x, FLANC.y, FLANC.r, ['#120E08', '#A87C1E', '#FFE9A0']);
  const { x: hx, y: hy, r } = FLANC;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j < (r - 0.5) ** 2) c.point(hx + i, hy + j, j < -8 ? '#FFE9B0' : '#F2CE84');
  return c;
}
