// Le grand moment des égouts : là-haut, quelqu'un tire la chasse. Une bosse file dans le tuyau du plafond, et les becs crachent.
// C'est une image : rien ne touche Kaka.
import { Calque } from '../dessins/calque';
import { OBJETS_EGOUTS } from '../dessins/objets-egouts';
import type { Paroi } from '../dessins/paroi';
import { HAUT_DU_TUYAU } from '../dessins/paroi-egouts';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import type { NomDecor, Point, Zone } from '../regles/monde';
import { image, rect, type Ctx } from './images';

/** La bosse part, et traverse l'écran. En s. */
const DEPART = 0.15;
export const TRAVERSEE = 1.6;
/** Un bec crache tout ce temps-là. */
const JET = 1.1;
const OBJETS = ['canard en plastique', 'slip oublié', 'perruque'] as const;
const TEINTES: Partial<Record<NomDecor, readonly [string, string, string, string]>> = {
  siphon: ['#5C7E92', '#B4CEDA', '#F4FBFE', '#8AA9BA'], colonne: ['#0C121E', '#36465F', '#6A80A0', '#222F44'], grandEgout: ['#050F12', '#2E5A5C', '#6E9E9A', '#17383C'], vieuxReseau: ['#0C0718', '#483A70', '#8E7EB8', '#281E46'],
};
/** L'eau des étages : trouble et pâle. Celle qui dissout est la seule bien bleue. */
const TROUBLE: Partial<Record<NomDecor, readonly [string, string]>> = { siphon: ['#A8B8AE', '#D8E0D4'], colonne: ['#66786E', '#A0B0A2'], grandEgout: ['#5E8272', '#A4BEA4'], vieuxReseau: ['#7A7488', '#B0AABC'] };

export const aLaChasse = (decor: NomDecor): boolean => TEINTES[decor] !== undefined;

/** Où est la bosse, en px d'écran, le long du tuyau. */
const place = (depuis: number, long: number): number => ((depuis - DEPART) / TRAVERSEE) * (long + 90) - 45;

export function dessinerChasseDenHaut(ctx: Ctx, paroi: Paroi, zone: Zone, camera: Point, depuis: number): void {
  const teintes = TEINTES[zone.decor];
  if (!teintes || depuis > TRAVERSEE + DEPART + JET + 1.6) return;
  const [ox, oy] = [zone.col * TUILE - camera.x, zone.lig * TUILE - camera.y];
  const debout = zone.decor === 'colonne';
  const long = debout ? VUE_HAUTEUR : VUE_LARGEUR;
  const ou = place(depuis, long);
  if (ou > -45 && ou < long + 45) {
    const bosse = image(`bosse ${zone.decor}`, () => dessinerBosse(teintes, debout));
    if (debout) ctx.drawImage(bosse, 324 + ox + 9 - bosse.width / 2, Math.round(ou - bosse.height / 2));
    else ctx.drawImage(bosse, Math.round(ou - bosse.width / 2), HAUT_DU_TUYAU[zone.decor as keyof typeof HAUT_DU_TUYAU] + oy + 6 - bosse.height / 2);
  }
  const [corps, clair] = TROUBLE[zone.decor]!;
  paroi.bouches.forEach((b, n) => {
    const [x, y] = [b.x + ox, b.y + oy];
    if (x < -20 || x > VUE_LARGEUR + 20 || y < -20 || y > VUE_HAUTEUR) return;
    // Le bec crache quand la bosse vient de passer au-dessus.
    const age = depuis - DEPART - (((debout ? y : x) + 45) / (long + 90)) * TRAVERSEE - 0.08;
    if (age < 0) return;
    const sol = oy + (debout ? b.y + 90 : 158);
    if (age < JET) {
      const force = Math.sin((age / JET) * Math.PI);
      if (debout) for (let i = 0; i < 46 * force; i++) rect(ctx, x - i, y + (i * i) / 26, 2, 5, i % 5 ? corps : clair);
      else {
        const [haut, l] = [y + 170 * Math.max(0, age - 0.75) ** 2 * 4, 3 + 5 * force];
        const bas = Math.min(sol, y + 420 * age * age);
        if (bas > haut) {
          rect(ctx, x - l / 2, haut, l, bas - haut, corps);
          rect(ctx, x - l / 2 + 1, haut, 1, bas - haut, clair);
          for (let d = (age * 200) % 13; d < bas - haut; d += 13) rect(ctx, x + 1, haut + d, 1, 5, clair);
          if (bas >= sol) for (let i = 0; i < 6; i++) rect(ctx, x + Math.sin(i * 2.4 + age * 11) * 13, sol - 3 - Math.abs(Math.cos(i * 1.7 + age * 9)) * 8, 2, 2, clair);
        }
      }
    }
    // Ce qui était coincé là-dedans depuis des mois.
    const a = age - 0.3;
    if (a < 0 || a > 2.2) return;
    const objet = OBJETS[n % 3]!;
    const toile = image(`craché ${objet}`, () => (objet === 'perruque' ? dessinerPerruque() : OBJETS_EGOUTS[objet]()));
    const sens = n % 2 ? 1 : -1;
    const [py, rebond] = tomber(a, y, sol - toile.height / 2 + 1);
    ctx.save();
    ctx.globalAlpha = a > 1.8 ? (2.2 - a) / 0.4 : 1;
    ctx.translate(Math.round(x + sens * (8 + a * 20) * (debout ? -1.2 * sens : 1)), Math.round(py));
    ctx.rotate(rebond ? 0 : sens * a * 5);
    ctx.drawImage(toile, -toile.width / 2, -toile.height / 2);
    ctx.restore();
  });
}
/** Une chute, un petit rebond, et il reste là. */
function tomber(a: number, haut: number, sol: number): readonly [number, boolean] {
  const chute = Math.sqrt(Math.max(1, sol - haut) / 260);
  if (a < chute) return [haut + 260 * a * a, false];
  const b = a - chute;
  return b < 0.36 ? [sol - 70 * b * (0.36 - b) * 3, false] : [sol, true];
}

/** Le tuyau gonflé, avec ses rivets qui souffrent. */
function dessinerBosse([contour, corps, clair, sombre]: readonly [string, string, string, string], debout: boolean): Calque {
  const [l, e] = [78, 15];
  const k = debout ? new Calque(38, l) : new Calque(l, 32);
  for (let i = 0; i < l; i++) {
    const r = 6 + (e - 6) * Math.max(0, Math.cos(((i - l / 2) / l) * Math.PI)) ** 1.6 + (debout ? 3 : 0);
    const point = (d: number, c: string, h: number): void => void (debout ? k.rect(19 + d, i, h, 1, c) : k.rect(i, 16 + d, 1, h, c));
    point(-r, contour, r * 2);
    point(-r + 1, corps, r * 2 - 2);
    point(-r + 2, clair, r * 0.45);
    point(r * 0.35, sombre, r * 0.65 - 1);
    if (i % 13 === 6) point(-r * 0.3, contour, 2);
  }
  return k;
}
function dessinerPerruque(): Calque {
  const k = new Calque(26, 24).ovale(12.5, 9, 9, 8, '#8A4E70').rect(3, 9, 6, 13, '#8A4E70').rect(17, 9, 6, 13, '#8A4E70').ovale(11, 6, 5, 2.4, '#B87A9A');
  for (let y = 10; y < 22; y += 3) k.rect(4, y, 4, 1, '#6A3856').rect(18, y, 4, 1, '#6A3856');
  return k.contour('#2A1424');
}
