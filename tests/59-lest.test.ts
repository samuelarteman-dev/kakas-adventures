// La crotte d'appoint : son prix, ce qu'elle porte, ce qu'elle bouche, ce qu'elle appâte, et Kaka jamais coincé.
import { describe, expect, it } from 'vitest';
import { NIVEAUX } from '../src/niveau/niveaux';
import { CATEGORIES, PAS, TUILE, type Categorie, type Reglages } from '../src/reglages';
import { categorieDe, tientEn, type Commandes } from '../src/regles/kaka';
import { boiteLest } from '../src/regles/lest';
import { assembler, lireNiveau, type Monde } from '../src/regles/monde';
import { boiteMouche, occupee, placeDeLaMouche } from '../src/regles/mouches';
import { avancerPartie, commencerZone, copierPartie, creerPartie, lacherSur, lancerLaChasse, type Evenement, type Partie } from '../src/regles/partie';
import { reprendre, retenir } from '../src/regles/sauvegarde';
import { R, RIEN, TAILLES } from './outils';

const LEST: Commandes = { ...RIEN, lest: true };
const lest = R.lest;

/** Joue ces commandes pendant `duree` secondes, et rend tout ce qui s'est passé. */
function jouer(p: Partie, commandes: Commandes, duree = PAS, reglages: Reglages = R): Evenement[] {
  const vus: Evenement[] = [];
  for (let i = 0; i < Math.round(duree / PAS); i++) vus.push(...avancerPartie(p, commandes, reglages));
  return vus;
}
/** Un appui franc sur le bouton, une fois l'attente passée. */
function appuyer(p: Partie, reglages: Reglages = R, autres: Partial<Commandes> = {}): Evenement[] {
  p.attenteLest = 0;
  return [...jouer(p, { ...RIEN, ...autres }, PAS, reglages), ...jouer(p, { ...LEST, ...autres }, PAS, reglages)];
}
/** Une petite scène : la partie est lancée, Kaka au sol. */
function scene(texte: string, taille = 100, reglages = R): Partie {
  const p = creerPartie(lireNiveau(texte), reglages, taille);
  p.lancee = true;
  jouer(p, RIEN, 0.1, reglages);
  return p;
}
const PLAT = `
..............................
..............................
..............................
..............................
..............................
..............................
..............................
....D.........................
##############################
##############################
`;
const SOL = 8 * TUILE;
const libre = (p: Partie, reglages = R): boolean => {
  const categorie = categorieDe(p.kaka.taille, reglages);
  return tientEn(p.monde, categorie, reglages.categories[categorie], p.kaka.x, p.kaka.y);
};

describe('Le geste', () => {
  it('au sol : 15 points, et Kaka debout dessus', () => {
    const p = scene(PLAT);
    expect(appuyer(p)).toEqual(expect.arrayContaining(['lest', 'aideLestPose']));
    expect(p.kaka.taille).toBeCloseTo(85);
    expect(p.lests).toHaveLength(1);
    jouer(p, RIEN, 0.5);
    expect(p.kaka).toMatchObject({ y: SOL - TUILE, auSol: true });
    expect(p.lests[0]).toMatchObject({ x: p.kaka.x, y: SOL, posee: true });
  });

  it('à 20, ça sort encore ; en dessous, il secoue la tête et garde tout', () => {
    const juste = scene(PLAT, 20);
    expect(appuyer(juste)).toContain('lest');
    expect(juste.kaka.taille).toBeCloseTo(5);
    const trop = scene(PLAT, 19);
    expect(appuyer(trop)).toContain('lestRefuse');
    expect(trop.kaka.taille).toBe(19);
    expect(trop.lests).toHaveLength(0);
  });

  it('même touche, debout dessus : 10 points rendus, jamais plus de 100', () => {
    const p = scene(PLAT);
    appuyer(p);
    expect(appuyer(p)).toEqual(expect.arrayContaining(['lestRepris', 'aideLestRepris']));
    expect(p.kaka.taille).toBeCloseTo(95);
    expect(p.lests).toHaveLength(0);
    jouer(p, RIEN, 0.5);
    expect(p.kaka).toMatchObject({ y: SOL, auSol: true });
    appuyer(p);
    p.kaka.taille = 98;
    appuyer(p);
    expect(p.kaka.taille).toBe(100);
  });

  it("garder la touche appuyée n'en lâche qu'une, et deux appuis trop proches aussi", () => {
    const p = scene(PLAT);
    jouer(p, LEST, 2);
    expect(p.lests).toHaveLength(1);
    const q = scene(PLAT);
    jouer(q, LEST), jouer(q, RIEN, 0.1), jouer(q, LEST);
    expect(q.lests).toHaveLength(1);
    jouer(q, RIEN, lest.attente), jouer(q, LEST);
    expect(q.lests).toHaveLength(0);
  });

  it("les messages ne passent qu'une fois par partie", () => {
    const p = scene(PLAT);
    const vus = Array.from({ length: 6 }, () => [...appuyer(p), ...jouer(p, RIEN, 0.5)]).flat();
    for (const aide of ['aideLestPose', 'aideLestRepris']) expect(vus.filter((e) => e === aide)).toHaveLength(1);
    expect(vus.filter((e) => e === 'lest')).toHaveLength(3);
  });

  it.each(CATEGORIES)('en l’air, %s ne gagne rien : pas de double saut caché', (categorie) => {
    const hauteurMax = (quand: number | undefined): number => {
      const p = scene(PLAT, TAILLES[categorie]);
      let haut = p.kaka.y;
      for (let i = 0; i < 90; i++) {
        // Le même gabarit du début à la fin : on ne compare que le geste.
        p.kaka.taille = TAILLES[categorie];
        avancerPartie(p, { ...RIEN, saut: i < 40, lest: i === quand }, R);
        haut = Math.min(haut, p.kaka.y);
        if (i > 2 && p.kaka.auSol) break;
      }
      return haut;
    };
    const sans = hauteurMax(undefined);
    for (const quand of [1, 4, 8, 14, 20, 26]) expect(hauteurMax(quand)).toBeCloseTo(sans, 5);
  });
});

describe('Une marche', () => {
  it('on la traverse de côté et par en dessous, on tient dessus', () => {
    const p = scene(PLAT);
    appuyer(p);
    const { x } = p.kaka;
    jouer(p, { ...RIEN, droite: true }, 0.6);
    expect(p.kaka.y).toBe(SOL);
    const vus = jouer(p, { ...RIEN, gauche: true }, 1);
    expect(p.kaka.x).toBeLessThan(x - 20);
    expect(p.kaka.y).toBe(SOL);
    expect(vus).not.toContain('choc');
    p.kaka.x = x;
    jouer(p, { ...RIEN, saut: true }, 1);
    expect(p.kaka.y).toBe(SOL - TUILE);
  });

  it('trois s’empilent, et la quatrième fait disparaître la plus ancienne', () => {
    const p = scene(PLAT);
    appuyer(p);
    const empiler = (): void => {
      p.kaka.taille = 100;
      jouer(p, { ...RIEN, saut: true }, 0.2);
      appuyer(p, R, { saut: true });
      jouer(p, RIEN, 1);
    };
    empiler(), empiler();
    expect(p.lests.map((l) => l.y)).toEqual([SOL, SOL - TUILE, SOL - 2 * TUILE]);
    expect(p.kaka.y).toBe(SOL - 3 * TUILE);
    const [ancienne] = p.lests;
    empiler();
    expect(p.lests).toHaveLength(3);
    expect(p.lests).not.toContainEqual(expect.objectContaining({ numero: ancienne!.numero }));
    expect(p.lests.map((l) => l.y)).toEqual([SOL, SOL - TUILE, SOL - 2 * TUILE]);
    expect(p.kaka).toMatchObject({ y: SOL - 3 * TUILE, auSol: true });
  });

  it('au sec et tranquille, elle ne fond pas', () => {
    const p = scene(PLAT);
    appuyer(p);
    jouer(p, RIEN, 30);
    expect(p.lests).toHaveLength(1);
  });
});

const FLAQUE = `
..............................
..............................
..............................
..............................
..............................
..............................
..............................
....D....~~~~~~...............
##############################
`;
const BASSIN = `
..............................
..............................
..............................
..............................
..............................
..............................
..............................
....D.........................
########EEEEEEEEE#############
########EEEEEEEEE#############
##############################
`;

describe('Un bouchon', () => {
  it.each(CATEGORIES)('sur une flaque, %s reste au sec dessus, et elle fond en 4 secondes', (categorie) => {
    const p = scene(FLAQUE, TAILLES[categorie]);
    p.kaka.x = 12 * TUILE;
    jouer(p, RIEN);
    appuyer(p);
    const taille = p.kaka.taille;
    jouer(p, RIEN, lest.fond - 0.1);
    expect(p.kaka.taille).toBeCloseTo(taille);
    expect(p.lests).toHaveLength(1);
    expect(jouer(p, RIEN, 0.3)).toContain('lestFond');
    jouer(p, RIEN, 0.5);
    expect(p.kaka.taille).toBeLessThan(taille);
  });

  it('elle prend la goutte à sa place, et elle en fond', () => {
    const texte = PLAT.replace('..............................', '..........J...................').replace('....D.........................', '....D.........................');
    const sans = scene(texte, 50);
    sans.kaka.x = 10.5 * TUILE;
    expect(jouer(sans, RIEN, 4)).toContain('choc');
    const p = scene(texte, 65);
    p.kaka.x = 10.5 * TUILE;
    appuyer(p);
    // Kaka redescend et se cache dans la crotte, comme sous un parapluie.
    Object.assign(p.kaka, { y: SOL, taille: 50 });
    jouer(p, RIEN);
    p.kaka.y = SOL;
    const vus = jouer(p, RIEN, 3);
    expect(vus).not.toContain('choc');
    expect(p.sources[0]!.sol).toBe(SOL - TUILE);
    expect([...vus, ...jouer(p, RIEN, 3)]).toContain('lestFond');
    jouer(p, RIEN);
    expect(p.sources[0]!.sol).toBe(SOL);
  });

  it("elle arrête un jet de côté, qui retrouve son mur après elle", () => {
    const texte = PLAT.replace('....D.........................', '#...D...................j#####');
    const p = scene(texte, 100);
    p.kaka.x = 15.5 * TUILE;
    appuyer(p);
    jouer(p, RIEN);
    const [jet] = p.jets;
    expect(jet!.mur).toBe(boiteLest(p.lests[0]!).droite);
    expect(jouer(p, RIEN, 8)).toContain('lestFond');
    jouer(p, RIEN);
    expect(jet!.mur).toBe(jet!.fond);
  });
});

describe('Un radeau', () => {
  it.each(CATEGORIES)('lâchée au-dessus de l’eau profonde, elle porte %s au sec pendant 3 secondes', (categorie) => {
    const p = scene(BASSIN, TAILLES[categorie]);
    Object.assign(p.kaka, { x: 12.5 * TUILE, y: SOL - 30, auSol: false, tempsEnLair: 9 });
    expect(appuyer(p)).toContain('lest');
    const vus = jouer(p, RIEN, 0.6);
    expect(vus).toContain('lestPlouf');
    const { taille } = p.kaka;
    jouer(p, RIEN, 1.5);
    expect(p.kaka.auSol).toBe(true);
    expect(p.kaka.y).toBeCloseTo(SOL + lest.enfonce - TUILE);
    expect(p.kaka.taille).toBeCloseTo(taille);
    expect(jouer(p, RIEN, 1.5)).toContain('lestFond');
  });

  it.each(CATEGORIES)('lâchée à n’importe quelle hauteur, dans l’air ou déjà dans l’eau, elle rattrape toujours %s', (categorie) => {
    for (let y = SOL - 90; y <= SOL + 2 * TUILE; y += 2) for (const chute of [0, 10, 20]) {
      const p = scene(BASSIN, TAILLES[categorie]);
      Object.assign(p.kaka, { x: 12.5 * TUILE, y, auSol: false, tempsEnLair: 9 });
      jouer(p, RIEN, chute * PAS);
      p.kaka.taille = TAILLES[categorie];
      appuyer(p), jouer(p, RIEN, 1.2);
      expect(p.kaka.y, `${categorie} ${y} ${chute}`).toBeCloseTo(SOL + lest.enfonce - TUILE);
    }
  });

  it('lâchée au fond, elle remonte Kaka à la surface', () => {
    const p = scene(BASSIN, 100);
    Object.assign(p.kaka, { x: 12.5 * TUILE, y: SOL + 2 * TUILE, auSol: true });
    jouer(p, RIEN);
    appuyer(p);
    jouer(p, RIEN, 1);
    expect(p.kaka.y).toBeCloseTo(SOL + lest.enfonce - TUILE);
  });
});

describe('Un appât', () => {
  const RATS = PLAT.replace('....D.........................', '....D.........R.R...x.........');
  it('une file de rats va la voir, sans se marcher dessus, oublie Kaka 3 secondes, puis repart', () => {
    const p = scene(RATS, 100);
    for (const r of p.rats) r.x += 0;
    Object.assign(p.kaka, { x: 12.5 * TUILE, y: SOL });
    jouer(p, RIEN);
    const vus = appuyer(p);
    vus.push(...jouer(p, RIEN, 0.5));
    expect(vus).toEqual(expect.arrayContaining(['lestAttire', 'aideLestRat']));
    // Debout au milieu d'eux, au sol : ils ne le regardent même pas.
    Object.assign(p.kaka, { x: p.rats[0]!.x, y: SOL });
    const suite = jouer(p, RIEN, 2.2);
    expect(suite).not.toContain('choc');
    expect(p.rats.every((r) => r.vivant && r.occupe)).toBe(true);
    expect(Math.abs(p.rats[1]!.x - p.rats[0]!.x)).toBeCloseTo(R.rat.file);
    p.kaka.x = 3 * TUILE;
    expect(jouer(p, RIEN, 2.5)).toContain('lestMange');
    jouer(p, RIEN);
    expect(p.lests).toHaveLength(0);
    expect(p.rats.some((r) => r.occupe)).toBe(false);
    const avant = p.rats[0]!.x;
    jouer(p, RIEN, 0.5);
    expect(Math.abs(p.rats[0]!.x - avant)).toBeGreaterThan(5);
  });

  it('à plus de 4 tuiles, ou à un autre étage, il ne sent rien', () => {
    const loin = scene(RATS, 100);
    Object.assign(loin.kaka, { x: 5 * TUILE, y: SOL });
    jouer(loin, RIEN), appuyer(loin);
    expect(jouer(loin, RIEN, 0.1)).not.toContain('lestAttire');
    const etage = scene(`
..............................
..............................
..............................
..............................
..............................
..............................
.............===..............
....D.........R...............
##############################
`, 100);
    Object.assign(etage.kaka, { x: 14.5 * TUILE, y: SOL - 2 * TUILE });
    jouer(etage, RIEN), appuyer(etage);
    expect(etage.lests[0]!.y).toBe(SOL - 2 * TUILE);
    expect(jouer(etage, RIEN, 0.1)).not.toContain('lestAttire');
  });

  it('une mouche la rejoint, puis retourne danser', () => {
    const p = scene(PLAT.replace('....D.........................', '....D..M......................'), 100);
    const appuis = appuyer(p);
    expect([...appuis, ...jouer(p, RIEN, 0.2)]).toContain('lestAttire');
    jouer(p, RIEN, 1);
    const [m] = p.mouches;
    expect(occupee(m!, p.temps)).toBe(true);
    expect(placeDeLaMouche(m!, p.temps, R).x).toBeCloseTo(p.lests[0]!.x, 0);
    // Elle passe sur Kaka sans le blesser.
    const corps = boiteMouche(placeDeLaMouche(m!, p.temps, R), R);
    Object.assign(p.kaka, { x: (corps.gauche + corps.droite) / 2, y: SOL - TUILE });
    expect(jouer(p, RIEN, 0.5)).not.toContain('choc');
    p.kaka.x = 20 * TUILE;
    expect(jouer(p, RIEN, 4)).toContain('lestMange');
    jouer(p, RIEN, 1);
    expect(occupee(p.mouches[0]!, p.temps)).toBe(false);
  });
});

describe('Ce qui l’emporte', () => {
  it.each([[0, 'raoul'], [1, 'odile'], [2, 'zonzon'], [2, 'colombin']] as const)('niveau %i, %s lui passe dessus sans ralentir', (niveau, nom) => {
    const { monde, reglages } = NIVEAUX[niveau]!;
    const rang = monde.regles.boss.indexOf(nom);
    const antre = monde.zones.filter((z) => z.role === 'antre')[rang]!;
    const jouerAvec = (avecLest: boolean): { trace: number[]; vus: Evenement[] } => {
      const p = commencerZone(monde, reglages, antre.numero, 100, 7);
      const vus: Evenement[] = [];
      const trace: number[] = [];
      const sol = p.kaka.y;
      for (let i = 0; i < 60 * 25; i++) {
        // Kaka regarde, hors d'atteinte, et personne ne meurt.
        Object.assign(p.kaka, { taille: 100, invincible: 9 });
        if (avecLest && i % 30 === 10) {
          const gauche = antre.col * TUILE;
          p.lests = [0.25, 0.5, 0.75].map((part, n) => ({ numero: n + 1, x: gauche + part * antre.colonnes * TUILE, y: sol, vy: 0, posee: true, flotte: false, mangee: false, reste: undefined }));
        }
        // ODILE ne descend que sur une lingette : Kaka l'y attend.
        if (nom === 'odile' && i > 30) p.kaka.x = antre.col * TUILE + 192;
        vus.push(...avancerPartie(p, i === 0 ? { ...RIEN, droite: true } : RIEN, reglages));
        trace.push(p.raoul?.x ?? p.odile?.x ?? (nom === 'zonzon' ? p.zonzon!.x : p.colombin!.x));
        if (nom === 'odile') p.odile!.lingettes = ['posée', 'posée', 'posée'];
      }
      return { trace, vus };
    };
    const avec = jouerAvec(true);
    expect(avec.vus).toContain('lestEcrase');
    expect(avec.trace).toEqual(jouerAvec(false).trace);
  });

  it('elles disparaissent toutes au retour à la bouée, et à la reprise d’une sauvegarde', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const p = commencerZone(monde, reglages, 3, 100);
    jouer(p, { ...RIEN, droite: true }, 0.5);
    appuyer(p);
    expect(p.lests).toHaveLength(1);
    expect(reprendre(monde, reglages, JSON.parse(JSON.stringify(retenir(p))) as ReturnType<typeof retenir>).lests).toEqual([]);
    p.kaka.taille = 0.01;
    Object.assign(p, { etat: 'mort', attenteRetour: 0 });
    // Le bouton gardé appuyé pendant la mort ne lâche rien.
    jouer(p, LEST, 0.5);
    expect(p.etat).toBe('jeu');
    expect(p.lests).toEqual([]);
    expect(p.kaka.taille).toBe(100);
  });

  it('la vague et un caca du festival les emportent', () => {
    const { monde, reglages } = NIVEAUX[2]!;
    const p = commencerZone(monde, reglages, 2, 100, 3);
    p.lancee = true;
    Object.assign(p.kaka, { x: (42 + 60) * TUILE, auSol: true });
    jouer(p, RIEN, 0.2, reglages);
    appuyer(p, reglages);
    const { numero } = p.lests[0]!;
    lancerLaChasse(p);
    let dessus = true;
    for (let i = 0; i < 60 * 8 && p.lests.some((l) => l.numero === numero); i++) {
      Object.assign(p.kaka, { taille: 100, invincible: 9 });
      dessus &&= p.kaka.y < p.lests[0]!.y;
      avancerPartie(p, RIEN, reglages);
    }
    expect(p.lests).toHaveLength(0);
    // Perché sur sa crotte, il n'a pas été rongé avant qu'elle parte.
    expect(dessus).toBe(true);
    p.projectiles = [];
    jouer(p, RIEN, 0.5, reglages);
    appuyer(p, reglages);
    lacherSur(p, 'caca', reglages);
    expect(jouer(p, RIEN, 2, reglages)).toContain('lestEcrase');
  });
});

describe('Jamais coincé', () => {
  /** Des endroits vicieux : plateforme, bord de trou, mur, plafond bas, conduit d'une tuile. */
  const LIEUX = `
#..............................#
#..............................#
#.......====...................#
#..............................#
#....................TTTTT.....#
#...####......#..#...TTTTT.....#
#D..####......#..#.............#
##########EE########..###..#####
##########EE########..###..#####
##########..########..###..#####
################################
`;
  const au = (x: number, y: number, categorie: Categorie): Partie => {
    const p = scene(LIEUX, TAILLES[categorie]);
    Object.assign(p.kaka, { x, y, auSol: false, tempsEnLair: 9 });
    return p;
  };
  it.each(CATEGORIES)('%s, partout dans ces recoins : il tient toujours, et il peut toujours bouger', (categorie) => {
    const reglages = R;
    const c = reglages.categories[categorie];
    const monde = lireNiveau(LIEUX);
    let essais = 0;
    for (let x = 20; x < 31 * TUILE; x += 3) for (let y = 30; y <= 9 * TUILE; y += 8) {
      if (!tientEn(monde, categorie, c, x, y)) continue;
      essais++;
      const p = au(x, y, categorie);
      for (let n = 0; n < 3; n++) {
        p.kaka.taille = TAILLES[categorie];
        appuyer(p), jouer(p, RIEN, 0.15);
        expect(libre(p), `${categorie} ${x},${y}`).toBe(true);
      }
      jouer(p, RIEN, 0.8);
      expect(libre(p)).toBe(true);
      // Sans lest, au même endroit, de quoi peut-il sortir ? Avec, c'est au moins aussi loin.
      const chemin = (q: Partie): number => {
        const depart = q.kaka.x;
        return Math.max(...[-1, 1].map((sens) => {
          const r = copierPartie(q);
          let loin = 0;
          for (let i = 0; i < 70; i++) {
            avancerPartie(r, { gauche: sens < 0, droite: sens > 0, saut: i % 40 < 20 }, reglages);
            loin = Math.max(loin, Math.abs(r.kaka.x - depart));
          }
          return loin;
        }));
      };
      const seul = copierPartie(p);
      seul.lests = [];
      if (x % 9 === 2) expect(chemin(p)).toBeGreaterThan(Math.min(chemin(seul), 30) - 17);
    }
    expect(essais).toBeGreaterThan(300);
  });

  it('dans un tunnel trop bas, il reste dedans, et la même touche la lui rend', () => {
    const p = scene(`
####################
####################
....D...............
####################
`, 60);
    appuyer(p);
    jouer(p, RIEN, 0.3);
    expect(p.kaka.y).toBe(3 * TUILE);
    expect(appuyer(p)).toContain('lestRepris');
  });

  it('reprendre ne fait jamais grossir là où il ne tiendrait pas', () => {
    const p = scene(`
####################
####################
....D...............
####################
`, 75);
    // 60 : Moyen. Avec 10 de plus, il serait Gros dans un tunnel d'une tuile.
    Object.assign(p.kaka, { taille: 60 });
    p.lests = [{ numero: 1, x: p.kaka.x, y: 3 * TUILE, vy: 0, posee: true, flotte: false, mangee: false, reste: undefined }];
    Object.assign(p.kaka, { y: 3 * TUILE });
    jouer(p, RIEN);
    const { x } = p.kaka;
    appuyer(p);
    expect(p.kaka.taille).toBe(66);
    expect(p.kaka.x).toBe(x);
    expect(libre(p)).toBe(true);
  });

  it('une porte qui se ferme sur elle l’écrase', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const antre = monde.zones.find((z) => z.role === 'antre')!;
    const p = commencerZone(monde, reglages, antre.numero, 100);
    p.lests = [{ numero: 1, x: (antre.col - 0.5) * TUILE, y: p.kaka.y, vy: 0, posee: true, flotte: false, mangee: false, reste: undefined }];
    expect(jouer(p, { ...RIEN, droite: true }, 0.5)).toContain('lestEcrase');
  });

  it('personne ne passe par-dessus le décor : un mur qui touche le haut continue', () => {
    const mur: Monde = assembler([{ numero: 0, nom: 'Essai', role: 'course', decor: 'siphon', col: 0, lig: 0, texte: `
.....###...
.....###...
D....###...
###########
` }], { boss: ['raoul'], rate: { chrono: 'epuration', vies: 'gameover' } });
    const p = creerPartie(mur, R, 33);
    p.lancee = true;
    for (let i = 0; i < 60 * 20; i++) {
      p.kaka.taille = 33;
      avancerPartie(p, { gauche: false, droite: true, saut: i % 50 < 30, lest: i % 50 === 20 }, R);
      expect(p.kaka.x).toBeLessThan(5 * TUILE);
    }
  });
});
