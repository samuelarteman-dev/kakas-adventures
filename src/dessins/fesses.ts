// Les fesses géantes : deux gros ronds de dessin animé, une ligne au milieu, et un vêtement baissé de chaque côté. Rien de plus.
import { Calque, couleur, hasard } from './calque';
import { smileyCaca } from './graffitis';
import { boule, type Rampe } from './volume';

export type NomPaire = 'presse' | 'fontaine' | 'constipe' | 'raveuse' | 'punk' | 'licorne' | 'regulier' | 'siffleuse';

/** L'image : 176 px utiles au milieu, et assez de hauteur pour qu'on ne voie jamais le haut. Le bas des fesses est en bas. */
export const PAIRE = { l: 192, h: 112, milieu: 96, bas: 108 } as const;
/** La Siffleuse est toute petite. */
export const PETITE = { l: 80, h: 112, milieu: 40, bas: 108 } as const;

export const PEAUX: Record<NomPaire, Rampe> = {
  presse: ['#4A1E1A', '#B0684A', '#D48C66', '#F0B48C', '#FFD8B8'],
  fontaine: ['#5A1420', '#C84848', '#E46A5E', '#F88A78', '#FFB4A0'],
  constipe: ['#4A2018', '#C07C58', '#E0A07C', '#F6C4A0', '#FFE4CC'],
  raveuse: ['#200E14', '#5A3024', '#7C4632', '#9C5E42', '#C48462'],
  punk: ['#4A2A34', '#C49890', '#E4BCB0', '#F8DCD0', '#FFF4EC'],
  licorne: ['#3A1A18', '#8E5438', '#B4744E', '#D4966C', '#F0BC94'],
  regulier: ['#40201A', '#A87048', '#CC9468', '#E8B88C', '#FFDCB8'],
  siffleuse: ['#3A1A14', '#925636', '#B8764E', '#DA9A70', '#F6C49C'],
};
/** Quand le Constipé pousse, il vire au rouge. */
export const ROUGE: Rampe = ['#5A1018', '#C44A48', '#E46C60', '#F89080', '#FFBCA8'];

type Motif = (x: number, y: number, pli: number) => string;
/** Le vêtement baissé, d'un côté : des plis, et un gros bourrelet en bas. `x1` : son bord intérieur. */
function vetement(c: Calque, cote: -1 | 1, milieu: number, x1: number, x2: number, bas: number, motif: Motif, encre: string): void {
  for (let i = x1; i <= x2; i++) {
    const x = milieu + cote * i;
    const p = (i - x1) / (x2 - x1);
    // Le tissu remonte vers le bord de l'image.
    const fond = bas - 10 * p + Math.sin(i * 0.9) * 1.6 - (p < 0.12 ? 5 : 0);
    const haut = 0;
    for (let y = haut; y <= fond; y++) {
      const pli = Math.sin(i * 0.62 + y * 0.035) * 1.2 + Math.sin(y * 0.16 + i * 0.4) * 0.4;
      const bord = i === x1 || i === x2 || y >= fond - 1;
      c.point(x, y, bord ? encre : motif(x, y, y > fond - 11 ? (y > fond - 4 ? -1.5 : 1.4) : pli));
    }
    c.point(x, fond - 11, encre);
  }
}
const uni = (sombre: string, moyen: string, clair: string): Motif => (_x, _y, pli) => (pli > 0.9 ? clair : pli > -0.7 ? moyen : sombre);

/** Un avant-bras qui pend, avec sa main posée sur la cuisse. (x, y) : le poignet. */
function avantBras(c: Calque, x: number, y: number, cote: -1 | 1, peau: Rampe): void {
  c.forme([[x - 6, 0], [x + 6, 0], [x + 4, y], [x - 4, y]], peau[3]).rect(x - 6 + (cote < 0 ? 9 : 0), 0, 2, y, peau[2]);
  c.ovale(x, y + 7, 7, 7, peau[3]);
  for (let i = 0; i < 4; i++) c.ovale(x - 5 + i * 3.4, y + 14 - (i % 3 ? 0 : 2), 1.6, 5, peau[3]).trait(x - 3.4 + i * 3.4, y + 10, x - 3.4 + i * 3.4, y + 16, peau[1]);
  c.ovale(x - cote * 7, y + 6, 2, 4.6, peau[3]);
}

export const COEUR = ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'];
export const ANCRE = ['...aa...', '..a..a..', '...aa...', '.aaaaaa.', '...aa...', '...aa...', 'a..aa..a', 'aa.aa.aa', '.aaaaaa.', '...aa...'];
function tatouer(c: Calque, x: number, y: number, dessin: readonly string[], teinte: string): void {
  dessin.forEach((ligne, j) => [...ligne].forEach((l, i) => l === 'a' && c.point(x + i, y + j, teinte)));
}

export interface PosePaire {
  /** De quel côté elle penche : -1, 0 ou 1. */
  balance: number;
  /** Elle se contracte : attention dessous. */
  serre: boolean;
  /** Elle pousse. Fort. */
  effort?: boolean;
  /** Une image sur deux, pour la montre et les paillettes. */
  tic: number;
}

export function dessinerPaire(nom: NomPaire, { balance, serre, effort = false, tic }: PosePaire): Calque {
  if (nom === 'siffleuse') return dessinerPetitePaire(balance, serre);
  const { l, h, milieu: m, bas } = PAIRE;
  const c = new Calque(l, h);
  const peau = effort ? ROUGE : PEAUX[nom];
  const reflet = { presse: '#7CE0E8', fontaine: '#FFD070', constipe: '#C8FF50', raveuse: '#FF5AC8', punk: '#FF90A8', licorne: '#C8A0FF', regulier: '#8CD0FF' }[nom];
  const [rx, ry, ecart, monte] = serre ? [36, 44, 32, 5] : [40, 47, 36, 0];
  const y = (cote: number): number => bas - ry - monte + (cote === Math.sign(balance) ? 1.5 : balance ? -1.5 : 0) * Math.abs(balance);

  // Les cuisses, derrière, de chaque côté.
  for (const cote of [-1, 1] as const) boule(c, m + cote * 68, y(cote) - 20, 24, 56, peau);
  for (const cote of [-1, 1] as const) boule(c, m + cote * ecart, y(cote), rx, ry, peau, { reflet });
  // Une ligne au milieu, et c'est tout.
  for (let j = 0; j < bas - 12 - monte; j++) c.rect(m - 1 + Math.sin(j * 0.03) * balance, j, 2, 1, peau[0]);
  for (const cote of [-1, 1] as const) {
    // Le pli du dessous. Contractée, une fossette de chaque côté.
    c.trait(m + cote * 2, bas - 14 - monte, m + cote * 9, bas - 8 - monte, peau[1]);
    if (serre) {
      for (let a = -1.1; a < 1.1; a += 0.08) c.rect(m + cote * (ecart + 15 + Math.cos(a) * 7), y(cote) + 8 + Math.sin(a) * 13, 2, 1, peau[1]);
      c.rect(m + cote * (ecart - 10) - 1, y(cote) + 26, 3, 1, peau[1]).rect(m + cote * (ecart - 14) - 1, y(cote) + 20, 3, 1, peau[1]);
    }
  }

  const rentre = serre ? 3 : 0;
  const habille = (motif: Motif, encre: string, decale = 0): void => {
    for (const cote of [-1, 1] as const) vetement(c, cote, m, 63 - rentre, 88 - rentre, bas - 24 + decale + (cote === Math.sign(balance) ? 2 : 0), motif, encre);
  };
  switch (nom) {
    case 'presse': {
      const toile = uni('#1E3468', '#34549C', '#5E84CC');
      habille((x, yy, pli) => (x % 7 === 0 && pli > 1.3 ? '#F0A040' : toile(x, yy, pli)), '#101C3C');
      // La ceinture défaite pend, et la montre lui rappelle qu'il est en retard.
      c.rect(m - 88, 62, 24, 5, '#5A3018').rect(m - 88, 62, 24, 1, '#8A5230').rect(m - 70, 60, 8, 9, '#E0C060').rect(m - 68, 62, 4, 5, '#5A3018');
      avantBras(c, m + 78, 62, 1, peau);
      c.rect(m + 71, 52, 14, 9, '#14121C').rect(m + 72, 53, 12, 7, tic ? '#FF4A4A' : '#5A1420').rect(m + 74, 55, 2, 3, '#FFE8D8').rect(m + 77, 55, 1, 1, '#FFE8D8').rect(m + 77, 57, 1, 1, '#FFE8D8').rect(m + 79, 55, 3, 3, '#FFE8D8');
      break;
    }
    case 'fontaine': {
      // Là où était le maillot, la peau est restée toute blanche. Le reste a cuit.
      const blanc = PEAUX.punk;
      c.teinter(blanc[3], (px, py, avant) => py < 66 + Math.abs(px - m) * 0.16 && avant === couleur(peau[3])).teinter(blanc[4], (px, py, avant) => py < 66 + Math.abs(px - m) * 0.16 && avant === couleur(peau[4]));
      c.teinter(blanc[2], (px, py, avant) => py < 66 + Math.abs(px - m) * 0.16 && avant === couleur(peau[2]));
      // Ça pèle.
      for (let i = 0; i < 9; i++) { const [px, py] = [m + (hasard(i, 4) - 0.5) * 120, 80 + hasard(i, 5) * 16]; if (c.lire(px, py) === couleur(peau[3])) c.rect(px, py, 4, 2, '#FFD8CC').rect(px + 1, py + 2, 2, 1, '#C84848'); }
      const toile = uni('#0E6A78', '#1C98A0', '#48C8C4');
      habille((px, py, pli) => {
        const [fx, fy] = [((px % 13) + 13) % 13 - 6, ((py + Math.floor(px / 13) * 6) % 13) - 6];
        const d = Math.hypot(fx, fy);
        return d < 1.6 ? '#FFE05A' : d < 4.6 && Math.cos(Math.atan2(fy, fx) * 5) > -0.2 ? '#FF7AA0' : toile(px, py, pli);
      }, '#083840');
      break;
    }
    case 'constipe': {
      const toile = uni('#8AB800', '#C8F020', '#F0FF80');
      habille((px, py, pli) => {
        const bande = Math.abs(px - m);
        return bande > 76 && bande < 81 ? (pli > 0 ? '#FF5AB0' : '#C8287C') : toile(px, py, pli);
      }, '#3E5600');
      if (effort) for (const [px, py] of [[m - 52, 60], [m + 48, 54], [m - 20, 52], [m + 22, 66]] as const) c.rect(px, py + tic * 3, 3, 5, '#BDEBFF').rect(px + 1, py - 1 + tic * 3, 1, 1, '#BDEBFF').rect(px, py + 1 + tic * 3, 1, 2, '#FFFFFF');
      // Il serre les poings.
      avantBras(c, m - 79, 56 - (effort ? 4 : 0), -1, peau);
      break;
    }
    case 'raveuse': {
      // La résille est descendue avec le reste, et des bracelets lumineux tiennent le tout.
      const toile = uni('#1A1030', '#34205C', '#5A3A90');
      habille((px, py, pli) => ((px + py) % 8 < 2 || (px - py + 400) % 8 < 2 ? (pli > 0 ? '#E8D8FF' : '#A890D0') : toile(px, py, pli)), '#0E0820');
      const vifs = ['#5AFFE8', '#FF5AC8', '#C8FF3A'];
      for (const cote of [-1, 1] as const) vifs.forEach((v, i) => {
        const [x1, yy] = [m + cote * 76 - 13 + rentre * -cote, 40 + i * 9];
        c.rect(x1 - 1, yy - 1, 28, 6, couleur(v, 0.35)).rect(x1, yy, 26, 4, v).rect(x1 + (tic + i) % 3 * 8, yy + 1, 8, 1, '#FFFFFF');
      });
      break;
    }
    case 'punk': {
      const toile = uni('#8E1424', '#C8283A', '#E85A60');
      habille((px, py, pli) => {
        const [a, b] = [((px % 14) + 14) % 14, py % 14];
        return a < 2 && b < 2 ? '#FFE070' : a < 2 || b < 2 ? '#1A1424' : (a > 6 && a < 9) || (b > 6 && b < 9) ? '#6A0E1C' : toile(px, py, pli);
      }, '#200810');
      // La ceinture à clous a glissé.
      for (const cote of [-1, 1] as const) {
        const x1 = cote < 0 ? m - 89 : m + 62;
        c.rect(x1, 56, 27, 9, '#14101C').rect(x1, 56, 27, 1, '#3A3448');
        for (let i = 0; i < 4; i++) c.ovale(x1 + 4 + i * 6.4, 60, 2, 2, '#D8DCEC').point(x1 + 3 + i * 6.4, 59, '#FFFFFF');
      }
      tatouer(c, m + ecart - 2, 70 - monte, ANCRE, '#4A5A8C');
      break;
    }
    case 'licorne': {
      const toile = uni('#D8B8E8', '#F4E8FC', '#FFFFFF');
      habille((px, py, pli) => ((px + py * 2) % 9 === 0 ? '#F0A8D8' : toile(px, py, pli)), '#7A4A8C');
      // La queue arc-en-ciel du costume pend sur le côté.
      ['#FF6A8C', '#FFB04A', '#FFE85A', '#6AE07A', '#5AB8FF', '#B07AFF'].forEach((v, i) => {
        for (let j = 0; j < 84 - i * 3; j++) c.rect(m - 86 + i * 4 + Math.sin(j * 0.07 + tic * 0.6 + i * 0.2) * (1 + j * 0.05), j, 4, 1, v);
      });
      for (let i = 0; i < 16; i++) {
        const [px, py] = [m + (hasard(i, 21) - 0.5) * 130, 46 + hasard(i, 22) * 52];
        if (c.lire(px, py) !== 0) c.point(px, py, '#FFFFFF');
        if ((i + tic) % 2 === 0) c.rect(px - 1, py, 3, 1, ['#FFF0A8', '#FFC8F0', '#B8F0FF'][i % 3]!).rect(px, py - 1, 1, 3, ['#FFF0A8', '#FFC8F0', '#B8F0FF'][i % 3]!);
      }
      break;
    }
    case 'regulier': {
      // Pyjama rayé, journal plié : il vient tous les jours à la même heure.
      const toile = uni('#8A98B8', '#C8D4EC', '#F0F6FF');
      habille((px, py, pli) => (((px % 6) + 6) % 6 < 2 ? '#3E68B0' : toile(px, py, pli)), '#2A3654');
      c.forme([[m + 62, 40], [m + 90, 34], [m + 92, 70], [m + 66, 76]], '#E8E4DC').trait(m + 66, 46, m + 86, 42, '#4A4650', 2);
      for (let i = 0; i < 6; i++) c.trait(m + 67, 52 + i * 4, m + 88 - (i % 3) * 4, 48 + i * 4, '#9A96A0');
      tatouer(c, m - ecart - 6, 72 - monte, COEUR, '#C8384C');
    }
  }
  return c;
}

/** Celle que Colombin appelle : un petit derrière, sous un grand tee-shirt du festival. */
function dessinerPetitePaire(balance: number, serre: boolean): Calque {
  const { l, h, milieu: m, bas } = PETITE;
  const c = new Calque(l, h);
  const peau = PEAUX.siffleuse;
  const [rx, ry, ecart] = serre ? [15, 17, 13] : [17, 19, 15];
  for (const cote of [-1, 1] as const) {
    boule(c, m + cote * 27, bas - 32, 10, 26, peau);
    boule(c, m + cote * ecart, bas - ry + (cote === Math.sign(balance) ? 1 : 0) - (serre ? 2 : 0), rx, ry, peau, { reflet: '#FFD84A' });
  }
  c.rect(m - 1, bas - 40, 2, 32, peau[0]);
  // Le tee-shirt.
  for (let y = 0; y < bas - 30; y++) for (let x = m - 32; x < m + 32; x++) {
    const pli = Math.sin(x * 0.42 + y * 0.03) * 1.2 + Math.sin(y * 0.15 + x * 0.2) * 0.4;
    const bord = x === m - 32 || x === m + 31 || y > bas - 33;
    c.point(x, y, bord ? '#4A2A08' : pli > 0.8 ? '#FFE890' : pli > -0.7 ? '#F0B830' : '#B87C14');
  }
  return c.coller(smileyCaca(20, '#FFFFFF', '#6A3A08'), m - 11, bas - 58);
}

/** La chaîne de la chasse d'eau, sa poignée, et la main qui tire. 34 × 120, accrochée en haut. */
export function dessinerChaine(main: boolean): Calque {
  const c = new Calque(40, 124);
  const x = 14;
  for (let y = -4; y < 74; y += 6) c.ovale(x, y, 2.4, 3.4, '#1A1828').ovale(x, y, 1.6, 2.6, '#D8DCEC').ovale(x, y, 0.4, 1.2, '#4A4868').rect(x - 0.5, y + 3, 1, 3, '#A8ACC4');
  // Une poignée en porcelaine.
  c.ovale(x, 80, 5, 4, '#1A1828').ovale(x, 80, 4, 3, '#E0B040').rect(x - 4, 82, 9, 20, '#1A1828').rect(x - 3, 83, 7, 18, '#F4F0FF').rect(x + 2, 83, 2, 18, '#B8B0D0').ovale(x, 102, 4.6, 3.4, '#1A1828').ovale(x, 102, 3.6, 2.4, '#E0B040');
  if (!main) return c;
  // La main : un poing bien fermé, et une manche.
  c.forme([[26, 0], [38, 0], [30, 84], [18, 84]], '#1A1828').forme([[27, 0], [37, 0], [29, 84], [19, 84]], '#D48C66').forme([[31, 0], [37, 0], [29, 84], [25, 84]], '#B0684A');
  c.forme([[26, 0], [39, 0], [36, 26], [24, 26]], '#8A3AB0').rect(24, 24, 13, 4, '#C878E8');
  c.ovale(16, 91, 10, 9, '#1A1828').ovale(16, 91, 9, 8, '#F0B48C');
  for (let i = 0; i < 4; i++) c.ovale(9, 85.5 + i * 4, 4.6, 2, '#1A1828').ovale(9, 85.5 + i * 4, 4, 1.5, '#F0B48C').point(6, 85 + i * 4, '#FFD8B8');
  return c.ovale(20, 84, 3, 5, '#D48C66');
}

/** La vague de la chasse : 48 × 16 de bleu, et son écume par-dessus. Elle avance vers la droite. */
export function dessinerVague(vue: number): Calque {
  const c = new Calque(60, 24);
  for (let i = 0; i < 48; i++) {
    const p = i / 47;
    // La crête est devant, elle se casse.
    const haut = 4 + 16 - 16 * Math.sin(Math.min(1, p * 1.35) * Math.PI * 0.5) * (p > 0.9 ? 1 - (p - 0.9) * 6 : 1) + Math.sin(i * 0.5 + vue * 1.6) * 0.8;
    for (let y = Math.max(3, haut); y < 20; y++) {
      const fond = y - haut;
      c.point(6 + i, y, fond < 1.5 ? '#FFFFFF' : fond < 4 ? '#9CE4FF' : fond < 9 ? '#3EA8F0' : '#1E70D0');
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = vue * 0.9 + i * 1.3;
    c.ovale(46 + Math.cos(a) * 7, 8 + Math.sin(a) * 5, 1.8, 1.6, i % 3 ? '#FFFFFF' : '#CFF4FF');
  }
  for (let i = 0; i < 5; i++) c.rect(9 + i * 9 + (vue * 3) % 9, 14 + (i % 2) * 3, 5, 1, '#8CD8FF');
  return c.contour('#0A2A60').contour('#FFF8DC');
}

/** Un point d'exclamation : quelqu'un l'a touchée. */
export const dessinerSursaut = (): Calque => new Calque(12, 26).forme([[2, 1], [9, 1], [7, 16], [4, 16]], '#FFE05A').ovale(5.5, 21, 2.6, 2.6, '#FFE05A').contour('#3A1408');
