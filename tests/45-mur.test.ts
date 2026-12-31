// Festival, preuves 8 et 11, dans le mur : on en sort toujours, même en retard. La recherche est longue : elle a son fichier.
import { describe, expect, it } from 'vitest';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { PAS } from '../src/reglages';
import { categorieDe } from '../src/regles/kaka';
import { contactLiquide } from '../src/regles/montee';
import { avancerPartie, commencerZone, copierPartie, surfaceEn, type Partie } from '../src/regles/partie';
import { DROITE, RIEN } from './outils';
import { avancerJusqua, ENTREES, MARCHES, RF } from './robot-festival';

describe('Le mur', () => {
  const grimper = (taille: number, graine: number, attente: number): { partie: Partie; debut: number; rattrape: number; eclabousse: number } => {
    const p = commencerZone(FESTIVAL_MONDE, RF, 3, taille, graine);
    avancerPartie(p, DROITE, RF);
    for (let i = 1; i < attente / PAS; i++) avancerPartie(p, RIEN, RF);
    const depart = copierPartie(p);
    const trajet = avancerJusqua(p, ENTREES[0] - 2);
    expect(trajet, `graine ${graine}`).toBeDefined();
    // Le pipi part 4 secondes après lui : à 6 secondes, il a déjà les pieds dedans. Il en sort, et plus jamais il n'y touche.
    // Une chasse fait monter le liquide de 32 px d'un coup : là, il peut se mouiller les pieds un instant.
    let [debut, rattrape, eclabousse, sorti] = [0, 0, 0, false];
    for (const c of trajet!.commandes) {
      avancerPartie(depart, c, RF);
      const surface = surfaceEn(depart, RF);
      const mouille = surface !== undefined && contactLiquide(depart.kaka, surface, RF).niveau !== 'aucun';
      if (depart.kaka.auSol && depart.kaka.y <= MARCHES[0]!.haut - 48) sorti = true;
      if (mouille && sorti && depart.fesses!.houle !== undefined) eclabousse += PAS;
      else if (mouille && sorti) rattrape += PAS;
      else if (mouille) debut += PAS;
    }
    return { partie: trajet!.partie, debut, rattrape, eclabousse };
  };
  // Une graine par test : la recherche est longue, et chacune se lit à part.
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('graine %i : Gros en sort avant d’être rattrapé, même s’il attend 6 secondes en bas', { timeout: 60000 }, (graine) => {
    const { partie, debut, rattrape, eclabousse } = grimper(100, graine, 6);
    expect(rattrape).toBe(0);
    expect(eclabousse).toBeLessThan(0.5);
    expect(debut).toBeLessThan(1.2);
    expect(categorieDe(partie.kaka.taille, RF), `${partie.kaka.taille.toFixed(0)}, éclaboussé ${eclabousse.toFixed(2)} s`).toBe('gros');
  });
});
