// Preuve 4 et 6, la même pour les trois tailles. Trois fichiers l'appellent, pour les lancer en parallèle.
import { describe, expect, it } from 'vitest';
import { NIVEAU } from '../src/niveau/niveau';
import { Camera } from '../src/affichage/camera';
import { PAS, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';
import { contactEau, pertePar } from '../src/regles/eau';
import { boiteKaka } from '../src/regles/ennemis';
import { avancerPartie, creerPartie, type Evenement } from '../src/regles/partie';
import { jouerTout } from './robot';
import { R } from './outils';

export function prouver(nom: string, taille: number, duree?: readonly [number, number]): void {
  describe(`Le robot joue tout le niveau, départ en ${nom} (${taille})`, () => {
    const joue = jouerTout(taille);

    // On rejoue ses appuis dans une partie neuve : aucune triche possible.
    const partie = creerPartie(NIVEAU, R, taille);
    const evenements: Evenement[] = [];
    let eau = 0;
    const camera = new Camera();
    let horsChamp = 0;
    let secousse = 0;
    let vue = camera.avancer(partie, 0);
    for (const commandes of joue?.commandes ?? []) {
      evenements.push(...avancerPartie(partie, commandes, R));
      const avant = vue;
      vue = camera.avancer(partie, PAS);
      secousse = Math.max(secousse, Math.abs(vue.x - avant.x), Math.abs(vue.y - avant.y));
      const k = boiteKaka(partie.kaka, R);
      const dedans =
        k.gauche >= vue.x && k.droite <= vue.x + VUE_LARGEUR && k.haut >= vue.y && k.bas <= vue.y + VUE_HAUTEUR;
      if (!dedans) horsChamp += PAS;
      if (partie.etat === 'jeu') eau += pertePar(contactEau(partie.kaka, partie.monde, R), R) * PAS;
    }

    it(`il arrive en ${partie.temps.toFixed(0)} s de jeu, avec ${partie.fin?.secondes} s au chrono`, () => {
      expect(partie.etat).toBe('fin');
      expect(partie.fin!.type).not.toBe('epuration');
      expect(partie.fin!.secondes).toBeGreaterThan(0);
      expect(evenements).not.toContain('retour');
    });
    if (duree) {
      it(`il finit en ${duree[0]} à ${duree[1]} secondes`, () => {
        for (const t of [partie.temps, R.chrono.duree - partie.chrono]) {
          expect(t).toBeGreaterThanOrEqual(duree[0]);
          expect(t).toBeLessThanOrEqual(duree[1]);
        }
      });
    }
    it(`l'eau lui coûte ${eau.toFixed(1)} points : l'eau obligatoire reste donc sous 20`, () => {
      expect(eau).toBeLessThanOrEqual(20);
    });
    it(`la caméra ne perd pas Kaka (${horsChamp.toFixed(2)} s hors champ) et ne saute jamais d'un coup`, () => {
      // À l'entrée de l'antre, l'écran glisse : Kaka touche le bord un court instant.
      expect(horsChamp).toBeLessThan(0.25);
      expect(secousse).toBeLessThan(50);
    });
    it('il écrase au moins un rat, passe les cinq points de passage et prend les trois dents', () => {
      const compter = (e: Evenement): number => evenements.filter((x) => x === e).length;
      expect(compter('rat')).toBeGreaterThanOrEqual(1);
      expect(compter('passage')).toBe(5);
      expect(compter('dent')).toBe(3);
    });
  });
}
