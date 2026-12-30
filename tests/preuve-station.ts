// Preuves 7 et 8 : le robot joue la station en entier. Trois fichiers l'appellent, pour les lancer en parallèle.
import { describe, expect, it } from 'vitest';
import { Camera } from '../src/affichage/camera';
import { STATION_MONDE } from '../src/niveau/station-monde';
import { PAS, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';
import { boiteKaka } from '../src/regles/ennemis';
import { avancerPartie, bullesEn, creerPartie, type Evenement } from '../src/regles/partie';
import { dansUneBulle, milieuDuCorps } from '../src/regles/station';
import { jouerStation, RS } from './robot-station';

export function prouverStation(nom: string, taille: number, duree?: readonly [number, number]): void {
  describe(`Le robot joue toute la station, départ en ${nom} (${taille})`, () => {
    const joue = jouerStation(taille);

    // On rejoue ses appuis dans une partie neuve : aucune triche possible.
    const partie = creerPartie(STATION_MONDE, RS, taille);
    const evenements: Evenement[] = [];
    const camera = new Camera();
    let vue = camera.avancer(partie, 0);
    let [eau, horsChamp, secousse] = [0, 0, 0];
    for (const commandes of joue?.commandes ?? []) {
      evenements.push(...avancerPartie(partie, commandes, RS));
      const avant = vue;
      vue = camera.avancer(partie, PAS);
      secousse = Math.max(secousse, Math.abs(vue.x - avant.x), Math.abs(vue.y - avant.y));
      const k = boiteKaka(partie.kaka, RS);
      if (k.gauche < vue.x || k.droite > vue.x + VUE_LARGEUR || k.haut < vue.y || k.bas > vue.y + VUE_HAUTEUR) horsChamp += PAS;
      if (dansUneBulle(milieuDuCorps(partie.kaka, RS), bullesEn(partie, RS), RS)) eau += RS.perteCorps * PAS;
    }
    const compter = (e: Evenement): number => evenements.filter((x) => x === e).length;

    it(`il arrive en ${partie.temps.toFixed(1)} s, sans mourir, avec ${partie.fin?.secondes} s au chrono`, () => {
      expect(partie.etat).toBe('fin');
      expect(['entier', 'grain']).toContain(partie.fin!.type);
      expect(partie.fin!.secondes).toBeGreaterThan(0);
      expect(evenements).not.toContain('retour');
      expect(partie.vies).toBeGreaterThanOrEqual(3);
    });
    if (duree) {
      it(`il finit en ${duree[0]} à ${duree[1]} secondes`, () => {
        for (const t of [partie.temps, RS.chrono.duree - partie.chrono]) {
          expect(t).toBeGreaterThanOrEqual(duree[0]);
          expect(t).toBeLessThanOrEqual(duree[1]);
        }
      });
    }
    it(`ses ${compter('poussee')} poussées tiennent dans les 15 points obligatoires`, () => {
      expect(compter('poussee')).toBeGreaterThan(0);
      expect(compter('poussee') * RS.conduit.cout).toBeLessThanOrEqual(15);
    });
    it(`l'eau lui coûte ${eau.toFixed(1)} points : l'eau obligatoire reste donc sous 10`, () => {
      expect(eau).toBeLessThanOrEqual(10);
    });
    it('il appuie trois fois sur le bouton rouge, et passe les cinq points de passage', () => {
      expect([compter('bouton'), compter('odileVaincue')]).toEqual([3, 1]);
      expect(compter('passage')).toBe(5);
    });
    it(`la caméra ne perd pas Kaka (${horsChamp.toFixed(2)} s hors champ) et ne saute jamais d'un coup`, () => {
      expect(horsChamp).toBeLessThan(0.25);
      expect(secousse).toBeLessThan(50);
    });
  });
}
