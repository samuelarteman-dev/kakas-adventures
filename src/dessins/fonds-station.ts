// Les décors du niveau 2 : la cabine, le conduit, le labo, la serre, la salle d'ODILE et le cargo.
// Ce qui bouge est dans « affichage/vie-station.ts ». Aucun texte, aucun drapeau, aucune marque.
import { TUILE } from '../reglages';
import type { NomDecor } from '../regles/monde';
import { Calque, degrade, depuisTexte, hasard } from './calque';

type Trio = readonly [sombre: string, moyen: string, clair: string];
export type DecorStation = Extract<NomDecor, 'cabine' | 'conduit' | 'labo' | 'serre' | 'salleOdile' | 'cargo'>;
export const estStation = (decor: NomDecor): decor is DecorStation => decor in GYROPHARES;

// Les lieux animés : place dans le plan de fond, en px.

/** Hublots : x, y, rayon, et ce qu'on y voit. Une seule Terre à l'écran à la fois : il n'y en a qu'une. */
export const HUBLOTS: Record<'cabine' | 'conduit' | 'cargo', readonly (readonly [number, number, number, 'Terre' | 'étoiles'])[]> = {
  cabine: [[122, 84, 30, 'Terre'], [378, 84, 30, 'étoiles']],
  conduit: [[108, 92, 44, 'Terre'], [364, 92, 44, 'étoiles']],
  cargo: [[292, 78, 28, 'Terre']],
};
/** Les gyrophares, accrochés au plafond du plan du milieu. */
export const GYROPHARES: Record<DecorStation, readonly (readonly [number, number])[]> = {
  cabine: [[70, 30], [326, 30]],
  conduit: [[64, 34], [320, 34]],
  labo: [[28, 30], [284, 30]],
  serre: [[128, 30], [384, 30]],
  salleOdile: [[20, 40], [276, 40]],
  cargo: [[100, 34], [356, 34]],
};
export const ECRANS = { labo: [[52, 56], [308, 60]], salleOdile: [[196, 66]] } as const;
export const FLACONS = [[36, 118, '#5FD0B0'], [58, 118, '#E48AB8'], [196, 118, '#A98AE0'], [300, 118, '#5FD0B0'], [322, 118, '#7CC4F0'], [452, 118, '#E48AB8']] as const;
export const CENTRIFUGE = { x: 236, y: 112 } as const;
export const VENTILATEURS = [[108, 92, 34], [406, 92, 34]] as const;
export const VOYANTS = [[262, 60], [292, 60], [322, 60]] as const;
/** Les bacs de la serre : x, y du terreau, puis largeur. Leurs plantes vivent dans « vie-station.ts ». */
export const BACS = [[14, 96, 92], [14, 144, 92], [150, 118, 84], [270, 96, 92], [270, 144, 92], [406, 118, 84]] as const;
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
  /** On y dort, on s'y lave, on y perd ses chaussettes. */
  cabine(loin, milieu, pres) {
    degrade(loin, ['#FBF8F0', '#F4EFE3', '#ECE6D6', '#E2DBC8']);
    for (let x = 0; x < loin.l; x += 64) for (let y = 8; y < 216; y += 52) panneau(loin, x + 2, y, 60, 48, (x / 64 + y) % 3 ? '#F6F2E7' : '#EFEADC', '#D8D0BC', '#FFFFFF');
    for (let i = 0; i < 26; i++) loin.rect(Math.floor(hasard(i, 601) * 8) * 64 + 8 + hasard(i, 602) * 40, 14 + Math.floor(hasard(i, 603) * 4) * 52 + 34, 6, 1, '#CFC7B2');
    for (const [x, y, r] of HUBLOTS.cabine) hublot(loin, x, y, r, ['#8FB6CC', '#C4E0EE', '#FFFFFF']);
    // Le sac de couchage, sanglé au mur : ici, dormir debout est un métier.
    for (const x of [18, 274]) {
      milieu.ovale(x + 14, 66, 14, 12, '#6FA6C8').rect(x, 66, 29, 66, '#6FA6C8').ovale(x + 14, 132, 14, 8, '#6FA6C8');
      milieu.ovale(x + 13, 66, 12, 10, '#A9D3EC').rect(x + 1, 66, 25, 66, '#A9D3EC').ovale(x + 13, 131, 12, 6, '#A9D3EC');
      for (let y = 78; y < 136; y += 9) milieu.rect(x + 1, y, 25, 1, '#8CC0DE');
      milieu.ovale(x + 13, 64, 8, 6, '#FDFBF4').ovale(x + 13, 66, 7, 4, '#E8E2D2');
      for (const y of [88, 118]) milieu.rect(x - 2, y, 33, 4, '#E8E2D2').rect(x - 2, y + 3, 33, 1, '#B8B09C').rect(x + 11, y - 1, 6, 6, '#8FA9B8').rect(x + 12, y, 4, 4, '#D8E6EE');
    }
    // Les casiers, dont un ne ferme plus.
    for (const x of [196, 452]) {
      milieu.rect(x - 1, 45, 50, 98, '#9FBFD0').rect(x, 46, 48, 96, '#E3EFF5');
      for (let k = 0; k < 6; k++) {
        const [cx, cy] = [x + 2 + (k % 2) * 23, 48 + Math.floor(k / 2) * 31];
        panneau(milieu, cx, cy, 21, 29, k === 3 ? '#7FA0B4' : '#F5FAFC', '#A9C7D6', '#FFFFFF');
        if (k === 3) milieu.rect(cx + 3, cy + 16, 15, 10, '#5F8096').ovale(cx + 9, cy + 16, 6, 5, '#EFE3D2').rect(cx + 6, cy + 20, 10, 5, '#D8A9B4').rect(cx + 20, cy + 1, 6, 27, '#F5FAFC').rect(cx + 25, cy + 1, 1, 27, '#A9C7D6');
        else milieu.rect(cx + 15, cy + 12, 2, 6, '#8FB6CC').rect(cx + 4, cy + 5, 8, 1, '#C4DCE8').rect(cx + 4, cy + 7, 8, 1, '#C4DCE8');
      }
    }
    // Le coin toilette : miroir, savon, brosse, et le rouleau de papier, qui aura son heure.
    for (const x of [66, 338]) {
      milieu.rect(x + 1, 64, 26, 34, '#8FB6CC').rect(x + 3, 66, 22, 30, '#CDE8F4').trait(x + 7, 88, x + 17, 72, '#FFFFFF', 2);
      milieu.rect(x - 2, 106, 34, 4, '#9FBFD0').rect(x - 2, 106, 34, 1, '#FFFFFF').rect(x + 3, 98, 5, 8, '#F0B8C0').rect(x + 4, 96, 3, 2, '#C98A98').rect(x + 14, 100, 1, 6, '#7FB4D6').rect(x + 17, 99, 1, 7, '#E8A0AC');
      milieu.ovale(x + 12, 124, 8, 8, '#B8B09C').ovale(x + 12, 124, 7, 7, '#FFFFFF').ovale(x + 12, 124, 2, 2, '#B8B09C').rect(x + 5, 124, 5, 16, '#FFFFFF').rect(x + 5, 140, 5, 1, '#D8D0BC');
    }
    socleDeGyrophare(milieu, GYROPHARES.cabine, ['#8FA9B8', '#D8E6EE', '#FFFFFF']);
    tuyau(pres, 16, 7, ['#7FB4D6', '#B9DDF0', '#FFFFFF'], 128, 40);
    for (const x of [30, 158, 300, 430]) cable(pres, x, x + 70, 23, 12, '#A9C7D6', '#D8EAF2');
    // Des poignées, partout : sans elles, on resterait au milieu de la pièce.
    for (const x of [96, 236, 372, 488]) pres.rect(x, 24, 3, 11, '#5F9CC4').rect(x + 1, 24, 1, 11, '#A9D3EC').ovale(x + 1, 40, 6, 6, '#5F9CC4').ovale(x + 1, 40, 4, 4, '#EFEADC');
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
    socleDeGyrophare(milieu, GYROPHARES.conduit, ['#0A0F2A', '#33458E', '#8FA6E0']);
    tuyau(pres, 18, 9, ['#0E1538', '#2C3B7C', '#6B82C8'], 96, 20);
    for (let x = 40; x < pres.l; x += 170) pres.rect(x, 26, 2, 14, '#2C3B7C').rect(x + 26, 26, 2, 14, '#2C3B7C').rect(x, 39, 28, 3, '#4A5EA8').rect(x, 39, 28, 1, '#8FA6E0');
  },

  /** On y mesure tout, surtout ce qui ne sert à rien. */
  labo(loin, milieu, pres) {
    degrade(loin, ['#F1F5F3', '#E6EDEA', '#DAE4DF', '#CBD8D2']);
    for (let x = 0; x < loin.l; x += 32) for (let y = 4; y < 216; y += 32) loin.rect(x, y, 31, 1, '#F8FBFA').rect(x + 31, y, 1, 32, '#C3D2CB').rect(x, y + 31, 32, 1, '#C3D2CB');
    // Des vitrines, au loin, pleines de bocaux qu'on n'ouvre plus.
    for (const x of [112, 372]) {
      loin.rect(x - 2, 46, 76, 72, '#9DBDB0').rect(x, 48, 72, 68, '#D5EAE1');
      for (const y of [70, 93, 115]) loin.rect(x, y, 72, 2, '#9DBDB0');
      for (let i = 0; i < 18; i++) {
        const [bx, by] = [x + 3 + (i % 6) * 12, 70 + Math.floor(i / 6) * 23 - (Math.floor(i / 6) > 1 ? 1 : 0)];
        const h = 7 + Math.floor(hasard(i, x, 611) * 8);
        loin.rect(bx, by - h, 7, h, ['#A6D8C6', '#D8C0DA', '#B9D4EA', '#E3D3BE'][i % 4]!).rect(bx, by - h, 2, h, '#EFF8F4').rect(bx + 1, by - h - 2, 5, 2, '#8FA9A0');
      }
      loin.trait(x + 8, 110, x + 38, 50, '#EAF6F1').trait(x + 12, 110, x + 42, 50, '#EAF6F1').rect(x + 35, 48, 2, 68, '#9DBDB0');
    }
    // Les paillasses, avec leurs tiroirs.
    for (const [x, l] of [[16, 86], [176, 88], [280, 86], [430, 66]] as const) {
      milieu.rect(x, 118, l, 5, '#6FA58F').rect(x, 118, l, 1, '#F4FBF8').rect(x, 119, l, 2, '#A9DCC8').rect(x + 3, 123, l - 6, 60, '#B4CCC2').rect(x + 3, 123, l - 6, 3, '#93B0A4');
      for (let k = 0; k * 21 < l - 26; k++) panneau(milieu, x + 6 + k * 21, 129, 19, 24, '#DCE9E3', '#8FAEA1', '#F4FBF8'), milieu.rect(x + 12 + k * 21, 134, 7, 2, '#6FA58F');
    }
    for (const [x, y, teinte] of FLACONS) flacon(milieu, x, y, teinte);
    // Le microscope, penché sur un grain de maïs.
    for (const x of [78, 344]) {
      milieu.rect(x - 1, 115, 18, 3, '#4E7264').rect(x + 10, 98, 4, 17, '#4E7264').rect(x + 11, 98, 1, 17, '#A9C9BC').trait(x + 11, 100, x + 4, 94, '#4E7264', 4).trait(x + 2, 93, x + 6, 106, '#6F9C8A', 4).rect(x, 90, 6, 3, '#35554A').rect(x + 1, 110, 10, 2, '#8FB8A8').rect(x + 5, 109, 2, 1, '#D8A93A');
    }
    // Le portoir de tubes.
    for (const x of [204, 462]) {
      for (let k = 0; k < 4; k++) milieu.rect(x + k * 5, 104, 3, 12, '#EFF8F4').rect(x + k * 5, 110, 3, 6, ['#5FD0B0', '#E48AB8', '#A98AE0', '#7CC4F0'][k]!);
      milieu.rect(x - 2, 107, 22, 2, '#6F9C8A').rect(x - 2, 115, 22, 3, '#6F9C8A');
    }
    milieu.rect(CENTRIFUGE.x - 14, 108, 29, 10, '#5E8878').rect(CENTRIFUGE.x - 13, 109, 27, 8, '#E4F0EA').rect(CENTRIFUGE.x + 5, 112, 6, 2, '#5FC8A0');
    // Les écrans : une courbe y passe la journée.
    for (const [x, y] of ECRANS.labo) milieu.rect(x - 2, y - 2, 44, 32, '#5E8878').rect(x, y, 40, 28, '#17352C').rect(x + 16, y - 20, 8, 18, '#93B0A4').rect(x + 16, y - 20, 2, 18, '#DCE9E3');
    // Le bras du robot pipette, au plafond.
    milieu.rect(170, 20, 80, 4, '#6F9C8A').rect(170, 20, 80, 1, '#DCE9E3').rect(420, 20, 80, 4, '#6F9C8A').rect(420, 20, 80, 1, '#DCE9E3');
    socleDeGyrophare(milieu, GYROPHARES.labo, ['#6F8C80', '#C9DAD2', '#FFFFFF']);
    tuyau(pres, 16, 6, ['#7FAE9C', '#C4E4D8', '#FFFFFF'], 110, 60);
    for (const x of [20, 210, 340]) cable(pres, x, x + 90, 21, 9, '#8FB8A8', '#D8EEE5');
    for (const x of [140, 396]) {
      // Une lampe scialytique, l'œil du chirurgien.
      pres.rect(x + 9, 20, 3, 12, '#7FAE9C').ovale(x + 10, 36, 16, 5, '#6F9C8A').ovale(x + 10, 35, 15, 4, '#DCEFE7').rect(x - 3, 39, 27, 2, '#FFFFFF');
    }
  },

  /** Le seul endroit où Kaka est regardé avec appétit. */
  serre(loin, milieu, pres) {
    degrade(loin, ['#EDF8D8', '#E1F2C6', '#D0E9B0', '#BADD98']);
    // La verrière : de grands arceaux, et la buée entre les deux.
    for (let x = 0; x < loin.l; x += 64) {
      loin.rect(x, 0, 2, 216, '#A9CC8C').rect(x, 0, 1, 216, '#F4FBE6');
      for (let i = 0; i < 64; i++) loin.rect(x + i, 26 + Math.round(Math.sin((i / 64) * Math.PI) * -16), 1, 2, '#A9CC8C');
      loin.trait(x + 12, 118, x + 44, 44, '#EDF8D8', 2).trait(x + 20, 118, x + 52, 44, '#EDF8D8', 1);
    }
    loin.rect(0, 74, loin.l, 2, '#A9CC8C').rect(0, 122, loin.l, 2, '#A9CC8C');
    for (let i = 0; i < 44; i++) {
      // Au fond, une jungle floue.
      const [x, y, r] = [hasard(i, 621) * loin.l, 124 + hasard(i, 622) * 40, 8 + hasard(i, 623) * 13];
      for (const dx of [0, -loin.l, loin.l]) loin.ovale(x + dx, y, r, r * 0.8, i % 3 ? '#A5CF84' : '#B4D996');
    }
    loin.rect(0, 150, loin.l, 106, '#9CC87C');
    for (const [x, y, l] of BACS) {
      // Un bac, son tuyau d'arrosage et sa lampe rose.
      const [montant, clair] = ['#6E9A5C', '#D4EBC0'];
      milieu.rect(x - 4, 40, 3, 150, montant).rect(x - 4, 40, 1, 150, clair).rect(x + l + 1, 40, 3, 150, montant).rect(x + l + 1, 40, 1, 150, clair);
      milieu.rect(x - 1, y, l + 2, 10, '#5E8A4E').rect(x, y + 1, l, 8, '#E4F1DA').rect(x, y + 1, l, 1, '#FFFFFF').rect(x, y + 7, l, 2, '#A9CC8C').rect(x + 1, y - 2, l - 2, 3, '#7A5A48').rect(x + 1, y - 2, l - 2, 1, '#94705A');
      milieu.rect(x + 2, y - 36, l - 4, 4, '#6E9A5C').rect(x + 2, y - 36, l - 4, 1, clair).rect(x + 6, y - 32, l - 12, 2, '#F49AC8').rect(x + 6, y - 31, l - 12, 1, '#FFD0E8');
    }
    socleDeGyrophare(milieu, GYROPHARES.serre, ['#5E8A4E', '#B4D996', '#F4FBE6']);
    tuyau(pres, 16, 5, ['#5E8A4E', '#A5CF84', '#F4FBE6'], 80, 30);
    // Des lianes, évadées de leur bac.
    for (let i = 0; i < 15; i++) {
      const [x, long] = [6 + i * 34 + hasard(i, 631) * 14, 10 + hasard(i, 632) * 26];
      for (let k = 0; k < long; k++) {
        const dx = Math.round(Math.sin(k * 0.3 + i) * 1.6);
        pres.rect(x + dx, 20 + k, 1, 1, '#4E8A3E');
        if (k % 5 === 2) pres.ovale(x + dx + (k % 10 === 2 ? -2 : 3), 21 + k, 2, 1.2, i % 2 ? '#62A64C' : '#7ABB5E');
      }
    }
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
    socleDeGyrophare(milieu, GYROPHARES.salleOdile, ['#5F96B4', '#C2E2F2', '#FFFFFF']);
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
    socleDeGyrophare(milieu, GYROPHARES.cargo, ['#120E08', '#8A6420', '#FFD84A']);
    pres.rect(0, 18, pres.l, 6, '#120E08').rect(0, 19, pres.l, 1, '#8A6420').rect(0, 22, pres.l, 1, '#40331A');
    for (const x of LAMPES_CARGO) pres.rect(x - 5, 24, 11, 4, '#120E08').rect(x - 4, 24, 9, 3, '#5A441C');
    for (const x of [52, 244, 436]) for (let k = 0; k < 9; k++) pres.ovale(x, 27 + k * 5, 2, 3, k % 2 ? '#5A441C' : '#8A6420').rect(x, 26 + k * 5, 1, 3, '#120E08');
  },
};

function flacon(c: Calque, x: number, y: number, teinte: string): void {
  c.rect(x - 2, y - 17, 5, 8, '#9DBDB0').rect(x - 1, y - 17, 3, 8, '#EFF8F4').rect(x - 3, y - 18, 7, 2, '#6F9C8A');
  c.forme([[x - 2, y - 10], [x + 2, y - 10], [x + 8, y - 1], [x - 8, y - 1]], '#9DBDB0').forme([[x - 1, y - 9], [x + 1, y - 9], [x + 6, y - 2], [x - 6, y - 2]], '#EFF8F4').forme([[x - 3, y - 6], [x + 3, y - 6], [x + 6, y - 2], [x - 6, y - 2]], teinte);
}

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
