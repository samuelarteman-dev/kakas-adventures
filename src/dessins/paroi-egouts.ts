// Les murs des égouts, quartier par quartier : une ville de rats, creusée sous les immeubles.
import { VOISINS_DE_LA_COLONNE, type Quartier } from '../niveau/quartiers';
import { MURS_EGOUTS } from '../textes-murs';
import { affichette, ardoise, badigeon, graver, neon, plaqueDeRue } from './enseignes';
import { bec, bords, couler, monterLeMur, percer, trottoir, tuyauDuPlafond, user, type Tuyau } from './batir';
import { Calque, eteindre, hasard } from './calque';
import { OBJETS_EGOUTS, type ObjetEgout } from './objets-egouts';
import type { Chantier, Modele, Peintre, Peintres } from './paroi';
import { appareil } from './textures';

const { siphon: GRAVES, colonne: ETAGES, plaques: PLAQUES, murs: MURS, marche: MARCHE, club: CLUB } = MURS_EGOUTS;

/** Les objets d'un quartier, ternis vers sa couleur : ils restent au fond. */
const objets = (fond: string, part: number, liste: readonly (ObjetEgout | readonly [ObjetEgout, number, number])[]): Modele[] =>
  liste.map((o) => {
    const [quoi, haut, bas] = typeof o === 'string' ? [o, undefined, undefined] : o;
    return { quoi, dessin: () => eteindre(OBJETS_EGOUTS[quoi](), fond, part), ...(haut !== undefined && { haut, bas }) };
  });
const textes = (liste: readonly string[], dessin: (texte: string, i: number) => Calque): Modele[] => liste.map((quoi, i) => ({ quoi, dessin: () => dessin(quoi, i), lire: true as const }));
const melanger = <T>(...listes: readonly (readonly T[])[]): T[] => {
  const n = Math.max(...listes.map((l) => l.length));
  return Array.from({ length: n }, (_, i) => listes.flatMap((l) => (i < l.length ? [l[i]!] : []))).flat();
};

const FONTE: Tuyau = { contour: '#050F12', sombre: '#17383C', corps: '#2E5A5C', clair: '#6E9E9A', collier: '#6E4A48' };
const VIOLET: Tuyau = { contour: '#0C0718', sombre: '#281E46', corps: '#483A70', clair: '#8E7EB8', collier: '#6E4468' };
const EMAIL: Tuyau = { contour: '#5C7E92', sombre: '#8AA9BA', corps: '#B4CEDA', clair: '#F4FBFE', collier: '#8FB0C2' };
/** Hauteur du tuyau du plafond, en px de la zone. */
export const HAUT_DU_TUYAU = { siphon: 40, colonne: 0, grandEgout: 36, vieuxReseau: 36 } as const;

/** De la petite quincaillerie : elle bouche les trous entre les grosses pièces. */
const MENUS = ['toile d’araignée', 'compteur à eau', 'vanne rouge', 'trousseau de clés', 'grille d’aération', 'collier rouillé', 'ampoule nue', 'thermomètre', 'slip oublié', 'brosse à dents bleue', 'tube de dentifrice', 'canard en plastique', 'éponge', 'bouchon et sa chaîne', 'savon qui fond'] as const;
const boucher = (c: Chantier, q: Quartier, fond: string, haut: number, bas: number): void => c.remplir(q, objets(fond, 0.4, MENUS), { min: 6, aLire: 0, haut, bas, graine: 31 });

/** Là où il manque encore de quoi lire, on puise dans tous les mots des murs. */
const encoreDesMots = (c: Chantier, q: Quartier, dessin: (texte: string, i: number, largeur: number) => Calque, haut: number, bas: number, liste: readonly string[] = [...MURS, ...CLUB.slice(2)]): void => {
  // Sur une seule ligne au-dessus d'une arche, ou en colonne étroite entre deux maisons : on essaie toutes les coupes.
  for (const largeur of [96, 240, 74, 58, 46]) c.remplir(q, textes(liste, (t, i) => dessin(t, i, largeur)), { min: 0, haut, bas, graine: 30 + largeur });
};

/** Un mot peint sur la brique, une affiche collée : jamais deux fois pareil de suite. */
const surLeMur = (encre: string, papier: string, papierEncre: string, bandeau: string) => (texte: string, i: number, largeur = texte.length > 24 ? 96 : 120): Calque =>
  i % 3 === 1 ? affichette(texte, Math.min(96, largeur), papier, papierEncre, bandeau) : badigeon(texte, largeur, encre);

// ——— Zone 1 : le siphon. Porcelaine et calcaire.
const siphon: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const pierre = ['#8FADBD', '#B4CCD8', '#CBDDE6', '#EAF4F8'] as const;
  monterLeMur(c, q, appareil(['#A9C3D0', '#BCD2DD', '#CADCE5', '#D6E5EC', '#E4EFF4'], { l: 48, h: 32, decale: 24, graine: 11, grain: 0.02 }));
  // Le bas de la cuvette s'incurve : une grande ligne d'eau, et le calcaire qui l'a suivie.
  for (let x = x0; x < x1; x++) {
    const y = 96 + Math.round(Math.sin(x * 0.012) * 9);
    c.calque.rect(x, y, 1, 3, '#D8C8B4').rect(x, y + 5, 1, 1, '#C8BCAE').rect(x, y + 9, 1, 1, '#D0C6BA');
  }
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.siphon, EMAIL);
  // Des trop-pleins ronds : derrière, les tuyaux de l'immeuble.
  for (const x of [66, 288, 470]) percer(c, x, 146, 62, 62, pierre, 7);
  for (const x of [186, 404]) bec(c, x, HAUT_DU_TUYAU.siphon + 12, EMAIL);
  couler(c.calque, x0, x1, HAUT_DU_TUYAU.siphon + 13, 26, '#F2F7F9', 3, 0.35);
  c.habiter('bete/poisson rouge', 158, 159, 34, 34);
  c.habiter('bete/grenouille', 268, 159, 30, 24);
  c.habiter('bete/araignée', 228, 100, 24, 40);
  c.habiter('bete/escargot', 40, 159, 30, 24);
  c.habiter('rat/tuba', 388, 159, 30, 48);
  c.habiter('bete/yeux', 500, 118, 20, 12);
  c.habiter('rat/enfant', 656, 159, 30, 44);
  c.habiter('bete/araignée', 588, 116, 24, 40);
  const mots = textes(GRAVES, (t) => graver(t, t.length > 24 ? 100 : 130, '#6C8EA2', '#FFFFFF'));
  c.poser(mots[0]!.quoi, 186, 76, mots[0]!.dessin(), true);
  c.pres(mots[4]!.quoi, 600, 70, mots[4]!.dessin(), true);
  c.pres(mots[2]!.quoi, 420, 70, mots[2]!.dessin(), true);
  c.remplir(q, mots, { min: 0, haut: 60, bas: 150, graine: 2 });
  c.remplir(q, objets('#D3E3EB', 0.32, [
    'brosse à dents bleue', 'canard en plastique', 'bouchon et sa chaîne', 'tube de dentifrice', 'savon qui fond', 'petit bateau en papier', 'coton-tige', 'rasoir', 'éponge', 'thermomètre', ['coulure de calcaire', 54, 110],
  ]), { min: 6, aLire: 0, haut: 58, bas: 158, graine: 3 });
};

// ——— Zone 2 : la colonne. L'immeuble en coupe, un voisin par étage.
const { premier: PREMIER_ETAGE, ecart: ETAGE } = VOISINS_DE_LA_COLONNE;
/** À chaque étage : son voisin, sa lumière, son papier peint. */
const VOISINS = [
  { qui: 'gens/cuisinière', lumiere: '#D89A5E', papier: '#8A4E4A', raye: '#7A4244', chose: 'casserole' },
  { qui: 'gens/régime', lumiere: '#B8B08A', papier: '#4E6A5C', raye: '#446052', chose: 'balance' },
  { qui: 'kevin', lumiere: '#A8C0C4', papier: '#4A6A78', raye: '#42606E', chose: 'papier' },
  { qui: 'gens/voisine', lumiere: '#9A8AB4', papier: '#544A72', raye: '#4A4066', chose: 'horloge' },
  { qui: 'bete/chat', lumiere: '#58647E', papier: '#36405A', raye: '#303A52', chose: 'valises' },
] as const;
const colonne: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const brique = appareil(['#121A28', '#1A2536', '#222F44', '#2B3A52', '#34455F'], { l: 20, h: 10, decale: 10, graine: 12, grain: 0.06 });
  monterLeMur(c, q, brique);
  user(c.calque, x0, x1, 0, c.h, ['#121A28', '#3E506C'], 4);
  // La descente : le tuyau où passe la chasse. Il longe la chute de haut en bas.
  const [tx, k] = [324, c.calque];
  k.rect(tx, 0, 18, c.h, '#0C121E').rect(tx + 1, 0, 16, c.h, '#36465F').rect(tx + 3, 0, 4, c.h, '#6A80A0').rect(tx + 12, 0, 5, c.h, '#222F44');
  for (let y = 30; y < c.h; y += 80) k.rect(tx - 3, y, 24, 9, '#0C121E').rect(tx - 2, y + 1, 22, 7, '#7A4A44').rect(tx - 2, y + 1, 22, 2, '#A8706A');
  c.reserver(tx - 3, 0, 24, c.h);
  VOISINS.forEach((v, i) => {
    const y = PREMIER_ETAGE + i * ETAGE;
    // Le plancher de l'étage, vu en coupe, puis la pièce derrière sa fenêtre.
    k.rect(x0, y + 78, x1 - x0, 6, '#0E1522').rect(x0, y + 78, x1 - x0, 1, '#5A6C88').rect(x0, y + 82, x1 - x0, 1, '#28354A');
    const [fx, fl, fh] = [140 + (i % 2) * 34, 96, 66];
    piece(k, fx, y + 6, fl, fh, v);
    c.reserver(fx - 6, y, fl + 12, fh + 14);
    c.lampe(fx + fl / 2, y + 40, 74, v.lumiere);
    c.habitants.push({ qui: v.qui, x: fx + (i % 2 ? 34 : 62), y: y + 5 + fh, n: i });
    // La plaque de l'étage, au-dessus de la fenêtre, là où aucune corniche ne la cache.
    const plaque = eteindre(plaqueDeRue(ETAGES[i]!, 104), '#222F44', 0.1);
    c.pres(ETAGES[i]!, i % 2 ? 104 : 206, i ? y - 34 : y + 92, plaque, true, [110, 60]);
  });
  c.pres(ETAGES[5]!, 190, 896, eteindre(plaqueDeRue(ETAGES[5]!, 104), '#222F44', 0.1), true);
  // Les bêtes se casent là où les plaques leur laissent un peu de mur.
  for (const [x, y, qui] of [[118, 214, 'bete/araignée'], [300, 330, 'bete/pigeon'], [298, 470, 'bete/chouette'], [296, 560, 'bete/chauve-souris'], [300, 640, 'bete/araignée'], [300, 830, 'bete/pigeon'], [250, 930, 'bete/yeux']] as const) c.installer(qui, x, y);
  c.habiter('rat/facteur', 180, 940, 34, 50);
  for (const y of [170, 500, 830]) c.bouches.push({ x: tx - 4, y });
  c.remplir(q, textes([MURS[8]!, MURS[5]!, MURS[4]!, MURS[13]!, MURS[2]!, MURS[7]!, MURS[0]!], (t) => badigeon(t, 84, '#8FA6C4')), { min: 0, haut: 0, bas: c.h, graine: 5 });
  c.remplir(q, objets('#1E2A3E', 0.34, [
    'compteur à eau', 'vanne rouge', 'collier rouillé', 'grille d’aération', 'toile d’araignée', 'boîte aux lettres', 'slip oublié', 'trousseau de clés', 'parabole cuillère', 'géranium', 'chats interdits', 'ampoule nue',
  ]), { min: 5, aLire: 0, haut: 0, bas: c.h, graine: 6 });
};
/** L'intérieur d'un appartement, par sa fenêtre. */
function piece(k: Calque, x: number, y: number, l: number, h: number, { lumiere, papier, raye, chose }: (typeof VOISINS)[number]): void {
  k.rect(x - 5, y - 5, l + 10, h + 10, '#0C121E').rect(x - 4, y - 4, l + 8, h + 8, '#5A6C88').rect(x - 4, y - 4, l + 8, 1, '#A9BCD4').rect(x, y, l, h, papier);
  for (let i = 0; i < l; i += 8) k.rect(x + i, y, 3, h, raye);
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (Math.hypot(i - l / 2, (j - 4) * 1.3) < 34 && ((i + j) & 1) === 0) k.point(x + i, y + j, lumiere);
  k.rect(x, y + h - 8, l, 8, '#1C2232').rect(x, y + h - 8, l, 1, '#5A5468');
  k.rect(x + l / 2, y, 1, 7, '#0C121E').forme([[x + l / 2 - 7, y + 13], [x + l / 2 - 3, y + 7], [x + l / 2 + 4, y + 7], [x + l / 2 + 8, y + 13]], '#C8785E').rect(x + l / 2 - 5, y + 13, 12, 1, '#FFF0C8');
  switch (chose) {
    case 'casserole':
      k.rect(x + 4, y + 36, 34, 22, '#3A2A34').rect(x + 4, y + 36, 34, 2, '#C8B8B8').rect(x + 10, y + 26, 20, 10, '#7A8894').rect(x + 10, y + 26, 20, 1, '#D8E4EA').rect(x + 8, y + 44, 12, 10, '#1C141C').rect(x + 24, y + 44, 10, 10, '#1C141C');
      return void k.rect(x + 70, y + 14, 20, 2, '#3A2A34').rect(x + 72, y + 6, 5, 8, '#C86A4A').rect(x + 79, y + 8, 5, 6, '#7A9A5A').rect(x + 86, y + 5, 3, 9, '#D8B080');
    case 'balance':
      k.rect(x + 8, y + 52, 24, 6, '#A8B4B4').ovale(x + 20, y + 46, 7, 6, '#D8DCD0').trait(x + 20, y + 46, x + 24, y + 42, '#A83A44');
      return void k.rect(x + 68, y + 20, 22, 26, '#D8D4C8').rect(x + 71, y + 24, 16, 2, '#6A7A6A').rect(x + 71, y + 29, 12, 1, '#6A7A6A').rect(x + 71, y + 33, 14, 1, '#6A7A6A').rect(x + 71, y + 37, 9, 1, '#6A7A6A');
    case 'papier': {
      // Kévin est aux toilettes. On ne voit que ses pieds, sous la porte. Et le papier.
      k.rect(x + 34, y + 6, 40, 38, '#6E8A94').rect(x + 34, y + 6, 40, 2, '#A8C0C4').rect(x + 34, y + 6, 2, 38, '#A8C0C4').rect(x + 72, y + 6, 2, 38, '#3E5460').rect(x + 40, y + 14, 12, 24, '#5C7680').rect(x + 56, y + 14, 12, 24, '#5C7680').rect(x + 67, y + 26, 3, 3, '#E8D8C0');
      for (let i = 0; i < 40; i++) k.rect(x + 6 + i * 0.7, y + 46 + Math.sin(i * 0.4) * 5, 6, 4, i % 4 ? '#F0F0F4' : '#C8CCD8');
      return void k.ovale(x + 10, y + 44, 7, 7, '#F0F0F4').ovale(x + 10, y + 44, 2, 2, '#8A7A8A');
    }
    case 'horloge': return void k.ovale(x + 18, y + 16, 8, 8, '#C8C0D8').trait(x + 18, y + 16, x + 18, y + 11, '#2A2238').trait(x + 18, y + 16, x + 22, y + 18, '#2A2238').rect(x + 8, y + 36, 24, 22, '#3E3458').rect(x + 6, y + 34, 28, 3, '#6A5C8E').rect(x + 74, y + 30, 14, 28, '#6A5C8E').rect(x + 74, y + 30, 14, 2, '#A898C8');
    case 'valises': return void k.rect(x + 60, y + 40, 26, 18, '#7A5678').rect(x + 60, y + 40, 26, 1, '#B898B4').rect(x + 70, y + 37, 7, 3, '#4E3450').rect(x + 66, y + 26, 18, 13, '#5A6A86').rect(x + 66, y + 26, 18, 1, '#9AAAC4').rect(x + 10, y + 10, 24, 18, '#7AA0B4').rect(x + 10, y + 20, 24, 8, '#C8BCA0').ovale(x + 28, y + 14, 2, 2, '#F0D8A8');
  }
}

// ——— Zone 3, premier quartier : les quais.
/** Les cinq arches qui donnent sur un canal, en px depuis le début de la zone. */
export const QUAIS = [104, 340, 640, 850, 1160] as const;
const quais: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const fond = '#12363A';
  monterLeMur(c, q, appareil(['#071A1F', '#0D292E', '#12363A', '#174244', '#205250'], { l: 28, h: 14, decale: 14, graine: 13 }));
  user(c.calque, x0, x1, 40, 150, ['#071A1F', '#2A6660'], 5);
  // Une arche sur deux donne sur un canal, où des barques attendent.
  const arches = QUAIS;
  arches.forEach((x, i) => {
    percer(c, x, 150, 100, 84, ['#081C20', '#1C4A4A', '#28605C', '#4E8E86']);
    canal(c.calque, x, 124, 100, 26, i);
    c.calque.coller(eteindre(barque(i), '#10363A', 0.16), x + 8 + (i % 3) * 6, 104);
    c.habitants.push({ qui: ['rat/marin', 'rat/pêcheur', 'rat/amoureuse', 'rat/marin', 'rat/tuba'][i]!, x: x + 42 + (i % 3) * 6, y: 120, n: i + 40 });
  });
  trottoir(c, x0, x1, 150, c.h - 150, ['#4E8E86', '#1C4A4A', '#0D292E']);
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.grandEgout, FONTE);
  for (const x of [60, 270, 560, 770, 1000, 1300]) bec(c, x, HAUT_DU_TUYAU.grandEgout + 12, FONTE);
  couler(c.calque, x0, x1, 48, 40, '#2F6A40', 6, 0.4);
  for (const [x, qui] of [[40, 'rat/pêcheur'], [252, 'rat/accordéon'], [306, 'rat/enfant'], [560, 'rat/dame'], [762, 'rat/monsieur'], [1010, 'rat/pêcheur'], [1108, 'rat/mamie'], [1316, 'rat/facteur']] as const) c.habiter(qui, x, Math.min(c.sol(x), 160) - 7, 34, 50);
  c.habiter('bete/grenouille', 780, 150, 30, 24).habiter('bete/pigeon', 1290, 100, 28, 26);
  for (const x of [216, 540, 958, 1272]) if (c.poser('réverbère', x, 82, eteindre(OBJETS_EGOUTS['réverbère'](), '#12363A', 0.15), false, 0.5)) c.lampe(x + 11, 91, 46, '#F0B480');
  // Les mots qui comptent d'abord, le reste se glisse autour.
  c.pres(PLAQUES[0]!, 226, 60, eteindre(plaqueDeRue(PLAQUES[0]!), fond, 0.08), true);
  c.pres(MURS[0]!, 40, 70, badigeon(MURS[0]!, 120, '#8EBEB0'), true);
  c.pres(MURS[9]!, 452, 60, affichette(MURS[9]!, 96, '#A8B4A4', '#1C3A3A', '#8A4A50'), true);
  c.poser(MURS[5]!, 298, 50, badigeon(MURS[5]!, 240, '#8EBEB0'), true);
  c.pres(PLAQUES[1]!, 1040, 60, eteindre(plaqueDeRue(PLAQUES[1]!), fond, 0.08), true);
  c.pres(MURS[8]!, 1290, 70, badigeon(MURS[8]!, 100, '#8EBEB0'), true);
  c.pres(MURS[10]!, x0 + 690, 60, badigeon(MURS[10]!, 110, '#8EBEB0'), true);
  c.remplir(q, melanger(
    textes([PLAQUES[0]!, PLAQUES[1]!, PLAQUES[2]!, PLAQUES[3]!], (t) => eteindre(plaqueDeRue(t), fond, 0.08)),
    textes([MURS[0]!, MURS[9]!, MURS[10]!, MURS[1]!, MURS[8]!], surLeMur('#8EBEB0', '#A8B4A4', '#1C3A3A', '#8A4A50')),
  ), { min: 0, haut: 54, bas: 148, graine: 7 });
  // Pas un mot de Raoul ici : on n'entend parler de lui qu'à partir de la ville des rats.
  encoreDesMots(c, q, surLeMur('#8EBEB0', '#A8B4A4', '#1C3A3A', '#8A4A50'), 52, 150, MURS);
  c.remplir(q, objets(fond, 0.26, [
    'bouée ancienne', ['filet de pêche', 54, 110], ['bitte d’amarrage', 126, 151], 'nœuds marins', ['panier de poissons', 124, 151], 'lanterne de quai', 'horloge du quai', ['tonneau', 120, 151], 'rames croisées', 'gargouille', 'baromètre', 'chats interdits', 'cage à grillon', ['vélo', 118, 151],
    'épuisette', 'parapluie', 'boîte aux lettres',
  ]), { min: 6, aLire: 0, haut: 52, bas: 150, graine: 8 });
  boucher(c, q, fond, 50, 152);
};
/** L'eau du canal : sombre, verdâtre. Celle qui dissout est la seule bien bleue. */
function canal(k: Calque, x: number, y: number, l: number, h: number, graine: number): void {
  k.rect(x, y, l, h, '#0F3A3C').rect(x, y, l, 1, '#4E8E86');
  for (let i = 0; i < 26; i++) k.rect(x + hasard(i, graine, 41) * (l - 14), y + 3 + hasard(i, graine, 42) * (h - 5), 4 + hasard(i, graine, 43) * 10, 1, i % 4 ? '#1C5454' : '#7A9A78');
}
/** Une barque : une boîte de sardines, son couvercle roulé en guise de proue. */
function barque(n: number): Calque {
  const k = new Calque(78, 28);
  const [corps, bande] = [['#6E808C', '#8A5058'], ['#7A7A86', '#4E6A86'], ['#66807C', '#7A5A86']][n % 3]! as [string, string];
  k.forme([[4, 10], [74, 10], [68, 24], [10, 24]], '#14101C').forme([[6, 11], [72, 11], [67, 23], [11, 23]], corps).rect(5, 10, 68, 2, '#D0DCE0').rect(10, 15, 58, 5, bande);
  for (let x = 18; x < 60; x += 14) k.ovale(x + 4, 17, 4, 1.4, '#C8BCB0').forme([[x + 7, 17], [x + 10, 15], [x + 10, 19]], '#C8BCB0');
  // Le couvercle, enroulé sur sa clé.
  return k.ovale(71, 7, 5, 5, '#14101C').ovale(71, 7, 4, 4, '#A8B8C0').ovale(71, 7, 1.6, 1.6, '#4A5A66').rect(70, 0, 2, 5, '#A8B8C0');
}

// ——— Zone 3, deuxième quartier : la ville des rats.
const FACADES = [
  ['#23504C', '#2C6058', '#1B403E', '#7EB0A2'], ['#35405C', '#404E6C', '#2A344C', '#8C9CBC'], ['#4A3A56', '#584666', '#3A2E46', '#A08CAE'], ['#455238', '#526044', '#38442E', '#9AA886'], ['#5A3A44', '#684650', '#482E38', '#B08C94'],
] as const;
const FENETRES = ['fenêtre au rideau', 'fenêtre au chat', 'fenêtre à la plante', 'fenêtre à la lampe', 'fenêtre au linge', 'fenêtre au fromage', 'fenêtre fermée', 'fenêtre aux livres', 'œil-de-bœuf'] as const;
const villeDesRats: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  // Sous la voûte, un peu de vide entre les toits : on voit les galeries plus loin.
  let [x, n] = [x0, 0];
  const maisons: { x: number; l: number; toit: number }[] = [];
  while (x < x1) {
    const l = Math.min(x1 - x, 62 + Math.floor(hasard(n, 51) * 40));
    const toit = 58 + Math.floor(hasard(n, 52) * 26);
    maison(c.calque, x, toit, l, c.h, FACADES[(n * 2 + (n >> 2)) % FACADES.length]!, n);
    maisons.push({ x, l, toit });
    x += l;
    n++;
  }
  trottoir(c, x0, x1, 151, c.h - 151, ['#8A9AA0', '#2A4648', '#142C30'], 18);
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.grandEgout, FONTE);
  for (const p of [150, 420, 700, 960, 1230]) bec(c, x0 + p, HAUT_DU_TUYAU.grandEgout + 12, FONTE);
  const fond = '#1C3A3C';
  if (!c.pres(PLAQUES[3]!, x0 + 60, 70, eteindre(plaqueDeRue(PLAQUES[3]!, 84), fond, 0.08), true, [90, 90])) c.pres(PLAQUES[3]!, x0 + 60, 60, eteindre(plaqueDeRue(PLAQUES[3]!, 160), fond, 0.08), true, [320, 90]);
  // L'épicerie, ouverte tard.
  const ex = x0 + 300;
  if (c.poser('enseigne au fromage', ex + 8, 74, OBJETS_EGOUTS['enseigne au fromage'](), false, 0.4)) c.poser('store rayé', ex + 52, 92, OBJETS_EGOUTS['store rayé'](), false, 0.4);
  // Des rats au balcon et dans la rue. Deux jouent aux cartes, toujours la même partie.
  for (const [dx, qui] of [[40, 'rat/dame'], [170, 'rat/enfant'], [268, 'rat/mamie'], [372, 'rat/épicier'], [520, 'rat/cartes'], [600, 'rat/monsieur'], [742, 'rat/balcon'], [860, 'rat/gardien'], [1000, 'rat/cartes'], [1086, 'rat/amoureuse'], [1190, 'rat/accordéon'], [1300, 'rat/enfant']] as const) {
    const y = Math.min(c.sol(x0 + dx), 160);
    c.habiter(qui, x0 + dx, y - (y < 150 ? 3 : 7), 34, 50);
  }
  c.habiter('bete/chat', x0 + 470, 74, 40, 34).habiter('bete/pigeon', x0 + 1140, 70, 28, 26).habiter('bete/chauve-souris', x0 + 820, 66, 40, 26);
  c.pres(PLAQUES[2]!, x0 + 520, 70, eteindre(plaqueDeRue(PLAQUES[2]!, 84), fond, 0.08), true, [260, 90]);
  c.pres(PLAQUES[4]!, x0 + 940, 70, eteindre(plaqueDeRue(PLAQUES[4]!, 100), fond, 0.08), true, [260, 90]);
  c.remplir(q, melanger(
    textes([MURS[3]!, MURS[4]!, MURS[11]!, MURS[5]!, MURS[12]!], surLeMur('#C8C4B0', '#5C6478', '#F0F0E8', '#8E9EAE')),
    textes([PLAQUES[4]!, PLAQUES[3]!, PLAQUES[2]!], (t) => eteindre(plaqueDeRue(t), fond, 0.08)),
    textes([CLUB[1]!, CLUB[5]!], (t) => affichette(t, 80, '#6A1C38', '#F0D8C8', '#B84A66')),
  ), { min: 0, haut: 64, bas: 148, graine: 9 });
  encoreDesMots(c, q, surLeMur('#C8C4B0', '#5C6478', '#F0F0E8', '#8E9EAE'), 52, 150);
  c.poser('affiche du club : yeux', x0 + 640, 104, eteindre(OBJETS_EGOUTS['affiche du club : yeux'](), fond, 0.1), false, 0.5);
  c.remplir(q, melanger(
    objets(fond, 0.18, FENETRES),
    objets(fond, 0.22, [['linge du lundi', 56, 96], ['antenne fourchette', 50, 92], ['porte ronde', 112, 152], ['cheminée', 50, 88], ['linge du mardi', 56, 96], 'tapis au balcon', ['corde à fanions', 52, 80], 'géranium', ['linge du dimanche', 56, 96], ['parabole cuillère', 50, 84], ['paratonnerre girouette', 50, 84]]),
  ), { min: 7, aLire: 0, haut: 56, bas: 150, graine: 10 });
  boucher(c, q, fond, 50, 152);
  for (const d of c.details) if (d.quoi.startsWith('fenêtre') && d.quoi !== 'fenêtre fermée' && d.x > x0) c.lampe(d.x + 11, d.y + 14, 26, '#F0B478');
};
/** Une maison dans le mur : son toit de tuiles, ses briques, et ses gouttières. */
function maison(k: Calque, x: number, toit: number, l: number, bas: number, [corps, clair, joint, arete]: readonly [string, string, string, string], n: number): void {
  for (let y = toit; y < bas; y++) for (let i = 0; i < l; i++) {
    const rang = Math.floor(y / 6);
    const j = y % 6 === 0 || (i + (rang & 1) * 6) % 12 === 0;
    k.point(x + i, y, i === 0 || i === l - 1 ? joint : j && hasard(i >> 2, rang, n) > 0.45 ? joint : hasard(Math.floor((i + (rang & 1) * 6) / 12), rang, n + 7) > 0.88 ? clair : corps);
  }
  k.rect(x + 1, toit, 1, bas - toit, arete);
  if (n % 3 === 1) {
    // Un pignon en escalier.
    for (let s = 0; s < 4; s++) k.rect(x + s * 6, toit - s * 4, l - s * 12, 5, corps).rect(x + s * 6, toit - s * 4, l - s * 12, 1, arete);
  } else {
    for (let j = 0; j < 9; j++) for (let i = -3 + j * (n % 3 ? 1.2 : 0.4); i < l + 3 - j * (n % 3 ? 1.2 : 0.4); i++) k.point(x + i, toit - j, (Math.round(i) + (j >> 2) * 3) % 6 === 0 || j % 4 === 3 ? '#38222C' : j === 8 ? '#A87C88' : '#5E3E4A');
  }
  k.rect(x - 2, toit + 1, l + 4, 2, joint).rect(x + l - 6, toit + 3, 2, bas - toit, joint).rect(x + l - 6, toit + 3, 1, bas - toit, arete);
}

// ——— Zone 3, troisième quartier : le marché.
const ETALS = [
  { quoi: 'dentiers en vitrine', texte: 1, vendeur: 'rat/vendeur', a: '#A05A68', b: '#D0C4C8' },
  { quoi: 'canards en rang', texte: 2, vendeur: 'rat/tuba', a: '#4E7A86', b: '#C0CCC8' },
  { quoi: 'coussin aux alliances', texte: 0, vendeur: 'rat/dame', a: '#7A6496', b: '#CCC4D4' },
  { quoi: 'doudou lapin', texte: 3, vendeur: 'rat/mamie', a: '#6E8A5E', b: '#CCD0BC' },
  { quoi: 'pyramide de savons', texte: 0, vendeur: 'rat/vendeur', a: '#A07A56', b: '#D4CCC0' },
] as const;
/** Où ils sont, en px depuis le début du quartier. */
const ETALAGES = [96, 330, 580, 712, 1130] as const;
const marche: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  monterLeMur(c, q, appareil(['#0A2024', '#112E32', '#183A3C', '#1F4746', '#2A5854'], { l: 24, h: 12, decale: 12, graine: 14 }));
  user(c.calque, x0, x1, 40, 150, ['#0A2024', '#3A6E66'], 6);
  const fond = '#183A3C';
  // Au fond, la halle : ses arcs donnent sur d'autres allées.
  for (const p of [244, 492, 1040]) percer(c, x0 + p, 148, 74, 78, ['#0A2024', '#24504C', '#326660', '#5E968C'], 7);
  trottoir(c, x0, x1, 151, c.h - 151, ['#8AA49A', '#28484A', '#12292E'], 22);
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.grandEgout, FONTE);
  for (const p of [226, 480, 860, 1030, 1290]) bec(c, x0 + p, HAUT_DU_TUYAU.grandEgout + 12, FONTE);
  // Les étals. Celui des dentiers a beaucoup de succès.
  ETALAGES.forEach((dx) => c.reserver(x0 + dx, Math.min(c.sol(x0 + dx + 50), 160) - 76, 104, 68));
  ETALAGES.forEach((dx, i) => {
    const e = ETALS[i]!;
    const x = x0 + dx;
    const sol = Math.min(c.sol(x + 50), 160);
    if (sol < 120) return;
    etal(c.calque, x, sol - 9, e.a, e.b);
    c.habitants.push({ qui: e.vendeur, x: x + 78, y: sol - 12, n: i + 60 });
    c.reserver(x + 60, sol - 66, 36, 46);
    c.poser(e.quoi, x + 6, sol - 33 - OBJETS_EGOUTS[e.quoi]().h + 6, eteindre(OBJETS_EGOUTS[e.quoi](), fond, 0.12), false, 0.5);
    // L'ardoise pend au-dessus de la toile.
    const pancarte = eteindre(ardoise(MARCHE[e.texte]!, i ? 92 : 60), fond, 0.06);
    // Celle des dentiers n'a pas la place : elle est accrochée à côté.
    c.pres(MARCHE[e.texte]!, i ? x + 52 - pancarte.l / 2 : x - 76, i ? sol - 70 - pancarte.h : 62, pancarte, true, [180, 90]);
    c.lampe(x + 52, sol - 58, 44, '#F0B480');
  });
  c.pres(MURS[7]!, x0 + 850, 70, badigeon(MURS[7]!, 100, '#A8CCB8'), true, [160, 60]);
  c.poser(MURS[2]!, x1 - 124, 74, badigeon(MURS[2]!, 58, '#A8CCB8'), true);
  c.poser(MURS[12]!, x1 - 54, 112, badigeon(MURS[12]!, 58, '#A8CCB8'), true);
  c.pres(MURS[6]!, x0 + 210, 56, badigeon(MURS[6]!, 240, '#A8CCB8'), true, [160, 60]);
  for (const [dx, qui] of [[52, 'rat/enfant'], [226, 'rat/monsieur'], [300, 'rat/épicier'], [474, 'rat/amoureuse'], [560, 'rat/dame'], [760, 'rat/enfant'], [1010, 'rat/accordéon'], [1080, 'rat/monsieur'], [1290, 'rat/gardien']] as const) {
    const y = Math.min(c.sol(x0 + dx), 160);
    c.habiter(qui, x0 + dx, y - 7, 34, 50);
  }
  c.remplir(q, melanger(
    textes([MURS[7]!, MURS[6]!, MURS[2]!, MURS[13]!], surLeMur('#A8CCB8', '#B0B0A4', '#23383A', '#8A6A4E')),
    textes([CLUB[2]!, CLUB[4]!, CLUB[7]!], (t) => affichette(t, 84, '#6A1C38', '#F0D8C8', '#B84A66')),
    textes([PLAQUES[1]!, PLAQUES[4]!], (t) => eteindre(plaqueDeRue(t), fond, 0.08)),
  ), { min: 0, haut: 54, bas: 148, graine: 11 });
  encoreDesMots(c, q, surLeMur('#A8CCB8', '#B0B0A4', '#23383A', '#8A6A4E'), 52, 150);
  c.remplir(q, objets(fond, 0.22, [
    ['lampion', 48, 80], 'tas de peignes', 'lunettes en vitrine', ['casseroles pendues', 50, 84], 'tête de poupée', 'balance de marchand', ['corde à fanions', 50, 72], 'perruques', 'cloches à fromage', ['cordes d’ail', 50, 96], 'affiche du club : dents', 'cage à grillon', 'parapluie', 'doudou lapin',
    'boîte aux lettres',
  ]), { min: 6, aLire: 0, haut: 52, bas: 148, graine: 12 });
  boucher(c, q, fond, 50, 152);
};
/** Un étal : quatre piquets, une toile rayée, un comptoir. 104 px de large. */
function etal(k: Calque, x: number, sol: number, a: string, b: string): void {
  for (const dx of [2, 99]) k.rect(x + dx, sol - 62, 3, 62, '#0C1E22').rect(x + dx, sol - 62, 1, 62, '#6E8A84');
  for (let i = 0; i < 104; i++) {
    const [teinte, h] = [Math.floor(i / 8) % 2 ? b : a, 12 + (Math.floor(i / 8) % 2 ? 3 : 1) + (i % 8 === 0 || i % 8 === 7 ? -1 : 0)];
    k.rect(x + i, sol - 66, 1, h, teinte);
    if (i % 8 === 0) k.rect(x + i, sol - 66, 1, h, '#0C1E22');
  }
  k.rect(x, sol - 67, 104, 2, '#0C1E22').rect(x, sol - 54, 104, 1, '#12292E');
  k.rect(x, sol - 24, 104, 24, '#0C1E22').rect(x + 1, sol - 23, 102, 22, '#32504E').rect(x + 1, sol - 24, 102, 3, '#9AB4A8');
  for (let i = 6; i < 104; i += 14) k.rect(x + i, sol - 20, 1, 18, '#1C3638');
}

// ——— Zone 4, premier quartier : les Champignons-Élysées.
const champignons: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  // Une voûte de terre, et l'avenue ouverte dessous : on voit briller les champignons du fond.
  for (let x = x0; x < x1; x++) {
    const h = 46 + Math.sin(x * 0.021) * 9 + Math.sin(x * 0.067) * 4 + hasard(x >> 2, 21) * 3;
    for (let y = 0; y < h; y++) k.point(x, y, y > h - 3 ? '#523E76' : hasard(x >> 1, y >> 1, 22) > 0.86 ? '#3A2B5C' : '#251A3E');
    if (hasard(x, 23) > 0.93) for (let j = 0; j < 10 + hasard(x, 24) * 16; j++) k.point(x + Math.sin(j * 0.5) * 2, h + j, '#5E4880');
  }
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.vieuxReseau, VIOLET);
  for (const x of [150, 470, 760, 1080]) bec(c, x, HAUT_DU_TUYAU.vieuxReseau + 12, VIOLET);
  // Le talus du fond, et son trottoir de pierres plates.
  for (let x = x0; x < x1; x++) k.rect(x, 138 + Math.sin(x * 0.03) * 3, 1, 90, '#2C2048').rect(x, 138 + Math.sin(x * 0.03) * 3, 1, 1, '#466078');
  trottoir(c, x0, x1, 151, c.h - 151, ['#527686', '#3A2C5E', '#21173A'], 26);
  const fond = '#2C2048';
  // L'avenue : des arbres bien taillés, à égale distance, comme là-haut.
  const arbres = ['champignon taillé en boule', 'champignon taillé en cône', 'champignon en parasol'] as const;
  for (let i = 0; i * 146 < x1 - x0; i++) {
    const quoi = arbres[i % 3]!;
    const image = eteindre(OBJETS_EGOUTS[quoi](), fond, 0.5);
    const x = x0 + 20 + i * 146;
    k.coller(image, x, 152 - image.h);
    c.lampe(x + image.l / 2, 152 - image.h + 18, 48, '#5CD0C8');
    c.reserver(x + 6, 152 - image.h, image.l - 12, 26);
  }
  for (const [x, qui] of [[112, 'rat/amoureux'], [146, 'rat/amoureuse'], [262, 'rat/monsieur'], [400, 'rat/dame'], [556, 'rat/mamie'], [642, 'rat/enfant'], [838, 'rat/amoureux'], [870, 'rat/amoureuse'], [1000, 'rat/facteur'], [1146, 'rat/accordéon'], [1236, 'rat/dame']] as const) c.habiter(qui, x, Math.min(c.sol(x), 160) - 7, 32, 50);
  c.habiter('bete/lucioles', 330, 96, 34, 28).habiter('bete/chouette', 700, 84, 30, 36).habiter('bete/lucioles', 960, 100, 34, 28).habiter('bete/escargot', 500, 152, 30, 22);
  c.pres(PLAQUES[5]!, 190, 64, eteindre(plaqueDeRue(PLAQUES[5]!, 120), fond, 0.05), true);
  c.pres(CLUB[2]!, 470, 70, affichette(CLUB[2]!, 92, '#5A1C44', '#F0D8E4', '#C8648C'), true);
  c.pres(MURS[1]!, 652, 70, affichette(MURS[1]!, 92, '#5E5486', '#F0E8F8', '#3E7E84'), true);
  c.pres(MURS[0]!, 860, 70, affichette(MURS[0]!, 60, '#5E5486', '#F0E8F8', '#3E7E84'), true);
  c.remplir(q, melanger(
    textes([PLAQUES[5]!], (t) => eteindre(plaqueDeRue(t, 120), fond, 0.05)),
    textes([MURS[1]!, MURS[12]!, MURS[5]!, MURS[4]!], (t, i) => (i % 2 ? pancarteDeBois(t) : affichette(t, 92, '#5E5486', '#F0E8F8', '#3E7E84'))),
    textes([CLUB[2]!, CLUB[6]!, CLUB[3]!], (t) => affichette(t, 92, '#5A1C44', '#F0D8E4', '#C8648C')),
  ), { min: 0, haut: 56, bas: 146, graine: 13 });
  encoreDesMots(c, q, (t, _, l) => affichette(t, l - 4, '#5E5486', '#F0E8F8', '#3E7E84'), 52, 150);
  c.remplir(q, objets(fond, 0.42, [
    ['banc public', 126, 152], ['petits champignons', 120, 153], ['réverbère fleur', 78, 153], ['kiosque à journaux', 84, 153], ['landau', 118, 153], 'plan du métro des taupes', ['fontaine moussue', 104, 153], ['lucioles en bocal', 56, 90], ['statue du premier rat', 94, 153], ['manège', 90, 153], 'cage à grillon',
    'affiche du club : disque', 'horloge du quai', ['vélo', 118, 153], 'parapluie',
  ]), { min: 6, aLire: 0, haut: 56, bas: 152, graine: 14 });
  boucher(c, q, fond, 50, 152);
};
/** Un écriteau sur son piquet, en bois gris. */
function pancarteDeBois(texte: string): Calque {
  const p = affichette(texte, 88, '#544A6E', '#F0E8F8');
  const k = new Calque(p.l, p.h + 18).rect(p.l / 2 - 2, p.h - 4, 4, 22, '#4A4060').rect(p.l / 2 - 2, p.h - 4, 1, 22, '#8A7EA8').rect(0, 0, p.l, p.h, '#6E6484').coller(p);
  return k.rect(0, 0, p.l, 1, '#A89AC4').rect(0, p.h - 1, p.l, 1, '#3A3050').rect(2, 2, 1, 1, '#2C2048').rect(p.l - 3, 2, 1, 1, '#2C2048');
}

// ——— Zone 4, deuxième quartier : les jouets perdus.
const jouets: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  // Le papier peint d'une chambre d'enfant, décollé par endroits. Personne n'est venu le recoller.
  for (let y = 0; y < c.h; y++) for (let x = x0; x < x1; x++) {
    const [i, j] = [x % 40, (y + (Math.floor(x / 40) & 1) * 20) % 40];
    const lune = Math.hypot(i - 20, j - 20) < 6 && Math.hypot(i - 23, j - 18) > 5;
    const etoile = Math.abs(i - 4) + Math.abs(j - 6) < 3;
    k.point(x, y, lune ? '#4A4274' : etoile ? '#433B6A' : Math.floor(x / 10) & 1 ? '#231C42' : '#272048');
  }
  for (const [dx, y, l, h] of [[70, 60, 70, 54], [430, 52, 90, 64], [800, 66, 76, 60], [1090, 56, 84, 66]] as const) {
    // Le mur nu, derrière. Le papier pend.
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
      const bord = 5 * Math.sin(j * 0.3 + dx) + 3 * hasard(j >> 1, dx, 31);
      if (i > bord && i < l + bord - 4) k.point(x0 + dx + i, y + j, (Math.floor(j / 7) + 0) % 2 === 0 && (i + 4) % 14 === 0 ? '#120C24' : j % 7 === 0 ? '#120C24' : '#1A1334');
    }
    k.forme([[x0 + dx + 4, y + h], [x0 + dx + l - 6, y + h], [x0 + dx + l - 16, y + h + 12], [x0 + dx + 12, y + h + 9]], '#3A3260').rect(x0 + dx + 4, y + h, l - 10, 1, '#6A5E98');
  }
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.vieuxReseau, VIOLET);
  for (const p of [160, 400, 660, 940, 1200]) bec(c, x0 + p, HAUT_DU_TUYAU.vieuxReseau + 12, VIOLET);
  trottoir(c, x0, x1, 151, c.h - 151, ['#8A7EB0', '#352C5A', '#1C1638'], 20);
  const fond = '#251E46';
  for (const [dx, y, qui] of [[46, 0, 'bete/ours borgne'], [196, 0, 'bete/poupée'], [330, 0, 'bete/petit soldat'], [356, 0, 'bete/petit soldat'], [520, 0, 'bete/poupée'], [610, 0, 'bete/ours borgne'], [740, 0, 'bete/petit soldat'], [880, 0, 'bete/chouette'], [1020, 0, 'bete/poupée'], [1130, 0, 'bete/ours borgne'], [1236, 0, 'bete/petit soldat'], [280, 108, 'bete/yeux'], [470, 90, 'bete/araignée'], [780, 96, 'bete/yeux'], [960, 92, 'bete/chauve-souris'], [1180, 92, 'bete/araignée']] as const) {
    const sol = y || Math.min(c.sol(x0 + dx), 160) - 7;
    c.habiter(qui, x0 + dx, sol, 34, qui === 'bete/yeux' ? 12 : 44);
  }
  c.pres(MURS[13]!, x0 + 214, 70, badigeon(MURS[13]!, 96, '#A494D0'), true);
  c.pres(MURS[3]!, x0 + 250, 145, badigeon(MURS[3]!, 240, '#A494D0'), true, [60, 12]);
  c.pres(MURS[0]!, x0 + 440, 145, badigeon(MURS[0]!, 240, '#A494D0'), true, [60, 12]);
  // Sous les trains, le mur est libre : une ligne au ras du sol, écrite par quelqu'un de petit.
  for (const n of [11, 4, 2, 5, 12]) if (c.pres(MURS[n]!, x0 + 545, 145, badigeon(MURS[n]!, 240, '#A494D0'), true, [30, 12])) break;
  c.pres(CLUB[4]!, x0 + 380, 64, affichette(CLUB[4]!, 88, '#5A1C44', '#F0D8E4', '#C8648C'), true);
  c.pres(MURS[8]!, x0 + 560, 64, affichette(MURS[8]!, 88, '#554A78', '#F0E8F8', '#8A5A84'), true);
  c.remplir(q, melanger(
    textes([MURS[8]!, MURS[13]!, MURS[3]!, MURS[7]!, MURS[0]!], (t, i) => (i % 2 ? badigeon(t, 96, '#A494D0') : affichette(t, 88, '#554A78', '#F0E8F8', '#8A5A84'))),
    textes([CLUB[5]!, CLUB[4]!, CLUB[7]!, CLUB[2]!], (t) => affichette(t, 88, '#5A1C44', '#F0D8E4', '#C8648C')),
  ), { min: 0, haut: 54, bas: 146, graine: 15 });
  encoreDesMots(c, q, (t, i, l) => (i % 2 ? badigeon(t, l, '#A494D0') : affichette(t, l - 8, '#554A78', '#F0E8F8', '#8A5A84')), 52, 150);
  c.remplir(q, objets(fond, 0.26, [
    ['train en bois', 122, 153], ['maison de poupée', 92, 153], ['cerf-volant', 52, 116], ['cheval à bascule', 106, 153], 'xylophone', ['marionnette', 48, 104], ['boîte à diable', 98, 153], ['pile de cubes', 110, 153], ['robot en fer-blanc', 108, 153], 'dînette', ['voiture à clé', 124, 153], ['lit à barreaux', 112, 153],
    'ballon crevé', 'affiche du club : lunettes', 'doudou lapin',
  ]), { min: 6, aLire: 0, haut: 54, bas: 152, graine: 16 });
  boucher(c, q, fond, 50, 152);
  for (const p of [120, 470, 860, 1210]) c.lampe(x0 + p, 84, 40, '#8E7AD0');
};

// ——— Zone 4, troisième quartier : la file de Chez Raoul.
const file: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  // Du velours en haut, du carrelage noir en bas, un filet de laiton entre les deux.
  for (let x = x0; x < x1; x++) {
    const pli = Math.sin(x * 0.22) + 0.4 * Math.sin(x * 0.071);
    k.rect(x, 0, 1, 104, pli > 0.75 ? '#541830' : pli > -0.2 ? '#401226' : pli > -0.9 ? '#300C1C' : '#220814');
    for (let y = 106; y < c.h; y++) k.point(x, y, x % 14 === 0 || (y - 106) % 12 === 0 ? '#07040C' : (x % 14) + ((y - 106) % 12) === 6 ? '#2C2438' : '#15101E');
  }
  k.rect(x0, 104, x1 - x0, 3, '#8E6E48').rect(x0, 104, x1 - x0, 1, '#C8A878');
  tuyauDuPlafond(c, x0, x1, HAUT_DU_TUYAU.vieuxReseau, { ...VIOLET, corps: '#4A2A48', clair: '#9A6A8E', sombre: '#2A1430' });
  for (const p of [180, 450, 720, 1010, 1240]) bec(c, x0 + p, HAUT_DU_TUYAU.vieuxReseau + 12, VIOLET);
  trottoir(c, x0, x1, 151, c.h - 151, ['#B84A66', '#4A1228', '#220814'], 34);
  const fond = '#2A0E20';
  // La file : ils attendent depuis trois nuits. Plus on avance, plus on est serré.
  const gens = ['fêtard', 'fêtarde', 'boa', 'monsieur', 'dame', 'amoureux', 'amoureuse', 'marin', 'mamie', 'épicier'];
  for (let dx = 34, i = 0; dx < x1 - x0 - 70; dx += 96 - 46 * (dx / (x1 - x0)), i++) {
    const sol = Math.min(c.sol(x0 + dx), 160);
    if (sol >= 150) c.habiter(`rat/${gens[(i * 3) % gens.length]!}`, x0 + dx, sol - 7, 30, 50);
  }
  c.habiter('rat/videur', x1 - 46, 153, 36, 54);
  // Le néon grésille au loin, puis plus fort.
  for (const [p, e] of [[210, 1], [660, 1], [1030, 2]] as const) {
    const n = neon(CLUB[0]!, '#FFC8D8', '#B0305C', e as 1 | 2);
    if (c.poser(CLUB[0]!, x0 + p, e === 2 ? 58 : 62, n, true, 0.4)) c.lampe(x0 + p + n.l / 2, 70, 40 + e * 24, '#E04A7A');
  }
  c.remplir(q, textes([CLUB[3]!, CLUB[6]!, CLUB[4]!, CLUB[1]!, CLUB[7]!, CLUB[5]!, CLUB[2]!], (t, i) => (i % 3 === 1 ? neon(t, '#F0D0E8', '#6A3A7A', 1, 100) : affichette(t, 96, ['#C8A8B0', '#2C1830', '#8E2E4C'][i % 3]!, ['#3A0E22', '#F0D8E4', '#FFE4E0'][i % 3]!, '#B84A66'))), { min: 0, haut: 54, bas: 146, graine: 17 });
  encoreDesMots(c, q, (t, _, l) => affichette(t, l, '#2C1830', '#F0D8E4', '#8E2E4C'), 52, 150);
  c.remplir(q, objets(fond, 0.2, [
    ['cordon de velours', 112, 152], 'affiche du club : lunettes', ['lustre', 48, 92], 'affiche du club : dents', 'miroir de loge', ['palmier en pot', 88, 153], 'vestiaire', 'affiche du club : disque', ['mur d’enceintes', 88, 153], 'flèche lumineuse', ['guichet', 100, 153], 'horloge à trois heures', 'sacs à main',
    'affiche du club : yeux',
  ]), { min: 6, aLire: 0, haut: 52, bas: 152, graine: 18 });
  boucher(c, q, fond, 50, 152);
};

// ——— Zone 5 : le club. Tout tient dans un écran.
/** Deux murs d'enceintes encadrent la porte : ils battent la mesure de Raoul. En px de la zone. */
export const ENCEINTES_DU_CLUB = [[131, 88], [210, 88]] as const;
const club: Peintre = (c, q) => {
  const [x0, x1] = bords(c, q);
  const k = c.calque;
  for (let x = x0; x < x1; x++) {
    const pli = Math.sin(x * 0.19) + 0.4 * Math.sin(x * 0.063);
    k.rect(x, 0, 1, c.h, pli > 0.75 ? '#4A1220' : pli > -0.2 ? '#380C18' : pli > -0.9 ? '#280812' : '#1C050C');
  }
  k.rect(x0, 100, x1 - x0, 2, '#A87848').rect(x0, 102, x1 - x0, c.h, '#1A0A10');
  for (let x = x0; x < x1; x += 24) k.rect(x, 104, 22, 44, '#26101A').rect(x + 2, 106, 18, 40, '#1E0C14').rect(x + 2, 106, 18, 1, '#4A2230');
  // Le bar, à gauche : des bouteilles, un miroir piqué, un barman qui en a vu d'autres.
  k.rect(8, 62, 108, 40, '#0E0408').rect(10, 64, 104, 36, '#3A1A2C').rect(10, 64, 104, 1, '#8E5A6E');
  for (const [y, g] of [[80, 1], [98, 2]] as const) {
    k.rect(8, y, 108, 3, '#7A3A30').rect(8, y, 108, 1, '#D89A6A');
    for (let i = 0; i < 12; i++) {
      const [h, t] = [8 + Math.floor(hasard(i, g, 61) * 6), ['#6A8A7A', '#8E5A6E', '#7A6A9A', '#A08A6A', '#5A7A8E'][Math.floor(hasard(i, g, 62) * 5)]!];
      k.rect(14 + i * 8.4, y - h, 5, h, t).rect(15 + i * 8.4, y - h - 3, 3, 3, t).rect(14 + i * 8.4, y - h, 1, h, '#E8D8D8');
    }
  }
  k.rect(4, 126, 118, 34, '#0E0408').rect(5, 127, 116, 32, '#5A2430').rect(4, 124, 118, 4, '#C88A5E').rect(4, 124, 118, 1, '#FFDCA8');
  for (let x = 12; x < 118; x += 22) k.rect(x, 132, 17, 22, '#451A26').rect(x, 132, 17, 1, '#8E4A56');
  c.habitants.push({ qui: 'rat/barman', x: 60, y: 146, n: 0 });
  c.reserver(4, 60, 122, 100);
  // L'enseigne, en grand. C'est chez lui.
  const enseigne = neon(CLUB[0]!, '#FFD8C8', '#D83A4E', 2);
  k.coller(enseigne, 192 - enseigne.l / 2, 38);
  c.details.push({ x: 192 - enseigne.l / 2, y: 38, quoi: CLUB[0]!, dessin: enseigne, lire: true });
  c.lampe(192, 52, 96, '#E04A4A');
  c.reserver(192 - enseigne.l / 2, 38, enseigne.l, enseigne.h);
  // Une petite scène, à droite, où l'on dansait il y a deux minutes.
  k.rect(262, 144, 122, 16, '#0E0408').rect(263, 145, 121, 15, '#6A2A3A').rect(262, 143, 122, 2, '#FFB88A');
  for (let i = 0; i < 9; i++) k.ovale(270 + i * 13, 152, 2, 2, i % 2 ? '#F0C8A8' : '#C86A7A');
  for (const [x, y, qui, n] of [[283, 143, 'danseur', 1], [313, 143, 'danseur', 2], [343, 143, 'danseur', 3], [371, 143, 'danseur', 4]] as const) c.habitants.push({ qui, x, y, n });
  c.reserver(262, 94, 122, 50);
  const fond = '#26101A';
  for (const [i, [x, y]] of ENCEINTES_DU_CLUB.entries()) {
    const pile = eteindre(OBJETS_EGOUTS['mur d’enceintes'](), fond, 0.12);
    k.coller(pile, x, y);
    if (!i) c.details.push({ x, y, quoi: 'mur d’enceintes', dessin: pile });
    c.reserver(x, y, pile.l, pile.h);
  }
  c.remplir(q, textes([CLUB[4]!, CLUB[1]!, CLUB[7]!], (t, i) => (i === 1 ? neon(t, '#D8E0F0', '#4A5A9A') : affichette(t, 88, i ? '#2C1830' : '#C8A89A', i ? '#F0D8D0' : '#38101C', '#B84A56'))), { min: 0, aLire: 3, haut: 60, bas: 124, graine: 19 });
  c.remplir(q, objets(fond, 0.22, [['lustre', 62, 100], 'affiche du club : lunettes', 'miroir de loge', 'horloge à trois heures', 'affiche du club : disque', 'sacs à main']), { min: 8, aLire: 0, haut: 60, bas: 143, graine: 20 });
};

// ——— Zone 6 : la rivière. Le jour se couche, pas de mur : juste la berge.
const riviere: Peintre = (c) => {
  const k = c.calque;
  for (let i = 0; i < 26; i++) {
    const [x, h] = [Math.floor(hasard(i, 71) * c.l), 34 + hasard(i, 72) * 40];
    const penche = (hasard(i, 73) - 0.5) * 14;
    k.trait(x, 176, x + penche, 176 - h, i % 3 ? '#6E3A5A' : '#8E4E68', i % 4 ? 1 : 2);
    if (i % 2) k.ovale(x + penche, 173 - h, 1.6, 6, '#4A2244').ovale(x + penche - 0.5, 171 - h, 0.6, 3, '#A8607A');
  }
  for (const [x, y] of [[60, 118], [124, 104]] as const) c.habitants.push({ qui: 'bete/libellule', x, y, n: x });
  c.habitants.push({ qui: 'bete/grenouille', x: 40, y: 159, n: 3 });
};

export const PEINTRES_EGOUTS: Peintres = { siphon, colonne, quais, villeDesRats, marche, champignons, jouets, file, club, riviere };
/** Les gros piliers entre les quartiers, du plus sombre au plus clair. */
export const PILIERS_EGOUTS = { grandEgout: ['#050F12', '#143A3C', '#23504E', '#5E968C'], vieuxReseau: ['#0C0718', '#281E46', '#443668', '#8272AC'] } as const;
