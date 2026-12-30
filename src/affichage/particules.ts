// Nuages, éclaboussures, miettes : de petits carrés qui volent. Pour l'œil seulement, sans effet sur le jeu.
import type { Point } from '../regles/monde';
import { coller, rect, type Ctx } from './images';

interface Particule extends Point {
  vx: number;
  vy: number;
  poids: number;
  vie: number;
  duree: number;
  taille: number;
  couleur: string;
  image?: HTMLCanvasElement | undefined;
}

export interface Jet {
  nombre: number;
  couleurs: readonly string[];
  /** Vitesse maximale vers les côtés, et vers le haut, en px/s. */
  cote: number;
  haut: number;
  /** Vitesse commune à toutes, en px/s : vers la droite, vers le bas. */
  elan?: readonly [number, number];
  poids?: number;
  duree?: number;
  taille?: number;
  /** Largeur et hauteur de la zone de départ, en px. */
  etendue?: readonly [number, number];
  image?: HTMLCanvasElement;
}

const MAXIMUM = 400;

export class Particules {
  private liste: Particule[] = [];

  jeter(x: number, y: number, jet: Jet): void {
    const [l, h] = jet.etendue ?? [4, 4];
    const [ex, ey] = jet.elan ?? [0, 0];
    for (let i = 0; i < jet.nombre && this.liste.length < MAXIMUM; i++) {
      const duree = (jet.duree ?? 0.6) * (0.6 + Math.random() * 0.6);
      this.liste.push({
        x: x + (Math.random() - 0.5) * l,
        y: y + (Math.random() - 0.5) * h,
        vx: ex + (Math.random() * 2 - 1) * jet.cote,
        vy: ey - Math.random() * jet.haut,
        poids: jet.poids ?? 400,
        vie: duree,
        duree,
        taille: (jet.taille ?? 2) * (0.6 + Math.random() * 0.8),
        couleur: jet.couleurs[Math.floor(Math.random() * jet.couleurs.length)]!,
        image: jet.image,
      });
    }
  }

  avancer(ecoule: number): void {
    for (const p of this.liste) {
      p.vie -= ecoule;
      p.vy += p.poids * ecoule;
      p.x += p.vx * ecoule;
      p.y += p.vy * ecoule;
    }
    this.liste = this.liste.filter((p) => p.vie > 0);
  }

  dessiner(ctx: Ctx, camera: Point): void {
    for (const p of this.liste) {
      const [x, y] = [p.x - camera.x, p.y - camera.y];
      if (p.image) {
        coller(ctx, p.image, x - p.image.width / 2, y - p.image.height / 2);
        continue;
      }
      const t = Math.max(1, Math.round(p.taille * Math.min(1, (p.vie / p.duree) * 1.6)));
      rect(ctx, x - t / 2, y - t / 2, t, t, p.couleur);
    }
  }

  vider(): void {
    this.liste = [];
  }
}
