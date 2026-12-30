// Niveau 2, preuves 12 et 13 : les trois fins, chacune dans sa condition, et la porte du niveau.
import { describe, expect, it } from 'vitest';
import { Messages } from '../src/affichage/messages';
import { messageEnBas } from '../src/affichage/rendu';
import { NiveauxOuverts } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';
import { STATION } from '../src/niveau/station';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { appliquer, CURSEURS_STATION, resultat, texteACopier, valeursOrigine } from '../src/panneau/valeurs';
import { copierReglages, PAS, REGLAGES_ORIGINE, REGLAGES_STATION as RS } from '../src/reglages';
import { mesurerSaut } from '../src/regles/saut';
import { avancerPartie, commencerZone, creerPartie, type Evenement, type Partie } from '../src/regles/partie';
import { TEXTES_STATION } from '../src/textes';
import { DROITE, RIEN } from './outils';

const jouer = (p: Partie, secondes: number, c = RIEN): Evenement[] => {
  const tout: Evenement[] = [];
  for (let i = 0; i < secondes / PAS && p.etat !== 'fin'; i++) tout.push(...avancerPartie(p, c, RS));
  return tout;
};
/** Kaka entre dans le cargo avec cette taille, et marche jusqu'à Kakette. */
const arriver = (taille: number, grains = 0): Partie => {
  const p = commencerZone(STATION_MONDE, RS, 6, taille);
  p.grains = grains;
  jouer(p, 5, DROITE);
  return p;
};

describe('Entier ou Grain', () => {
  for (const [taille, type] of [[100, 'entier'], [67, 'entier'], [34, 'entier'], [33, 'grain'], [12, 'grain'], [1, 'grain']] as const) {
    it(`arrivée à ${taille} : « ${TEXTES_STATION.fins[type].titre} »`, () => {
      const { fin } = arriver(taille);
      expect(fin?.type).toBe(type);
      expect(STATION.fins[type]!.titre).toBe(TEXTES_STATION.fins[type].titre);
    });
  }
  it('le score se compte comme au niveau 1', () => {
    const [sans, avec] = [arriver(80), arriver(80, 5)];
    expect(avec.fin!.score - sans.fin!.score).toBe(5 * RS.score.grain);
    expect(sans.fin!.score).toBeGreaterThan(5000);
  });
});

describe('Étoile filante', () => {
  it('quand le chrono tombe à zéro : seuls les grains comptent', () => {
    const p = commencerZone(STATION_MONDE, RS, 3, 90);
    p.lancee = true;
    p.grains = 7;
    p.chrono = 0.5;
    jouer(p, 2);
    expect([p.etat, p.fin?.type, p.fin?.score]).toEqual(['fin', 'etoile', 7 * RS.score.grain]);
  });
  it('quand la dernière vie est perdue, pas avant', () => {
    const p = commencerZone(STATION_MONDE, RS, 3, 90);
    p.lancee = true;
    p.grains = 4;
    for (const reste of [2, 1]) {
      p.kaka.taille = 0;
      expect(jouer(p, 3)).toContain('retour');
      expect([p.etat, p.vies]).toEqual(['jeu', reste]);
    }
    p.kaka.taille = 0;
    jouer(p, 3);
    expect([p.etat, p.fin?.type, p.fin?.score, p.vies]).toEqual(['fin', 'etoile', 4 * RS.score.grain, 0]);
  });
  it('« Le cargo va partir ! » à 30 secondes de la fin', () => {
    const p = commencerZone(STATION_MONDE, RS, 3, 90);
    p.lancee = true;
    p.chrono = 30.5;
    const m = new Messages(STATION.messages);
    for (const e of jouer(p, 1)) m.annoncer(e);
    m.avancer(99, RS);
    expect(STATION.messages.pluieFaiblit).toBe('Le cargo va partir !');
    expect(p.chrono).toBeLessThan(30);
  });
  it('chrono à zéro pile à l’arrivée : le combat gagné, il ne compte plus', () => {
    const p = commencerZone(STATION_MONDE, RS, 6, 80);
    p.chrono = 0.05;
    jouer(p, 5, DROITE);
    expect(p.fin?.type).toBe('entier');
  });
});

describe('Le niveau 2 s’ouvre et reste ouvert', () => {
  const memoire = (): { getItem(c: string): string | null; setItem(c: string, v: string): void } => {
    const contenu: Record<string, string> = {};
    return { getItem: (c) => contenu[c] ?? null, setItem: (c, v) => void (contenu[c] = v) };
  };
  it('fermé tant que le niveau 1 n’est pas gagné, ouvert ensuite, et encore ouvert à la visite suivante', () => {
    const m = memoire();
    expect(NIVEAUX.map((n) => n.nom).slice(0, 2)).toEqual(['Les égouts', 'La station']);
    expect(new NiveauxOuverts(NIVEAUX.length, () => m).nombre).toBe(1);
    // Jouer sans gagner ne change rien.
    expect(new NiveauxOuverts(NIVEAUX.length, () => m).nombre).toBe(1);
    new NiveauxOuverts(NIVEAUX.length, () => m).gagner(0);
    expect(new NiveauxOuverts(NIVEAUX.length, () => m).nombre).toBe(2);
    expect(new NiveauxOuverts(NIVEAUX.length, () => m).nombre).toBe(2);
  });
  it('trois vies et une taille de 100 au départ', () => {
    const p = creerPartie(STATION_MONDE, RS);
    expect([p.vies, p.kaka.taille, p.chrono]).toEqual([3, 100, 240]);
  });
});

describe('Les messages de la salle d’ODILE', () => {
  it('passent sous le plancher, pour ne pas cacher ses voyants, et restent en haut partout ailleurs', () => {
    for (const zone of [1, 2, 3, 4]) expect(messageEnBas(commencerZone(STATION_MONDE, RS, zone, 100))).toBe(false);
    for (const zone of [5, 6]) expect(messageEnBas(commencerZone(STATION_MONDE, RS, zone, 100))).toBe(true);
    for (const zone of [1, 2, 3, 4, 5, 6]) expect(messageEnBas(commencerZone(NIVEAUX[0]!.monde, REGLAGES_ORIGINE, zone, 100))).toBe(false);
  });
});

describe('Le panneau de la station', () => {
  it('sans rien toucher, il laisse les valeurs d’origine', () => {
    const reglages = copierReglages(RS);
    appliquer(valeursOrigine(CURSEURS_STATION), reglages, RS);
    expect(reglages).toEqual(RS);
  });
  it('a un curseur pour chaque valeur demandée, et chacun agit', () => {
    const valeurs = {
      ...valeursOrigine(CURSEURS_STATION), 'gravite-montee': 500, 'gravite-descente': 600, 'hauteur-petit': 80, 'poussee-force': 120, 'poussee-cout': 3, 'odile-0': 60, 'odile-2': 200,
    };
    const reglages = copierReglages(RS);
    appliquer(valeurs, reglages, RS);
    expect([reglages.graviteMontee, reglages.graviteDescente]).toEqual([500, 600]);
    expect(Math.abs(mesurerSaut('petit', reglages).hauteur - 80)).toBeLessThan(1);
    expect(Math.abs(mesurerSaut('gros', reglages).hauteur - 66)).toBeLessThan(1);
    expect([reglages.conduit.poussee, reglages.conduit.cout, reglages.odile.vitesse]).toEqual([120, 3, [60, 95, 200]]);
    expect([RS.conduit.poussee, RS.odile.vitesse]).toEqual([90, [80, 95, 110]]);
    const texte = texteACopier(valeurs, reglages, CURSEURS_STATION, 'niveau 2, La station');
    expect(texte.match(/changé/g)).toHaveLength(7);
    expect(texte).toContain(resultat('petit', reglages));
  });
});
