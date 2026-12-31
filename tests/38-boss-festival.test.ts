// Niveau 3, preuves 9 et 10 : DJ ZONZON et Colombin, du premier au troisième coup.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { CATEGORIES, PAS, TUILE } from '../src/reglages';
import { debutDeMesure } from '../src/regles/battement';
import { corpsDeColombin, tetePenchee, type Fosse, type PhaseColombin } from '../src/regles/colombin';
import { boiteKaka } from '../src/regles/ennemis';
import { tuileEn, TUILES } from '../src/regles/monde';
import { avancerPartie, combatGagne, commencerZone, copierPartie, creerPartie, etatDuBoss, nuagesEn, type Evenement, type Partie } from '../src/regles/partie';
import { casque, type PhaseZonzon } from '../src/regles/zonzon';
import { DROITE, RIEN, TAILLES } from './outils';
import { chercher } from './robot';
import { combattre, retombee, RF, tactiqueColombin, tactiqueZonzon, zoneF } from './robot-festival';

const entrer = (zone: 4 | 6, taille = 100, graine = 1): Partie => {
  const p = commencerZone(FESTIVAL_MONDE, RF, zone, taille, graine);
  p.lancee = true;
  return p;
};
const pas = (p: Partie, n = 1, c = RIEN): Evenement[] => Array.from({ length: n }, () => avancerPartie(p, c, RF)).flat();
/** Attend que le boss en soit là. Kaka est tenu à l'écart, hors d'atteinte. */
function jusqua(p: Partie, phase: PhaseZonzon | PhaseColombin, tenir: (p: Partie) => void = () => {}): Evenement[] {
  const tout: Evenement[] = [];
  const boss = (): string => (p.rang === 0 ? p.zonzon!.phase : p.colombin!.phase);
  for (let i = 0; boss() !== phase; i++) {
    if (i > 60 * 40) throw new Error(`Jamais « ${phase} », encore « ${boss()} »`);
    tenir(p);
    tout.push(...pas(p));
  }
  return tout;
}
const duree = (p: Partie, phase: string, tenir: (p: Partie) => void = () => {}): number => {
  let t = 0;
  while ((p.rang === 0 ? p.zonzon!.phase : p.colombin!.phase) === phase) (tenir(p), pas(p), (t += PAS));
  return t;
};
const tomberSur = (p: Partie, x: number, y: number): Evenement[] => {
  Object.assign(p.kaka, { x, y: y - 3, vx: 0, vy: 150, auSol: false });
  return pas(p, 3);
};

describe('DJ ZONZON', () => {
  /** Kaka se tient à l'abri sur une enceinte, ou collé au plafond quand elle n'est plus là. */
  const abri = (p: Partie): void => void Object.assign(p.kaka, { x: p.salle!.gauche + 40, y: p.salle!.plafond + 24, vy: 0, taille: 100, invincible: 9 });
  const passer = (p: Partie): Evenement[] => tomberSur(p, p.zonzon!.x, p.salle!.sol - p.zonzon!.dos);

  it('la salle : 384 px de large, sol plat, deux enceintes de 3 tuiles à 32 px du sol et à 64 px des murs', () => {
    const { salle } = entrer(4);
    expect(salle!.droite - salle!.gauche).toBe(384);
    const rangee = Array.from({ length: 24 }, (_, c) => tuileEn(FESTIVAL_MONDE, zoneF(4).col + c, salle!.sol / TUILE - 2));
    expect(rangee.flatMap((t, c) => (t === TUILES.PLATEFORME ? [c] : []))).toEqual([4, 5, 6, 17, 18, 19]);
    for (let c = 0; c < 24; c++) expect(tuileEn(FESTIVAL_MONDE, zoneF(4).col + c, salle!.sol / TUILE)).toBe(TUILES.MUR);
  });
  it('elle se présente, mixe, prévient, pique, traverse, freine et remonte, aux temps demandés pour les trois coups', () => {
    for (const [coup, diodes] of [[0, 3], [1, 2], [2, 1]] as const) {
      const p = entrer(4);
      expect(jusqua(p, 'mixe', abri)).toEqual(expect.arrayContaining(['zonzonArrive', 'zonzonCombat']));
      jusqua(p, 'remonte', abri);
      p.zonzon!.diodes = diodes;
      jusqua(p, 'mixe', abri);
      expect(duree(p, 'mixe', abri)).toBeCloseTo(RF.zonzon.mixe[coup], 1);
      expect(duree(p, 'previent', abri)).toBeCloseTo(RF.zonzon.previent[coup], 1);
      expect(duree(p, 'pique', abri)).toBeCloseTo(0.35, 1);
      const [x, t] = [p.zonzon!.x, p.temps];
      pas(p, 30);
      expect(Math.abs(p.zonzon!.x - x) / (p.temps - t)).toBeCloseTo(RF.zonzon.vitesse[coup], 0);
      expect(p.salle!.sol - casque(p.zonzon!, p.salle!, RF)!.haut).toBe(28);
      jusqua(p, 'freine', abri);
      expect(duree(p, 'freine', abri)).toBeCloseTo(0.6, 1);
      expect(p.zonzon!.phase).toBe('remonte');
    }
    expect([RF.zonzon.mixe, RF.zonzon.previent, RF.zonzon.vitesse]).toEqual([[3, 2.6, 2.2], [0.9, 0.8, 0.7], [130, 150, 170]]);
  });
  it('à chaque début de mesure, elle lance un PQ ou un emballage, et rien d’autre', () => {
    const vus = new Set<string>();
    for (let graine = 0; graine < 12; graine++) {
      const p = entrer(4, 100, graine);
      jusqua(p, 'mixe', abri);
      while (p.zonzon!.phase === 'mixe') {
        const avant = p.projectiles;
        abri(p);
        pas(p);
        const lances = p.projectiles.filter((q) => !avant.includes(q));
        expect(lances.length).toBe(debutDeMesure(p.temps, RF) && p.zonzon!.phase !== 'mixe' ? lances.length : debutDeMesure(p.temps, RF) ? 1 : 0);
        for (const l of lances) vus.add(l.sorte);
      }
    }
    expect([...vus].sort()).toEqual(['emballage', 'pq']);
  });
  it('trois coups exactement ; au deuxième une enceinte disparaît, au troisième un nuage flotte au milieu', () => {
    const p = entrer(4);
    const enceintes = (): number => p.monde.tuiles[p.salle!.sol / TUILE - 2]!.slice(zoneF(4).col, zoneF(4).col + 24).filter((t) => t === TUILES.PLATEFORME).length;
    const nuage = (): number => nuagesEn(p, RF).filter((n) => n.x > p.salle!.gauche && n.x < p.salle!.droite).length;
    const vus: Evenement[] = [];
    for (const [diodes, plateformes, nuages] of [[2, 3, 0], [1, 3, 1]] as const) {
      vus.push(...jusqua(p, 'rase', abri));
      vus.push(...passer(p));
      expect([p.zonzon!.diodes, p.zonzon!.phase, enceintes(), nuage()]).toEqual([diodes, 'touchee', plateformes, nuages]);
      expect(p.kaka.vy).toBeLessThan(0);
      expect(duree(p, 'touchee', abri)).toBeCloseTo(1.5, 1);
      expect(combatGagne(p)).toBe(false);
    }
    vus.push(...jusqua(p, 'rase', abri), ...passer(p));
    expect([p.zonzon!.diodes, p.zonzon!.phase, etatDuBoss(p)]).toEqual([0, 'pleure', 'à terre']);
    vus.push(...jusqua(p, 'partie'));
    expect(vus.filter((e) => e === 'diode')).toHaveLength(3);
    expect(vus.filter((e) => e === 'zonzonVaincue')).toHaveLength(1);
    expect(tuileEn(p.monde, zoneF(5).col, 9)).toBe(TUILES.VIDE);
    // Le chrono, lui, tourne encore : il reste Colombin.
    const avant = p.chrono;
    pas(p, 30);
    expect(p.chrono).toBeLessThan(avant);
  });
  it('seulement pendant le piqué ou le freinage : lui tomber dessus à un autre moment ne compte pas', () => {
    for (const phase of ['entree', 'mixe', 'previent', 'touchee', 'remonte'] as const) {
      const p = entrer(4);
      if (phase === 'touchee') (jusqua(p, 'rase', abri), passer(p));
      else jusqua(p, phase, abri);
      const { diodes } = p.zonzon!;
      expect(casque(p.zonzon!, p.salle!, RF)).toBeUndefined();
      p.kaka.invincible = 0;
      expect(tomberSur(p, p.zonzon!.x, p.salle!.sol - p.zonzon!.dos).filter((e) => e === 'diode' || e === 'choc')).toEqual([]);
      expect(p.zonzon!.diodes).toBe(diodes);
    }
    for (const phase of ['pique', 'rase', 'freine'] as const) {
      const p = entrer(4);
      jusqua(p, phase, abri);
      expect(passer(p)).toContain('diode');
    }
  });
  it('de face, elle coûte 15 points ; sur une enceinte, elle passe dessous sans toucher Kaka', () => {
    const p = entrer(4);
    jusqua(p, 'rase', abri);
    Object.assign(p.kaka, { x: (p.salle!.gauche + p.salle!.droite) / 2, y: p.salle!.sol, vy: 0, invincible: 0, taille: 100 });
    expect(jusqua(p, 'freine')).toContain('choc');
    expect(p.kaka.taille).toBe(85);
    for (const taille of Object.values(TAILLES)) for (const x of [88, 296]) {
      const q = entrer(4, taille);
      const poser = (): void => void Object.assign(q.kaka, { x: q.salle!.gauche + x, y: q.salle!.sol - 32, vy: 0 });
      jusqua(q, 'previent', poser);
      q.projectiles = [];
      expect(jusqua(q, 'remonte')).not.toContain('choc');
    }
  });
  it('la marge pour appuyer, en sautant sur place, est de 0,43 à 0,58 seconde selon la taille et la vitesse', () => {
    const marges: number[] = [];
    for (const categorie of CATEGORIES) for (const diodes of [3, 2, 1] as const) {
      const p = entrer(4, TAILLES[categorie]);
      const poser = (): void => void Object.assign(p.kaka, { x: (p.salle!.gauche + p.salle!.droite) / 2, y: p.salle!.sol, vx: 0, vy: 0, auSol: true });
      jusqua(p, 'entree', poser);
      p.zonzon!.diodes = diodes;
      // Sans le nuage : on mesure le saut nu, comme demandé.
      jusqua(p, 'pique', poser);
      p.projectiles = [];
      if (diodes === 1) p.kaka.x -= 48;
      p.planer = 0;
      let bons = 0;
      for (let attente = 0; attente < 200; attente++) {
        const q = copierPartie(p);
        const vus = [...pas(q, attente), ...pas(q, 60, { ...RIEN, saut: true })];
        if (vus.includes('diode') && !vus.includes('choc')) bons++;
      }
      marges.push(bons * PAS);
    }
    expect(Math.min(...marges)).toBeGreaterThanOrEqual(0.4);
    expect(Math.max(...marges)).toBeLessThanOrEqual(0.6);
  });
  it('au troisième coup, avec le nuage au milieu, il reste au moins 0,35 seconde de marge partout dans la salle', () => {
    for (const categorie of CATEGORIES) for (const ecart of [-96, -48, -24, 0, 24, 48, 96]) {
      const p = entrer(4, TAILLES[categorie]);
      const poser = (): void => void Object.assign(p.kaka, { x: (p.salle!.gauche + p.salle!.droite) / 2, y: p.salle!.sol, vx: 0, vy: 0, auSol: true });
      jusqua(p, 'entree', poser);
      p.zonzon!.diodes = 1;
      jusqua(p, 'pique', poser);
      p.projectiles = [];
      p.planer = 0;
      p.kaka.x += ecart;
      // Un saut appuyé longtemps, ou un petit saut : le joueur choisit. Un saut plané dure plus de 2 secondes.
      const marges = [150, 8].map((appui) => {
        let bons = 0;
        for (let attente = 0; attente < 110; attente++) {
          const q = copierPartie(p);
          const vus = [...pas(q, attente), ...pas(q, appui, { ...RIEN, saut: true }), ...pas(q, 150 - appui)];
          if (vus.includes('diode') && !vus.includes('choc')) bons++;
        }
        return bons * PAS;
      });
      expect(Math.max(...marges), `${categorie}, ${ecart} px`).toBeGreaterThanOrEqual(0.35);
    }
  });
  it('mourir pendant le combat ne rend ni les diodes, ni l’enceinte en panne', () => {
    const p = entrer(4);
    jusqua(p, 'rase', abri);
    passer(p);
    p.kaka.taille = 0;
    const vus = pas(p, 80);
    expect(vus).toContain('retour');
    expect([p.zonzon!.diodes, p.zonzon!.phase]).toEqual([2, 'entree']);
    expect(p.monde.tuiles[p.salle!.sol / TUILE - 2]!.slice(zoneF(4).col, zoneF(4).col + 24).filter((t) => t === TUILES.PLATEFORME)).toHaveLength(3);
  });
  it('le robot gagne aux trois tailles, avec dix graines, sans perdre une vie', () => {
    for (const taille of Object.values(TAILLES)) for (let graine = 0; graine < 10; graine++) {
      const p = entrer(4, taille, graine);
      expect(combattre(p, tactiqueZonzon, (q) => q.rang === 1), `${taille}, graine ${graine}`).toBe(true);
      expect([p.vies, p.zonzon!.diodes]).toEqual([3, 0]);
    }
  });
});

describe('Colombin', () => {
  const fosse = (p: Partie): Fosse => p.salle as Fosse;
  const [gauche, droite] = [-1, 1] as const;
  /** Kaka attend sur cette rive, au bord de la mare. */
  const attendre = (cote: -1 | 1) => (p: Partie): void => {
    const { mare, sol } = fosse(p);
    Object.assign(p.kaka, { x: cote < 0 ? mare.gauche - 14 : mare.droite + 14, y: sol, vx: 0, vy: 0, taille: 100, invincible: 9 });
  };
  const bain = (p: Partie, cote: -1 | 1): Evenement[] => {
    const vus = jusqua(p, 'penche', attendre(cote));
    const tete = tetePenchee(p.colombin!, fosse(p), RF)!;
    return [...vus, ...tomberSur(p, (tete.gauche + tete.droite) / 2, tete.haut)];
  };

  it('la salle : 384 px, une mare de 176 à 224 px, une tuile de profondeur, et personne au-dessus tant qu’il ne siffle pas', () => {
    const p = entrer(6);
    const s = fosse(p);
    expect([s.droite - s.gauche, s.mare.gauche - s.gauche, s.mare.droite - s.gauche]).toEqual([384, 176, 224]);
    expect([0, 1].map((l) => tuileEn(FESTIVAL_MONDE, s.mare.gauche / TUILE + 1, s.sol / TUILE + l))).toEqual([TUILES.EAU, TUILES.MUR]);
    for (let i = 0; i < 60 * 12; i++) {
      attendre(gauche)(p);
      pas(p);
      expect(p.fesses!.paires).toEqual([]);
    }
  });
  it('il marche vers Kaka, s’arrête au bord, hésite et se penche de 40 px, aux temps et aux tailles demandés', () => {
    for (const bains of [0, 1, 2] as const) {
      const p = entrer(6);
      p.colombin!.bains = bains;
      jusqua(p, 'marche', attendre(gauche));
      const [x, t] = [p.colombin!.x, p.temps];
      for (let i = 0; i < 20; i++) (attendre(gauche)(p), pas(p));
      if (p.colombin!.phase === 'marche') expect(Math.abs(p.colombin!.x - x) / (p.temps - t)).toBeCloseTo(RF.colombin.vitesse[bains], 0);
      const debout = corpsDeColombin(p.colombin!, fosse(p), RF)!;
      expect([debout.droite - debout.gauche, debout.bas - debout.haut]).toEqual([[64, 64], [52, 50], [40, 36]][bains]);
      jusqua(p, 'hesite', attendre(gauche));
      expect(duree(p, 'hesite', attendre(gauche))).toBeCloseTo(RF.colombin.hesite[bains], 1);
      const tete = tetePenchee(p.colombin!, fosse(p), RF)!;
      expect([tete.droite - tete.gauche, tete.droite, fosse(p).sol - tete.haut]).toEqual([40, fosse(p).mare.droite, RF.colombin.tete[bains]]);
      expect(duree(p, 'penche', attendre(gauche))).toBeCloseTo(RF.colombin.penche[bains], 1);
      expect(p.colombin!.phase).toBe('redresse');
    }
  });
  it('trois bains exactement : il rétrécit, ressort du côté de Kaka, et Kakette finit le travail', () => {
    const p = entrer(6);
    const vus: Evenement[] = [];
    let cote: -1 | 1 = gauche;
    for (const n of [1, 2]) {
      vus.push(...bain(p, cote));
      expect([p.colombin!.bains, p.colombin!.phase]).toEqual([n, 'bain']);
      expect(p.kaka.vy).toBeLessThan(0);
      const autre = cote;
      expect(duree(p, 'bain', attendre(autre))).toBeCloseTo(1.6, 1);
      expect(corpsDeColombin(p.colombin!, fosse(p), RF)).toBeUndefined();
      expect(duree(p, 'ressort', attendre(autre))).toBeCloseTo(1, 1);
      expect(Math.sign(p.colombin!.x - fosse(p).mare.gauche - 24)).toBe(autre);
      cote = cote === gauche ? droite : gauche;
    }
    vus.push(...bain(p, cote));
    expect([p.colombin!.bains, p.colombin!.phase, combatGagne(p)]).toEqual([3, 'accroche', true]);
    vus.push(...jusqua(p, 'coule'));
    expect(vus.filter((e) => e === 'bain')).toHaveLength(3);
    expect(vus.filter((e) => e === 'colombinVaincu')).toHaveLength(1);
    expect(tuileEn(p.monde, zoneF(7).col, 9)).toBe(TUILES.VIDE);
  });
  it('sur la même rive, il lève les bras puis s’abat : 25 points, et sa tête descend à 28 px', () => {
    const p = entrer(6);
    const pres = (q: Partie): void => void Object.assign(q.kaka, { x: q.salle!.droite - 40, y: q.salle!.sol, vy: 0 });
    p.colombin!.x = p.salle!.droite - 130;
    jusqua(p, 'marche', (q) => (pres(q), (q.colombin!.x = q.salle!.droite - 130)));
    jusqua(p, 'leve', pres);
    expect(p.kaka.taille).toBe(100);
    expect(duree(p, 'leve', pres)).toBeGreaterThanOrEqual(0.4);
    expect(p.salle!.sol - corpsDeColombin(p.colombin!, fosse(p), RF)!.haut).toBe(28);
    expect(duree(p, 'abat')).toBeCloseTo(0.6, 1);
    expect(p.kaka.taille).toBe(75);
  });
  it('lui sauter dessus loin de la mare ne le blesse pas : Kaka rebondit, c’est tout', () => {
    for (const phase of ['marche', 'leve', 'abat', 'redresse'] as const) {
      const p = entrer(6);
      const pres = (q: Partie): void => void Object.assign(q.kaka, { x: q.salle!.droite - 14, y: q.salle!.sol, vy: 0, invincible: 9 });
      jusqua(p, 'marche', (q) => (pres(q), (q.colombin!.x = q.salle!.droite - 120)));
      jusqua(p, phase, pres);
      p.kaka.invincible = 0;
      const corps = corpsDeColombin(p.colombin!, fosse(p), RF)!;
      const vus = tomberSur(p, (corps.gauche + corps.droite) / 2, corps.haut);
      expect(vus).toContain('colombinRebond');
      expect(vus).not.toContain('choc');
      expect([p.colombin!.bains, p.kaka.vy < 0]).toEqual([0, true]);
    }
  });
  it('Kaka s’échappe toujours d’un coin, sans un choc, aux trois tailles et avant chaque bain', { timeout: 30000 }, () => {
    for (const taille of Object.values(TAILLES)) for (const bains of [0, 1, 2]) {
      const p = entrer(6, taille);
      const coin = (q: Partie): void => void Object.assign(q.kaka, { x: q.salle!.droite - 12, y: q.salle!.sol, vx: 0, vy: 0, auSol: true });
      p.colombin!.bains = bains;
      jusqua(p, 'leve', (q) => (coin(q), q.colombin!.phase === 'entree' && (q.colombin!.x = q.salle!.droite - 110)));
      const trajet = chercher(p, (q) => q.kaka.x < fosse(q).mare.gauche && q.kaka.auSol, { reglages: RF, progres: (q) => -q.kaka.x, dureeMax: 12, refuser: (_, e) => e.includes('choc') });
      expect(trajet, `${taille}, ${bains} bains`).toBeDefined();
    }
  });
  it('il siffle : jamais au début, une fois sur deux ensuite, à chaque fois à la fin, avec 0,8 s d’avertissement au moins', () => {
    for (const [bains, attendu] of [[0, [false, false, false, false]], [1, [false, true, false, true]], [2, [true, true, true, true]]] as const) {
      const p = entrer(6);
      p.colombin!.bains = bains;
      const siffle: boolean[] = [];
      let averti = Infinity;
      let ouvertes = 0;
      for (let i = 0; i < 60 * 40 && siffle.length < 4; i++) {
        const libre = p.fesses!.paires.length === 0;
        const avant = p.colombin!.phase;
        attendre(gauche)(p);
        // Quelqu'un est encore assis là-haut, ou n'a pas fini : il ne hésite pas tant que ça dure.
        if (!libre && avant === 'marche') p.colombin!.x = p.salle!.droite - 40;
        const deja = p.projectiles;
        const vus = pas(p);
        if (avant === 'marche' && p.colombin!.phase === 'hesite') siffle.push(vus.includes('colombinSiffle'));
        for (const q of p.projectiles) if (!deja.includes(q) && q.depart > p.temps) {
          averti = Math.min(averti, q.depart - q.annonce!);
          // Elle se pose pile au-dessus de lui.
          expect(Math.abs(q.x - p.kaka.x)).toBeLessThan(20);
        }
        ouvertes = Math.max(ouvertes, p.fesses!.paires.length);
        for (const q of p.fesses!.paires) expect(q.nom).toBe('siffleuse');
      }
      expect(ouvertes).toBe(bains > 0 ? 1 : 0);
      expect(siffle).toEqual(attendu);
      if (bains > 0) expect(averti).toBeGreaterThanOrEqual(0.8 - 1e-6);
    }
  });
  it('avec les projectiles sifflés, le combat se gagne toujours sans un choc : trois tailles, trois départs, vingt graines', { timeout: 30000 }, () => {
    const durees: number[] = [];
    for (const taille of Object.values(TAILLES)) for (const x of [40, 100, 150]) for (let graine = 0; graine < 20; graine++) {
      const p = entrer(6, taille, graine);
      p.kaka.x = p.salle!.gauche + x;
      const debut = p.temps;
      const vus: Evenement[] = [];
      while (p.colombin!.bains < 3 && p.temps < 60) vus.push(...avancerPartie(p, tactiqueColombin(p), RF));
      expect(p.colombin!.bains, `${taille}, départ ${x}, graine ${graine}`).toBe(3);
      expect(vus.filter((e) => e === 'choc' || e === 'mortChoc'), `${taille}, départ ${x}, graine ${graine}`).toEqual([]);
      durees.push(p.temps - debut - RF.colombin.entree);
    }
    expect(Math.max(...durees)).toBeLessThan(20);
  });
  it('mourir pendant le combat ne rend pas les bains', () => {
    const p = entrer(6);
    bain(p, gauche);
    p.kaka.taille = 0;
    expect(pas(p, 80)).toContain('retour');
    expect([p.colombin!.bains, p.colombin!.phase]).toEqual([1, 'entree']);
    // DJ ZONZON, elle, est toujours partie.
    expect([p.rang, p.zonzon!.phase]).toEqual([1, 'partie']);
  });
});

it('les deux combats se suivent : la porte se ferme derrière Kaka, la sortie s’ouvre devant', () => {
  const p = creerPartie(FESTIVAL_MONDE, RF, 100, 1);
  expect([p.rang, etatDuBoss(p), FESTIVAL_MONDE.regles.boss]).toEqual([0, 'absent', ['zonzon', 'colombin']]);
  const q = entrer(4);
  pas(q, 2, DROITE);
  expect(tuileEn(q.monde, zoneF(4).col - 1, 9)).toBe(TUILES.MUR);
  expect(tuileEn(q.monde, zoneF(5).col, 9)).toBe(TUILES.SORTIE);
  expect(boiteKaka(q.kaka, RF).gauche).toBeGreaterThan(zoneF(4).col * TUILE);
  expect(retombee(100, 28)).toBeCloseTo(0.45, 1);
});
