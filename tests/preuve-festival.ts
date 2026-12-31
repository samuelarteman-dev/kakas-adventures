// Festival, version 2, preuve 6 : le robot joue le festival en entier, avec dix graines. Il ne connaît pas l'avenir : il découvre les ombres comme un joueur.
// Trois fichiers l'appellent, pour les lancer en parallèle.
import { describe, expect, it } from 'vitest';
import { Camera } from '../src/affichage/camera';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { PAS, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';
import { boiteKaka } from '../src/regles/ennemis';
import { zoneEn } from '../src/regles/monde';
import { avancerPartie, creerPartie, type Evenement } from '../src/regles/partie';
import { jouerFestival, RF } from './robot-festival';

export const GRAINES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function prouverFestival(nom: string, taille: number, duree?: readonly [number, number]): void {
  describe(`Le robot joue tout le festival, départ en ${nom} (${taille})`, () => {
    it.each(GRAINES)('graine %i : il arrive sans mourir, bat les deux boss en trois coups chacun, et la caméra ne le perd pas', { timeout: 90000 }, (graine) => {
      const joue = jouerFestival(taille, graine);
      expect(joue).toBeDefined();

      // On rejoue ses appuis dans une partie neuve : aucune triche possible, et la même graine redonne la même partie.
      const partie = creerPartie(FESTIVAL_MONDE, RF, taille, graine);
      const evenements: Evenement[] = [];
      const camera = new Camera();
      let vue = camera.avancer(partie, 0);
      let [horsChamp, pire, secousse] = [0, 0, 0];
      for (const commandes of joue!.commandes) {
        evenements.push(...avancerPartie(partie, commandes, RF));
        const avant = vue;
        vue = camera.avancer(partie, PAS);
        secousse = Math.max(secousse, Math.abs(vue.x - avant.x), Math.abs(vue.y - avant.y));
        const k = boiteKaka(partie.kaka, RF);
        if (k.gauche < vue.x || k.droite > vue.x + VUE_LARGEUR || (k.haut + k.bas) / 2 < vue.y || k.bas > vue.y + VUE_HAUTEUR) pire = Math.max(pire, (horsChamp += PAS));
        else horsChamp = 0;
      }
      const compter = (e: Evenement): number => evenements.filter((x) => x === e).length;
      expect(partie).toEqual(joue!.partie);
      expect(partie.etat).toBe('fin');
      expect(['entier', 'grain']).toContain(partie.fin!.type);
      expect(partie.fin!.secondes).toBeGreaterThan(0);
      expect(compter('retour')).toBe(0);
      expect(partie.vies).toBeGreaterThanOrEqual(3);
      expect([compter('diode'), compter('zonzonVaincue'), compter('bain'), compter('colombinVaincu')]).toEqual([3, 1, 3, 1]);
      expect([compter('passage'), compter('montee')]).toEqual([3, 1]);
      expect(zoneEn(FESTIVAL_MONDE, partie.kaka)?.role).toBe('arrivee');
      if (duree) {
        expect(partie.temps).toBeGreaterThanOrEqual(duree[0]);
        expect(partie.temps).toBeLessThanOrEqual(duree[1]);
      }
      // Le bout de son nez dépasse un instant quand il passe une porte, le bout de sa tête quand il saute d'une plateforme très haute. Jamais plus.
      expect(pire).toBeLessThan(0.2);
      expect(secousse).toBeLessThan(50);
    });
  });
}
