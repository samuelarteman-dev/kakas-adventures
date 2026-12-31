// Entre deux vies : le cœur de bulles monte de la rivière, traverse les nuages, puis la nuit, et trouve une station.
import type { Decor } from '../affichage/decor';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { dessinerBulle } from '../dessins/bestiaire';
import { hasard } from '../dessins/calque';
import { ASCENSION, cielEntier, cielNoir, coqueDePres, GROS_HUBLOT, nuage, STATION_DEHORS, stationDehors } from '../dessins/espace';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { TEXTES, TEXTES_STATION } from '../textes';
import { ENTIER, REINCARNATION as R } from './deroule';
import { coeurDeBulles, riviere } from './fins';
import { doux, entre, part, voile } from './outils';
import { bergeDevant, reflets, SOIR } from './temoins';
import { carton, sousTitre } from './texte';

/** La station grossit de tant : d'un point à un mur. */
const [LOIN, PRES] = [0.045, GROS_HUBLOT.r / 6];

export function dessinerReincarnation(ctx: Ctx, t: number, decor: Decor): void {
  // Tout le ciel défile vers le bas : c'est le cœur qui monte.
  const altitude = ASCENSION * doux(part(t, 0, 3.6));
  ctx.drawImage(image('ciel entier', cielEntier), 0, Math.round(altitude - ASCENSION));
  if (altitude < VUE_HAUTEUR) {
    ctx.save();
    ctx.translate(0, Math.round(altitude));
    // La rivière reprend là où la fin « Entier » l'a laissée.
    riviere(ctx, ENTIER.duree + t, decor);
    reflets(ctx, 162, ENTIER.duree + t, 0.42), bergeDevant(ctx, ENTIER.duree + t, SOIR);
    ctx.restore();
  }
  const nuit = part(altitude, 620, 1000);
  if (nuit > 0) {
    ctx.globalAlpha = nuit;
    ctx.drawImage(image('ciel noir', cielNoir), 0, 0);
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = nuit * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.9));
      rect(ctx, hasard(i, 901) * VUE_LARGEUR, (hasard(i, 902) * 236 + altitude * 0.16) % 236, 1, 1, i % 4 ? '#DDE4FF' : '#FFF3D0');
    }
    ctx.globalAlpha = 1;
  }
  nuages(ctx, t, altitude, false);

  const approche = part(t, R.station, R.eclat);
  if (approche > 0) dessinerApproche(ctx, approche);

  // Le cœur prend son élan, puis s'écrase sur la vitre.
  const elan = part(t, R.eclat - 0.7, R.eclat);
  const [cx, cy] = [entre(206, GROS_HUBLOT.x, doux(part(t, 0, 2))), entre(74, 100, doux(part(t, 0, 2))) + Math.sin(t * 1.8) * 1.5 + (elan < 0.55 ? 34 * doux(elan / 0.55) : 34 * (1 - ((elan - 0.55) / 0.45) ** 2))];
  if (t < R.eclat) coeurDeBulles(ctx, cx, cy, entre(2.1, 1.25, doux(approche)), t, Infinity);
  else dessinerEclat(ctx, t - R.eclat);
  nuages(ctx, t, altitude, true);

  sousTitre(ctx, TEXTES_STATION.reincarnation, Math.min(part(t, R.texte, R.texte + 0.5), 1 - part(t, 4.3, 4.7)));
  voile(ctx, '#0A0E22', 0.66 * part(t, R.titre - 0.3, R.titre + 0.2));
  carton(ctx, TEXTES.station, TEXTES_STATION.phrase, part(t, R.titre, R.titre + 0.3));
  voile(ctx, '#000000', part(t, R.duree - 0.35, R.duree - 0.05));
}

/** Trois couloirs, trois nuages par couloir : au même endroit de l'écran, il n'en passe jamais plus de trois par seconde. */
function nuages(ctx: Ctx, t: number, altitude: number, devant: boolean): void {
  for (let i = 0; i < 9; i++) {
    if ((i % 4 === 1) !== devant) continue;
    const vitesse = devant ? 1.3 : 0.75 + hasard(i, 911) * 0.35;
    const y = 108 + (altitude - 240 - i * 62) * vitesse;
    if (y < -60 || y > VUE_HAUTEUR + 40) continue;
    const toile = image(`nuage ${i % 5}`, () => nuage(i % 5));
    coller(ctx, toile, ((i * 2) % 3) * 165 - 95 + hasard(i, 912) * 24 + t * (4 + i % 4), y - 22);
  }
}

/** La station fonce sur nous. Tout près, on passe au dessin de sa coque. */
function dessinerApproche(ctx: Ctx, p: number): void {
  const e = Math.exp(entre(Math.log(LOIN), Math.log(PRES), p ** 1.15));
  const [x, y] = [GROS_HUBLOT.x, entre(62, GROS_HUBLOT.y, doux(p))];
  const toile = image('station dehors', stationDehors);
  const [hx, hy] = STATION_DEHORS.hublot;
  ctx.drawImage(toile, x - hx * e, y - hy * e, toile.width * e, toile.height * e);
  // Toute petite, elle clignote : c'est elle, pas une étoile.
  if (e < 0.3 && Math.floor(p * 40) % 2) rect(ctx, x + 2, y - 1, 2, 2, '#FFFFFF');
  ctx.globalAlpha = part(p, 0.86, 0.97);
  if (p > 0.86) ctx.drawImage(image('coque de près', coqueDePres), 0, 0);
  ctx.globalAlpha = 1;
}

/** Plus de cœur : des bulles partout, et deux ronds sur la vitre. */
function dessinerEclat(ctx: Ctx, age: number): void {
  const { x, y, r } = GROS_HUBLOT;
  for (const retard of [0, 0.18]) {
    const p = part(age, retard, retard + 0.7);
    if (p <= 0 || p >= 1) continue;
    ctx.globalAlpha = 1 - p;
    for (let i = 0; i < 90; i++) rect(ctx, x + Math.cos(i * 0.0698) * r * p, y + Math.sin(i * 0.0698) * r * p, 2, 2, '#FFFFFF');
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 46; i++) {
    const vie = 0.8 + hasard(i, 921) * 1.8;
    if (age > vie) continue;
    const [a, vite] = [hasard(i, 922) * 6.28, 30 + hasard(i, 923) * 110];
    const loin = 14 + vite * (1 - Math.exp(-age * 2.2));
    const taille = 1 + (i % 4);
    coller(ctx, image(`bulle ${taille}`, () => dessinerBulle(taille)), x + Math.cos(a) * loin - taille, y + Math.sin(a) * loin - age * 9 - taille);
  }
}
