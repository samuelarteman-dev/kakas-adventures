// Niveau 3, preuves 12 et 13 : les trois fins, chacune dans sa condition, et la porte du niveau. Avec les textes et le panneau.
import { describe, expect, it } from 'vitest';
import { Messages } from '../src/affichage/messages';
import { messageEnBas } from '../src/affichage/rendu';
import { NiveauxOuverts, prouveUneVictoire } from '../src/memoire';
import { FESTIVAL } from '../src/niveau/festival';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { NIVEAUX } from '../src/niveau/niveaux';
import { connait } from '../src/dessins/police';
import { appliquer, CURSEURS, CURSEURS_FESTIVAL, CURSEURS_STATION, enClair, texteACopier, valeursOrigine } from '../src/panneau/valeurs';
import { copierReglages, PAS, REGLAGES_FESTIVAL as RF, REGLAGES_ORIGINE } from '../src/reglages';
import { TEMPERAMENTS } from '../src/regles/fesses';
import { avancerPartie, commencerZone, creerPartie, etatDuBoss, inviter, lacherSur, lancerLaChasse, lancerRuee, phaseDeRuee, type Evenement, type Partie } from '../src/regles/partie';
import { TEXTES, TEXTES_FESTIVAL } from '../src/textes';
import { DROITE, RIEN } from './outils';

const jouer = (p: Partie, secondes: number, c = RIEN): Evenement[] => {
  const tout: Evenement[] = [];
  for (let i = 0; i < secondes / PAS && p.etat !== 'fin'; i++) tout.push(...avancerPartie(p, c, RF));
  return tout;
};
const PORTE = FESTIVAL_MONDE.zones.find((z) => z.role === 'arrivee')!.numero;
const RANGEE = 2;
/** Kaka franchit la porte avec cette taille, et marche jusqu'à Kakette. */
const arriver = (taille: number, grains = 0): Partie => {
  const p = commencerZone(FESTIVAL_MONDE, RF, PORTE, taille);
  p.grains = grains;
  jouer(p, 5, DROITE);
  return p;
};

describe('Preuve 12 : Entier ou Grain', () => {
  for (const [taille, type] of [[100, 'entier'], [67, 'entier'], [35, 'entier'], [34, 'entier'], [33, 'grain'], [32, 'grain'], [12, 'grain'], [1, 'grain']] as const) {
    it(`arrivée à ${taille} : « ${TEXTES_FESTIVAL.fins[type].titre} »`, () => {
      const { fin } = arriver(taille);
      expect(fin?.type).toBe(type);
      expect(FESTIVAL.fins[type]!.titre).toBe(TEXTES_FESTIVAL.fins[type].titre);
    });
  }
  it('le score se compte comme aux autres niveaux', () => {
    const [sans, avec] = [arriver(80), arriver(80, 5)];
    expect(avec.fin!.score - sans.fin!.score).toBe(5 * RF.score.grain);
    expect(sans.fin!.score).toBeGreaterThan(5000);
  });
});

describe('Preuve 12 : Pur engrais', () => {
  it('quand le chrono tombe à zéro : seuls les grains comptent', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 90);
    p.lancee = true;
    p.grains = 7;
    p.chrono = 0.5;
    jouer(p, 2);
    expect([p.etat, p.fin?.type, p.fin?.score]).toEqual(['fin', 'engrais', 7 * RF.score.grain]);
  });
  it('quand la dernière vie est perdue, pas avant', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 90);
    p.lancee = true;
    p.grains = 4;
    for (const reste of [2, 1]) {
      p.kaka.taille = 0;
      expect(jouer(p, 3)).toContain('retour');
      expect([p.etat, p.vies]).toEqual(['jeu', reste]);
    }
    p.kaka.taille = 0;
    jouer(p, 3);
    expect([p.etat, p.fin?.type, p.fin?.score, p.vies]).toEqual(['fin', 'engrais', 4 * RF.score.grain, 0]);
  });
  it('le chrono court encore après DJ ZONZON : il ne s’arrête qu’au dernier boss', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 5, 90);
    p.lancee = true;
    p.chrono = 0.5;
    jouer(p, 2);
    expect(p.fin?.type).toBe('engrais');
  });
  it('chrono à zéro pile à l’arrivée : Colombin a coulé, il ne compte plus', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, PORTE, 80);
    p.chrono = 0.05;
    jouer(p, 5, DROITE);
    expect(p.fin?.type).toBe('entier');
  });
  it('la fiche n’a que ces trois fins', () => {
    expect(Object.keys(FESTIVAL.fins).sort()).toEqual(['engrais', 'entier', 'grain']);
  });
});

describe('Preuve 13 : le niveau 3 s’ouvre et reste ouvert', () => {
  const memoire = (contenu: Record<string, string> = {}) => ({ getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) });
  it('fermé tant que le niveau 2 n’est pas gagné, ouvert ensuite, et encore ouvert à la visite suivante', () => {
    const m = memoire();
    const visite = (): NiveauxOuverts => new NiveauxOuverts(NIVEAUX.length, () => m);
    expect(NIVEAUX.map((n) => n.nom)).toEqual(['Les égouts', 'La station', 'Le festival']);
    expect(visite().nombre).toBe(1);
    visite().gagner(0);
    // Le niveau 1 gagné, même deux fois, n'ouvre que le niveau 2.
    visite().gagner(0);
    expect(visite().nombre).toBe(2);
    visite().gagner(1);
    expect(visite().nombre).toBe(3);
    expect(visite().nombre).toBe(3);
  });
  it('un niveau 2 gagné avant l’arrivée du niveau 3 l’ouvre. Un niveau 2 perdu, jamais', () => {
    const { monde, reglages } = NIVEAUX[1]!;
    const grains = monde.objets.filter((o) => o.type === 'grain').length;
    const toutRamasse = grains * reglages.score.grain;
    expect(prouveUneVictoire(toutRamasse, grains, reglages.score.grain)).toBe(false);
    expect(prouveUneVictoire(0, grains, reglages.score.grain)).toBe(false);
    expect(prouveUneVictoire(toutRamasse + 1, grains, reglages.score.grain)).toBe(true);
  });
  it('trois vies et une taille de 100 au départ', () => {
    const p = creerPartie(FESTIVAL_MONDE, RF);
    expect([p.vies, p.kaka.taille, p.chrono]).toEqual([3, 100, 240]);
  });
});

describe('Les textes', () => {
  const tous = (o: object): string[] => Object.values(o).flatMap((v) => (typeof v === 'string' ? [v] : tous(v as object)));
  it('l’alphabet du jeu les connaît tous, et aucun n’a de tiret cadratin ni de guillemets droits', () => {
    for (const texte of [...tous(TEXTES_FESTIVAL), TEXTES.festival]) {
      for (const lettre of texte) expect(connait(lettre) || lettre === ' ' || lettre === '\u202f' || lettre === '\u00a0', `${lettre} dans ${texte}`).toBe(true);
      expect(texte).not.toMatch(/[—"]/);
    }
  });
  it('chaque moment de la partie dit sa phrase', () => {
    const attendus: Partial<Record<Evenement, string>> = {
      aideAvance: 'Kakette est tombée plus loin. Cherche-la.', aideFesses: "Là-haut, quelqu'un s'installe.", aideOmbre: 'Une ombre au sol ? Bouge.',
      aideChasse: 'Il tire la chasse ! En hauteur !', aidePoussee: 'Colombin a trouvé Kakette avant toi.', aideEau: 'Le caca sec fait une bonne marche.',
      aideGlisse: 'Ça glisse !', aideLingette: 'Ça colle ! Saute, saute, saute.', aideRat: 'Mouche mélomane. Vise le casque.', aideNuage: 'Tu planes.',
      ruee: 'Fin du concert ! Ils arrivent tous !', montee: 'La fosse monte. Grimpe !', passage: 'Un rouleau plein ! Miracle.', pluieFaiblit: 'La benne arrive !',
      zonzonArrive: "DJ ZONZON, tête d'affiche\n« J'entends les couleurs. »", zonzonCombat: 'Quand elle pique, saute sur le casque.', zonzonVaincue: 'DJ ZONZON a perdu le rythme.',
      colombinArrive: 'COLOMBIN, roi de la fosse\n« Dégage, crottin. »', colombinCombat: 'Attends-le au bord. Il se penche, tu sautes.', colombinVaincu: 'Colombin a pris un bain. Le dernier.',
    };
    for (const [evenement, texte] of Object.entries(attendus)) {
      const m = new Messages(FESTIVAL.messages);
      m.annoncer(evenement as Evenement);
      expect(m.actuel).toBe(texte);
    }
  });
  it('la phrase du carré VIP se lit en marchant, juste avant la porte', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 6, 100);
    p.lancee = true;
    p.fesses!.suivante = Infinity;
    const porte = FESTIVAL_MONDE.zones.find((z) => z.numero === 6)!.col * 16;
    p.kaka.x = porte - 12 * 16;
    expect(jouer(p, 2, DROITE)).toContain('aidePoussee');
    expect(p.kaka.x).toBeLessThan(porte + 16);
  });
  it('l’affiche dit la nouvelle phrase, et la cabine est prise', () => {
    expect([TEXTES_FESTIVAL.phrase, TEXTES_FESTIVAL.occupe]).toEqual(['Trois jours de musique. Une seule cabine.', 'Occupé']);
  });
  it('« La benne arrive ! » à 30 secondes de la fin', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 90);
    p.lancee = true;
    p.chrono = 30.5;
    expect(jouer(p, 1)).toContain('pluieFaiblit');
  });
  it('les messages passent sous le plancher, pour ne pas cacher les fesses, sauf dans le mur', () => {
    for (const { numero, role } of FESTIVAL_MONDE.zones) expect(messageEnBas(commencerZone(FESTIVAL_MONDE, RF, numero, 100))).toBe(role !== 'montee');
  });
});

describe('La page d’essai', () => {
  it('un bouton par projectile : il tombe sur Kaka, à son aplomb', () => {
    for (const sorte of ['pipi', 'caca', 'pq', 'emballage'] as const) {
      const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 100);
      p.lancee = true;
      p.fesses!.suivante = Infinity;
      lacherSur(p, sorte, RF);
      expect(p.projectiles.map((q) => [q.sorte, q.x])).toEqual([[sorte, p.kaka.x]]);
      const evenements = jouer(p, 3);
      if (sorte === 'pipi') expect(p.kaka.taille).toBeLessThan(100);
      else expect(evenements).toContain({ caca: 'choc', pq: 'lingette', emballage: 'emballage' }[sorte]);
    }
  });
  it('un bouton par tempérament : la bonne paire descend tout de suite', () => {
    for (const nom of TEMPERAMENTS) {
      const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 100);
      p.lancee = true;
      jouer(p, 0.1);
      inviter(p, nom, RF);
      expect(p.fesses!.paires.map((q) => [q.nom, q.phase])).toEqual([[nom, 'descend']]);
    }
  });
  it.each([0, 0.1])('un bouton « Chasse », même avant le premier pas de Kaka : une vague suit, une seule (après %s s)', (attente) => {
    const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 100);
    p.lancee = true;
    jouer(p, attente);
    expect(lancerLaChasse(p)).toEqual(['chasse']);
    expect(lancerLaChasse(p)).toEqual([]);
    jouer(p, RF.chasse.gargouille + 0.1);
    expect(p.fesses!.vague).toBeDefined();
  });
  it('le curseur « part de tirs qui visent Kaka » : de personne à tout le monde', () => {
    for (const [vise, attendu] of [[0, [0, 0]], [55, [55, 60]], [100, [100, 100]]] as const) {
      const r = copierReglages(RF);
      appliquer({ ...valeursOrigine(CURSEURS_FESTIVAL), vise }, r, RF);
      expect(r.fesses.vise).toEqual(attendu);
      for (const i of [0, 1] as const) expect(r.fesses.vise[i] + r.fesses.autour[i]).toBeLessThanOrEqual(100);
    }
  });
  it('un bouton « Ruée » : la foule gronde deux secondes, puis arrive pendant huit', () => {
    const p = commencerZone(FESTIVAL_MONDE, RF, RANGEE, 100);
    p.lancee = true;
    expect(lancerRuee(p)).toBe('ruee');
    const phases = [1, 2, 6, 2].map((s) => (jouer(p, s), phaseDeRuee(p, RF)));
    expect(phases).toEqual(['gronde', 'ruée', 'ruée', 'aucune']);
  });
  it('un curseur pour chaque valeur du niveau, et chacun change le jeu', () => {
    const groupes = new Set(CURSEURS_FESTIVAL.map((c) => c.groupe));
    expect([...groupes]).toEqual(['Les fesses géantes', "La chasse d'eau", 'Vitesse de chute', 'Le mur', 'Nuage vert', 'Vitesse de DJ ZONZON au ras du sol', 'Vitesse de Colombin']);
    expect(new Set(CURSEURS_FESTIVAL.map((c) => c.id)).size).toBe(CURSEURS_FESTIVAL.length);
    for (const c of CURSEURS_FESTIVAL) {
      const [neutre, change] = [copierReglages(RF), copierReglages(RF)];
      appliquer(valeursOrigine(CURSEURS_FESTIVAL), neutre, RF);
      expect(neutre).toEqual(RF);
      appliquer({ ...valeursOrigine(CURSEURS_FESTIVAL), [c.id]: c.max }, change, RF);
      expect(change, c.id).not.toEqual(RF);
      expect(c.origine).toBeGreaterThanOrEqual(c.min);
      expect(c.origine).toBeLessThanOrEqual(c.max);
    }
  });
  it('l’ombre ne se règle jamais plus courte que ce que demande la règle', () => {
    expect(CURSEURS_FESTIVAL.filter(({ id }) => id.startsWith('avertissement')).map((c) => c.min)).toEqual([...RF.fesses.avertissement]);
  });
  it('les curseurs des deux autres niveaux ne touchent à rien de nouveau', () => {
    for (const [curseurs, origine] of [[CURSEURS, REGLAGES_ORIGINE], [CURSEURS_STATION, NIVEAUX[1]!.reglages]] as const) {
      const r = copierReglages(origine);
      appliquer(valeursOrigine(curseurs), r, origine);
      expect(r).toEqual(origine);
    }
  });
  it('« Copier mes réglages » écrit les nombres à la française', () => {
    expect([enClair(1.6), enClair(0.95), enClair(0.1 + 0.2), enClair(240)]).toEqual(['1,6', '0,95', '0,3', '240']);
    const texte = texteACopier({ ...valeursOrigine(CURSEURS_FESTIVAL), 'entre-min-0': 2.4 }, copierReglages(RF), CURSEURS_FESTIVAL, 'niveau 3, Le festival');
    expect(texte).toContain('Entre deux actions, au plus court, rythme normal : 2,4 s (changé, avant : 0,7)');
    expect(texte.match(/changé/g)).toHaveLength(1);
  });
});

it('on arrive dans chaque antre avec son boss, et la musique suit', () => {
  for (const [i, zone] of FESTIVAL_MONDE.zones.filter((z) => z.role === 'antre').entries()) {
    const p = commencerZone(FESTIVAL_MONDE, RF, zone.numero, 100);
    jouer(p, 1.5, DROITE);
    expect([p.rang, etatDuBoss(p)]).toEqual([i, 'combat']);
    expect(FESTIVAL.boss[p.rang]!.nom).toBe([TEXTES_FESTIVAL.zonzonArrive, TEXTES_FESTIVAL.colombinArrive][i]);
  }
});
