// Preuve 4 et 6, la même pour les trois tailles. Trois fichiers l'appellent, pour les lancer en parallèle.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { PAS } from '../src/reglages';
import { contactEau, pertePar } from '../src/regles/eau';
import { avancerPartie, creerPartie, type Evenement } from '../src/regles/partie';
import { jouerTout } from './robot';
import { R } from './outils';

export function prouver(nom: string, taille: number): void {
  describe(`Le robot joue tout le niveau, départ en ${nom} (${taille})`, () => {
    const joue = jouerTout(taille);

    // On rejoue ses appuis dans une partie neuve : aucune triche possible.
    const partie = creerPartie(NIVEAU, R, taille);
    const evenements: Evenement[] = [];
    let eau = 0;
    for (const commandes of joue?.commandes ?? []) {
      evenements.push(...avancerPartie(partie, commandes, R));
      if (partie.etat === 'jeu') eau += pertePar(contactEau(partie.kaka, partie.monde, R), R) * PAS;
    }

    it(`il arrive en ${partie.temps.toFixed(0)} s de jeu, avec ${partie.fin?.secondes} s au chrono`, () => {
      expect(partie.etat).toBe('fin');
      expect(partie.fin!.type).not.toBe('epuration');
      expect(partie.fin!.secondes).toBeGreaterThan(0);
      expect(evenements).not.toContain('retour');
    });
    it(`l'eau lui coûte ${eau.toFixed(1)} points : l'eau obligatoire reste donc sous 20`, () => {
      expect(eau).toBeLessThanOrEqual(20);
    });
    it('il écrase au moins un rat, passe les trois points de passage et prend les trois dents', () => {
      const compter = (e: Evenement): number => evenements.filter((x) => x === e).length;
      expect(compter('rat')).toBeGreaterThanOrEqual(1);
      expect(compter('passage')).toBe(3);
      expect(compter('dent')).toBe(3);
    });
  });
}
