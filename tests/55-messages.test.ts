// Les messages des niveaux 1 et 2 s'écrivent dans la terre : ils ne cachent ni Kaka, ni un danger, ni un mot du décor.
// Trois parties entières de chaque niveau sont rejouées, et chaque image où un message s'affiche est vérifiée.
import { describe, expect, it } from 'vitest';
import { Camera } from '../src/affichage/camera';
import { Messages } from '../src/affichage/messages';
import { cadreDuMessage, ligneMax, placeDuMessage, type PlaceMessage } from '../src/affichage/place-message';
import { batirParoi } from '../src/dessins/parois';
import { blocDeTexte } from '../src/dessins/police';
import { NIVEAUX } from '../src/niveau/niveaux';
import { PAS, TUILE } from '../src/reglages';
import type { Commandes } from '../src/regles/kaka';
import { tuileEn, TUILES } from '../src/regles/monde';
import { avancerPartie, commencerZone, creerPartie } from '../src/regles/partie';
import gros from './temoins/niveau-1-100.json';
import petit from './temoins/niveau-1-33.json';
import moyen from './temoins/niveau-1-66.json';
import grosStation from './temoins/niveau-2-100.json';
import petitStation from './temoins/niveau-2-33.json';
import moyenStation from './temoins/niveau-2-66.json';

const derouler = (texte: string): Commandes[] =>
  texte.split(' ').flatMap((morceau) => {
    const [code, nombre] = morceau.split('x').map(Number) as [number, number];
    return Array<Commandes>(nombre).fill({ gauche: (code & 1) > 0, droite: (code & 2) > 0, saut: (code & 4) > 0 });
  });
const tailles = new Map<string, { l: number; h: number }>();
function taille(texte: string, place: PlaceMessage): { l: number; h: number } {
  const cle = `${ligneMax(place)} ${texte}`;
  if (!tailles.has(cle)) tailles.set(cle, blocDeTexte(texte, ligneMax(place), '#FFFFFF'));
  return tailles.get(cle)!;
}

describe.each([
  [1, 'Gros', gros], [1, 'Moyen', moyen], [1, 'Petit', petit], [2, 'Gros', grosStation], [2, 'Moyen', moyenStation], [2, 'Petit', petitStation],
] as const)('Niveau %i, départ en %s', (niveau, _nom, temoin) => {
  const { monde, reglages, messages: table, boss } = NIVEAUX[niveau - 1]!;
  const mots = monde.zones.flatMap((z) => batirParoi(monde, z).details.filter((d) => d.lire).map((d) => ({ x: d.x + z.col * TUILE, y: d.y + z.lig * TUILE, l: d.dessin.l, h: d.dessin.h, quoi: d.quoi })));
  it('chaque message est posé sur de la terre pleine, du début à la fin', () => {
    const partie = creerPartie(monde, reglages, temoin.taille);
    const [messages, camera] = [new Messages(table), new Camera()];
    let [avant, texteAvant]: [PlaceMessage | undefined, string | undefined] = [undefined, undefined];
    const fautes = new Map<string, number>();
    const places = new Set<PlaceMessage>();
    let vus = 0;
    for (const commandes of derouler(temoin.commandes)) {
      const evenements = avancerPartie(partie, commandes, reglages);
      evenements.forEach((e) => messages.annoncer(e));
      messages.avancer(PAS, reglages);
      if (evenements.includes('retour')) camera.couper();
      const { x, y } = camera.avancer(partie, PAS);
      const texte = messages.actuel;
      const place: PlaceMessage | undefined = texte === undefined ? undefined : placeDuMessage(partie, texte === texteAvant ? avant : undefined);
      if (texte !== undefined && texte === texteAvant && place !== avant) fautes.set(`« ${texte} » saute de ${avant} à ${place}`, 1);
      [avant, texteAvant] = [place, texte];
      // Le nom d'un boss a son propre cadre, au même endroit.
      if (texte === undefined || boss.some(({ nom }) => texte.startsWith(nom))) continue;
      vus++;
      places.add(place!);
      const { l, h } = taille(texte, place!);
      const cadre = cadreDuMessage(place!, l, h);
      const [gauche, haut] = [Math.round(x) + cadre.x, Math.round(y) + cadre.y];
      const faute = (quoi: string): unknown => fautes.set(`« ${texte} » (${place}) cache ${quoi}`, (fautes.get(`« ${texte} » (${place}) cache ${quoi}`) ?? 0) + 1);
      for (let py = haut; py < haut + cadre.h; py += 4) for (let px = gauche; px < gauche + cadre.l; px += 4) {
        const tuile = tuileEn(monde, Math.floor(px / TUILE), Math.floor(py / TUILE));
        if (tuile !== TUILES.MUR) faute(`« ${tuile} » col ${Math.floor(px / TUILE)} lig ${Math.floor(py / TUILE)}`);
      }
      for (const m of mots) if (m.x < gauche + cadre.l && m.x + m.l > gauche && m.y < haut + cadre.h && m.y + m.h > haut) faute(m.quoi);
    }
    expect(vus).toBeGreaterThan(600);
    expect([...fautes]).toEqual([]);
    expect(places).toContain('fond');
  });
});

describe('La place des messages', () => {
  const place = (niveau: number, zone: number): PlaceMessage => placeDuMessage(commencerZone(NIVEAUX[niveau - 1]!.monde, NIVEAUX[niveau - 1]!.reglages, zone, 100));
  it('dans la bande du sol quand il n’y a que de la terre, tout en bas près des fosses, dans le mur pendant une chute', () => {
    expect([1, 2, 3, 4, 5, 6].map((z) => place(1, z))).toEqual(['fond', 'mur', 'fond', 'sol', 'fond', 'fond']);
    expect([1, 2, 3, 4, 5, 6].map((z) => place(2, z))).toEqual(['sol', 'fond', 'fond', 'sol', 'sol', 'sol']);
  });
});
