// Une boule bien ronde, éclairée par en haut à gauche. Le festival est plein de choses rondes.
import { couleur, type Calque, type Couleur } from './calque';

/** Bord, ombre, demi-ombre, teinte, lumière. */
export type Rampe = readonly [string, string, string, string, string];

/** `reflet` : une lueur de néon au ras du dessous. `bord` : un liseré sombre tout autour. */
export function boule(c: Calque, cx: number, cy: number, rx: number, ry: number, rampe: Rampe, { reflet, bord = true }: { reflet?: string; bord?: boolean } = {}): Calque {
  const tons = rampe.map((p) => couleur(p));
  const lueur = reflet && couleur(reflet);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const [nx, ny] = [(x - cx) / (rx + 0.25), (y - cy) / (ry + 0.25)];
    const d = nx * nx + ny * ny;
    if (d > 1) continue;
    const nz = Math.sqrt(1 - d);
    // Un tramage léger, juste entre deux tons.
    const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 - 0.4;
    const lumiere = nz * 0.75 - nx * 0.22 - ny * 0.34 + trame * 0.05;
    let ton: Couleur = lumiere > 0.92 ? tons[4]! : lumiere > 0.56 ? tons[3]! : lumiere > 0.3 ? tons[2]! : tons[1]!;
    if (lueur && ny > 0.62 && d > 0.8 && d < 0.93) ton = lueur;
    if (bord && d > 0.955) ton = tons[0]!;
    c.point(x, y, ton);
  }
  return c;
}
