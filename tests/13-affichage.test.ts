// Ce que l'affichage calcule sans navigateur : messages, caméra, mouvement fluide.
import { describe, expect, it } from 'vitest';
import { Camera, cadrer } from '../src/affichage/camera';
import { entreDeux } from '../src/affichage/fluide';
import { Messages } from '../src/affichage/messages';
import { NIVEAU } from '../src/niveau/niveau';
import { PAS } from '../src/reglages';
import { avancerPartie, commencerZone, copierPartie, creerPartie } from '../src/regles/partie';
import { TEXTES } from '../src/textes';
import { DROITE, R, RIEN } from './outils';
import { zone } from './robot';

describe('Messages', () => {
  it('chacun son tour : 2,5 s, ou 1,3 s si un autre attend', () => {
    const m = new Messages();
    m.annoncer('passage');
    m.annoncer('aideRat');
    m.avancer(1.2, R);
    expect(m.actuel).toBe(TEXTES.passage);
    m.avancer(0.2, R);
    expect(m.actuel).toBe(TEXTES.aideRat);
    m.avancer(2.4, R);
    expect(m.actuel).toBe(TEXTES.aideRat);
    m.avancer(0.2, R);
    expect(m.actuel).toBeUndefined();
  });
  it('la mort coupe la parole à tout le monde', () => {
    const m = new Messages();
    m.annoncer('aideEau');
    m.annoncer('passagePetit');
    m.annoncer('mortEau');
    expect(m.actuel).toBe('Dissous.');
    m.avancer(3, R);
    expect(m.actuel).toBeUndefined();
  });
  it('Raoul se présente avec sa réplique', () => {
    const m = new Messages();
    m.annoncer('raoulArrive');
    expect(m.actuel).toBe("RAOUL, videur\n« T'es pas sur la liste. »");
  });
});

describe('Caméra', () => {
  it("l'antre de Raoul tient dans un seul écran, fixe", () => {
    const p = commencerZone(NIVEAU, R, 5, 100);
    for (const x of [10, 192, 370]) {
      p.kaka.x = zone(5).col * 16 + x;
      expect(cadrer(p).x).toBe(zone(5).col * 16);
    }
  });
  it('elle regarde devant Kaka, sans à-coup, et ne revient pas quand il s’arrête', () => {
    const camera = new Camera();
    const p = commencerZone(NIVEAU, R, 3, 100);
    p.kaka.x += 40 * 16;
    const centre = (): number => camera.avancer(p, PAS).x + 192 - p.kaka.x;
    expect(centre()).toBeCloseTo(0, 6);
    p.kaka.vx = 100;
    let [avant, saut] = [0, 0];
    for (let i = 0; i < 180; i++) {
      const ici = centre();
      [saut, avant] = [Math.max(saut, Math.abs(ici - avant)), ici];
    }
    expect(avant).toBeGreaterThan(30);
    expect(saut).toBeLessThan(1.5);
    p.kaka.vx = 0;
    for (let i = 0; i < 60; i++) centre();
    expect(centre()).toBeCloseTo(avant, 6);
  });
  it('au retour après une mort, elle se place d’un coup', () => {
    const camera = new Camera();
    const p = commencerZone(NIVEAU, R, 4, 100);
    camera.avancer(p, PAS);
    p.kaka = { ...p.kaka, ...NIVEAU.depart };
    camera.couper();
    expect(camera.avancer(p, PAS)).toEqual({ x: 0, y: 8 });
  });
});

describe('Mouvement fluide', () => {
  it("à mi-chemin entre deux calculs, tout est à mi-chemin, et la partie n'est pas touchée", () => {
    const p = commencerZone(NIVEAU, R, 3, 100);
    for (let i = 0; i < 30; i++) avancerPartie(p, DROITE, R);
    const avant = copierPartie(p);
    avancerPartie(p, DROITE, R);
    const [x, rat] = [p.kaka.x, p.rats[0]!.x];
    const vue = entreDeux(avant, p, 0.5);
    expect(vue.kaka.x).toBeCloseTo((avant.kaka.x + x) / 2, 9);
    expect(vue.rats[0]!.x).toBeCloseTo((avant.rats[0]!.x + rat) / 2, 9);
    expect([p.kaka.x, p.rats[0]!.x]).toEqual([x, rat]);
  });
  it('avant le premier appui, rien ne bouge', () => {
    const p = creerPartie(NIVEAU, R);
    const avant = copierPartie(p);
    avancerPartie(p, RIEN, R);
    expect(p.temps).toBe(0);
    expect(p.kaka).toEqual(avant.kaka);
  });
});
