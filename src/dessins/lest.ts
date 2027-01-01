// La crotte d'appoint : un petit tas mat. Ni yeux, ni pieds, ni contour, et un dessus tout plat : rien de Kaka en petit.
import { Calque, hasard } from './calque';

/** Terreux et sans éclat, loin du brun chaud de Kaka. */
export const MAT = { dessus: '#8E7866', corps: '#75604F', ombre: '#5A4839', creux: '#443529' } as const;

/** `usure` : 0 entière, 1 entamée, 2 presque partie. `cote` du dessin : 16 × 16 px, une tuile. */
export function dessinerLest(usure: 0 | 1 | 2 = 0): Calque {
  const c = new Calque(16, 16);
  // Trois boudins mous, de plus en plus larges. Le premier est plat : on y tient debout.
  const etages = ([
    [[3, 0, 10, 6], [1, 5, 14, 6], [0, 10, 16, 6]],
    [[4, 1, 8, 6], [1, 6, 14, 5], [0, 10, 16, 6]],
    [[4, 5, 7, 4], [1, 8, 13, 4], [0, 11, 16, 5]],
  ] as const)[usure];
  // Du bas vers le haut : chacun s'affaisse un peu sur celui d'en dessous, plus à droite qu'à gauche.
  for (const [i, [x, y, l, h]] of [...etages.entries()].reverse()) {
    for (let dx = 0; dx < l; dx++) {
      const bord = Math.min(dx, l - 1 - dx);
      const arrondi = bord === 0 ? 2 : bord === 1 ? 1 : 0;
      const pend = i < 2 && dx > l * 0.45 && bord > 0 ? 1 : 0;
      const [haut, bas] = [y + arrondi, y + h - 1 - (i === 2 ? Math.min(arrondi, 1) : arrondi) + pend];
      c.rect(x + dx, haut, 1, bas - haut + 1, MAT.corps);
      c.point(x + dx, bas, i === 2 ? MAT.ombre : MAT.creux).point(x + dx, bas - 1, MAT.ombre);
      if (bord > 1 && dx < l * 0.7) c.point(x + dx, haut, i === 0 ? MAT.dessus : '#806A58');
    }
  }
  // Un grain rugueux, pour qu'il reste mat même en gros plan.
  c.teinter(MAT.ombre, (x, y, avant) => avant !== 0 && hasard(x, y, 59) > 0.9);
  // Entamée, elle s'effrite par les bords, jamais au milieu : des trous à cet endroit feraient des yeux.
  if (usure > 0) for (let i = 0; i < usure * 3; i++) c.point(Math.floor(hasard(i, usure, 7) * 3) + (i % 2 ? 13 : 0), 9 + Math.floor(hasard(i, usure, 11) * 5), 0);
  return c;
}
