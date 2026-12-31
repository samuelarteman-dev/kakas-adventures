// Festival, version 2, partie 7, point 10 : partout dans les zones 1, 2, 3 et 5, au moins six graffitis à l'écran.
import { describe, expect, it } from 'vitest';
import { empilerEnceintes, peindreParoi } from '../src/dessins/fonds-festival';
import { ARTISTES, dessinerAffiche, estUnePhrase, nomsDeLAffiche } from '../src/dessins/graffitis';
import { FESTIVAL_MONDE } from '../src/niveau/festival-monde';
import { tuileEn, TUILES } from '../src/regles/monde';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../src/reglages';

describe('Les murs parlent', () => {
  it.each([1, 2, 3, 5])('zone %i : six graffitis au moins, où que soit la caméra', (numero) => {
    const zone = FESTIVAL_MONDE.zones.find((z) => z.numero === numero)!;
    // Les mots géants, presque effacés sous les autres, ne comptent pas.
    const graffitis = peindreParoi(FESTIVAL_MONDE, zone)!.graffitis.filter((g) => !g.dessous);
    const [l, h] = [zone.colonnes * TUILE, zone.lignes * TUILE];
    let pire = Infinity;
    for (let y = 0; y <= Math.max(0, h - VUE_HAUTEUR); y += 8) for (let x = 0; x <= Math.max(0, l - VUE_LARGEUR); x += 8) {
      // On ne compte que ceux dont les trois quarts sont dans l'image.
      const vus = graffitis.filter(({ x: gx, y: gy, dessin }) => {
        const [dl, dh] = [Math.min(gx + dessin.l, x + VUE_LARGEUR) - Math.max(gx, x), Math.min(gy + dessin.h, y + VUE_HAUTEUR) - Math.max(gy, y)];
        return dl > 0 && dh > 0 && dl * dh >= dessin.l * dessin.h * 0.75;
      }).length;
      pire = Math.min(pire, vus);
    }
    expect(pire).toBeGreaterThanOrEqual(6);
  });

  const murs = FESTIVAL_MONDE.zones.map((zone) => ({ zone, paroi: peindreParoi(FESTIVAL_MONDE, zone) }));

  it('une phrase ne revient jamais à moins de deux écrans, dans tout le niveau', () => {
    const phrases = murs.flatMap(({ zone, paroi }) => (paroi?.graffitis ?? []).filter(estUnePhrase).map(({ x, y, quoi, dessin }) => ({ x: x + zone.col * TUILE, y: y + zone.lig * TUILE, l: dessin.l, h: dessin.h, quoi })));
    expect(phrases.length).toBeGreaterThan(40);
    const doubles = phrases.flatMap((a, i) => phrases.slice(i + 1).filter((b) => a.quoi === b.quoi
      && Math.max(b.x - a.x - a.l, a.x - b.x - b.l) < 2 * VUE_LARGEUR && Math.max(b.y - a.y - a.h, a.y - b.y - b.h) < 2 * VUE_HAUTEUR).map((b) => `${a.quoi} : ${a.x},${a.y} et ${b.x},${b.y}`));
    expect(doubles).toEqual([]);
  });

  it('chaque phrase se lit en entier : ni bloc, ni haut-parleur, ni affiche, ni autre graffiti par-dessus', () => {
    const coupees: string[] = [];
    for (const { zone, paroi } of murs) {
      if (!paroi) continue;
      const ronds = zone.decor === 'paroi' ? empilerEnceintes(zone).flatMap((e) => e.membranes) : [];
      for (const { x, y, quoi, dessin, dessous } of paroi.graffitis.filter(estUnePhrase)) {
        let [encre, manque] = [0, 0];
        for (let j = 0; j < dessin.h; j++) for (let i = 0; i < dessin.l; i++) {
          const p = dessin.lire(i, j);
          if (p === 0) continue;
          encre++;
          const [px, py] = [x + i, y + j];
          if (tuileEn(FESTIVAL_MONDE, zone.col + Math.floor(px / TUILE), zone.lig + Math.floor(py / TUILE)) !== TUILES.VIDE || paroi.calque.lire(px, py) === 0
            || ronds.some(([cx, cy, r]) => Math.hypot(px + 0.5 - cx, py + 0.5 - cy) < r + 2)
            || paroi.graffitis.some((g) => !dessous && g.dessin !== dessin && !g.dessous && paroi.graffitis.indexOf(g) > paroi.graffitis.findIndex((h) => h.dessin === dessin) && g.dessin.lire(px - g.x, py - g.y) !== 0)) manque++;
        }
        if (manque > (dessous ? encre * 0.01 : 0)) coupees.push(`zone ${zone.numero} : ${quoi}, ${manque} pixels sur ${encre}`);
      }
    }
    expect(coupees).toEqual([]);
  });

  it('les affiches ne disent pas toutes la même chose, et tous leurs noms se lisent', () => {
    const affiches = murs.flatMap(({ zone, paroi }) => (paroi?.affiches ?? []).map((a) => ({ ...a, zone })));
    expect(affiches).toHaveLength(8);
    const textes = affiches.map((a) => a.noms.join(' '));
    // Deux affiches qui se suivent n'ont aucun nom en commun, et les trois têtes de la nuit passent au moins deux fois.
    for (let i = 1; i < affiches.length; i++) expect(affiches[i]!.noms.filter((n) => affiches[i - 1]!.noms.includes(n)), textes[i]).toEqual([]);
    for (const tete of ['MASSIVE ÉTRON', 'DEPECHE MERDE', 'RAGE AGAINST THE LATRINE']) expect(textes.filter((t) => t.includes(tete)).length, tete).toBeGreaterThanOrEqual(2);
    affiches.forEach(({ noms, zone }, i) => {
      // Que des groupes de l'affiche de l'intro.
      let reste = textes[i]!;
      for (const nom of ARTISTES) reste = reste.replace(nom, '');
      expect(reste.trim(), textes[i]).toBe('');
      // Sous chaque nom, le papier est entier : aucun trou, donc aucune lettre déchirée.
      for (let graine = zone.numero; graine < zone.numero + 4; graine++) {
        const affiche = dessinerAffiche(noms, graine);
        for (const { x, y, l, h } of nomsDeLAffiche(noms)) for (let py = y; py < y + h; py++) for (let px = x; px < x + l; px++) if (affiche.lire(px, py) === 0) throw new Error(`« ${textes[i]} » est déchirée en ${px},${py}`);
      }
    });
  });
});
