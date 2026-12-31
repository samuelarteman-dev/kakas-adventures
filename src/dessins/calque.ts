// Un calque de pixel art, dessiné en code. Sans navigateur : les tests comparent les pixels.

/** Une couleur prête pour l'écran. 0 = transparent. */
export type Couleur = number;

const cache = new Map<string, Couleur>();

/** « #RRGGBB » vers le format des images du navigateur. `opacite` va de 0 à 1. */
export function couleur(hexa: string, opacite = 1): Couleur {
  const cle = `${hexa}${opacite}`;
  let c = cache.get(cle);
  if (c === undefined) {
    const n = parseInt(hexa.slice(1), 16);
    c = ((Math.round(opacite * 255) << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    cache.set(cle, c);
  }
  return c;
}

export class Calque {
  readonly pixels: Uint32Array<ArrayBuffer>;
  /** Les rangées du haut qui ne comptent pas dans la taille du mot : l'accent d'une majuscule. */
  depasse = 0;

  constructor(
    readonly l: number,
    readonly h: number,
  ) {
    this.pixels = new Uint32Array(l * h);
  }

  lire(x: number, y: number): Couleur {
    return x < 0 || y < 0 || x >= this.l || y >= this.h ? 0 : this.pixels[y * this.l + x]!;
  }

  point(x: number, y: number, c: Couleur | string): this {
    [x, y] = [Math.round(x), Math.round(y)];
    if (x >= 0 && y >= 0 && x < this.l && y < this.h) this.pixels[y * this.l + x] = typeof c === 'string' ? couleur(c) : c;
    return this;
  }

  rect(x: number, y: number, l: number, h: number, c: Couleur | string): this {
    const teinte = typeof c === 'string' ? couleur(c) : c;
    [x, y, l, h] = [Math.round(x), Math.round(y), Math.round(l), Math.round(h)];
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) {
      for (let i = Math.max(0, x); i < Math.min(this.l, x + l); i++) this.pixels[j * this.l + i] = teinte;
    }
    return this;
  }

  /** Ovale plein, centré en (cx, cy). */
  ovale(cx: number, cy: number, rx: number, ry: number, c: Couleur | string): this {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) this.point(x, y, c);
      }
    }
    return this;
  }

  /** Trait droit, d'une épaisseur donnée. */
  trait(x1: number, y1: number, x2: number, y2: number, c: Couleur | string, epaisseur = 1): this {
    const pas = Math.max(1, Math.abs(Math.round(x2) - Math.round(x1)), Math.abs(Math.round(y2) - Math.round(y1)));
    for (let i = 0; i <= pas; i++) {
      this.rect(Math.round(x1 + ((x2 - x1) * i) / pas), Math.round(y1 + ((y2 - y1) * i) / pas), epaisseur, epaisseur, c);
    }
    return this;
  }

  /** Forme pleine à partir de ses coins. */
  forme(coins: readonly (readonly [number, number])[], c: Couleur | string): this {
    const ys = coins.map((p) => p[1]);
    for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const coupes: number[] = [];
      coins.forEach(([x1, y1], i) => {
        const [x2, y2] = coins[(i + 1) % coins.length]!;
        if (y1 <= y !== y2 <= y) coupes.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      });
      coupes.sort((a, b) => a - b);
      for (let i = 0; i + 1 < coupes.length; i += 2) {
        const g = Math.round(coupes[i]!);
        this.rect(g, y, Math.round(coupes[i + 1]!) - g + 1, 1, c);
      }
    }
    return this;
  }

  coller(autre: Calque, x = 0, y = 0, miroir = false): this {
    for (let j = 0; j < autre.h; j++) {
      for (let i = 0; i < autre.l; i++) {
        const c = autre.lire(miroir ? autre.l - 1 - i : i, j);
        if (c !== 0) this.point(x + i, y + j, c);
      }
    }
    return this;
  }

  /** Entoure tout ce qui est dessiné d'un trait d'un pixel. */
  contour(c: Couleur | string): this {
    const plein = new Uint32Array(this.pixels);
    const estPlein = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < this.l && y < this.h && plein[y * this.l + x] !== 0;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.l; x++) {
        if (estPlein(x, y)) continue;
        if (estPlein(x - 1, y) || estPlein(x + 1, y) || estPlein(x, y - 1) || estPlein(x, y + 1)) this.point(x, y, c);
      }
    }
    return this;
  }

  /** Repeint les pixels déjà dessinés, là où `quand` répond oui. */
  teinter(c: Couleur | string, quand: (x: number, y: number, avant: Couleur) => boolean): this {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.l; x++) {
        const avant = this.lire(x, y);
        if (avant !== 0 && quand(x, y, avant)) this.point(x, y, c);
      }
    }
    return this;
  }

  /** Ce qui reste du dessin quand une part (de 0 à 1) a déjà fondu. Le bas part en premier. */
  eroder(part: number, graine = 0): Calque {
    const reste = this.copie();
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.l; x++) {
        if (hasard(x >> 1, y >> 1, graine) * 0.6 + (1 - y / this.h) * 0.4 < part) reste.point(x, y, 0);
      }
    }
    return reste;
  }

  copie(): Calque {
    return new Calque(this.l, this.h).coller(this);
  }
}

/** Un dessin écrit en lettres : un caractère par pixel, `.` pour le vide. */
export function depuisTexte(rangees: readonly string[], palette: Readonly<Record<string, string>>): Calque {
  const calque = new Calque(rangees[0]!.length, rangees.length);
  rangees.forEach((rangee, y) => {
    for (let x = 0; x < rangee.length; x++) {
      const lettre = rangee[x]!;
      if (lettre === '.') continue;
      const c = palette[lettre];
      if (!c) throw new Error(`Couleur inconnue : ${lettre}`);
      calque.point(x, y, c);
    }
  });
  return calque;
}

/** Hasard stable : la même case donne toujours la même valeur, de 0 à 1. */
export function hasard(a: number, b = 0, c = 0): number {
  let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Ternit un dessin vers une couleur sombre : il reste au fond. `part` : 0 intact, 1 disparu. */
export function eteindre(c: Calque, vers: string, part: number): Calque {
  const cible = couleur(vers);
  const mele = (a: number, dec: number): number => Math.round(((a >>> dec) & 255) * (1 - part) + ((cible >>> dec) & 255) * part);
  const g = new Calque(c.l, c.h);
  c.pixels.forEach((p, i) => {
    if (p !== 0) g.pixels[i] = ((p & 0xff000000) | (mele(p, 16) << 16) | (mele(p, 8) << 8) | mele(p, 0)) >>> 0;
  });
  return g;
}

/** Le même dessin en plus petit : chaque pixel est la moyenne d'un carré de `n` pixels. */
export function reduire(c: Calque, n: number): Calque {
  const petit = new Calque(Math.floor(c.l / n), Math.floor(c.h / n));
  for (let y = 0; y < petit.h; y++) for (let x = 0; x < petit.l; x++) {
    let [r, v, b, pleins] = [0, 0, 0, 0];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const p = c.lire(x * n + i, y * n + j);
      if (p === 0) continue;
      [r, v, b, pleins] = [r + (p & 255), v + ((p >> 8) & 255), b + ((p >> 16) & 255), pleins + 1];
    }
    if (pleins * 2 >= n * n) petit.point(x, y, (0xff000000 | (Math.round(b / pleins) << 16) | (Math.round(v / pleins) << 8) | Math.round(r / pleins)) >>> 0);
  }
  return petit;
}

/** Dégradé vertical par bandes, avec un tramage de pixels entre deux bandes. */
export function degrade(c: Calque, teintes: readonly string[], haut = 0, bas = c.h): void {
  const n = teintes.length;
  for (let y = haut; y < bas; y++) {
    const p = ((y - haut) / (bas - haut)) * (n - 1);
    for (let x = 0; x < c.l; x++) {
      const trame = ((x & 1) * 2 + ((x ^ y) & 1)) / 4 + 0.125;
      c.point(x, y, teintes[Math.min(n - 1, Math.floor(p) + (p % 1 > trame ? 1 : 0))]!);
    }
  }
}
