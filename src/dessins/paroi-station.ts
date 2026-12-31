// Les murs de la station, quartier par quartier, en mode nuit. On y vit depuis trop longtemps, et ça se voit.
import type { Quartier } from '../niveau/quartiers';
import { MURS_STATION } from '../textes-murs';
import { bords, monterLeMur, objetsDe, textes, trottoir, tuyauDuPlafond, user, type Tuyau } from './batir';
import { OBJETS_STATION } from './bazar-station';
import { MICROBES } from './betes-station';
import { Calque, degrade, eteindre, hasard } from './calque';
import { ecran, etiquette, noteCollante, pancarte } from './enseignes';
import { hublot } from './fonds-station';
import { tole } from './matieres-station';
import type { Chantier, Peintre, Peintres } from './paroi';
import { peindreTerre } from './terre';
import { appareil } from './textures';

const { cabine: CABINE, conduit: CONDUIT, labo: LABO, serre: SERRE, odile: ODILE } = MURS_STATION;
const AVIS = LABO[3];
const objets = objetsDe(OBJETS_STATION);

/** Le haut du tuyau du plafond, en px de la zone. */
const TUYAU = 20;
/** Là où l'équipage pose les pieds : une bande de métal, derrière Kaka. */
const BANDE = 151;

// ——— Les supports. Ici, rien n'est écrit au feutre.
type Support = (texte: string, i: number, largeur?: number) => Calque;
/** Un écran, une note collante, une étiquette, une pancarte : à tour de rôle. */
const supports = ([papier, encreNote]: readonly [string, string], [fond, lueur, cadre]: readonly [string, string, string], [plaque, encre, filet]: readonly [string, string, string]): Support => (t, i, largeur = 96) =>
  i % 4 === 0 ? ecran(t, largeur, fond, lueur, cadre) : i % 4 === 1 ? noteCollante(t, Math.min(84, largeur), papier, encreNote) : i % 4 === 2 ? pancarte(t, largeur, plaque, encre, [filet, '#1A1620']) : etiquette(t, largeur, plaque, encre, filet);

/** Ceux dont l'œil suit Kaka : où il est, dans le dessin. L'animation lit la même liste. */
export const REGARDS = new WeakMap<Calque, { x: number; y: number; r: number }>();
/** Un écran d'ODILE : son œil en haut, sa phrase dessous. L'œil est dessiné à part, il bouge. */
function ecranOdile(texte: string, largeur = 90): Calque {
  const e = ecran(texte, largeur, '#0A1C1A', '#7AF0C0', '#5A7684');
  const l = Math.max(e.l, 48);
  const c = new Calque(l, e.h + 21).rect(1, 0, l - 2, 24, '#5A7684').rect(0, 1, l, 23, '#5A7684').rect(1, 1, l - 2, 1, '#B8D0DC').rect(3, 3, l - 6, 20, '#0A1C1A');
  for (let y = 4; y < 22; y += 2) c.rect(3, y, l - 6, 1, '#0E2824');
  REGARDS.set(c.coller(e, (l - e.l) / 2, 21), { x: l / 2, y: 12.5, r: 7 });
  return c;
}
/** Dans la cabine, ce n'est encore qu'une affiche. L'œil est imprimé. Enfin, on croit. */
function afficheOdile(texte: string, largeur = 80): Calque {
  const n = etiquette(texte, largeur, '#53656E', '#F0F8FA', '#2EA87A');
  const l = Math.max(n.l, 46);
  const c = new Calque(l, n.h + 26).rect(0, 0, l, n.h + 26, '#20343E').rect(1, 1, l - 2, n.h + 24, '#53656E').rect(1, 1, l - 2, 1, '#A8BCC6').rect(4, 4, l - 8, 20, '#24383F').coller(n, (l - n.l) / 2, 25);
  REGARDS.set(c, { x: l / 2, y: 14, r: 7 });
  return c;
}
/** Une bulle : quelqu'un parle, derrière la vitre. */
function bulle(texte: string): Calque {
  const e = etiquette(texte, 90, '#C8E4DC', '#0E2422', '#C8E4DC');
  const c = new Calque(e.l, e.h + 6).rect(0, 2, e.l, e.h - 4, '#0A1416').rect(2, 0, e.l - 4, e.h, '#0A1416').coller(e).rect(1, 1, 3, e.h - 2, '#C8E4DC');
  return c.forme([[e.l * 0.3, e.h - 1], [e.l * 0.3 + 8, e.h - 1], [e.l * 0.3 + 2, e.h + 5]], '#C8E4DC').point(0, 0, 0).point(e.l - 1, 0, 0);
}

// ——— Les ouvertures.
/** Un hublot dans le mur. On y voit la Terre, ou les étoiles : elles tournent, elles sont dessinées à part. Le soleil entre par là. */
function hublotDuMur(c: Chantier, x: number, y: number, r: number, cadre: readonly [string, string, string], dehors: 'Terre' | 'étoiles'): void {
  hublot(c.calque, x, y, r, cadre);
  c.calque.ovale(x, y, r, r, '#05060E');
  c.bouches.push({ x, y, r, dehors });
  c.reserver(x - r - 8, y - r - 8, (r + 8) * 2, (r + 8) * 2);
}
/** Une grande baie aux coins ronds : on voit loin, à travers. */
function baie(c: Chantier, x: number, y: number, l: number, h: number, [sombre, moyen, clair]: readonly [string, string, string], coin = 12): void {
  const k = c.calque;
  for (let j = -7; j < h + 7; j++) for (let i = -7; i < l + 7; i++) {
    const dx = Math.max(coin - i, i - (l - 1 - coin), 0);
    const dy = Math.max(coin - j, j - (h - 1 - coin), 0);
    const d = Math.hypot(dx, dy) - coin;
    if (d < 0) k.point(x + i, y + j, 0);
    else if (d < 7) k.point(x + i, y + j, d < 1.2 || d >= 6 ? sombre : d < 2.4 && j > h / 2 ? clair : d > 4.8 && j < h / 2 ? clair : moyen);
  }
  for (let i = 10; i < l - 6; i += 24) k.rect(x + i, y - 5, 2, 2, sombre).rect(x + i, y + h + 3, 2, 2, sombre);
  c.reserver(x - 7, y - 7, l + 14, h + 14, true);
}
/** Une pièce derrière une vitre : elle est peinte, puis on y installe du monde. */
function vitrine(c: Chantier, x: number, y: number, l: number, h: number, [sombre, moyen, clair]: readonly [string, string, string], dedans: (k: Calque) => void): void {
  const piece = new Calque(l, h);
  dedans(piece);
  c.calque.rect(x - 6, y - 6, l + 12, h + 12, sombre).rect(x - 5, y - 5, l + 10, h + 10, moyen).rect(x - 5, y - 5, l + 10, 1, clair).rect(x - 1, y - 1, l + 2, h + 2, sombre).coller(piece, x, y);
  c.reserver(x - 6, y - 6, l + 12, h + 12);
}

/** Les gyrophares, accrochés au mur : un tous les seize blocs. La même liste sert à les animer. */
export const gyrophares = (l: number): number[] => Array.from({ length: Math.ceil(l / 256) }, (_, i) => 118 + i * 256).filter((x) => x < l - 20);
export const HAUT_DES_GYROPHARES = 42;
function accrocherLesGyrophares(c: Chantier, x0: number, x1: number, [sombre, moyen, clair]: readonly [string, string, string]): void {
  for (const x of gyrophares(c.l)) if (x >= x0 && x < x1) {
    const y = HAUT_DES_GYROPHARES;
    c.calque.rect(x - 7, y - 5, 15, 4, sombre).rect(x - 6, y - 5, 13, 3, moyen).rect(x - 6, y - 5, 13, 1, clair).rect(x - 1, y - 11, 3, 7, sombre).rect(x - 1, y - 11, 1, 7, moyen);
    c.reserver(x - 8, y - 11, 17, 18);
  }
}
/** Un objet posé sur un meuble : `bas` est la hauteur du meuble. */
const poserSur = (c: Chantier, fond: string, part: number, quoi: keyof typeof OBJETS_STATION, x: number, bas: number): boolean => {
  const o = eteindre(OBJETS_STATION[quoi](), fond, part);
  return c.poser(quoi, x, bas - o.h, o, false, 0.3);
};
/** Des mots de la cabine et du conduit : l'équipage en a collé partout. */
const RENFORT: readonly string[] = [CABINE[3], CONDUIT[1], CABINE[1], CONDUIT[3], CABINE[2], CONDUIT[2]];
/** Là où il manque de quoi lire, on puise dans la liste du quartier, avec d'autres largeurs. */
const completer = (c: Chantier, q: Quartier, propres: readonly string[], dessin: Support, haut: number, bas: number, odile = ecranOdile): void => {
  const liste = q.fin > 70 ? [...propres, ...RENFORT.filter((t) => !propres.includes(t))] : propres;
  for (const largeur of [96, 74, 150, 56, 220, 44]) c.remplir(q, textes(liste, (t, i) => (ODILE.includes(t as never) && largeur > 60 ? odile(t, Math.min(largeur, 110)) : dessin(t, i, largeur))), { min: 0, haut, bas, graine: 40 + largeur });
};
const MENUS = ['interphone', 'prise multiple', 'stylo qui flotte', 'vis perdues', 'badge', 'caméra de coin', 'haut-parleur de bord', 'rustine', 'détecteur d’odeur', 'tuyau de secours', 'boîte à pansements', 'tournevis au velcro', 'balle anti-stress', 'mug sanglé'] as const;
const boucher = (c: Chantier, q: Quartier, fond: string, min: number, bas = 150): void => c.remplir(q, objets(fond, 0.3, MENUS).map((m) => ({ ...m, flotte: true as const })), { min, aLire: 0, haut: 34, bas, graine: 41 });
/** Les écrans d'ODILE : de plus en plus nombreux. */
const surveiller = (c: Chantier, places: readonly (readonly [number, number, number])[], largeur = 84): void => places.forEach(([x, y, n]) => c.pres(ODILE[n]!, x, y, ecranOdile(ODILE[n]!, largeur), true));
/** L'avis de recherche, en deux morceaux : les portraits, et la phrase. */
function rechercher(c: Chantier, places: readonly number[], fond: string): void {
  for (const x of places) {
    c.pres('avis aux deux portraits', x, 52, eteindre(OBJETS_STATION['avis aux deux portraits'](), fond, 0.06), false, [120, 60]);
    c.pres(AVIS, x + 4, 102, ecran(AVIS, 84, '#1E1018', '#F0A0A8', '#5A3A48'), true, [130, 70]);
  }
}

// ——— Zone 1 : la cabine. Deux cent douze jours à quatre, dans un placard.
const CUIVRE: Tuyau = { contour: '#1A1016', sombre: '#4A3440', corps: '#7E5C60', clair: '#C89C90', collier: '#5E6A80' };
const cabine: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#4A3840';
  monterLeMur(c, q, tole([['#22161E', '#3A2A34', '#4A3640', '#6A505A'], ['#22161E', '#3E2C32', '#503A40', '#745A5C'], ['#22161E', '#342A38', '#433648', '#625268']], { l: 64, h: 44, graine: 61, orne: 0, rivet: '#8A6A6C' }));
  // Des coussins le long du mur : ici, on se cogne beaucoup.
  for (let x = x0; x < x1; x += 32) {
    k.rect(x, 118, 32, 33, '#22161E').rect(x + 1, 119, 30, 31, '#6A424E').rect(x + 1, 119, 30, 1, '#A87880').rect(x + 1, 119, 1, 31, '#8E5E68').rect(x + 1, 146, 30, 4, '#4A2C38');
    for (let j = 4; j < 28; j++) for (let i = 2; i < 29; i++) if ((i + j) % 14 === 0 || (i - j + 42) % 14 === 0) k.point(x + 1 + i, 119 + j, '#54323E');
    if ((x / 32) % 3 === 1) k.rect(x, 130, 32, 4, '#7A5A4A').rect(x, 130, 32, 1, '#B89078').rect(x + 12, 128, 8, 8, '#5E6A76').rect(x + 14, 130, 4, 4, '#C8D4DC');
  }
  user(k, x0, x1, 40, 116, ['#2E2028', '#7E6468'], 61);
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#D8A894', '#5E4650', '#3A2C34'], 26);
  tuyauDuPlafond(c, x0, x1, TUYAU, CUIVRE);
  accrocherLesGyrophares(c, x0, x1, ['#22161E', '#7E5C60', '#D8B0A0']);
  hublotDuMur(c, 214, 76, 28, ['#2A1C24', '#8A6A6E', '#E0BCB0'], 'Terre');
  hublotDuMur(c, 498, 78, 26, ['#2A1C24', '#8A6A6E', '#E0BCB0'], 'étoiles');
  for (const [x, y, r] of [[60, 62, 70], [292, 60, 74], [420, 62, 64], [596, 62, 60]] as const) c.lampe(x, y, r, '#FFB478');
  // Les lits pendent du plafond, et l'un d'eux est occupé.
  for (const [quoi, x] of [['sac de couchage bleu', 30], ['sac de couchage prune', 344]] as const) c.poser(quoi, x, 33, eteindre(OBJETS_STATION[quoi](), fond, 0.12));
  c.habiter('envers/dormeur', 286, 33, 40, -62).reserver(262, 33, 50, 62);
  c.reserver(410, 33, 64, 78);
  k.coller(eteindre(OBJETS_STATION['tapis de course'](), fond, 0.12), 412, 33);
  c.details.push({ x: 412, y: 33, quoi: 'tapis de course', dessin: OBJETS_STATION['tapis de course']() });
  c.habitants.push({ qui: 'envers/pilote', x: 436, y: 41, n: 3 });
  c.habiter('flotte/gourmand', 110, 146, 34, 56).habiter('flotte/mécano', 376, 146, 34, 56).habiter('rat/enfant', 566, 153, 30, 44).habiter('rat/dame', 470, 153, 30, 46).habiter('gens/cantinier', 26, 150, 34, 50);
  c.pres(ODILE[0], 236, 72, afficheOdile(ODILE[0], 84), true, [160, 70]);
  c.pres(ODILE[2], 540, 84, afficheOdile(ODILE[2], 100), true, [160, 70]);
  c.pres(CABINE[0], 76, 46, noteCollante(CABINE[0], 80, '#8A6C44', '#FFF4DC'), true);
  c.pres(CABINE[3], 262, 104, pancarte(CABINE[3], 84, '#6A5660', '#FFF0E4', ['#B8605E', '#2E2028']), true);
  c.pres(CABINE[2], 300, 60, etiquette(CABINE[2], 90, '#5A4450', '#FFDCC0', '#C87A6A'), true);
  c.pres(CABINE[1], 536, 40, ecran(CABINE[1], 84, '#1E1626', '#FFC890', '#7A6470'), true);
  completer(c, q, [CABINE[3], ODILE[2], ...CABINE, ODILE[0]], supports(['#855A5C', '#FFF0E4'], ['#1E1626', '#FFC890', '#7A6470'], ['#5A4450', '#FFDCC0', '#C87A6A']), 34, 150, afficheOdile);
  c.remplir(q, objets(fond, 0.14, [
    'photos de famille', ['placard qui déborde', 90, 151], 'nounours sanglé', 'calendrier barré', ['guitare au mur', 34, 118], 'toilette sanglée', ['cactus à l’envers', 33, 76], 'casque qui grésille', 'aquarelle de la Terre', 'baskets par les lacets', 'rouleau solennel', 'lampe de lecture',
  ]), { min: 7, aLire: 0, haut: 34, bas: 150, graine: 62 });
  boucher(c, q, fond, 7);
};

// ——— Zone 2 : le conduit. Le bleu nuit, la tôle, et le vide de l'autre côté.
const NUIT: Tuyau = { contour: '#070B1E', sombre: '#1C2658', corps: '#3B4C92', clair: '#8FA6E0', collier: '#7A5A78' };
const CADRE_NUIT = ['#070B1E', '#33458E', '#8FA6E0'] as const;
/** La baie d'où l'on voit celui qui est dehors, en px de la zone. */
export const SORTIE = { x: 640, y: 42, l: 168, h: 92 } as const;
const conduit: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#1A2454';
  monterLeMur(c, q, tole([['#070B1E', '#131B40', '#1A2454', '#33458E'], ['#070B1E', '#151E48', '#1E2A60', '#3B4C92'], ['#070B1E', '#10183A', '#16204A', '#2C3B7C']], { l: 56, h: 40, graine: 63, decale: 28, orne: 0.16, rivet: '#5A70B4' }));
  // De grandes nervures : le tuyau est rond, et il tient bon.
  for (let x = x0 + 24; x < x1; x += 224) ['#070B1E', '#1C2658', '#3B4C92', '#5A70B4', '#3B4C92', '#26336E', '#1C2658', '#151E48', '#070B1E'].forEach((t, i) => k.rect(x + i * 2, 0, 2, c.h, t));
  for (const [x, l] of [[84, 130], [328, 96], [476, 120], [880, 132]] as const) baie(c, x, 46, l, 80, CADRE_NUIT, 16);
  // La baie du dehors : le noir, les étoiles, et un bout de la Terre.
  dehors(c, SORTIE.x, SORTIE.y, SORTIE.l, SORTIE.h);
  c.habitants.push({ qui: 'station/sortie', x: SORTIE.x + 96, y: SORTIE.y + 78, n: 1 });
  // Des faisceaux de câbles courent en bas du mur, d'un bout à l'autre.
  ['#8A4A6A', '#3E7A9A', '#5A70B4', '#3E8A7A'].forEach((t, i) => { for (let x = x0; x < x1; x++) k.point(x, 138 + i * 3 + Math.sin(x * 0.045 + i) * 2, t).point(x, 139 + i * 3 + Math.sin(x * 0.045 + i) * 2, '#0E1538'); });
  for (let x = x0 + 60; x < x1; x += 112) k.rect(x, 133, 6, 17, '#070B1E').rect(x + 1, 133, 4, 17, '#4A5EA8').rect(x + 1, 133, 4, 1, '#C4D4FF');
  c.reserver(x0, 135, x1 - x0, 15);
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#8FA6E0', '#26336E', '#141C44'], 24);
  tuyauDuPlafond(c, x0, x1, TUYAU, NUIT);
  accrocherLesGyrophares(c, x0, x1, CADRE_NUIT);
  hublotDuMur(c, 270, 84, 22, CADRE_NUIT, 'étoiles');
  hublotDuMur(c, 1066, 84, 26, CADRE_NUIT, 'étoiles');
  for (const x of [48, 300, 460, 850, 1030]) c.lampe(x, 60, 56, '#6A8AF0');
  c.habiter('flotte/mécano', 46, 140, 34, 56).habiter('envers/gourmand', 304, 33, 40, -62).reserver(282, 33, 44, 62);
  c.habiter('flotte/pilote', 452, 142, 34, 56).habiter('rat/enfant', 566, 153, 30, 44).habiter('flotte/savante', 846, 142, 34, 56).habiter('rat/marin', 620, 153, 30, 46).habiter('rat/facteur', 1000, 153, 30, 46).habiter('envers/dormeur', 1034, 33, 40, -62).reserver(1012, 33, 40, 62).habiter('rat/dame', 232, 153, 30, 46);
  c.pres(ODILE[1], 236, 151, ecranOdile(ODILE[1], 100), true, [90, 40]);
  c.pres(ODILE[3], 930, 151, ecranOdile(ODILE[3], 110), true, [120, 60]);
  c.pres(CONDUIT[0], 40, 50, pancarte(CONDUIT[0], 90, '#33458E', '#F0F4FF', ['#C8707A', '#0E1538']), true);
  c.pres(CONDUIT[3], 212, 44, pancarte(CONDUIT[3], 60, '#33458E', '#F0F4FF', ['#C8A890', '#0E1538']), true);
  c.pres(CONDUIT[1], 430, 60, noteCollante(CONDUIT[1], 60, '#5E5896', '#F4F0FF'), true);
  c.pres(CONDUIT[2], 818, 50, etiquette(CONDUIT[2], 60, '#24316A', '#D8E4FF', '#7AC0D0'), true);

  completer(c, q, [CONDUIT[0], CONDUIT[2], CONDUIT[3], ODILE[1], CONDUIT[1], ODILE[2], CABINE[3], ODILE[0], CABINE[0], AVIS], supports(['#5E5896', '#F4F0FF'], ['#0A1230', '#8FD0F0', '#4A5EA8'], ['#24316A', '#D8E4FF', '#7AC0D0']), 34, 206);
  c.remplir(q, objets(fond, 0.14, [
    'trappe à volant', 'tableau de voyants', ['extincteur', 80, 134], 'trappe ouverte', ['combinaison vide', 66, 134], 'boîte à fusibles', 'trois manomètres', 'faisceau de câbles', 'plan du conduit', 'hélice d’aération', 'outils à la sangle', 'gant qui salue', ['gaine annelée', 33, 96], 'poignées d’évacuation', 'hublot de service',
  ]), { min: 6, aLire: 0, haut: 34, bas: 204, graine: 64 });
  boucher(c, q, fond, 7, 204);
};
/** Le vide : un fond d'étoiles et le bord de la Terre. Celui qui flotte dedans est dessiné à part. */
function dehors(c: Chantier, x: number, y: number, l: number, h: number): void {
  const ciel = new Calque(l, h);
  degrade(ciel, ['#03040C', '#060820', '#0A0E30']);
  for (let i = 0; i < 70; i++) ciel.point(hasard(i, 64) * l, hasard(i, 65) * h, i % 5 ? (i % 2 ? '#5A70B4' : '#8A84B0') : '#FFFFFF');
  peindreTerre(ciel, 18, h + 62, 106, 0.34);
  // Un bout de la coque, et ses panneaux solaires.
  ciel.rect(l - 30, 0, 30, 12, '#4A5478').rect(l - 30, 11, 30, 2, '#0A0F2A').rect(l - 24, 13, 3, 9, '#7A88B0').rect(l - 52, 22, 52, 15, '#0A0F2A');
  for (let i = 0; i < 5; i++) ciel.rect(l - 51 + i * 11, 23, 9, 13, '#26408A').rect(l - 51 + i * 11, 23, 9, 1, '#8FB4F0').rect(l - 47 + i * 11, 23, 1, 13, '#16265A');
  // Le bord de nuit : il reste plus sombre que l'eau du jeu.
  c.calque.coller(eteindre(ciel, '#0A1030', 0.46), x, y);
  const k = c.calque;
  for (const [d, t] of [[7, '#070B1E'], [6, '#33458E'], [5, '#6A80C4'], [4, '#4A5EA8'], [2, '#26336E'], [1, '#070B1E']] as const) for (let i = -d; i < l + d; i++) for (let j = -d; j < h + d; j++) if (i === -d || j === -d || i === l + d - 1 || j === h + d - 1) k.rect(x + i, y + j, 1, 1, t);
  for (let i = 6; i < l; i += 26) k.rect(x + i, y - 5, 2, 2, '#070B1E').rect(x + i, y + h + 3, 2, 2, '#070B1E');
  c.reserver(x - 7, y - 7, l + 14, h + 14);
}

// ——— Zone 3, premier quartier : les paillasses. Tout déborde.
const ACIER: Tuyau = { contour: '#071012', sombre: '#1E3A3C', corps: '#3E6462', clair: '#8AB8AC', collier: '#7A5A6A' };
const CADRE_LABO = ['#071012', '#35585A', '#8AB8AC'] as const;
const paillasses: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#16302F';
  monterLeMur(c, q, appareil(['#0A1618', '#10262A', '#14302F', '#1B3B3A', '#24504C'], { l: 40, h: 20, decale: 20, graine: 65, grain: 0.02 }));
  user(k, x0, x1, 40, 116, ['#0E2224', '#2A5650'], 65);
  for (const x of [176, 690]) baie(c, x, 46, 92, 58, CADRE_LABO, 8);
  hublotDuMur(c, 458, 76, 25, CADRE_LABO, 'Terre');
  hublotDuMur(c, 976, 76, 25, CADRE_LABO, 'étoiles');
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#4A8474', '#1E3E3E', '#122628'], 24);
  tuyauDuPlafond(c, x0, x1, TUYAU, ACIER);
  accrocherLesGyrophares(c, x0, x1, CADRE_LABO);
  neons(c, x0, x1, 156);
  // Les paillasses : des meubles à tiroirs, et tout ce qui a poussé dessus.
  const tables: readonly (readonly [number, number, readonly (keyof typeof OBJETS_STATION)[]])[] = [
    [16, 150, ['mousse qui déborde', 'microscope', 'portoir de tubes']], [238, 160, ['distillation', 'centrifugeuse', 'plante en bocal']], [474, 142, ['seau d’expérience ratée', 'balance de précision', 'cerveau en bocal']], [700, 168, ['étagère à flacons', 'fougère en bocal', 'microscope']], [930, 160, ['mousse qui déborde', 'courbe suspecte', 'portoir de tubes']],
  ];
  for (const [x, l, dessus] of tables) {
    paillasse(k, x, 122, l);
    let ici = x + 6;
    for (const quoi of dessus) if (poserSur(c, fond, 0.22, quoi, ici, 122)) ici += OBJETS_STATION[quoi]().l + 8;
    c.reserver(x, 122, l, 30);
  }
  for (const [x, qui] of [[190, 'rat/blouse'], [218, 'rat/laborantine'], [430, 'rat/chef'], [456, 'gens/savante'], [636, 'rat/blouse'], [676, 'rat/laborantine'], [800, 'germe/rose'], [900, 'gens/savante'], [1100, 'rat/chef']] as const) c.habiter(qui, x, 153, 30, 50);
  c.habiter('germe/vert', 390, 150, 22, 24);
  const mots = supports(['#4A6E5E', '#F0FFF4'], ['#06201C', '#7AF0C0', '#4E7A74'], ['#24504C', '#E4FFF4', '#C87AA0']);
  c.pres(LABO[2], 26, 38, noteCollante(LABO[2], 84, '#4A6E5E', '#F0FFF4'), true);
  c.pres(LABO[0], 128, 108, mots(LABO[0], 2, 88), true);
  c.pres(ODILE[1], 300, 44, ecranOdile(ODILE[1]), true);
  c.pres(LABO[1], 596, 38, mots(LABO[1], 0, 84), true);
  c.pres(LABO[4], 532, 44, mots(LABO[4], 0), true);
  c.pres(LABO[5], 610, 90, mots(LABO[5], 3, 70), true);
  c.pres(ODILE[3], 800, 44, ecranOdile(ODILE[3]), true);
  c.pres(LABO[2], 900, 40, mots(LABO[2], 3, 64), true);
  rechercher(c, [1040], fond);
  completer(c, q, [LABO[0], LABO[1], LABO[2], LABO[4], LABO[5], ODILE[1], ODILE[3], ...RENFORT], mots, 34, 150);
  c.remplir(q, objets(fond, 0.24, ['schéma d’un inconnu', ['blouse au clou', 34, 118], ['bras à pipettes', 32, 90], 'plante en bocal', 'étagère à flacons', 'fougère en bocal', 'courbe suspecte', 'cerveau en bocal', 'portoir de tubes', 'balance de précision', ['microscope', 98, 151]]), { min: 7, aLire: 0, haut: 34, bas: 150, graine: 66 });
  boucher(c, q, fond, 7);
};
/** Des néons verts, un peu fatigués. */
function neons(c: Chantier, x0: number, x1: number, pas: number, teinte = '#3EC890'): void {
  for (let x = x0 + 34; x < x1 - 80; x += pas) {
    c.calque.coller(OBJETS_STATION['néon vert'](), x, 32);
    c.lampe(x + 36, 40, 62, teinte);
    c.reserver(x, 32, 72, 12);
  }
}
function paillasse(k: Calque, x: number, y: number, l: number): void {
  k.rect(x - 2, y, l + 4, 4, '#071012').rect(x - 1, y, l + 2, 3, '#40706A').rect(x - 1, y, l + 2, 1, '#B4E4D4').rect(x, y + 4, l, 26, '#071012');
  for (let i = 0; i * 24 < l - 10; i++) for (const j of [0, 1]) k.rect(x + 1 + i * 24, y + 5 + j * 12, Math.min(23, l - 2 - i * 24), 11, '#24444A').rect(x + 1 + i * 24, y + 5 + j * 12, Math.min(23, l - 2 - i * 24), 1, '#467470').rect(x + 8 + i * 24, y + 9 + j * 12, 8, 1, '#8ABCB4');
}

// ——— Zone 3, deuxième quartier : la quarantaine. De gros microbes, très contents d'avoir de la visite.
const quarantaine: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#12282A';
  monterLeMur(c, q, tole([['#070E10', '#0E2022', '#142C2E', '#28504E'], ['#070E10', '#102428', '#183236', '#2E585A']], { l: 80, h: 48, graine: 67, orne: 0.1, rivet: '#4E7A78' }));
  // Une bande de danger court à hauteur d'homme.
  for (let x = x0; x < x1; x++) for (let y = 0; y < 5; y++) k.point(x, 112 + y, (x + y) % 16 < 8 ? '#8A6A5E' : '#0E1618');
  baie(c, x0 + 190, 46, 92, 56, CADRE_LABO, 8);
  hublotDuMur(c, x0 + 606, 74, 25, CADRE_LABO, 'Terre');
  baie(c, x0 + 930, 46, 92, 56, CADRE_LABO, 8);
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#7ACAB4', '#1C383A', '#102224'], 30);
  tuyauDuPlafond(c, x0, x1, TUYAU, ACIER);
  accrocherLesGyrophares(c, x0, x1, CADRE_LABO);
  neons(c, x0, x1, 210, '#2EB484');
  // Les bocaux, sur leur socle. Le quatrième a une question.
  [48, 136, 318, 430, 500, 690, 780, 866, 1060].forEach((dx, i) => {
    const x = x0 + dx;
    k.rect(x - 34, 146, 68, 6, '#070E10').rect(x - 33, 146, 66, 4, '#4E7A74').rect(x - 33, 146, 66, 1, '#A8D4CC');
    c.habiter(`microbe/${MICROBES[(i * 3) % 4]!}`, x, 146, 60, 72);
    c.lampe(x, 112, 44, ['#3EC890', '#8E66C4', '#C8668E', '#4E8AC0'][(i * 3) % 4]!);
  });
  c.pres(LABO[6], x0 + 420, 58, bulle(LABO[6]), true, [40, 30]);
  c.pres(LABO[6], x0 + 1070, 58, bulle(LABO[6]), true, [40, 30]);
  c.pres(CABINE[2], x0 + 996, 36, etiquette(CABINE[2], 70, '#22484A', '#E4FFF4', '#C87AA0'), true);
  c.habiter('rat/blouse', x0 + 244, 153, 30, 50).habiter('gens/savante', x0 + 606, 153, 30, 54).habiter('rat/laborantine', x0 + 980, 153, 30, 50);
  const mots = supports(['#56706A', '#F0FFF8'], ['#06201C', '#7AF0C0', '#4E7A74'], ['#22484A', '#E4FFF4', '#C87A6A']);
  c.pres(LABO[5], x0 + 60, 40, mots(LABO[5], 2, 80), true);
  surveiller(c, [[x0 + 330, 44, 4], [x0 + 700, 40, 2]]);
  rechercher(c, [x0 + 240, x0 + 1000], fond);
  completer(c, q, [LABO[1], LABO[4], ODILE[4], LABO[0], ODILE[2], LABO[5], ODILE[0], LABO[2]], mots, 34, 150);
  c.remplir(q, objets(fond, 0.1, [
    'panneau « ça mord »', ['combinaison jetable', 90, 151], 'boîte à gants', 'boîtes de culture', ['douche de décontamination', 32, 112], 'seringue géante', 'gyrophare vert', ['bonbonnes jumelles', 92, 151], 'thermomètre à fièvre', 'sas miniature', 'filtres à air', 'microbe en peluche', 'berceau de laboratoire',
  ]), { min: 7, aLire: 0, haut: 34, bas: 150, graine: 68 });
  boucher(c, q, fond, 7);
};

// ——— Zone 3, troisième quartier : la cantine. La gravité manque surtout à table.
const INOX: Tuyau = { contour: '#080B16', sombre: '#2A3248', corps: '#525E80', clair: '#A8B4D4', collier: '#7A5A6A' };
const CADRE_CANTINE = ['#080B16', '#424C68', '#A8B4D4'] as const;
const cantine: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#1E263A';
  monterLeMur(c, q, appareil(['#0C101C', '#161C2E', '#1C243A', '#242E48', '#34405E'], { l: 16, h: 16, decale: 0, graine: 69, grain: 0 }));
  for (let x = x0; x < x1; x += 16) k.rect(x, 112, 15, 7, (x / 16) & 1 ? '#5E4A6A' : '#3E6A74').rect(x, 112, 15, 1, (x / 16) & 1 ? '#9A84A8' : '#7AAAB0');
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#A8B4D4', '#2E3850', '#1A2132'], 22);
  tuyauDuPlafond(c, x0, x1, TUYAU, INOX);
  accrocherLesGyrophares(c, x0, x1, CADRE_CANTINE);
  hublotDuMur(c, x0 + 296, 74, 26, CADRE_CANTINE, 'Terre');
  hublotDuMur(c, x0 + 840, 74, 26, CADRE_CANTINE, 'étoiles');
  // L'équipage mange, derrière sa vitre. On ne mélange pas.
  for (const [dx, qui] of [[64, ['commandante', 'gourmand', 'pilote']], [560, ['cantinier', 'mécano', 'savante']], [960, ['gourmand', 'jardinière', 'commandante']]] as const) {
    const [x, l, h] = [x0 + dx, 150, 76];
    vitrine(c, x, 61, l, h, CADRE_CANTINE, (p) => {
      degrade(p, ['#4A3A4A', '#5E4650', '#3A2E3E']);
      for (let i = 0; i < l; i += 15) p.rect(i, 0, 1, h, '#3A2C3C');
      p.rect(0, 6, l, 2, '#2A2030').rect(l / 2 - 16, 8, 32, 5, '#E8B890').rect(l / 2 - 16, 12, 32, 1, '#FFECD0');
      for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (((i + j) & 1) === 0 && Math.abs(i - l / 2) < 18 + (j - 12) * 0.9 && j > 13) p.point(i, j, '#7A5A54');
      // La table, les plats, et tout ce qui a décollé.
      p.rect(8, h - 16, l - 16, 5, '#14101C').rect(9, h - 16, l - 18, 3, '#B08A84').rect(9, h - 16, l - 18, 1, '#F0D0C4').rect(20, h - 11, 4, 11, '#14101C').rect(l - 24, h - 11, 4, 11, '#14101C');
      for (let i = 0; i < 9; i++) p.ovale(12 + hasard(i, dx, 69) * (l - 24), 16 + hasard(i, dx, 70) * 22, 2, 1.6, ['#A8524A', '#D8B888', '#7A9A7A'][i % 3]!);
    });
    qui.forEach((g, i) => c.habitants.push({ qui: `table/${g}`, x: x + 28 + i * 47, y: 61 + h - 6, n: i + dx }));
    c.lampe(x + l / 2, 78, 66, '#FFB478');
  }
  // Une petite plaque au-dessus de chaque vitre.
  for (const [dx, mot] of [[68, ODILE[2]], [562, CONDUIT[3]], [964, CABINE[2]]] as const) c.poser(mot, x0 + dx, 35, etiquette(mot, 170, '#34405E', '#F0F4FF', '#C87A6A'), true);
  for (const [dx, qui] of [[24, 'rat/chef'], [250, 'rat/enfant'], [354, 'flotte/gourmand'], [528, 'rat/monsieur'], [752, 'rat/blouse'], [920, 'rat/enfant'], [1150, 'rat/chef']] as const) c.habiter(qui, x0 + dx, 152, 30, 52);
  c.pres(CABINE[1], x0 + 850, 108, ecran(CABINE[1], 80, '#0E1424', '#FFC890', '#525E80'), true);
  // La table du dessus est dressée. Personne n'a osé la débarrasser.
  for (const dx of [388, 1118]) c.pres('table au plafond', x0 + dx, 33, eteindre(OBJETS_STATION['table au plafond'](), fond, 0.08), false, [60, 6]);
  c.pres('spaghettis en liberté', x0 + 400, 88, eteindre(OBJETS_STATION['spaghettis en liberté'](), fond, 0.06));
  c.pres('machine à café', x0 + 1130, 101, eteindre(OBJETS_STATION['machine à café'](), fond, 0.08), false, [60, 4]);
  const mots = supports(['#7A6858', '#FFF4E8'], ['#0E1424', '#FFC890', '#525E80'], ['#34405E', '#F0F4FF', '#C87A6A']);
  c.pres(LABO[7], x0 + 236, 112, mots(LABO[7], 0, 110), true);
  c.pres(LABO[2], x0 + 484, 36, mots(LABO[2], 1, 66), true);
  c.pres(LABO[4], x0 + 740, 100, mots(LABO[4], 2, 84), true);
  c.pres(LABO[0], x0 + 884, 40, mots(LABO[0], 0, 66), true);
  surveiller(c, [[x0 + 356, 108, 0], [x0 + 724, 44, 2]]);
  rechercher(c, [x0 + 230, x0 + 724, x0 + 1110], fond);
  completer(c, q, [LABO[7], LABO[2], ODILE[0], LABO[4], LABO[0], ODILE[3], CABINE[3], ODILE[2], LABO[1], ODILE[4]], mots, 34, 150);
  c.remplir(q, objets(fond, 0.1, [
    'plateau-repas sanglé', 'sachets de repas', 'pizza en orbite', 'horloge des repas', ['grille-pain', 90, 151], 'poivrière qui fuit', 'baguette sanglée', ['hublot de cuisson', 96, 151], 'tomates cerises', 'torchon qui plane', ['machine à café', 98, 151], 'spaghettis en liberté', ['frigo qui bâille', 88, 151],
  ]), { min: 7, aLire: 0, haut: 34, bas: 150, graine: 70 });
  boucher(c, q, fond, 7);
};

// ——— Zone 4, premier quartier : les semis. La lumière est rose, la terre est noire, tout est étiqueté.
const LILAS: Tuyau = { contour: '#0E0818', sombre: '#2E2050', corps: '#54407E', clair: '#A890D8', collier: '#4E7A6A' };
const CADRE_SERRE = ['#0E0818', '#4A3870', '#8A74C0'] as const;
const mursDeSerre = (c: Chantier, q: Quartier, graine: number, teintes: readonly [string, string, string, string, string]): void => {
  monterLeMur(c, q, appareil(teintes, { l: 48, h: 48, decale: 0, graine, grain: 0.01 }));
};
/** Une verrière en arc : la nuit dehors, et les étagères d'en face. */
const verriere = (c: Chantier, x: number, l = 132): void => {
  baie(c, x, 44, l, 66, CADRE_SERRE, 20);
  c.bouches.push({ x: x + l / 2, y: 74 });
  for (const dx of [l / 3, (2 * l) / 3]) c.calque.rect(x + dx - 1, 44, 3, 66, '#4A3870').rect(x + dx - 1, 44, 1, 66, '#A890D8');
};
/** La lumière horticole : un cône rose tramé, du plafond jusqu'aux feuilles. */
function coneRose(k: Calque, x: number, y: number, large: number, h: number, teintes: readonly [string, string] = ['#5A2A66', '#7A3678']): void {
  for (let j = 0; j < h; j++) {
    const r = large / 2 + j * 0.42;
    for (let i = -r; i < r; i++) {
      const bord = 1 - Math.abs(i) / r;
      const seuil = (((x + i) & 1) * 2 + (((x + i) ^ (y + j)) & 1)) / 4 + 0.125;
      const force = bord * 1.5 * (1 - (j / h) * 0.85);
      if (force > seuil && k.lire(x + i, y + j) !== 0) k.point(x + i, y + j, force > 0.95 && seuil < 0.4 ? teintes[1] : teintes[0]);
    }
  }
}
const semis: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#241642';
  mursDeSerre(c, q, 71, ['#0E0818', '#1C1236', '#241642', '#2E1E50', '#46307A']);
  for (const x of [200, 560, 930]) verriere(c, x);
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#8E68B4', '#35245C', '#1E1438'], 24);
  tuyauDuPlafond(c, x0, x1, TUYAU, LILAS);
  accrocherLesGyrophares(c, x0, x1, CADRE_SERRE);
  for (const x of [63, 141, 387, 467, 743, 823, 1121]) coneRose(k, x, 58, 58, 92);
  // Des étagères à pousses, chacune sous sa rampe.
  const rangees = [['pousses de radis', 26], ['pousses de haricot', 104], ['jeunes tomates', 350], ['pousses de radis', 430], ['pousses de haricot', 706], ['jeunes tomates', 786], ['pousses de radis', 1084]] as const;
  for (const [quoi, x] of rangees) {
    for (const y of [92]) {
      const rampe = OBJETS_STATION['lampe horticole']();
      k.coller(rampe, x + 5, y - 42);
      c.lampe(x + 37, y - 28, 44, '#F07AD0');
      c.reserver(x + 5, y - 42, rampe.l, rampe.h);
      c.poser(quoi, x, y - 24, eteindre(OBJETS_STATION[quoi](), fond, 0.16), false, 0.3);
      k.rect(x - 2, y + 16, 78, 3, '#6A5498').rect(x - 2, y + 16, 78, 1, '#B8A0E0').rect(x + 2, y + 19, 3, 40, '#54407E').rect(x + 69, y + 19, 3, 40, '#54407E');
    }
  }
  for (const [x, qui, h] of [[64, 'fleur/rose', 34], [140, 'fleur/mauve', 30], [228, 'gens/jardinière', 54], [300, 'fleur/blanche', 40], [390, 'fleur/pourpre', 32], [470, 'rat/blouse', 50], [600, 'gens/savante', 54], [668, 'fleur/mauve', 42], [748, 'fleur/rose', 32], [826, 'rat/laborantine', 50], [960, 'gens/jardinière', 54], [1040, 'fleur/blanche', 40]] as const) {
    if (qui.startsWith('fleur')) pot(k, x);
    c.habiter(qui, x, qui.startsWith('fleur') ? 142 : 153, 28, h);
  }
  const mots = supports(['#7A5A94', '#FFF4FF'], ['#1A0E30', '#FF9ADC', '#6A54A0'], ['#4A3870', '#FFF0FF', '#5EB48A']);
  rechercher(c, [120, 900], fond);
  c.pres(SERRE[0], 610, 50, mots(SERRE[0], 0, 84), true);
  c.pres(CABINE[2], 1130, 56, mots(CABINE[2], 1, 60), true, [60, 70]);
  c.pres(SERRE[0], 190, 118, mots(SERRE[0], 3), true);
  c.pres(SERRE[2], 340, 36, mots(SERRE[2], 2, 80), true);
  surveiller(c, [[510, 44, 1], [1040, 46, 3]]);
  c.pres(SERRE[1], 700, 116, mots(SERRE[1], 1), true);
  completer(c, q, [SERRE[0], SERRE[2], ODILE[1], SERRE[1], ODILE[3], SERRE[4], ODILE[0], AVIS], mots, 34, 150);
  c.remplir(q, objets(fond, 0.26, [
    ['arrosoir', 60, 151], 'étiquettes en rang', ['épouvantail en scaphandre', 84, 152], ['pots empilés', 100, 152], 'goutte-à-goutte', 'gants et sécateur', ['bonsaï', 60, 151], 'sachets de semences', 'thermomètre de serre', ['courge sous perfusion', 60, 151],
  ]), { min: 7, aLire: 0, haut: 34, bas: 150, graine: 72 });
  boucher(c, q, fond, 7);
};
/** Un pot, pour qu'une fleur ait les pieds quelque part. */
const pot = (k: Calque, x: number, bas = 152): void => void k.forme([[x - 11, bas - 12], [x + 11, bas - 12], [x + 8, bas], [x - 8, bas]], '#0E0818').forme([[x - 10, bas - 11], [x + 10, bas - 11], [x + 7, bas - 1], [x - 7, bas - 1]], '#8E5A7A').rect(x - 11, bas - 13, 23, 4, '#0E0818').rect(x - 10, bas - 12, 21, 2, '#C890B4').rect(x - 8, bas - 13, 17, 1, '#1E1220');

// ——— Zone 4, deuxième quartier : la jungle. Les plantes ont gagné.
const jungle: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#1A1434';
  mursDeSerre(c, q, 73, ['#0A0616', '#140E2A', '#1A1434', '#201A40', '#30285A']);
  for (const x of [x0 + 210, x0 + 640, x0 + 1000]) verriere(c, x, 120);
  // Des troncs plus larges que Kaka, et des feuilles plus grandes que l'écran.
  for (const [dx, l] of [[90, 30], [420, 38], [560, 26], [830, 36], [1150, 32]] as const) tronc(k, x0 + dx, l, c.h);
  [[-30, 150, 200, -0.9], [330, 160, 210, -2.2], [420, 156, 190, -0.8], [780, 160, 220, -2.3], [860, 158, 210, -0.85], [1180, 160, 200, -2.2]].forEach(([dx, y, long, a], i) => palme(k, x0, x1, x0 + dx!, y!, long!, a!, i));
  for (let x = x0; x < x1; x++) {
    // Un sous-bois, au ras du sol.
    const h = 12 + Math.sin(x * 0.09) * 5 + Math.sin(x * 0.031 + 2) * 6 + hasard(x >> 1, 73) * 5;
    k.rect(x, 152 - h, 1, h, '#16382F').point(x, 152 - h, hasard(x, 74) > 0.5 ? '#3E8E66' : '#1C5A44');
    if (hasard(x, 75) > 0.88) for (let j = 0; j < 10 + hasard(x, 76) * 30; j++) k.point(x + Math.sin(j * 0.4) * 2, 33 + j, j % 4 ? '#1C5A44' : '#3E8E66');
  }
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#3E8E66', '#24203E', '#141028'], 34);
  tuyauDuPlafond(c, x0, x1, TUYAU, { ...LILAS, corps: '#3E4A5E', clair: '#7AA88E', sombre: '#1E2A34', collier: '#1C5A44' });
  accrocherLesGyrophares(c, x0, x1, CADRE_SERRE);
  // Des projecteurs, comme pour un vrai concert.
  for (const dx of [80, 370, 620, 786, 920, 1118]) {
    coneRose(k, x0 + dx, 40, 16, 110, dx % 4 ? ['#3E2A6A', '#5A3E92'] : ['#4A2458', '#74347A']);
    k.rect(x0 + dx - 9, 33, 18, 7, '#0E0818').rect(x0 + dx - 8, 33, 16, 5, '#4A3870').rect(x0 + dx - 6, 38, 12, 2, '#FFB8E8');
    c.reserver(x0 + dx - 10, 32, 20, 10);
  }
  // Le chœur : elles sont par trois, et bien accordées.
  for (const [dx, n] of [[40, 0], [80, 1], [122, 2], [350, 3], [388, 0], [480, 1], [600, 2], [770, 3], [800, 0], [900, 1], [944, 2], [1100, 3], [1136, 0]] as const) {
    c.habiter(`fleur/${(['rose', 'mauve', 'blanche', 'pourpre'] as const)[n]}`, x0 + dx, 151, 26, 44);
    if (n % 2 === 0) c.lampe(x0 + dx, 108, 34, n ? '#C8A8F8' : '#F07AC0');
  }
  for (const [dx, y, qui] of [[180, 150, 'bete/grenouille'], [300, 86, 'bete/lucioles'], [520, 74, 'bete/chouette'], [700, 110, 'bete/lucioles'], [1040, 150, 'bete/escargot'], [1160, 96, 'bete/chauve-souris'], [236, 153, 'gens/jardinière'], [680, 153, 'rat/chef'], [1010, 153, 'rat/marin']] as const) c.habiter(qui, x0 + dx, y, 30, 40);
  const mots = supports(['#4E6E54', '#F4FFF0'], ['#0E1A1E', '#8AF0C0', '#3E6A5E'], ['#24503E', '#F0FFF4', '#E48AC0']);
  c.pres(SERRE[3], x0 + 410, 60, mots(SERRE[3], 1, 60), true, [60, 70]);
  c.pres(LABO[4], x0 + 30, 60, mots(LABO[4], 0, 60), true, [70, 70]);
  rechercher(c, [x0 + 500], fond);
  c.pres(SERRE[4], x0 + 270, 44, mots(SERRE[4], 0, 70), true, [90, 60]);
  c.poser(ODILE[2], x0 + 146, 50, ecranOdile(ODILE[2], 50), true);
  c.pres(SERRE[1], x0 + 150, 112, mots(SERRE[1], 2, 90), true);
  surveiller(c, [[x0 + 330, 50, 2], [x0 + 760, 46, 0], [x0 + 1120, 50, 1]]);
  completer(c, q, [SERRE[3], ODILE[2], SERRE[1], SERRE[2], ODILE[0], SERRE[4], LABO[4], ODILE[3], SERRE[0], ODILE[1]], mots, 34, 150);
  c.remplir(q, objets(fond, 0.06, [
    ['feuille plus grande que toi', 66, 152], 'feuille qui retombe', ['liane en boucle', 33, 90], ['orchidée fière', 88, 152], ['fougère géante', 92, 152], ['plante qui a mangé', 86, 152], ['hamac', 60, 130], ['tomate géante', 60, 152], ['aubergine en grappe', 33, 110], ['champignon parasite', 60, 152], 'racine baladeuse', 'papillon de nuit', ['chaise longue envahie', 110, 152], 'nid d’ampoules',
  ]), { min: 7, aLire: 0, haut: 34, bas: 152, graine: 74 });
  boucher(c, q, fond, 7);
};
function tronc(k: Calque, x: number, l: number, h: number): void {
  for (let y = 0; y < h; y++) {
    const [dx, r] = [Math.sin(y * 0.03 + x) * 5, l / 2 + Math.max(0, y - 120) * 0.22 + Math.sin(y * 0.1) * 1.4];
    for (let i = -r; i < r; i++) {
      const p = (i + r) / (2 * r);
      const f = hasard(Math.floor((i + Math.sin(y * 0.05) * 3) / 2), Math.floor(y / 17), Math.floor(x));
      k.point(x + dx + i, y, p < 0.05 || p > 0.95 ? '#0A0616' : f > 0.86 ? '#6A4E72' : f < 0.2 ? '#22142E' : p < 0.3 ? '#4E3858' : p > 0.7 ? '#2A1A36' : '#3A2844');
    }
  }
}
/** Une palme immense : une nervure, et des lames de chaque côté. */
function palme(k: Calque, x0: number, x1: number, x: number, y: number, long: number, angle: number, n: number): void {
  const dans = (a: number, b: number, t: string): void => void (a >= x0 && a < x1 && b > 32 && k.point(a, b, t));
  let [px, py, a] = [x, y, angle];
  const sens = Math.cos(angle) > 0 ? 1 : -1;
  for (let i = 0; i < long; i++) {
    px += Math.cos(a);
    py += Math.sin(a);
    a += 0.0085 * sens;
    const r = 34 * Math.sin(Math.min(1, (i / long) * 1.08) * Math.PI) + 2;
    if (i % 5 < 4) for (const c of [-1, 1]) for (let j = 0; j < r; j++) {
      const [qx, qy] = [px + Math.cos(a + c * 1.1) * j, py + Math.sin(a + c * 1.1) * j + j * j * 0.008];
      dans(qx, qy, j > r - 2 ? '#357A58' : i % 5 === 0 ? '#0E2A26' : c * sens > 0 ? (n % 2 ? '#1A4A3C' : '#17443A') : '#206048');
    }
  }
  [px, py, a] = [x, y, angle];
  for (let i = 0; i < long; i++) { px += Math.cos(a); py += Math.sin(a); a += 0.0085 * sens; dans(px, py, '#4EA07A'); dans(px, py + 1, '#2E7A56'); }
}

// ——— Zone 4, troisième quartier : le compost. Pour elles, Kaka est un repas.
const compost: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#201630';
  mursDeSerre(c, q, 75, ['#0A0612', '#160E24', '#1E1430', '#261A3A', '#382850']);
  for (const x of [x0 + 180, x0 + 620, x0 + 940]) verriere(c, x, 110);
  user(k, x0, x1, 40, 130, ['#120A1C', '#4E3860'], 75);
  for (let i = 0; i < 6; i++) coneRose(k, x0 + 100 + i * 190, 34, 40, 100, ['#40204E', '#5E2A64']);
  // Des tas, des tas, des tas.
  for (let x = x0; x < x1; x++) {
    const h = 20 + Math.sin(x * 0.024) * 10 + Math.sin(x * 0.071 + 1) * 5 + hasard(x >> 1, 77) * 3;
    for (let y = 0; y < h; y++) k.point(x, 152 - y, y > h - 2 ? '#5A4460' : hasard(x >> 1, y >> 1, 78) > 0.9 ? ['#6A4650', '#3E5E4A', '#7A6A6E'][Math.floor(hasard(x >> 1, y >> 1, 79) * 3)]! : hasard(x >> 2, y >> 1, 80) > 0.6 ? '#241828' : '#1A111E');
  }
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#B88AA8', '#2A1C34', '#180F1E'], 20);
  tuyauDuPlafond(c, x0, x1, TUYAU, { ...LILAS, corps: '#4A3A54', clair: '#8A7498', sombre: '#241A2C' });
  accrocherLesGyrophares(c, x0, x1, CADRE_SERRE);
  for (let i = 0; i < 17; i++) c.habiter(`fleur/${(['pourpre', 'rose', 'mauve', 'blanche'] as const)[(i * 3) % 4]}`, x0 + 32 + i * 64 + hasard(i, 81) * 18, 150 - hasard(i, 82) * 5, 26, 46);
  for (let i = 0; i < 8; i++) c.lampe(x0 + 70 + i * 140, 96, 48, i % 2 ? '#F07AC0' : '#9E7AF0');
  for (const [dx, qui] of [[250, 'gens/jardinière'], [560, 'rat/chef'], [860, 'gens/jardinière'], [1070, 'rat/blouse']] as const) c.habitants.push({ qui, x: x0 + dx, y: 152, n: dx });
  const mots = supports(['#6E5A78', '#FFF4FF'], ['#180E22', '#F0A0DC', '#5A4470'], ['#3E2C54', '#FFF0FF', '#A8686A']);
  rechercher(c, [x0 + 60, x0 + 840], fond);
  c.pres(SERRE[4], x0 + 30, 44, mots(SERRE[4], 2, 90), true);
  c.pres(SERRE[3], x0 + 320, 40, mots(SERRE[3], 0, 70), true);
  surveiller(c, [[x0 + 400, 44, 4], [x0 + 760, 44, 1], [x0 + 1050, 42, 2]]);
  completer(c, q, [SERRE[4], ODILE[4], SERRE[3], ODILE[1], SERRE[0], ODILE[3], SERRE[2], ODILE[2], LABO[4], ODILE[0]], mots, 34, 150);
  c.remplir(q, objets(fond, 0.08, [
    ['tas d’épluchures', 110, 152], ['fourche plantée', 78, 152], ['bac à compost', 92, 152], ['tonneau qui fermente', 92, 152], ['café recyclé', 60, 152], 'vers en bocal', ['brouette', 104, 152], ['coquilles d’œuf', 90, 152], 'mouche en scaphandre', ['sac d’engrais éventré', 96, 152], ['thermomètre du tas', 84, 152], 'trophée du plus gros légume', ['peau et noyaux', 60, 152],
  ]), { min: 7, aLire: 0, haut: 34, bas: 152, graine: 76 });
  boucher(c, q, fond, 7);
};

// ——— Zone 5 : chez ODILE. C'est très propre. C'est tout ce qu'on peut en dire de bien.
const CADRE_ODILE = ['#5A7686', '#A8BECA', '#FFFFFF'] as const;
const salleOdile: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  const fond = '#C8D8E2';
  monterLeMur(c, q, appareil(['#A4B8C4', '#BECED8', '#CCDAE2', '#D8E4EA', '#F0F6FA'], { l: 24, h: 24, decale: 0, graine: 83, grain: 0 }));
  k.rect(x0, 116, x1 - x0, 3, '#8AA4B2').rect(x0, 116, x1 - x0, 1, '#FFFFFF').rect(x0, 119, x1 - x0, 32, '#B4C6D0');
  for (let x = x0; x < x1; x += 24) k.rect(x, 119, 1, 32, '#94AAB6');
  trottoir(c, x0, x1, BANDE, c.h - BANDE, ['#FFFFFF', '#A4B8C4', '#8AA4B2'], 24);
  accrocherLesGyrophares(c, x0, x1, CADRE_ODILE);
  // L'équipage est venu voir. De l'autre côté de la vitre, évidemment.
  vitrine(c, 236, 46, 118, 66, CADRE_ODILE, (p) => {
    degrade(p, ['#8FA9B6', '#9DB4C0', '#829CAA']);
    for (let i = 0; i < p.l; i += 20) p.rect(i, 0, 1, p.h, '#7A94A2');
    p.rect(0, p.h - 10, p.l, 10, '#748E9C').rect(0, p.h - 10, p.l, 1, '#D8E8F0');
  });
  (['commandante', 'mécano', 'savante'] as const).forEach((g, i) => c.habitants.push({ qui: `table/${g}`, x: 258 + i * 38, y: 118, n: i }));
  // La prison à microbes : ils n'ont rien fait. Enfin, rien de prouvé.
  k.rect(18, 122, 92, 30, '#5A7686').rect(19, 123, 90, 28, '#86A29E').rect(19, 123, 90, 1, '#D8E8F0');
  for (const [i, g] of (['vert', 'rose', 'violet'] as const).entries()) c.habitants.push({ qui: `germe/${g}`, x: 34 + i * 30, y: 149, n: i });
  c.reserver(16, 120, 96, 32);
  for (const [quoi, x, y] of [['rangée de flacons stériles', 22, 42], ['écran de contrôle', 116, 44]] as const) c.poser(quoi, x, y, OBJETS_STATION[quoi]());
  c.poser(ODILE[2], 178, 44, ecranOdile(ODILE[2], 50), true);
  c.poser(ODILE[3], 24, 78, pancarte(ODILE[3], 88, '#E8F0F4', '#2A3E4A', ['#D86A72', '#FFFFFF']), true);
  c.poser(ODILE[4], 122, 90, etiquette(ODILE[4], 60, '#E8F0F4', '#2A3E4A', '#2EA87A'), true);
  c.remplir(q, objets(fond, 0.1, ['balai au garde-à-vous', 'gel pour les mains', 'médaille de la propreté', 'gants en caoutchouc', 'tableau d’honneur', 'bras replié']), { min: 9, aLire: 0, haut: 40, bas: 150, graine: 84 });
};
/** Les barreaux de la prison : devant les microbes. En px de la zone. */
export const PRISON = { x: 18, y: 122, l: 92, h: 30 } as const;

// ——— Zone 6 : le cargo. Pas de mur : l'or d'origine, et ce qui attend de partir.
const cargo: Peintre = (c) => {
  for (const [quoi, x, bas] of [['matelas de fortune', 4, 159], ['caisse au tampon', 88, 159], ['caisse « haut »', 94, 125], ['filet à sacs', 96, 90], ['lanterne de soute', 30, 126]] as const) {
    const o = OBJETS_STATION[quoi]();
    c.calque.coller(o, x, bas - o.h);
    c.details.push({ x, y: bas - o.h, quoi, dessin: o });
  }
  c.calque.rect(60, 126, 2, 24, '#5A441C').rect(24, 92, 36, 2, '#5A441C');
  c.lampe(42, 110, 40, '#FFC46A');
};

export const PEINTRES_STATION: Peintres = { cabine, conduit, paillasses, quarantaine, cantine, semis, jungle, compost, salleOdile, cargo };
/** Les gros piliers entre les quartiers, du plus sombre au plus clair. */
export const PILIERS_STATION = { labo: ['#071012', '#1C3638', '#35585A', '#8AB8AC'], serre: ['#0E0818', '#2A1C48', '#4A3870', '#A890D8'] } as const;
