// Les trois fins du festival : la colline, le premier rang, et le sac d'engrais. Tout est joué au premier degré.
// La tenue (bob, lunettes de soleil, bracelet) n'existe qu'ici. Le nœud rouge reste la seule différence.
import { sautDeFoule, type Fete } from '../affichage/fete';
import { caler, coller, image, rect, type Ctx } from '../affichage/images';
import { confettis, laser, maree, pasDe, VIFS } from '../affichage/vie-festival';
import { Calque, hasard } from '../dessins/calque';
import { colline, crete, enTenue, ferme, machine, plantDeTomates, sac, SAC, tampon, TENTES_DE_LA_VALLEE, TUYAU, tuyau, usine, vallee } from '../dessins/fins-festival';
import { DANSEUR, dessinerDanseur, type Danseur } from '../dessins/foule';
import { dessinerMouche } from '../dessins/objets-festival';
import { ATTENTE, bordDuPre, CABINE, dessinerAttente, dessinerCabine, fosseProfonde, FUITE, grosRouleau, PRE, SCENE, type Attente } from '../dessins/prairie';
import { VUE_HAUTEUR, VUE_LARGEUR, type Categorie } from '../reglages';
import { TEXTES_FESTIVAL } from '../textes';
import { ENGRAIS_FESTIVAL as P, ENTIER_FESTIVAL as E, GRAIN_FESTIVAL as G } from './deroule';
import { coeur } from './fins';
import { bras, doux, entre, part, rideau, tourne, voile } from './outils';
import { animerLaScene, dessinerCielDuSoir, dessinerCollines, feteDeScene, feuDArtifice, HORIZON, tournerLaRoue, type Fusee } from './prairie';

interface Tenue {
  categorie: Categorie;
  noeud?: boolean;
  dos?: boolean;
}
/** Colle Kaka ou Kakette en tenue, (x, y) sous le milieu de ses pieds. */
function habille(ctx: Ctx, { categorie, noeud = false, dos = false }: Tenue, x: number, y: number): void {
  const toile = image(`en tenue ${categorie} ${noeud} ${dos}`, () => enTenue(categorie, noeud, dos).contour('#FFC46A'));
  coller(ctx, toile, x - toile.width / 2, y - toile.height);
}
/** Un bras cerné de lumière, et son bracelet de festival au poignet. */
function brasAuBracelet(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, creux = 0): void {
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) bras(ctx, x1 + dx, y1 + dy, x2 + dx, y2 + dy, creux, '#FFC46A');
  bras(ctx, x1, y1, x2, y2, creux, '#6B3716');
  const [px, py] = [x1 + (x2 - x1) * 0.72, y1 + (y2 - y1) * 0.72 + Math.sin(0.72 * Math.PI) * creux];
  const couche = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  rect(ctx, px, py, 2, 2, '#FF5AA8');
  rect(ctx, px, py, couche ? 1 : 2, couche ? 2 : 1, '#5AF0DC');
}

// « Entier » : la porte, puis la colline.

export function dessinerEntierFestival(ctx: Ctx, t: number, categorie: Categorie): void {
  if (t < E.colline) dessinerLaPorte(ctx, t, categorie);
  else if (t >= E.coeur - 0.6 && t < E.bouquet - 0.4) dessinerDansLesLunettes(ctx, t, categorie);
  else dessinerLaColline(ctx, t, categorie);
  voile(ctx, '#FFF3D8', 0.7 * (1 - part(t, E.colline, E.colline + 0.3)) * (t >= E.colline ? 1 : 0));
  rideau(ctx, VUE_LARGEUR / 2, 130, part(t, 0, 0.6) * 1.2);
}

const [PORTE_X, PORTE_Y, PORTE_L, PORTE_H] = CABINE.porte;
/** La porte seule, pour la faire voler. */
const porteSeule = (): Calque => {
  const [pleine, c] = [dessinerCabine(true, TEXTES_FESTIVAL.occupe), new Calque(PORTE_L + 2, PORTE_H + 2)];
  for (let y = 0; y < PORTE_H; y++) for (let x = 0; x < PORTE_L; x++) c.point(x + 1, y + 1, pleine.lire(PORTE_X + x + 1, PORTE_Y + y + 1));
  return c.contour('#0A1428');
};

function dessinerLaPorte(ctx: Ctx, t: number, categorie: Categorie): void {
  const fete = feteDeScene(t);
  dessinerCielDuSoir(ctx, 0, t, 0.2);
  dessinerCollines(ctx, -150, 84, fete);
  tournerLaRoue(ctx, 338, 78, t);
  tourne(ctx, 40, HORIZON, 0, () => animerLaScene(ctx, -90, 34, fete, 'fond'), 1.1);
  maree(ctx, 60, 126, 60, '#3A1A50', fete, 3);
  rect(ctx, 0, 180, VUE_LARGEUR, 40, '#1C0C30');
  const sol = 192;
  for (let x = -20; x < VUE_LARGEUR; x += PRE.l) coller(ctx, image('bord du pré', bordDuPre), x, sol - PRE.sol - 4);

  const vole = t - E.porte;
  const coup = t > E.coup && t < E.coup + 0.3 ? Math.sin((t - E.coup) * 60) * (1 - (t - E.coup) / 0.3) : 0;
  const [cx, cy] = [206, sol - CABINE.h + 4];
  // Ceux qui attendaient : ils sursautent, et reculent tous d'un pas.
  const recule = vole > 0 ? 16 * doux(Math.min(1, vole / 0.25)) : 0;
  for (const [i, qui] of (['danseur', 'peignoir', 'punk', 'licorne', 'tambour'] as const satisfies readonly Attente[]).entries()) {
    const vue = (vole > 0 ? 1 : Math.floor(t * (qui === 'peignoir' ? 1.2 : 4)) % 2) as 0 | 1;
    const saut = vole > 0 && vole < 0.4 ? -Math.sin((vole / 0.4) * Math.PI) * 9 : 0;
    coller(ctx, image(`attente ${qui} ${vue}`, () => dessinerAttente(qui, vue, '#0E0820', '#8FE6E0')), -34 + i * 41 - recule * (0.6 + i * 0.14), sol - ATTENTE.h + 3 + saut);
  }
  const penche = 0.05 + coup * 0.012 + (vole > 0 && vole < 0.3 ? Math.sin(vole * 40) * 0.02 * (1 - vole / 0.3) : 0);
  tourne(ctx, cx + CABINE.l / 2, cy + CABINE.h, penche, () => {
    coller(ctx, vole > 0 ? image('cabine ouverte', () => dessinerCabine(true, TEXTES_FESTIVAL.occupe, 'ouverte')) : image('cabine true', () => dessinerCabine(true, TEXTES_FESTIVAL.occupe)), cx + coup, cy);
    if (vole <= 0) return;
    // Dedans, il fait noir. Dehors, il y a eux.
    const sort = doux(part(vole, 0.16, 0.6));
    const [mx, my] = [cx + PORTE_X + PORTE_L / 2, cy + PORTE_Y + PORTE_H - 2];
    const respire = Math.sin(Math.max(0, t - E.air) * 3.4) * 0.7;
    ctx.save();
    if (sort < 1) ctx.beginPath(), ctx.rect(cx + PORTE_X, cy + PORTE_Y, PORTE_L, PORTE_H + 14), ctx.clip();
    for (const cote of [-1, 1] as const) {
      const x = mx + cote * (categorie === 'petit' ? 9 : 13);
      const y = my + 7 * sort - (respire > 0 ? respire : 0);
      // Le pied qui vient de frapper est encore en l'air.
      if (cote < 0 && vole < 0.35) bras(ctx, x - 4, y - 5, x - 16, y - 10, 0, '#6B3716');
      else brasAuBracelet(ctx, mx - 4, y - 8, mx + 3, y - 8, 3);
      habille(ctx, { categorie: cote < 0 ? categorie : 'gros', noeud: cote > 0 }, x, y);
    }
    ctx.restore();
  });
  if (vole > 0) {
    // La porte part vers nous, puis passe par-dessus la caméra.
    const p = vole / 0.75;
    if (p < 1) tourne(ctx, cx + 49 + p * 60, cy + 92 - Math.sin(p * 2.6) * 90, 0.05 + p * 5, () => coller(ctx, image('porte de cabine', porteSeule), cx + 49 + p * 60 - PORTE_L / 2, cy + 92 - Math.sin(p * 2.6) * 90 - PORTE_H / 2), 1 + p * 2.6);
    // L'odeur sort d'abord. Puis l'air frais arrive.
    for (let i = 0; i < 22; i++) {
      const age = vole - hasard(i, 901) * 0.4;
      if (age < 0 || age > 1.2) continue;
      ctx.globalAlpha = 0.42 * (1 - age / 1.2);
      const r = 4 + age * 15;
      ctx.fillStyle = i % 2 ? '#9CC868' : '#6E9A48';
      ctx.beginPath();
      ctx.arc(caler(cx + 48 + (hasard(i, 902) - 0.5) * 130 * age), caler(cy + 120 - hasard(i, 903) * 60 - age * 60), r, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  airFrais(ctx, t - E.air, 116);
}

/** L'air frais : de longs traits clairs, et quelques pétales. */
function airFrais(ctx: Ctx, age: number, haut: number): void {
  if (age < 0) return;
  for (let i = 0; i < 9; i++) {
    const p = (age * (0.7 + hasard(i, 911) * 0.5) + hasard(i, 912)) % 1;
    const long = 40 + hasard(i, 913) * 50;
    ctx.globalAlpha = Math.min(1, age * 3) * 0.75 * Math.sin(p * Math.PI);
    for (let k = 0; k < long; k += 2) rect(ctx, VUE_LARGEUR + 40 - p * 480 + k, haut + (i - 4) * 15 + Math.sin(k * 0.07 + i + age * 2) * 4, 2, 1, '#E8FFFF');
    ctx.globalAlpha = Math.min(1, age * 3);
    rect(ctx, VUE_LARGEUR + 30 - ((p + 0.3) % 1) * 460, haut + (i - 4) * 17 + Math.sin(age * 5 + i) * 7, 3, 2, i % 2 ? '#FFB0D0' : '#FFF0B8');
  }
  ctx.globalAlpha = 1;
}

/** Où ils sont assis. */
const ASSIS = { x: 150, y: 172 } as const;
/** Le haut du dessin de la colline, à l'écran. */
const CRETE = 146;
function dessinerLaColline(ctx: Ctx, t: number, categorie: Categorie): void {
  const age = t - E.colline;
  const fete = feteDeScene(t);
  // La caméra recule à peine : ils sont si bien.
  tourne(ctx, ASSIS.x + 30, 172, 0, () => {
    dessinerCielDuSoir(ctx, -14, t, 0.1 + 0.45 * part(t, E.lampes, E.bouquet));
    soleil(ctx, 96, 96 + age * 1.6);
    coller(ctx, image('vallée du festival', vallee), 0, 84);
    tourne(ctx, 60, 108, 0, () => tournerLaRoue(ctx, 60, 82, t), 0.62);
    // La grande scène, toute petite, et sa foule.
    tourne(ctx, 284, 158, 0, () => {
      animerLaScene(ctx, 284 - SCENE.l / 2, 158 - SCENE.h, fete, 'danse');
      for (const [i, teinte] of ['#7A3A78', '#5A2A62', '#3E1C48'].entries()) {
        ctx.save();
        ctx.beginPath(), ctx.rect(170 - i * 14, 100, 230 + i * 28, 120), ctx.clip();
        maree(ctx, i * 40, 134 + i * 9, 44, teinte, fete, 21 + i);
        ctx.restore();
      }
    }, 0.52);
    lampes(ctx, t);
    feuDArtifice(ctx, t < E.bouquet ? -9 : (t - E.bouquet) % 5, BOUQUETS);
    coller(ctx, image('colline du festival', colline), 0, CRETE);
    // Le bord de l'herbe, doré par le soleil, plie sous le vent.
    for (let i = 0; i < 90; i++) {
      const x = hasard(i, 921) * VUE_LARGEUR;
      rect(ctx, x + Math.sin(t * 1.6 + x * 0.04) * 2, CRETE + crete(x) - 7 - hasard(i, 922) * 5, 1, 5, '#F0C060');
    }
    tourne(ctx, ASSIS.x, ASSIS.y + 4, 0, () => dessinerAssis(ctx, t, categorie), 1.5);
    airFrais(ctx, age * 0.35, 78);
  }, 1.3 - 0.18 * doux(part(age, 0, 7)));
}
const BOUQUETS: readonly Fusee[] = [[0.3, 232, 40, 26, 0], [0.8, 330, 34, 22, 1], [1.2, 282, 36, 32, 2, true], [1.9, 204, 50, 18, 4], [2.5, 344, 58, 18, 3]];

function soleil(ctx: Ctx, x: number, y: number): void {
  for (const [r, teinte, force] of [[34, '#FFB868', 0.18], [26, '#FFD08A', 0.3], [18, '#FFF0C0', 1]] as const) {
    ctx.globalAlpha = force;
    for (let dy = -r; dy <= r; dy++) {
      const demi = Math.round(Math.sqrt(r * r - dy * dy));
      if (y + dy < 150) rect(ctx, x - demi, y + dy, demi * 2, 1, teinte);
    }
  }
  ctx.globalAlpha = 1;
}

/** Les premières lampes s'allument, une à une, puis par grappes. */
function lampes(ctx: Ctx, t: number): void {
  for (const [i, { x, y: dansLaVallee, l }] of TENTES_DE_LA_VALLEE.entries()) {
    const y = 84 + dansLaVallee;
    const age = t - E.lampes - hasard(i, 931) ** 0.6 * 4.4;
    if (age < 0) continue;
    const force = Math.min(1, age * 4) * (0.85 + 0.15 * Math.sin(t * 3 + i));
    ctx.globalAlpha = force * 0.3;
    rect(ctx, x - l * 0.6, y - l * 0.7, l * 1.2, l * 0.8, '#FFC46A');
    ctx.globalAlpha = force;
    const c = Math.max(1, Math.round(l * 0.2));
    rect(ctx, x - c, y - l * 0.28, c * 2, c, '#FFF0B0');
  }
  ctx.globalAlpha = 1;
}

/** Vus de dos, assis dans l'herbe : ils regardent le concert, de loin. */
function dessinerAssis(ctx: Ctx, t: number, categorie: Categorie): void {
  const pose = doux(part(t, E.tete, E.tete + 0.9));
  const loin = categorie === 'petit' ? 9 : 12.5;
  const souffle = Math.sin(t * 1.7) * 0.012;
  const { x, y } = ASSIS;
  tourne(ctx, x - loin, y, 0.05 + 0.15 * pose + souffle, () => habille(ctx, { categorie, dos: true }, x - loin, y + 8));
  tourne(ctx, x + loin, y, -0.03 - 0.17 * pose + souffle, () => habille(ctx, { categorie: 'gros', noeud: true, dos: true }, x + loin, y + 8));
  // Un bras dans le dos de l'autre.
  brasAuBracelet(ctx, x + loin - 5, y - 2, entre(x + 2, x - loin + 1, pose), y - 3, 2);
  // L'herbe leur mange les pieds.
  for (let i = 0; i < 46; i++) {
    const gx = x - 32 + i * 1.45;
    rect(ctx, gx + Math.sin(t * 1.6 + gx * 0.04), y + 5 - hasard(i, 941) * 4, 1, 9, i % 3 ? '#3E5C38' : '#5A7A3C');
  }
  coeur(ctx, x + 2, y - 30, t - E.bouquet - 0.2, true);
}

/** De face, tout près : le concert tient dans leurs lunettes. */
function dessinerDansLesLunettes(ctx: Ctx, t: number, categorie: Categorie): void {
  dessinerCielDuSoir(ctx, 70, t, 0.35);
  for (let x = 0; x < VUE_LARGEUR; x += 4) for (let k = 0; k < 3; k++) rect(ctx, x, 186 - 10 * Math.sin((x / VUE_LARGEUR) * Math.PI) + k * 10 - hasard(x, k, 951) * 9, 4, 60, ['#6A5A3C', '#3E5038', '#24342C'][k]!);
  const souffle = Math.sin(t * 1.7) * 0.012;
  const y = 214;
  const petit = categorie === 'petit';
  const [kx, lx] = [petit ? 126 : 136, 238];
  const e = petit ? 3 : 4;
  for (const [x, qui, angle] of [[kx, { categorie }, 0.17], [lx, { categorie: 'gros', noeud: true }, -0.17]] as const satisfies readonly (readonly [number, Tenue, number])[]) {
    tourne(ctx, x, y, angle + souffle, () => {
      habille(ctx, qui, x, y);
      const verres = { gros: [[-5, 13, 3], [1, 13, 3]], moyen: [[-4, 11, 2], [0, 11, 2]], petit: [[-3, 7, 1], [0, 7, 1]] }[qui.categorie] as [number, number, number][];
      // Dans les verres : la scène, puis le feu d'artifice.
      for (const [i, [vx, vy, l]] of verres.entries()) {
        const lueur = VIFS[(Math.floor(t * 2) + i) % 5]!;
        ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6);
        rect(ctx, x + vx, y - vy + 1, l, 1, lueur);
        ctx.globalAlpha = 1;
        rect(ctx, x + vx + ((t * 1.3 + i) % 1) * (l - 1), y - vy, 1, 1, '#FFFFFF');
      }
    }, e);
  }
  coeur(ctx, 188, 92, t - E.coeur, true);
}

// « Grain » : le premier rang.

export function dessinerGrainFestival(ctx: Ctx, t: number): void {
  if (t < G.cherche) dessinerDeFace(ctx, t);
  else dessinerDepuisLaFoule(ctx, t);
  voile(ctx, '#FFFFFF', 0.6 * (1 - part(t, G.cherche, G.cherche + 0.2)) * (t >= G.cherche ? 1 : 0));
  rideau(ctx, VUE_LARGEUR / 2, 130, part(t, 0, 0.6) * 1.2);
}

const RANG_DE_FACE: readonly Danseur[] = ['bras', 'chignon', 'poing', 'bob', 'lapin', 'bras', 'totem', 'épaules'];
function laFeteDuGrain(t: number): Fete {
  const depuis = t < G.attaque ? Infinity : t < G.ecran ? t - G.attaque : t < G.duree + 4 ? (t - G.ecran) * 0.75 : (t % 8) * 0.5;
  return { ...feteDeScene(t), drop: depuis, montee: t < G.attaque ? t / G.attaque : 0, scande: t < G.attaque };
}

/** Vu de la scène : le noir, puis le groupe attaque, et toute la lumière arrive sur la foule. */
function dessinerDeFace(ctx: Ctx, t: number): void {
  const fete = laFeteDuGrain(t);
  const allume = doux(part(t, G.attaque, G.attaque + 0.15));
  dessinerCielDuSoir(ctx, 10, t, 0.9);
  dessinerCollines(ctx, -190, 66, fete);
  rect(ctx, 0, 140, VUE_LARGEUR, 80, '#1E0E36');
  for (const [i, teinte] of ['#4A2060', '#3A1850', '#2A1040'].entries()) maree(ctx, 90 * i, 92 + i * 14, 56 + i * 8, teinte, fete, 31 + i);
  // Les projecteurs, au-dessus de la caméra, balayent les têtes.
  if (allume > 0) for (let i = 0; i < 7; i++) laser(ctx, 30 + i * 54, -6, Math.PI / 2 + Math.sin(t * 1.4 + i * 1.3) * 0.5, 260, VIFS[i % 5]!, 0.55 * allume);
  const lueur = allume > 0.5 ? VIFS[fete.mesure % 5]! : '#5A4A8A';
  for (const rang of [0, 1]) for (let i = 0; i < 9; i++) {
    const x = -30 + i * 52 + rang * 26;
    // Personne devant elle.
    if (rang && Math.abs(x + 4 - VUE_LARGEUR / 2) < 62) continue;
    const pas = pasDe(fete, i + rang);
    const qui = RANG_DE_FACE[(i * 3 + rang * 5) % RANG_DE_FACE.length]!;
    coller(ctx, image(`de face ${qui} ${pas} ${lueur} ${rang}`, () => dessinerDanseur(qui, pas, rang ? '#0C0620' : '#1E0E34', lueur)), x - DANSEUR.l / 2, 84 + rang * 26 + sautDeFoule(fete, 9 + rang * 5) + hasard(i, rang, 961) * 14);
  }
  // Kakette. Elle le porte contre elle, puis à bout de bras.
  const leve = doux(part(t, G.leve, G.leve + 0.45));
  const saute = -Math.abs(Math.sin(t * Math.PI * 2)) * (t > G.attaque ? 9 : 2);
  const [x, y] = [VUE_LARGEUR / 2, 214 + saute];
  tourne(ctx, x, y, Math.sin(t * Math.PI) * 0.05, () => {
    // Il était caché derrière elle : il passe au-dessus du bob, et le voilà.
    const mainsY = y - entre(8, 41, leve);
    const lui = (): void => {
      porterHaut(ctx, x, y, mainsY);
      tourne(ctx, x, mainsY, Math.sin(t * 7) * 0.08 * leve, () => habille(ctx, { categorie: 'petit' }, x, mainsY + 1));
    };
    if (leve > 0 && leve < 0.8) lui();
    habille(ctx, { categorie: 'gros', noeud: true }, x, y);
    if (leve >= 0.8) lui();
  }, 3);
  if (allume > 0 && t < G.attaque + 0.5) voile(ctx, '#FFD8A0', 0.3 * (1 - (t - G.attaque) / 0.5), 'lumiere');
  confettis(ctx, t - G.attaque, 0.8, 0.9);
}

/** Les deux bras levés, les mains sous mini Kaka. */
function porterHaut(ctx: Ctx, x: number, y: number, mainsY: number, ecart = 10): void {
  brasAuBracelet(ctx, x - ecart, y - 11, x - 4, mainsY, 0);
  brasAuBracelet(ctx, x + ecart - 1, y - 11, x + 3, mainsY, 0);
}

/** Depuis la foule : la scène, l'écran géant, et eux deux, de dos, tout devant. */
function dessinerDepuisLaFoule(ctx: Ctx, t: number): void {
  const fete = laFeteDuGrain(t);
  const E1 = 1.34;
  const [sx, sy] = [VUE_LARGEUR / 2 - (SCENE.l / 2) * E1, -22];
  dessinerCielDuSoir(ctx, -4, t, 0.95);
  dessinerCollines(ctx, -120, 70, fete);
  const surLui = t > G.ecran;
  tourne(ctx, sx, sy, 0, () => animerLaScene(ctx, sx, sy, fete, surLui ? 'fond' : 'danse'), E1);
  const ecran = { x: sx + SCENE.ecran.x * E1, y: sy + SCENE.ecran.y * E1, l: SCENE.ecran.l * E1, h: SCENE.ecran.h * E1 };
  if (surLui) surLEcran(ctx, t, ecran);
  for (const [i, teinte] of ['#4A2060', '#36164C', '#260E3C'].entries()) maree(ctx, 70 * i, 120 + i * 11, 56 + i * 8, teinte, fete, 41 + i);
  rect(ctx, 0, 190, VUE_LARGEUR, 30, '#1A0A2C');

  const saute = -Math.abs(Math.sin(t * Math.PI * 2)) * 8;
  const [x, y] = [VUE_LARGEUR / 2, 216 + saute];
  const mainsY = y - 41 * 2;
  // Un projecteur se promène sur les têtes, hésite, et le trouve.
  const trouve = doux(part(t, G.trouve - 0.35, G.trouve));
  const errance = part(t, G.cherche, G.trouve);
  const [bx, by] = [entre(66 + errance * 260 - Math.sin(errance * 7) * 60, x, trouve), entre(152 + Math.sin(errance * 9) * 10, mainsY - 10, trouve)];
  for (let i = 0; i < 9; i++) {
    const place = -44 + i * 60;
    if (Math.abs(place - VUE_LARGEUR / 2) < 40) continue;
    const pas = pasDe(fete, i);
    const qui = RANG_DE_FACE[(i * 5 + 2) % RANG_DE_FACE.length]!;
    coller(ctx, image(`de dos ${qui} ${pas}`, () => dessinerDanseur(qui, pas, '#0C0620', '#8A7AFF')), place - DANSEUR.l / 2, 92 + sautDeFoule(fete, 14) + hasard(i, 971) * 20, i % 2 === 0);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const [large, force] of [[22, 0.22], [14, 0.2]] as const) {
    ctx.globalAlpha = force + 0.1 * trouve;
    ctx.fillStyle = '#FFF0C0';
    ctx.beginPath();
    ctx.moveTo(390, 62), ctx.lineTo(390, 70), ctx.lineTo(bx + large, by), ctx.lineTo(bx - large, by);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bx, by, large, large * (0.5 + 0.5 * trouve), 0, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  tourne(ctx, x, y, Math.sin(t * Math.PI) * 0.05, () => {
    porterHaut(ctx, x, y, y - 41);
    habille(ctx, { categorie: 'gros', noeud: true, dos: true }, x, y);
    tourne(ctx, x, y - 41, Math.sin(t * 7) * 0.09, () => habille(ctx, { categorie: 'petit', dos: true }, x, y - 40));
  }, 2);
  confettis(ctx, t - G.ecran, 1, 1);
  if (t > G.ecran && t < G.ecran + 0.45) voile(ctx, '#FFD8A0', 0.25 * (1 - (t - G.ecran) / 0.45), 'lumiere');
  coeur(ctx, x, mainsY - 26, t - G.coeur, true);
}

/** Lui, en énorme. Le plus petit de tous, et on ne voit que lui. */
function surLEcran(ctx: Ctx, t: number, { x, y, l, h }: { x: number; y: number; l: number; h: number }): void {
  const age = t - G.ecran;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, l - 2, h - 2);
  ctx.clip();
  for (let i = 0; i < 16; i++) {
    // Des rayons tournent derrière lui.
    const a = (i / 16) * 6.283 + t * 0.25;
    ctx.fillStyle = i % 2 ? '#FF5AA8' : '#FFD23A';
    ctx.beginPath();
    ctx.moveTo(x + l / 2, y + h / 2);
    ctx.lineTo(x + l / 2 + Math.cos(a) * 160, y + h / 2 + Math.sin(a) * 160);
    ctx.lineTo(x + l / 2 + Math.cos(a + 0.4) * 160, y + h / 2 + Math.sin(a + 0.4) * 160);
    ctx.fill();
  }
  const arrive = 1 - (1 - part(age, 0, 0.35)) ** 3;
  const rebond = Math.abs(Math.sin(t * Math.PI * 2)) * 3;
  const [cx, cy] = [x + l / 2, y + h - 5 - rebond + (1 - arrive) * 60];
  tourne(ctx, cx, cy, Math.sin(t * Math.PI) * 0.06, () => {
    brasAuBracelet(ctx, cx - 5, cy - 4, cx - 9, cy - 8 - Math.sin(t * 8), 0);
    brasAuBracelet(ctx, cx + 4, cy - 4, cx + 8, cy - 8 + Math.sin(t * 8), 0);
    habille(ctx, { categorie: 'petit' }, cx, cy);
  }, 3.8);
  // Les pixels de l'écran, et « en direct ».
  ctx.globalAlpha = 0.16;
  for (let j = 0; j < h; j += 2) rect(ctx, x, y + j, l, 1, '#1A0A30');
  ctx.globalAlpha = 1;
  if (t % 1 < 0.6) rect(ctx, x + 6, y + 6, 5, 5, '#FF2A3A');
  rect(ctx, x + 14, y + 7, 14, 3, '#FFFFFF');
  ctx.restore();
}

// « Pur engrais » : la benne, le tapis, la ferme.

export function dessinerEngraisFestival(ctx: Ctx, t: number): void {
  if (t < P.mains) dessinerLAspiration(ctx, t);
  else if (t < P.tapis) dessinerDansLeTuyau(ctx, t);
  else if (t < P.ferme) dessinerLeTapis(ctx, t);
  else dessinerLaFerme(ctx, t);
  for (const coupe of [P.tapis, P.ferme]) voile(ctx, '#0A0A14', 1 - Math.min(1, Math.abs(t - coupe) / 0.12));
  rideau(ctx, VUE_LARGEUR / 2, 130, part(t, 0, 0.6) * 1.2);
}

/** Le tuyau descend, et tout ce qui traîne monte. */
const BOUCHE = { x: 206, y: 96 } as const;
function dessinerLAspiration(ctx: Ctx, t: number): void {
  const tremble = t > P.aspire ? Math.sin(t * 55) * 1.2 : 0;
  ctx.save();
  ctx.translate(caler(tremble), 0);
  coller(ctx, image('fosse profonde', fosseProfonde), 0, 0);
  // Le gyrophare de la benne passe par les ouvertures, deux fois par seconde au plus.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.14 + 0.12 * Math.sin(t * 9);
  ctx.fillStyle = '#FF9A2A';
  for (let i = 0; i < 5; i++) {
    const p = 1 - 0.62 ** (i + 0.8);
    const [x, haut, bas, l] = [40 + (FUITE.x - 40) * p, 26 + (FUITE.y - 44) * p, 186 + (FUITE.y + 6 - 186) * p, 46 * (1 - p)];
    ctx.beginPath();
    ctx.moveTo(x - l * 0.5, haut), ctx.lineTo(x + l * 0.5, haut), ctx.lineTo(x + l, bas), ctx.lineTo(x - l, bas);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const descend = doux(part(t, P.tuyau - 0.35, P.aspire - 0.1));
  const force = part(t, P.aspire, P.aspire + 0.25);
  const bout = entre(-20, BOUCHE.y, descend) + (descend >= 1 ? Math.sin(t * 40) * force * 1.5 : 0);

  /** Le chemin d'un objet : il glisse vers la bouche, puis monte en tournant. */
  const aspire = (x: number, y: number, depart: number): { x: number; y: number; tour: number; e: number } => {
    const p = part(t, depart, depart + 0.62) ** 1.9;
    return { x: entre(x, BOUCHE.x, Math.min(1, p * 1.25)) + Math.sin(p * 9) * 16 * p * (1 - p), y: entre(y, bout + 6, p) , tour: p * 6, e: 1 - 0.45 * p };
  };
  for (let i = 0; i < 26; i++) {
    const { x, y, tour, e } = aspire(20 + hasard(i, 981) * 350, 150 + hasard(i, 982) * 56, P.aspire + hasard(i, 983) * 0.5);
    if (y <= bout + 8) continue;
    tourne(ctx, x, y, tour + i, () => (rect(ctx, x - 4, y - 5, 8, 10, '#F4F0FF'), rect(ctx, x - 4, y + 2, 8, 1, '#C8C0DC'), rect(ctx, x + 2, y - 5, 2, 10, '#DAD4EA')), e);
  }
  for (let i = 0; i < 6; i++) {
    const { x, y, tour, e } = aspire(60 + i * 52 + Math.sin(t * 5 + i) * 8, 70 + hasard(i, 984) * 50 + Math.sin(t * 7 + i * 2) * 5, P.aspire + 0.1 + i * 0.06);
    if (y <= bout + 8 && t > P.aspire) continue;
    const aile = Math.floor(t * 14 + i) % 2;
    tourne(ctx, x, y, tour, () => coller(ctx, image(`mouche de fin ${aile}`, () => dessinerMouche(aile)), x - 12, y - 10), e);
  }
  const rouleau = aspire(320, 196, P.aspire + 0.25);
  if (rouleau.y > bout + 8) tourne(ctx, rouleau.x, rouleau.y, rouleau.tour, () => coller(ctx, image('gros rouleau 0', () => grosRouleau(0)), rouleau.x - 38, rouleau.y - 57), rouleau.e * 0.8);
  // Eux. Il glisse d'abord, elle ne le lâche pas du regard.
  const resiste = 6 * part(t, P.aspire, P.aspire + 0.35);
  for (const [depart, x, noeud] of [[P.aspire + 0.3, 108, false], [P.aspire + 0.42, 282, true]] as const) {
    const ou = aspire(x + (noeud ? -1 : 1) * resiste, 196, depart);
    if (ou.y <= bout + 14) continue;
    tourne(ctx, ou.x, ou.y, (noeud ? -1 : 1) * (0.05 * force + ou.tour * 0.5), () => {
      if (t > P.aspire) for (const cote of [-1, 1]) brasAuBracelet(ctx, ou.x + cote * 9, ou.y - 10, ou.x + cote * 16, ou.y - 17 - Math.sin(t * 20 + cote) * 2);
      habille(ctx, { categorie: 'gros', noeud }, ou.x, ou.y);
    }, 1.7 * ou.e);
  }
  // Le tuyau, par-dessus tout. Ce qui est aspiré défile derrière sa paroi.
  const [tx, ty] = [BOUCHE.x - TUYAU.l / 2, bout - TUYAU.h];
  rect(ctx, tx + TUYAU.dedans[0], 0, TUYAU.dedans[1], Math.max(0, bout - 26), '#10241C');
  if (force > 0) for (let i = 0; i < 14; i++) {
    const y = bout - ((hasard(i, 985) + t * 3.2) % 1) * (bout + 40);
    rect(ctx, tx + 24 + hasard(i, 986) * 40, y, 6, 8, i % 3 ? '#E8E4F4' : '#8AA878');
  }
  coller(ctx, image('tuyau de la benne', tuyau), tx, ty);
  if (force > 0) for (let i = 0; i < 26; i++) {
    // Les filets d'air convergent vers la bouche.
    const a = Math.PI * (0.06 + 0.88 * hasard(i, 987));
    const p = 1 - ((hasard(i, 988) + t * 2.4) % 1);
    ctx.globalAlpha = 0.5 * (1 - p) * force;
    const [ax, ay] = [Math.cos(a) * (30 + p * 170), Math.sin(a) * (10 + p * 110)];
    for (let k = 0; k < 9; k++) rect(ctx, BOUCHE.x + ax * (1 + k * 0.02), bout + ay * (1 + k * 0.02), 1, 1, '#D8FFF0');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Dans le tuyau : ils se cherchent, et ils s'attrapent la main. */
function dessinerDansLeTuyau(ctx: Ctx, t: number): void {
  const age = t - P.mains;
  rect(ctx, 0, 0, VUE_LARGEUR, VUE_HAUTEUR, '#123024');
  // Les anneaux défilent sans hâte, pour ne pas clignoter. Ce sont les filets d'air qui disent la vitesse.
  for (let i = -1; i < 4; i++) {
    const y = i * 84 + ((age * 190) % 84);
    rect(ctx, 0, y, VUE_LARGEUR, 22, '#1F5834');
    rect(ctx, 0, y, VUE_LARGEUR, 2, '#4C9C62');
    rect(ctx, 0, y + 20, VUE_LARGEUR, 2, '#163E26');
  }
  for (let i = 0; i < 34; i++) {
    const y = ((hasard(i, 996) + age * (1.6 + hasard(i, 997))) % 1) * 300 - 50;
    rect(ctx, 24 + hasard(i, 998) * 336, y, 1, 26 + hasard(i, 999) * 22, i % 3 ? '#4C9C62' : '#A8E8B8');
  }
  for (const [x, l, a] of [[0, 34, 0.55], [350, 34, 0.55], [34, 30, 0.25], [320, 30, 0.25]] as const) {
    ctx.globalAlpha = a;
    rect(ctx, x, 0, l, VUE_HAUTEUR, '#04120C');
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 20; i++) {
    const [x, y] = [30 + hasard(i, 991) * 324, 236 - ((hasard(i, 992) + age * (0.9 + hasard(i, 993))) % 1) * 260];
    tourne(ctx, x, y, age * 7 + i, () => (rect(ctx, x - 6, y - 8, 12, 16, '#F4F0FF'), rect(ctx, x - 6, y + 4, 12, 1, '#C8C0DC')));
  }
  // Tout tourbillonne. Eux, ils s'attrapent.
  const p = doux(part(age, 0, 0.42));
  const tenus = p >= 1;
  const [kx, lx] = [entre(74, 152, p), entre(312, 234, p)];
  const [ky, ly] = [122 + Math.sin(age * 8) * 5, 118 - Math.sin(age * 8) * 5];
  const [mx, my] = [(kx + lx) / 2, (ky + ly) / 2 - 2];
  for (const [x, y, cote] of [[kx, ky, 1], [lx, ly, -1]] as const) {
    const main = tenus ? Math.abs(mx - x) / 3 : 17;
    tourne(ctx, x, y, cote * entre(-0.5, 0.12, p), () => {
      brasAuBracelet(ctx, x + cote * 8, y, x + cote * main, y - (tenus ? 0 : 3), 0);
      brasAuBracelet(ctx, x - cote * 9, y + 1, x - cote * 15, y - 7 + Math.sin(age * 22) * 2, 0);
      habille(ctx, { categorie: 'gros', noeud: cote < 0 }, x, y + 13);
    }, 3);
  }
  coeur(ctx, mx, my - 34, (age - 0.42) * 1.2, true);
}

/** Le centre de recyclage : le tapis, la machine, le sac, le tampon. */
const TAPIS = { y: 164, machine: 118, tampon: 306 } as const;
function dessinerLeTapis(ctx: Ctx, t: number): void {
  coller(ctx, image('usine', usine), 0, 0);
  const secoue = t > P.secoue && t < P.sac ? 1 : 0;
  const roule = (t - P.tapis) * 52;
  // Le tapis : une bande noire à crans, et ses rouleaux.
  rect(ctx, 0, TAPIS.y, VUE_LARGEUR, 12, '#10141E');
  rect(ctx, 0, TAPIS.y, VUE_LARGEUR, 2, '#4A5E78');
  for (let x = -16 + (roule % 16); x < VUE_LARGEUR; x += 16) rect(ctx, x, TAPIS.y + 2, 6, 3, '#2E3E54');
  for (let x = 12; x < VUE_LARGEUR; x += 30) coller(ctx, image('rouleau du tapis', () => new Calque(11, 11).ovale(5, 5, 4.6, 4.6, '#5A7490').ovale(5, 5, 2, 2, '#10141E')), x, TAPIS.y + 5);
  // Ils arrivent, au milieu du papier, toujours main dans la main.
  const x = -40 + (t - P.tapis) * 170;
  if (x < TAPIS.machine + 40) {
    ctx.save();
    ctx.beginPath(), ctx.rect(0, 0, TAPIS.machine + 14, VUE_HAUTEUR), ctx.clip();
    for (let i = 0; i < 7; i++) {
      const px = x - 78 + i * 24;
      rect(ctx, px, TAPIS.y - 5 - hasard(i, 1001) * 3, 12, 8, '#F4F0FF'), rect(ctx, px, TAPIS.y, 12, 2, '#C8C0DC');
    }
    const cahot = Math.abs(Math.sin(t * 22)) * 1.5;
    brasAuBracelet(ctx, x - 6, TAPIS.y - 9 - cahot, x + 5, TAPIS.y - 9 - cahot, 2);
    habille(ctx, { categorie: 'gros' }, x - 15, TAPIS.y + 1 - cahot);
    habille(ctx, { categorie: 'gros', noeud: true }, x + 15, TAPIS.y + 1 - cahot);
    ctx.restore();
  }
  // La machine secoue. Par le hublot, on les voit passer.
  const [dx, dy] = [secoue * Math.sin(t * 47) * 2.4, secoue * Math.abs(Math.sin(t * 31)) * -3];
  const [mx, my] = [TAPIS.machine + dx, TAPIS.y - 113 + dy];
  tourne(ctx, mx + 57, my + 120, secoue * Math.sin(t * 25) * 0.025, () => {
    coller(ctx, image('machine à secouer', machine), mx, my);
    if (t < P.secoue - 0.15 || t > P.sac) return;
    ctx.save();
    ctx.beginPath(), ctx.arc(mx + 57, my + 62, 17.5, 0, 7), ctx.clip();
    for (const cote of [0, Math.PI]) {
      const a = t * 9 + cote;
      const [hx, hy] = [mx + 57 + Math.cos(a) * 9, my + 62 + Math.sin(a) * 9];
      tourne(ctx, hx, hy, a, () => habille(ctx, { categorie: 'moyen', noeud: cote > 0 }, hx, hy + 9), 0.8);
    }
    ctx.restore();
    ctx.globalAlpha = 0.5;
    rect(ctx, mx + 48, my + 52, 6, 3, '#D8F0FF');
    ctx.globalAlpha = 1;
  });
  if (secoue) for (let i = 0; i < 10; i++) {
    const age = (hasard(i, 1011) + t * 1.8) % 1;
    ctx.globalAlpha = 0.6 * (1 - age);
    rect(ctx, mx + 52 + (hasard(i, 1012) - 0.5) * 50 * (0.4 + age), my - 2 - age * 34, 3 + age * 5, 3 + age * 5, '#D8D0C0');
  }
  ctx.globalAlpha = 1;
  // Le sac sort, tout rond, et s'arrête pile sous le tampon.
  if (t < P.sac) return;
  const glisse = doux(part(t, P.sac, P.tampon - 0.12));
  const bx = entre(TAPIS.machine + 60, TAPIS.tampon, glisse);
  const choc = t - P.tampon;
  const ecrase = choc > 0 && choc < 0.12 ? 0.9 : 1 + (choc < 0 ? 0.03 * Math.sin(t * 24) : 0);
  const marque = choc > 0;
  const toile = image(`sac de fin ${marque} cachés`, () => sac(marque ? TEXTES_FESTIVAL.sac : undefined, 'cachés'));
  ctx.save();
  ctx.beginPath(), ctx.rect(TAPIS.machine + 106, 0, VUE_LARGEUR, VUE_HAUTEUR), ctx.clip();
  ctx.drawImage(toile, caler(bx - toile.width / 2), caler(TAPIS.y + 3 - toile.height * ecrase), toile.width, toile.height * ecrase);
  ctx.restore();
  // Le tampon tombe, puis remonte.
  const tombe = choc < 0 ? part(t, P.tampon - 0.14, P.tampon) ** 2 : 1 - doux(part(choc, 0.14, 0.5));
  coller(ctx, image('tampon', tampon), TAPIS.tampon - 31, entre(-120, TAPIS.y - 170, tombe));
  if (choc > 0 && choc < 0.35) for (let i = 0; i < 12; i++) rect(ctx, TAPIS.tampon + Math.cos(i * 0.52) * (30 + choc * 90), TAPIS.y - 28 + Math.sin(i * 0.52) * (14 + choc * 50), 3, 2, '#FFF0C0');
}

/** Un matin, à la ferme. */
function dessinerLaFerme(ctx: Ctx, t: number): void {
  const age = t - P.ferme;
  const e = 1 + 0.16 * doux(part(age, 0.3, 3.3));
  tourne(ctx, 190, 170, 0, () => {
    coller(ctx, image('ferme', ferme), 0, 0);
    // Des rayons rasants, et deux nuages qui n'ont rien à faire.
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.07 + 0.02 * Math.sin(t + i);
      ctx.fillStyle = '#FFF8D0';
      ctx.beginPath();
      ctx.moveTo(332, 84), ctx.lineTo(-30 + i * 60, 60 + i * 38), ctx.lineTo(-30 + i * 60, 84 + i * 40);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Leurs deux bobs sèchent sur la barrière.
    for (const px of [130, 188]) coller(ctx, image('bob seul', bobSeul), px - 6, 112);
    for (const [px, py, g] of [[336, 186, 0], [292, 194, 1], [250, 188, 2]] as const) {
      tourne(ctx, px, py, Math.sin(t * 1.1 + g * 1.7) * 0.022, () => coller(ctx, image('plant de tomates', plantDeTomates), px - 47, py - 114));
      // Une étincelle de rosée.
      const brille = Math.sin(t * 2.2 + g * 2);
      if (brille > 0.6) for (const [ax, ay] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]] as const) rect(ctx, px - 14 + g * 9 + ax, py - 70 + g * 8 + ay, 1, 1, '#FFFFFF');
    }
    const cligne = (t > P.reveil + 1.1 && t < P.reveil + 1.24) || (t % 3.4 < 0.13 && t > P.duree);
    const yeux = t < P.reveil ? 'cachés' : t < P.reveil + 0.12 || cligne ? 'fermés' : 'ouverts';
    const gonfle = 1 + 0.012 * Math.sin(t * 2.4) + 0.05 * Math.sin(part(t, P.reveil - 0.1, P.reveil + 0.25) * Math.PI);
    const toile = image(`sac de fin true ${yeux}`, () => sac(TEXTES_FESTIVAL.sac, yeux));
    ctx.drawImage(toile, caler(158 - SAC.l / 2), caler(202 - SAC.h * gonfle), SAC.l, caler(SAC.h * gonfle));
    for (let i = 0; i < 40; i++) rect(ctx, 114 + i * 2.2 + Math.sin(t * 1.4 + i * 0.3), 197 - hasard(i, 1021) * 5, 1, 10, i % 3 ? '#4A8640' : '#8CCC68');
    papillon(ctx, t, age);
    coeur(ctx, 158, 118, t - P.coeur, true);
  }, e);
}

/** Un bob posé sur un poteau. */
const bobSeul = (): Calque => new Calque(22, 15).forme([[6, 2], [15, 2], [17, 9], [4, 9]], '#2FC4C0').forme([[6, 2], [9, 2], [8, 9], [4, 9]], '#8AF0E4').rect(4, 7, 14, 2, '#FF5AA8').forme([[3, 9], [18, 9], [20, 12], [1, 12]], '#1F9EA0').rect(3, 9, 16, 1, '#8AF0E4').contour('#0C2A3C');

function papillon(ctx: Ctx, t: number, age: number): void {
  const [x, y] = [60 + age * 26 + Math.sin(t * 2.1) * 12, 100 + Math.sin(t * 3.3) * 10];
  const ouvert = Math.floor(t * 9) % 2;
  rect(ctx, x, y, 1, 4, '#3A2430');
  for (const cote of [-1, 1]) rect(ctx, x + (cote < 0 ? -1 - ouvert * 2 : 1), y - 1, 1 + ouvert * 2, 3, '#FF9A3A'), rect(ctx, x + (cote < 0 ? -1 - ouvert : 1), y + 2, 1 + ouvert, 2, '#FFD86A');
}
