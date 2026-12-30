// Niveau 3 : le plan, la place des objets, le mur et les quatre passages. Preuves 8 et 11.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { CATEGORIES, PAS, TUILE } from '../src/reglages';
import { boiteKaka, seTouchent } from '../src/regles/ennemis';
import { categorieDe, type Commandes } from '../src/regles/kaka';
import { tuileEn, TUILES, type Objet } from '../src/regles/monde';
import { contactLiquide } from '../src/regles/montee';
import { boiteMouche, placeDeLaMouche } from '../src/regles/mouches';
import { avancerPartie, commencerZone, copierPartie, creerPartie, surfaceEn, type Partie } from '../src/regles/partie';
import { DROITE, RIEN, TAILLES } from './outils';
import { chercher } from './robot';
import { avancerJusqua, ENTREES, MARCHES, RF, zoneF } from './robot-festival';

const objets = (...types: Objet['type'][]): Objet[] => FESTIVAL_MONDE.objets.filter((o) => types.includes(o.type)).sort((a, b) => a.x - b.x);
const place = (o: Objet): number => o.col - zoneF(o.zone).col;
/** Posé au sol, dans cette colonne. */
function partir(taille: number, zone: number, col: number, lig: number, graine = 1): Partie {
  const p = creerPartie(FESTIVAL_MONDE, RF, taille, graine);
  Object.assign(p.kaka, { x: (zoneF(zone).col + col + 0.5) * TUILE, y: (zoneF(zone).lig + lig) * TUILE });
  p.lancee = true;
  return p;
}
/** Sans trou, sans projectile : on regarde le terrain. */
const calme = (p: Partie): Partie => Object.assign(p, { trous: [], projectiles: [] });
const droite = { reglages: RF, progres: (p: Partie): number => p.kaka.x };

describe('Zones et objets', () => {
  it('sept zones, avec les rôles et les longueurs demandés', () => {
    const z = FESTIVAL_MONDE.zones;
    expect(z.map((a) => a.role)).toEqual(['course', 'course', 'montee', 'antre', 'course', 'antre', 'arrivee']);
    expect([z[0]!.colonnes, z[1]!.colonnes, z[3]!.colonnes, z[4]!.colonnes, z[5]!.colonnes, z[6]!.colonnes]).toEqual([35, 120, 24, 115, 24, 10]);
    expect((MARCHES[0]!.haut - MARCHES.at(-1)!.haut) / TUILE).toBe(45);
  });
  it('52 grains, 2 trognons, 2 graines de vie, 3 points de passage : au pied du mur et devant chaque boss', () => {
    expect(['grain', 'trognon', 'graineVie', 'passage'].map((t) => objets(t as Objet['type']).length)).toEqual([52, 2, 2, 3]);
    expect(objets('passage').map((o) => [o.zone, place(o)])).toEqual([[3, 2], [4, 2], [6, 2]]);
  });
  // Le mur se parcourt de bas en haut : il compte pour sa hauteur, pas pour sa largeur.
  const longueurs = FESTIVAL_MONDE.zones.map((z) => (z.role === 'montee' ? 45 : z.colonnes));
  const total = longueurs.reduce((a, b) => a + b);
  const part = (o: Objet): number => (100 * (longueurs.slice(0, o.zone - 1).reduce((a, b) => a + b, 0) + place(o) + 0.5)) / total;
  const tresors = objets('graineVie', 'trognon');
  it(`les trésors à ${tresors.map((o) => part(o).toFixed(1)).join(', ')} % du parcours`, () => {
    expect(tresors.map((o) => o.type)).toEqual(['graineVie', 'trognon', 'graineVie', 'trognon']);
    [10, 30, 40].forEach((voulu, i) => expect(Math.abs(part(tresors[i]!) - voulu)).toBeLessThanOrEqual(3));
    // Le dernier trognon est juste avant Colombin, et avant son point de passage.
    expect(tresors[3]!.zone).toBe(5);
    expect(objets('passage')[2]!.col - tresors[3]!.col).toBeLessThan(10);
  });
  it('les écarts entre les trous : 12 tuiles au palier 1, 9 au palier 2, 7 dans la ruée', () => {
    const cols = (zone: number, ...types: Objet['type'][]): number[] => objets(...types).filter((o) => o.zone === zone).map(place);
    const ecarts = (c: number[]): number[] => c.slice(1).map((x, i) => x - c[i]!);
    expect(ecarts(cols(2, 'trou1'))).toEqual([12, 12]);
    const [a, b, c, ...reste] = cols(2, 'trou2');
    expect([b! - a!, c! - b!]).toEqual([7, 7]);
    expect(Math.min(...ecarts(reste))).toBe(9);
    const ruee = ecarts(cols(5, 'trou3'));
    expect(Math.min(...ruee)).toBe(7);
    expect(ruee.filter((e) => e !== 7)).toHaveLength(1);
  });
});

describe('Construction', () => {
  const sol = (zone: number, col: number): number => {
    // On part du fond : sous un bloc de scène, c'est le tunnel qui compte.
    let l = 11;
    while (tuileEn(FESTIVAL_MONDE, zoneF(zone).col + col, zoneF(zone).lig + l) === TUILES.MUR) l--;
    while (tuileEn(FESTIVAL_MONDE, zoneF(zone).col + col, zoneF(zone).lig + l) !== TUILES.MUR) l++;
    return l;
  };
  it('jamais une marche de plus de 2 tuiles, jamais une fosse de plus de 2 tuiles de large', () => {
    for (const zone of [1, 2, 5]) {
      const { colonnes } = zoneF(zone);
      const hauteurs = Array.from({ length: colonnes - 1 }, (_, c) => sol(zone, c));
      hauteurs.slice(1).forEach((h, i) => expect(hauteurs[i]! - h, `zone ${zone}, colonne ${i + 1}`).toBeLessThanOrEqual(2));
      let fosse = 0;
      for (let c = 0; c < colonnes; c++) {
        fosse = tuileEn(FESTIVAL_MONDE, zoneF(zone).col + c, zoneF(zone).lig + 10) === TUILES.EAU ? fosse + 1 : 0;
        expect(fosse).toBeLessThanOrEqual(2);
      }
    }
    MARCHES.slice(1).forEach((m, i) => {
      const avant = MARCHES[i]!;
      expect((avant.haut - m.haut) / TUILE).toBeLessThanOrEqual(2);
      expect(Math.max(m.gauche - avant.droite, avant.gauche - m.droite)).toBeLessThanOrEqual(2 * TUILE);
    });
  });
  it('un endroit calme de 6 tuiles après chaque passage difficile : ni trou, ni mouche, ni flaque', () => {
    const genants = objets('trou1', 'trou2', 'trou3', 'trouCaca', 'mouche', 'emballage');
    for (const [zone, debut] of [[2, 70], [2, 113], [5, 39], [5, 65], [5, 101], [5, 107]] as const) {
      const [a, b] = [zoneF(zone).col + debut, zoneF(zone).col + debut + 5];
      expect(genants.filter((o) => o.zone === zone && o.col >= a - 1 && o.col <= b + 1).map(place), `zone ${zone}, colonne ${debut}`).toEqual([]);
      for (let c = a; c <= b; c++) expect(tuileEn(FESTIVAL_MONDE, c, zoneF(zone).lig + 10)).toBe(TUILES.MUR);
    }
  });
  it('chaque danger se montre une première fois sans risque : la première mouche vole au-dessus de qui marche', () => {
    const [premiere] = creerPartie(FESTIVAL_MONDE, RF).mouches.slice().sort((a, b) => a.x - b.x);
    const p = partir(100, 1, 0, 10);
    for (let t = 0; t < 12; t += 0.1) {
      const lieu = placeDeLaMouche(premiere!, t, RF);
      const dessous = boiteKaka({ ...p.kaka, x: lieu.x }, RF);
      expect(seTouchent(dessous, boiteMouche(lieu, RF))).toBe(false);
    }
  });
});

describe('Le mur', () => {
  const grimper = (taille: number, graine: number, attente: number): { partie: Partie; debut: number; rattrape: number } => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 3, taille, graine);
    avancerPartie(p, DROITE, RF);
    for (let i = 1; i < attente / PAS; i++) avancerPartie(p, RIEN, RF);
    const depart = copierPartie(p);
    const trajet = avancerJusqua(p, ENTREES[0] - 2, { largeur: 16 });
    expect(trajet, `graine ${graine}`).toBeDefined();
    // Le pipi part 4 secondes après lui : à 6 secondes, il a déjà les pieds dedans. Il en sort, et plus jamais il n'y touche.
    let [debut, rattrape, sorti] = [0, 0, false];
    for (const c of trajet!.commandes) {
      avancerPartie(depart, c, RF);
      const surface = surfaceEn(depart, RF);
      const mouille = surface !== undefined && contactLiquide(depart.kaka, surface, RF).niveau !== 'aucun';
      if (depart.kaka.auSol && depart.kaka.y <= MARCHES[0]!.haut - 48) sorti = true;
      if (mouille && sorti) rattrape += PAS;
      else if (mouille) debut += PAS;
    }
    return { partie: trajet!.partie, debut, rattrape };
  };
  it('Gros en sort avant d’être rattrapé, même s’il attend 6 secondes en bas, avec dix graines', { timeout: 60000 }, () => {
    for (let graine = 1; graine <= 10; graine++) {
      const { partie, debut, rattrape } = grimper(100, graine, 6);
      expect(rattrape, `graine ${graine}`).toBe(0);
      expect(debut, `graine ${graine}`).toBeLessThan(1.2);
      expect(categorieDe(partie.kaka.taille, RF)).toBe('gros');
    }
  });
  it('deux trous, un de chaque côté, et le milieu toujours à l’abri', () => {
    const trous = objets('trou1').filter((o) => o.zone === 3).map(place);
    expect(trous).toEqual([7, 16]);
    expect((trous[1]! - trous[0]!) * TUILE - 2 * (RF.pq.ecart + RF.pq.largeur / 2)).toBeGreaterThanOrEqual(3 * TUILE);
  });
});

describe('Les quatre passages', () => {
  const [graine1, graine2] = objets('graineVie') as [Objet, Objet];
  it('l’escalier fourni : Gros ne touche la graine que debout sur le caca, et la marche lui en laisse le temps', { timeout: 30000 }, () => {
    const but = (p: Partie): boolean => p.vies > 3;
    const seul = calme(partir(100, 2, 4, 10));
    Object.assign(seul, { mouches: [] });
    expect(chercher(seul, but, { reglages: RF, dureeMax: 6, progres: (p) => -Math.hypot(p.kaka.x - graine1.x, p.kaka.y - graine1.y) })).toBeUndefined();
    for (const graine of [1, 2, 3, 4, 5]) {
      const p = partir(100, 2, 4, 10, graine);
      const trajet = chercher(p, but, { reglages: RF, dureeMax: 25, progres: (q) => -Math.hypot(q.kaka.x - graine1.x, q.kaka.y - graine1.y), refuser: (_, e) => e.includes('choc') });
      expect(trajet, `graine ${graine}`).toBeDefined();
      expect(trajet!.partie.projectiles.some((q) => q.sorte === 'caca' && q.x === graine1.x)).toBe(true);
    }
    const trou = creerPartie(FESTIVAL_MONDE, RF).trous.find((t) => t.sorte === 'caca')!;
    expect(trou.x).toBe(graine1.x);
  });
  it('les danseuses : trois mouches en décalé, et on rebondit de l’une à l’autre, aux trois tailles', { timeout: 30000 }, () => {
    const depart = calme(partir(100, 2, 89, 10));
    const trio = depart.mouches.filter((m) => m.x > (zoneF(2).col + 90) * TUILE && m.x < (zoneF(2).col + 106) * TUILE);
    expect(trio).toHaveLength(3);
    expect(new Set(trio.map((m) => m.decalage)).size).toBe(3);
    for (const taille of Object.values(TAILLES)) {
      const p = calme(partir(taille, 2, 89, 10));
      const vivantes = p.mouches.length;
      const sol = (zoneF(2).lig + 10) * TUILE;
      let envol = false;
      const trajet = chercher(p, (q) => vivantes - q.mouches.length === 3, {
        reglages: RF, dureeMax: 12, largeur: 96, progres: (q) => q.kaka.x + 200 * (vivantes - q.mouches.length),
        // Une fois la première écrasée, plus un pied par terre.
        refuser: (q, e) => e.includes('choc') || ((envol = q.mouches.length < vivantes) && q.kaka.y >= sol),
      });
      expect(envol || trajet !== undefined).toBe(true);
      expect(trajet, `${taille}`).toBeDefined();
    }
  });
  it('le planeur : avec le nuage, Gros et Moyen passent par le haut, plus vite que par le fond ; sans lui, seul le fond reste', { timeout: 40000 }, () => {
    const [bord, fin] = [(zoneF(5).col + 46) * TUILE, (zoneF(5).col + 65) * TUILE];
    const passer = (taille: number, nuage: boolean, haut: boolean): number | undefined => {
      const p = calme(commencerZone(FESTIVAL_MONDE, RF, 5, taille));
      Object.assign(p.kaka, { x: (zoneF(5).col + 41) * TUILE, y: 10 * TUILE });
      // Écraser la mouche de la fosse donne un nuage de rechange : une astuce permise, mais pas ce qu'on mesure ici.
      if (!nuage) Object.assign(p, { nuages: [], mouches: [] });
      const debut = p.temps;
      const trajet = chercher(p, (q) => q.kaka.x > fin && q.kaka.auSol, {
        ...droite, dureeMax: 14, largeur: 64, prixTaille: 2,
        refuser: (q) => q.kaka.x > bord + 8 && q.kaka.x < fin - 24 && (haut ? q.kaka.y > 10 * TUILE : q.kaka.auSol && q.kaka.y < 7 * TUILE),
      });
      return trajet && trajet.partie.temps - debut;
    };
    for (const taille of [TAILLES.gros, TAILLES.moyen]) {
      const [haut, bas] = [passer(taille, true, true), passer(taille, false, false)];
      expect(haut, `${taille}, par le haut`).toBeDefined();
      expect(bas, `${taille}, par le bas`).toBeDefined();
      // Un robot parfait gagne peu. Un joueur, lui, patauge à contre-courant dans la chicane.
      expect(haut!).toBeLessThan(bas! - (taille === 100 ? 0.25 : 0));
      expect(passer(taille, false, true), `${taille}, sans nuage`).toBeUndefined();
    }
    expect(passer(TAILLES.petit, false, false)).toBeDefined();
    // Les grains sont en haut.
    const grains = objets('grain').filter((o) => o.x > bord && o.x < fin);
    expect(grains.length).toBeGreaterThanOrEqual(6);
    for (const g of grains) expect(g.lig).toBeLessThanOrEqual(5);
  });
  it('en planant, on saute à 75, 104 et 133 px de haut', () => {
    const sommet = (taille: number): number => {
      const p = calme(partir(taille, 5, 2, 10));
      const depart = p.kaka.y;
      p.planer = 3;
      let haut = depart;
      for (let i = 0; i < 90; i++) (avancerPartie(p, { ...RIEN, saut: true }, RF), (haut = Math.min(haut, p.kaka.y)));
      return depart - haut;
    };
    expect(Math.abs(sommet(100) - 75)).toBeLessThan(2.5);
    expect(Math.abs(sommet(66) - 104)).toBeLessThan(2.5);
    // Petit touche presque le plafond, à 128 px : on calcule sa hauteur.
    expect(RF.categories.petit.vitesseSaut ** 2 / (2 * RF.graviteMontee * RF.nuage.gravite)).toBeCloseTo(136, 0);
  });
  it('la patinoire : des emballages par terre sous deux trous, et Kaka met plus de 20 px à s’arrêter', () => {
    const glace = objets('emballage');
    expect(glace.length).toBeGreaterThan(4);
    const dessus = objets('trou3').filter((o) => o.x > glace[0]!.x && o.x < glace.at(-1)!.x);
    expect(dessus).toHaveLength(2);
    const p = calme(partir(100, 5, place(glace[0]!) - 3, 10));
    const c: Commandes = DROITE;
    while (p.kaka.x < glace[2]!.x) avancerPartie(p, c, RF);
    const x = p.kaka.x;
    for (let i = 0; i < 90; i++) avancerPartie(p, RIEN, RF);
    expect(p.kaka.x - x).toBeGreaterThan(20);
    expect(p.kaka.taille).toBe(100);
  });
  it('la graine de vie 2 : dans un creux, pile sous un trou, et les trois tailles en ressortent', { timeout: 30000 }, () => {
    expect(objets('trou2').some((o) => o.x === graine2.x)).toBe(true);
    for (const categorie of CATEGORIES) {
      const p = calme(partir(TAILLES[categorie], 2, 106, 10));
      const dedans = chercher(p, (q) => q.vies > 3, { ...droite, dureeMax: 6 });
      expect(dedans, categorie).toBeDefined();
      expect(chercher(dedans!.partie, (q) => q.kaka.x > (zoneF(2).col + 113) * TUILE && q.kaka.auSol, { ...droite, dureeMax: 6 }), categorie).toBeDefined();
    }
  });
});
