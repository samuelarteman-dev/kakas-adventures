// La Terre vue de la station : une vraie boule, calculée pixel par pixel, qui tourne sous ses nuages.
import { Calque, couleur, hasard } from './calque';

/** Un nuage de hasard en trois dimensions, tout en douceur : aucune couture quand la boule tourne. */
function brume(x: number, y: number, z: number, graine: number): number {
  const [a, b, c] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const adoucir = (v: number): number => v * v * (3 - 2 * v);
  const [u, v, w] = [adoucir(x - a), adoucir(y - b), adoucir(z - c)];
  let somme = 0;
  for (let i = 0; i < 8; i++) {
    const [dx, dy, dz] = [i & 1, (i >> 1) & 1, i >> 2];
    somme += hasard(a + dx + 57 * (c + dz), b + dy, graine) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  }
  return somme;
}

// Chaque matière, du plein jour à la nuit.
const MATIERES = [
  ['#6CC4F0', '#3E97DA', '#2468B0', '#16356E', '#0E1C44'], // mer
  ['#A8CE72', '#76B05A', '#4C8248', '#22483E', '#10232E'], // terre
  ['#E8D898', '#CDB574', '#97844F', '#4A4838', '#1A2230'], // sable
  ['#FFFFFF', '#EAF5FC', '#B4CCE4', '#5B73A4', '#22305A'], // nuage
].map((tons) => tons.map((c) => couleur(c)));
const NUAGE = 3;

// Le globe déroulé à plat, calculé une seule fois : ce qu'il y a au sol, et les nuages, qui tournent à part.
const [CARTE_L, CARTE_H] = [512, 256];
let carte: { sol: Uint8Array; nuages: Uint8Array } | undefined;
function globe(): { sol: Uint8Array; nuages: Uint8Array } {
  if (carte) return carte;
  const [sol, nuages] = [new Uint8Array(CARTE_L * CARTE_H), new Uint8Array(CARTE_L * CARTE_H)];
  for (let j = 0; j < CARTE_H; j++) {
    const lat = ((j + 0.5) / CARTE_H - 0.5) * Math.PI;
    const [y, rayon] = [Math.sin(lat), Math.cos(lat)];
    for (let i = 0; i < CARTE_L; i++) {
      const lon = (i / CARTE_L) * Math.PI * 2;
      const [x, z] = [Math.sin(lon) * rayon, Math.cos(lon) * rayon];
      const relief = brume(x * 2 + 9, y * 2 + 9, z * 2 + 9, 501) * 0.65 + brume(x * 5 + 9, y * 5 + 9, z * 5 + 9, 502) * 0.35;
      sol[j * CARTE_L + i] = relief > 0.62 ? 2 : relief > 0.55 ? 1 : 0;
      nuages[j * CARTE_L + i] = Math.abs(y) > 0.93 || brume(x * 3 + 9, y * 6 + 9, z * 3 + 9, 503) * 0.6 + brume(x * 8 + 9, y * 12 + 9, z * 8 + 9, 504) * 0.4 > 0.6 ? 1 : 0;
    }
  }
  return (carte = { sol, nuages });
}

/** Peint la boule dans `c`, centre en (cx, cy). `tour` va de 0 à 1. Seul ce qui tombe dans `dans` est peint. */
export function peindreTerre(c: Calque, cx: number, cy: number, r: number, tour: number, dans: (x: number, y: number) => boolean = () => true): Calque {
  const { sol, nuages } = globe();
  const air = couleur('#A8E4FF');
  for (let y = Math.max(0, Math.floor(cy - r - 2)); y <= Math.min(c.h - 1, cy + r + 2); y++) {
    for (let x = Math.max(0, Math.floor(cx - r - 2)); x <= Math.min(c.l - 1, cx + r + 2); x++) {
      if (!dans(x, y)) continue;
      const [nx, ny] = [(x - cx) / r, (y - cy) / r];
      const d2 = nx * nx + ny * ny;
      if (d2 > 1) {
        // Un filet d'air tout autour, du côté du jour.
        if (d2 < (1 + 1.6 / r) ** 2 && nx * -0.5 + ny * -0.62 > -0.35) c.point(x, y, air);
        continue;
      }
      const nz = Math.sqrt(1 - d2);
      const lon = Math.atan2(nx, nz) / (Math.PI * 2) + 2;
      const rangee = Math.min(CARTE_H - 1, Math.floor((Math.asin(ny) / Math.PI + 0.5) * CARTE_H)) * CARTE_L;
      const nuage = nuages[rangee + (Math.floor((lon + tour * 2) * CARTE_L) % CARTE_L)]!;
      const matiere = nuage ? NUAGE : sol[rangee + (Math.floor((lon + tour) * CARTE_L) % CARTE_L)]!;
      const jour = nx * -0.5 + ny * -0.62 + nz * 0.6;
      const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
      const ombre = (1 - Math.max(-0.15, jour)) * 3.6 - 0.6;
      const ton = Math.max(0, Math.min(4, Math.floor(ombre) + (ombre % 1 > trame ? 1 : 0)));
      c.point(x, y, MATIERES[matiere]![ton]!);
    }
  }
  return c;
}

/** Une Terre entière, seule sur son calque. */
export const dessinerTerre = (r: number, tour = 0): Calque => peindreTerre(new Calque(2 * r + 6, 2 * r + 6), r + 3, r + 3, r, tour);

/** L'intérieur d'un hublot : le ciel noir, ses étoiles, et la Terre dont on ne voit qu'un bout, ou un panneau solaire. */
export function vueDuHublot(r: number, tour: number, part = 1.7, vue: 'Terre' | 'étoiles' = 'Terre'): Calque {
  const c = new Calque(2 * r + 1, 2 * r + 1);
  const dans = (x: number, y: number): boolean => (x - r) ** 2 + (y - r) ** 2 <= (r + 0.3) ** 2;
  // Les étoiles glissent elles aussi : c'est la station qui tourne.
  const glisse = Math.round(tour * 480);
  for (let y = 0; y < c.h; y++) {
    for (let x = 0; x < c.l; x++) {
      if (!dans(x, y)) continue;
      const tirage = hasard((x + glisse) % 480, y, 510);
      c.point(x, y, tirage > 0.995 ? '#FFFFFF' : tirage > 0.985 ? '#A9B8E8' : y < r * 0.7 ? '#0C1230' : y < r * 1.4 ? '#10173C' : '#151F50');
    }
  }
  if (vue === 'Terre') peindreTerre(c, r * 1.25, r * (part + 0.35), r * part, tour, dans);
  else {
    // Un panneau solaire : la station se paie sa propre lumière.
    const [px, py] = [r * 0.9, r * 1.3];
    for (let y = 0; y < c.h; y++) {
      for (let x = 0; x < c.l; x++) {
        const [u, v] = [(x - px) * 0.92 + (y - py) * 0.4, (y - py) * 0.92 - (x - px) * 0.4];
        if (!dans(x, y) || Math.abs(v) > r * 0.32) continue;
        const bord = Math.abs(v) > r * 0.32 - 1 || Math.abs(v) < 0.6;
        c.point(x, y, bord ? '#C8A85A' : Math.floor(u + 200) % 7 === 0 ? '#8E7638' : (Math.floor(u + 200) + Math.floor(v + 200)) % 14 < 2 ? '#5C86D8' : '#2C4C9C');
      }
    }
  }
  // Un reflet sur la vitre.
  for (let i = 0; i < r * 0.7; i++) {
    for (const k of [0, 2, 6]) {
      const [x, y] = [Math.round(r * 0.35 + i * 0.6 + k), Math.round(r * 0.95 - i)];
      if (dans(x, y) && (x + y) % 2 === 0) c.point(x, y, '#C8E0F4');
    }
  }
  return c;
}
