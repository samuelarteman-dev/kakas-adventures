// Ce qui bouge dans les fonds du festival : la foule en ombres chinoises, les lasers, les ballons, les feux d'artifice, le mur du son.
// Tout se calcule depuis l'horloge de la fête, sans mémoire. Aucun effet sur le jeu.
import { Calque, couleur, hasard } from '../dessins/calque';
import { DANSEUR, dessinerDanseur, dessinerMaree, dessinerSlameur, type Danseur, type Pas } from '../dessins/foule';
import { empilerEnceintes, HAUT_DE_PAROI, ROUE, SOL, TEINTES, type DecorFestival, type Enceinte } from '../dessins/fonds-festival';
import { smileyCaca } from '../dessins/graffitis';
import { blocDeTexte } from '../dessins/police';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import type { Point, Zone } from '../regles/monde';
import { lumiereDe, sautDeFoule, type Fete } from './fete';
import { caler, coller, image, rect, type Ctx } from './images';

const modulo = (a: number, n: number): number => ((a % n) + n) % n;
export const VIFS = ['#FF5AA8', '#5AF0DC', '#FFD23A', '#8A7AFF', '#8AF06A'] as const;

/** Qui danse où : les ombres changent à chaque zone. */
const DANSEURS: Partial<Record<DecorFestival, readonly Danseur[]>> = {
  cuvette: ['sac', 'bras', 'drapeau', 'bob', 'girafe', 'sac', 'téléphone', 'chignon', 'parapluie', 'lapin'],
  rangee: ['guitare', 'bras', 'chignon', 'parapluie', 'bob', 'totem', 'lapin', 'épaules', 'téléphone'],
  ruee: ['pogo', 'pogo', 'épaules', 'pogo', 'crête', 'drapeau', 'pogo', 'poing', 'totem'],
  carreVip: ['blasé', 'coupe', 'blasée', 'blasé', 'blasée', 'coupe'],
};
/** Des gens assis ne sautent pas. */
const ASSIS: readonly Danseur[] = ['guitare', 'blasé', 'blasée', 'coupe'];

/** Le pas de danse de ce rang de la foule, à cet instant. */
export function pasDe({ battement, drop, joie, frisson, silence, montee }: Fete, rang: number): Pas {
  if (frisson < 0.9) return 3;
  if (silence) return 0;
  if (drop < 4 || joie < 1.2) return (battement + rang) % 3 === 0 ? 1 : 2;
  if (montee > 0.5) return battement % 2 ? 2 : 0;
  return modulo(battement + rang, 2) as Pas;
}

/** Les ombres géantes derrière la paroi. `x0` : ce qui a défilé, en px. */
function danser(ctx: Ctx, decor: DecorFestival, x0: number, sol: number, fete: Fete): void {
  const troupe = DANSEURS[decor];
  if (!troupe) return;
  const { ombre, lueur } = TEINTES[decor];
  const ecart = decor === 'ruee' ? 44 : decor === 'carreVip' ? 66 : 54;
  for (let i = Math.floor((x0 - DANSEUR.l) / ecart); i * ecart < x0 + VUE_LARGEUR + DANSEUR.l; i++) {
    const de = hasard(i, decor.length, 81);
    let qui = troupe[modulo(i * 7 + Math.floor(de * 3), troupe.length)]!;
    const assis = ASSIS.includes(qui);
    if (fete.scande && !assis && de > 0.35) qui = 'poing';
    const pas = assis ? modulo(Math.floor(fete.battement / (decor === 'carreVip' ? 6 : 1)) + i, 2) as Pas : pasDe(fete, i);
    const saut = assis ? 0 : sautDeFoule({ ...fete, phase: modulo(fete.phase + de * 0.15, 1) }, decor === 'ruee' ? 18 : 11);
    const toile = image(`danseur ${decor} ${qui} ${pas}`, () => dessinerDanseur(qui, pas, ombre, lueur));
    coller(ctx, toile, i * ecart + de * 16 - x0 - DANSEUR.l / 2, sol + 12 + de * 12 - DANSEUR.h + saut, de > 0.5 && qui !== 'drapeau');
  }
}

/** Une foule lointaine, serrée comme des grains de riz. */
export function maree(ctx: Ctx, x0: number, y: number, h: number, teinte: string, fete: Fete, graine = 1): void {
  const pas = pasDe(fete, graine);
  const toile = image(`marée ${h} ${pas} ${teinte} ${graine}`, () => dessinerMaree(256, h, pas, teinte, graine));
  const saut = sautDeFoule(fete, 4);
  for (let x = -modulo(x0, 256); x < VUE_LARGEUR; x += 256) coller(ctx, toile, x, y + saut);
}

/** Un faisceau de laser. */
export function laser(ctx: Ctx, x: number, y: number, angle: number, longueur: number, teinte: string, force: number): void {
  ctx.strokeStyle = teinte;
  for (const [large, part] of [[3, 0.25], [1, 1]] as const) {
    ctx.globalAlpha = force * part;
    ctx.lineWidth = large;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * longueur, y + Math.sin(angle) * longueur);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Les lasers balayent. Au drop, ils s'ouvrent en éventail. Pendant le battement de silence, plus rien. */
export function lasers(ctx: Ctx, x: number, y: number, fete: Fete, teintes: readonly string[], { vers = -1, force = 0.5, longueur = 420 } = {}): void {
  if (fete.silence) return;
  const { temps, drop, montee } = fete;
  const ouvert = drop < 5 ? Math.min(1, drop * 5) * Math.min(1, (5 - drop) / 1.5) : 0;
  const n = ouvert > 0 ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const place = i - (n - 1) / 2;
    const balai = Math.sin(temps * 0.7 + i * 1.7) * 0.5 * (1 - ouvert);
    const angle = (vers * Math.PI) / 2 + place * (0.1 + 0.2 * ouvert) + balai + Math.sin(temps * 1.3) * 0.12 * ouvert;
    laser(ctx, x, y, angle, longueur, teintes[(i + fete.mesure) % teintes.length]!, force * (0.45 + 0.55 * ouvert + 0.25 * montee));
  }
}

/** Un bouquet qui éclate, puis retombe. `age` en s, il vit 1,8 s. `smiley` : il dessine un caca-smiley. */
export function bouquet(ctx: Ctx, x: number, y: number, age: number, r: number, teinte: string, graine: number, smiley = false): void {
  if (age < 0 || age > 1.8) return;
  const ouvre = 1 - (1 - Math.min(1, age / 0.7)) ** 3;
  const fin = Math.max(0, 1 - Math.max(0, age - 0.7) / 1.1);
  ctx.globalAlpha = fin;
  if (age < 0.12) rect(ctx, x - 3, y - 3, 6, 6, '#FFFFFF');
  if (smiley) {
    // Chaque point du dessin est une étincelle.
    const cote = 26;
    const modele = image(`bouquet ${teinte}`, () => {
      const [plein, points] = [smileyCaca(cote, teinte, '#FFFFFF'), new Calque((cote + 2) * 4, (cote + 2) * 4)];
      for (let j = 0; j < plein.h; j++) for (let i = 0; i < plein.l; i++) {
        const c = plein.lire(i, j);
        const bord = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => plein.lire(i + a!, j + b!) === 0);
        if (c !== 0 && (bord || c === couleur('#FFFFFF'))) points.rect(i * 4 + 1, j * 4 + 1, 2, 2, c);
      }
      return points;
    });
    const l = r * 2 * ouvre;
    ctx.drawImage(modele, caler(x - l / 2), caler(y - l / 2 + age * age * 4), l, l);
    ctx.globalAlpha = 1;
    return;
  }
  for (let i = 0; i < 40; i++) {
    const [a, d] = [(i / 40) * 6.283 * 2 + graine, (i % 2 ? 1 : 0.62) * (0.9 + hasard(i, graine) * 0.2)];
    const [px, py] = [x + Math.cos(a) * r * d * ouvre, y + Math.sin(a) * r * d * ouvre + age * age * 9];
    const gros = age < 0.8 ? 2 : 1;
    rect(ctx, px, py, gros, gros, hasard(i, Math.floor(age * 14)) > 0.75 ? '#FFFFFF' : teinte);
    if (age < 0.9) rect(ctx, px - Math.cos(a) * 3, py - Math.sin(a) * 3, 1, 1, teinte);
  }
  ctx.globalAlpha = 1;
}

/** Au drop, et quand un boss est touché, le ciel éclate. */
function feuxDuMoment(ctx: Ctx, fete: Fete, x0: number): void {
  for (const [depuis, graine] of [[fete.drop, Math.floor(fete.temps / 16)], [fete.joie, 77]] as const) {
    if (depuis > 3) continue;
    for (let i = 0; i < 3; i++) {
      const x = modulo(70 + i * 128 + hasard(i, graine, 5) * 60 - x0 * 0.12, VUE_LARGEUR + 60) - 30;
      bouquet(ctx, x, 20 + hasard(i, graine, 6) * 18, depuis - 0.1 - i * 0.32, 22 + hasard(i, graine, 7) * 12, VIFS[(i + graine) % 5]!, i + graine, i === 1 && graine % 2 === 0);
    }
  }
}

function ballons(ctx: Ctx, fete: Fete, x0: number, y0 = 0): void {
  for (let i = 0; i < 4; i++) {
    const x = modulo(i * 151 + fete.temps * (7 + i * 2) - x0 * 0.2, 520) - 60;
    const saute = Math.abs(Math.sin(fete.temps * (0.9 + i * 0.13) + i)) * 26;
    coller(ctx, image(`ballon ${i % 3}`, () => dessinerBallon(i % 3)), x, y0 + 34 - saute, i % 2 === 0);
  }
}
/** Un ballon de plage. Le troisième est un caca-smiley. */
function dessinerBallon(n: number): Calque {
  if (n === 2) return smileyCaca(18, '#D8B03A', '#3A2410', '#1A1030');
  const c = new Calque(17, 17).ovale(8, 8, 7.4, 7.4, '#B8B4D8');
  const teinte = n ? '#2C9AA0' : '#B8508C';
  for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) if (c.lire(x, y) !== 0 && Math.floor((Math.atan2(y - 4, x - 5) + 3.2) * 1.6) % 2 === 0) c.point(x, y, teinte);
  return c.ovale(5, 4, 1.4, 1.4, '#F0ECFF').contour('#1A1030');
}

/** Des confettis, juste après le drop. `part` : combien, de 0 à 1. */
export function confettis(ctx: Ctx, age: number, part = 1, force = 1): void {
  if (age < 0 || age > 5) return;
  ctx.globalAlpha = force * Math.min(1, (5 - age) / 1.5);
  for (let i = 0; i < 70 * part; i++) {
    const v = 34 + hasard(i, 1, 31) * 46;
    const y = -20 - hasard(i, 2, 31) * 60 + v * age;
    if (y > VUE_HAUTEUR) continue;
    const x = hasard(i, 3, 31) * VUE_LARGEUR + Math.sin(age * 3 + i) * 7;
    const plie = Math.sin(age * 9 + i * 2) > 0;
    rect(ctx, x, y, plie ? 3 : 1, plie ? 2 : 3, VIFS[i % 5]!);
  }
  ctx.globalAlpha = 1;
}

/** Appelée après chaque plan peint : 0 le ciel, 1 ce qui dépasse, 2 ce qui pend, 3 la paroi. */
export function animerFestival(ctx: Ctx, zone: Zone, plan: number, camera: Point, fete: Fete): void {
  const decor = zone.decor as DecorFestival;
  const [x0, y0] = [camera.x - zone.col * TUILE, camera.y - zone.lig * TUILE];
  const teintes = TEINTES[decor];
  switch (decor) {
    case 'cuvette': case 'rangee': case 'ruee':
      if (plan === 0) {
        feuxDuMoment(ctx, fete, x0);
        lasers(ctx, modulo(334 - x0 * 0.12, 900) - 200, 66, fete, VIFS, { force: 0.4 });
        ballons(ctx, fete, x0);
      } else if (plan === 1) {
        if (decor === 'cuvette') tournerLaRoue(ctx, x0, fete);
        // La lumière derrière la paroi, une couleur par mesure.
        ctx.globalAlpha = 0.9;
        rect(ctx, 0, HAUT_DE_PAROI, VUE_LARGEUR, VUE_HAUTEUR - HAUT_DE_PAROI, lumiereDe(teintes.lumieres, fete));
        // Les projecteurs, posés derrière les danseurs : ils respirent avec la musique, et découpent les ombres.
        ctx.globalAlpha = (0.62 + 0.38 * (1 - fete.phase) + (fete.drop < 4 ? 0.2 : 0)) * (fete.silence ? 0.3 : 1);
        for (let i = Math.floor((x0 * 0.3 - 80) / 118); i * 118 < x0 * 0.3 + VUE_LARGEUR + 80; i++) {
          const eclat = image(`projecteur ${i & 1}`, () => projecteur(i & 1 ? '#FFD8F0' : '#D8F4FF'));
          coller(ctx, eclat, i * 118 + hasard(i, 9) * 40 - x0 * 0.3 - 75, HAUT_DE_PAROI + 6 + hasard(i, 10) * 14);
        }
        ctx.globalAlpha = 0.7;
        maree(ctx, x0 * 0.2, 100, 68, teintes.ombre, fete, zone.numero);
        ctx.globalAlpha = 0.9;
        danser(ctx, decor, x0 * 0.3, SOL, fete);
        ctx.globalAlpha = 1;
        if (decor === 'ruee') pogo(ctx, x0, fete, teintes);
      } else if (plan === 2) confettis(ctx, fete.drop - 0.1);
      break;
    case 'paroi':
      if (plan === 0) {
        if (y0 < 200) feuxDuMoment(ctx, fete, 0);
        ctx.globalAlpha = 0.3;
        rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, lumiereDe(teintes.lumieres, fete));
        ctx.globalAlpha = 1;
        lasers(ctx, VUE_LARGEUR / 2, 220 - Math.min(0, y0), fete, VIFS, { force: 0.55 });
      } else if (plan === 2) confettis(ctx, fete.drop - 0.1);
      else if (plan === 3) battreLaMembrane(ctx, zone, x0, y0, fete);
      break;
    case 'sousLeToit':
      if (plan === 0) {
        rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#030806');
        murDeLumieres(ctx, zone.colonnes * TUILE / 2 - x0, fete);
      } else if (plan === 1) {
        ctx.globalAlpha = 0.85;
        maree(ctx, x0, 112, 60, '#020A06', fete, 4);
        ctx.globalAlpha = 1;
        for (const cote of [-1, 1]) lasers(ctx, zone.colonnes * TUILE / 2 - x0 + cote * 150, 34, fete, ['#38F08C', '#B0FFC8'], { vers: 1, force: 0.5, longueur: 260 });
      } else if (plan === 3) {
        fumee(ctx, x0, fete.temps, '#5AC08A');
        confettis(ctx, fete.drop - 0.1, 0.6);
      }
      break;
    case 'carreVip':
      if (plan === 1) {
        ctx.globalAlpha = 0.35;
        rect(ctx, 0, 32, VUE_LARGEUR, VUE_HAUTEUR, lumiereDe(teintes.lumieres, fete));
        ctx.globalAlpha = 0.8;
        danser(ctx, decor, x0 * 0.3, SOL, fete);
        ctx.globalAlpha = 1;
      } else if (plan === 3) neon(ctx, 192 - x0, 62, fete);
      break;
    case 'porte':
      if (plan === 0) {
        // Le soleil se lève. Lui aussi a mal dormi.
        for (const [r, force] of [[60, 0.12], [40, 0.18], [22, 0.9]] as const) {
          ctx.globalAlpha = force;
          coller(ctx, image(`soleil du matin ${r}`, () => new Calque(2 * r + 1, 2 * r + 1).ovale(r, r, r, r, '#FFF2C0')), 210 - x0 * 0.12 - r, 104 - r);
        }
        ctx.globalAlpha = 1;
      } else if (plan === 2) {
        // Il n'en reste qu'un, et il danse encore.
        const pas = pasDe({ ...fete, drop: Infinity, joie: Infinity, frisson: Infinity, montee: 0, silence: false }, 0);
        ctx.save();
        ctx.translate(caler(58 - x0 * 0.55), 104);
        ctx.scale(0.28, 0.28);
        ctx.drawImage(image(`dernier danseur ${pas}`, () => dessinerDanseur('bras', pas, '#5A5478', '#FFE05A')), 0, 0);
        ctx.restore();
      } else if (plan === 3) for (let i = 0; i < 12; i++) {
        // La rosée.
        const brille = Math.sin(fete.temps * 1.4 + i * 1.9);
        if (brille > 0.3) rect(ctx, 8 + i * 13 - x0 + hasard(i, 3) * 9, SOL - 2 - (i % 3), 1, 1, '#FFFFFF');
      }
  }
}

/** Un rond de lumière très doux, 150 px de large. */
function projecteur(teinte: string): Calque {
  const c = new Calque(150, 110);
  for (let i = 0; i < 9; i++) c.ovale(75, 55, 75 * (1 - i / 10), 55 * (1 - i / 10), couleur(teinte, 0.032));
  return c;
}

function tournerLaRoue(ctx: Ctx, x0: number, { temps }: Fete): void {
  for (let bord = -modulo(x0 * 0.3, 512); bord < VUE_LARGEUR; bord += 512) {
    for (let i = 0; i < ROUE.nacelles; i++) {
      const a = (i / ROUE.nacelles) * 6.283 + temps * 0.12;
      rect(ctx, bord + ROUE.x + Math.cos(a) * ROUE.r - 3, ROUE.y + Math.sin(a) * ROUE.r - 1, 6, 5, ['#B8508C', '#2C9AA0', '#B09040'][i % 3]!);
    }
  }
}

/** La fosse : des gens portés par la foule, des chaussures qui volent, et la barrière devant. */
function pogo(ctx: Ctx, x0: number, fete: Fete, { ombre, joint, bord }: { ombre: string; joint: string; bord: string }): void {
  for (let i = 0; i < 2; i++) {
    const x = modulo(i * 330 + fete.temps * 26 - x0 * 0.3, 640) - 110;
    coller(ctx, image(`slameur ${fete.battement % 2}`, () => dessinerSlameur(fete.battement, ombre)), x, 42 + i * 9 + sautDeFoule(fete, 7));
  }
  for (let i = 0; i < 4; i++) {
    const p = modulo(fete.temps * 0.55 + i * 0.27, 1);
    const x = modulo(i * 141 + Math.floor(fete.temps * 0.55 + i * 0.27) * 67 - x0 * 0.3, 460) - 30 + p * 50;
    ctx.save();
    ctx.translate(caler(x), caler(74 - Math.sin(p * Math.PI) * 62));
    ctx.rotate(p * 9);
    ctx.drawImage(image(`chaussure ${i % 2}`, () => dessinerChaussure(i % 2, ombre)), -7, -5);
    ctx.restore();
  }
  // Les barrières de sécurité. Elles ont vécu.
  const d = -modulo(x0 * 0.42, 72);
  for (let x = d; x < VUE_LARGEUR; x += 72) {
    rect(ctx, x, 122, 70, 3, joint), rect(ctx, x, 122, 70, 1, bord);
    for (let i = 0; i < 70; i += 7) rect(ctx, x + i, 125, 2, 40, joint);
  }
}
const dessinerChaussure = (n: number, ombre: string): Calque =>
  (n ? new Calque(16, 12).rect(2, 1, 6, 8, ombre).rect(2, 6, 12, 4, ombre).rect(1, 10, 14, 1, '#B0A8E8') : new Calque(16, 12).rect(3, 0, 6, 9, ombre).ovale(11, 7, 4, 2.6, ombre).rect(2, 9, 14, 2, '#E0708C'));

const piles = new WeakMap<Zone, Enceinte[]>();
/** Les membranes du mur du son avancent à chaque grosse caisse. */
function battreLaMembrane(ctx: Ctx, zone: Zone, x0: number, y0: number, fete: Fete): void {
  let pile = piles.get(zone);
  if (!pile) piles.set(zone, (pile = empilerEnceintes(zone)));
  const coup = fete.silence ? 0 : Math.max(0, 1 - fete.phase * 2.6) * (fete.drop < 4 ? 1.5 : 1);
  const enfle = Math.round(coup * 3);
  for (const { y, h, membranes } of pile) {
    if (y - y0 > VUE_HAUTEUR || y + h < y0) continue;
    for (const [mx, my, r] of membranes) {
      const ici = Math.max(3, Math.round(r) - 3 + Math.min(4, enfle));
      const toile = image(`cône ${ici} ${Math.round(r)}`, () => cone(ici, Math.round(r)));
      coller(ctx, toile, mx - x0 - toile.width / 2, my - y0 - toile.height / 2);
      // Un anneau de lumière sur les plus grosses, de la couleur de la mesure.
      if (r < 16) continue;
      ctx.globalAlpha = 0.25 + 0.4 * Math.min(1, coup);
      ctx.strokeStyle = lumiereDe(TEINTES.paroi.lumieres, fete);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx - x0, my - y0, r + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}
function cone(r: number, plein: number): Calque {
  const cote = plein * 2 + 5;
  const m = cote / 2 - 0.5;
  const c = new Calque(cote, cote).ovale(m, m, r + 1, r + 1, '#0A0D22').ovale(m, m, r, r, '#2C3560').ovale(m, m, r - 2, r - 2, '#1A2144').ovale(m, m, r * 0.72, r * 0.72, '#232B54').ovale(m, m, r * 0.36, r * 0.36, '#3A4680');
  return c.ovale(m - r * 0.1, m - r * 0.12, r * 0.16, r * 0.14, '#5E6CB0');
}

/** Le mur de lumières de la scène techno, 60 × 22 ampoules. Le caca-smiley y danse. */
const LED = { l: 60, h: 22, pas: 4 } as const;
function murDeLumieres(ctx: Ctx, x: number, fete: Fete): void {
  const gauche = x - (LED.l * LED.pas) / 2;
  const motif = fete.silence ? 'noir' : fete.drop < 4 ? (fete.battement % 2 ? 'grand gauche' : 'grand droite') : ['danse 0', 'danse 1', 'danse 2', 'danse 1'][fete.battement % 4]!;
  const barres = Math.floor(fete.temps * 8) % 6;
  coller(ctx, image(`mur ${motif} ${motif === 'noir' ? 0 : barres} ${fete.mesure % 3}`, () => peindreLed(motif, barres, fete.mesure % 3)), gauche, 38);
}
function peindreLed(motif: string, barres: number, teinte: number): Calque {
  const petit = new Calque(LED.l, LED.h);
  const [vif, fond] = [['#38F08C', '#F0E84A', '#5AF0DC'][teinte]!, ['#0E4A2C', '#1A4A2A', '#0E3E44'][teinte]!];
  if (motif !== 'noir') {
    for (let i = 0; i < LED.l; i++) {
      // Un égaliseur, tout en bas.
      const h = 2 + Math.floor(hasard(i >> 1, barres, 17) * 9 * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.17))));
      for (let j = 0; j < h; j++) petit.point(i, LED.h - 1 - j, fond);
    }
    const grand = motif.startsWith('grand');
    const pose = (px: number, py: number, taille: number): void => void petit.coller(smileyCaca(taille, vif, '#041A0E'), px, py, motif.endsWith('gauche'));
    if (grand) pose(LED.l / 2 - 11, -1, 21);
    else {
      const n = Number(motif.at(-1));
      for (const [i, px] of [6, 25, 44].entries()) pose(px + (n - 1) * 2, 6 - ((i + n) % 2) * 4, 11);
    }
  }
  const c = new Calque(LED.l * LED.pas + 4, LED.h * LED.pas + 4).rect(0, 0, LED.l * LED.pas + 4, LED.h * LED.pas + 4, '#010302');
  for (let j = 0; j < LED.h; j++) for (let i = 0; i < LED.l; i++) {
    const p = petit.lire(i, j);
    c.rect(2 + i * LED.pas, 2 + j * LED.pas, 3, 3, p === 0 ? '#06140D' : p);
  }
  return c;
}

/** Une fumée de scène, au ras du sol. */
export function fumee(ctx: Ctx, x0: number, temps: number, teinte: string, y = SOL): void {
  const toile = image(`fumée ${teinte}`, () => new Calque(121, 41).ovale(60, 26, 60, 14, couleur(teinte, 0.07)).ovale(44, 22, 34, 14, couleur(teinte, 0.1)).ovale(80, 24, 30, 12, couleur(teinte, 0.1)));
  for (let i = 0; i < 6; i++) coller(ctx, toile, modulo(i * 87 + temps * (i % 2 ? 9 : -7) - x0, 520) - 120, y - 34 + Math.sin(temps * 0.5 + i) * 4);
}

/** « VIP », en néon. Il grésille un peu, mais jamais assez pour clignoter. */
function neon(ctx: Ctx, x: number, y: number, fete: Fete): void {
  const mot = image('néon VIP', () => blocDeTexte('VIP', 60, '#FFE0F0'));
  const lueur = image('lueur VIP', () => blocDeTexte('VIP', 60, '#FF4A9A', '#FF4A9A'));
  const [l, h] = [mot.width * 3, mot.height * 3];
  ctx.globalAlpha = 0.25 + 0.06 * Math.sin(fete.temps * 2.1);
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]] as const) ctx.drawImage(lueur, caler(x - l / 2 + dx), caler(y + dy), l, h);
  ctx.globalAlpha = 0.95;
  ctx.drawImage(lueur, caler(x - l / 2), caler(y), l, h);
  ctx.drawImage(mot, caler(x - l / 2), caler(y), l, h);
  ctx.globalAlpha = 1;
}
