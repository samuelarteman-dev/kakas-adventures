// L'écran titre : deux minutes de la vie de Kaka et Kakette, les clics, les fesses, la goutte et les flammes.
import { describe, expect, it } from 'vitest';
import { DANSE, flammes, FOND } from '../src/dessins/cuvette';
import { fessesGeantes, GEANTES } from '../src/dessins/fesses-geantes';
import { PEAUX } from '../src/dessins/fesses';
import { couleur } from '../src/dessins/calque';
import { dessinerVedette, COUPLE, HUMEURS, type Humeur } from '../src/dessins/couple';
import { logo } from '../src/dessins/logo';
import { largeurTexte } from '../src/dessins/police';
import { NIVEAUX } from '../src/niveau/niveaux';
import { QUARTIERS } from '../src/niveau/quartiers';
import { BRUITAGES } from '../src/son/bruitages';
import { bruitDuTitre } from '../src/son/bruitages-titre';
import { NOMS_DES_REACTIONS, NOMS_DES_SCENES, PAIRES_DU_TITRE, PASSAGE, PASSAGES, PLACE_DES_FESSES, SCENES, VieDuCouple, zoneATouche, type NomScene, type Qui } from '../src/scenes/vie-du-couple';
import { VieDuTitre } from '../src/scenes/vie-du-titre';
import { TEXTES } from '../src/textes';

const DT = 1 / 60;
const GRAINES = [1, 7, 42, 2027, 123456789];
const LES_DEUX = ['kaka', 'kakette'] as const;
/** Fait vivre le couple `duree` secondes, et regarde à chaque image. */
function vivre(vie: VieDuCouple, duree: number, voir: (t: number) => void = () => {}): void {
  for (let n = 0; n < Math.round(duree / DT); n++) vie.avancer(DT), voir((n + 1) * DT);
}
/** Sans les fesses : pour regarder les scènes seules. */
function tranquille(graine: number): VieDuCouple {
  const vie = new VieDuCouple(graine);
  vie.avantLesFesses = Infinity;
  return vie;
}

describe('Les scènes du couple', () => {
  it('durent de 5 à 7 secondes, le temps de changer de place compris', () => {
    expect(NOMS_DES_SCENES).toHaveLength(6);
    for (const nom of NOMS_DES_SCENES) {
      const duree = SCENES[nom].duree + PASSAGE;
      expect(duree, nom).toBeGreaterThanOrEqual(5);
      expect(duree, nom).toBeLessThanOrEqual(7);
    }
  });
  it.each(GRAINES)('sont tirées au hasard, toutes jouées, jamais deux fois la même de suite (graine %i)', (graine) => {
    const vie = tranquille(graine);
    const suite: NomScene[] = [vie.scene];
    let avant = vie.t;
    vivre(vie, 400, () => { if (vie.t < avant) suite.push(vie.scene); avant = vie.t; });
    expect(suite.length).toBeGreaterThan(50);
    suite.forEach((nom, i) => i && expect(nom).not.toBe(suite[i - 1]));
    // Comme un paquet de cartes : douze scènes de suite montrent toujours les six.
    for (let i = 0; i + 11 < suite.length; i++) expect(new Set(suite.slice(i, i + 12)).size).toBe(6);
    expect(suite[0]).toBe('mains');
  });
  it.each(GRAINES)("personne ne saute d'un endroit à l'autre, ni ne sort du radeau (graine %i)", (graine) => {
    const vie = new VieDuCouple(graine);
    const sur = { kaka: vie.tableau().kaka.x, kakette: vie.tableau().kakette.x };
    let n = 0;
    vivre(vie, 180, (t) => {
      // Un clic de temps en temps, n'importe quand.
      if (++n % 437 === 0) vie.toucher(n % 2 ? 'kaka' : 'kakette');
      const tableau = vie.tableau();
      // Leur pas le plus vif : la ruée l'un vers l'autre quand les fesses arrivent, 6,5 px par image.
      for (const qui of LES_DEUX) {
        const { x } = tableau[qui];
        expect(Math.abs(x - sur[qui]), `${qui} à ${t.toFixed(2)} s, ${vie.scene}`).toBeLessThan(7);
        expect(x).toBeGreaterThan(FOND.radeau.x + 12);
        expect(x).toBeLessThan(FOND.radeau.x + FOND.radeau.l - 8);
        sur[qui] = x;
      }
    });
  });
});

describe('Un clic sur Kaka ou Kakette', () => {
  const scenes = NOMS_DES_SCENES.flatMap((scene) => LES_DEUX.map((qui) => [scene, qui] as const));
  it.each(scenes)('dans « %s », %s réagit tout de suite, puis la scène reprend', (scene, qui) => {
    const vie = tranquille(3);
    vie.jouerLaScene(scene);
    vivre(vie, PASSAGE + 2);
    const avant = vie.t;
    vie.toucher(qui);
    expect(vie.enReaction?.qui).toBe(qui);
    vivre(vie, 0.05);
    expect(vie.t, 'la scène attend').toBe(avant);
    vivre(vie, 4);
    expect(vie.enReaction).toBeUndefined();
    expect(vie.scene).toBe(scene);
    expect(vie.t).toBeGreaterThan(avant);
  });
  it('une réaction différente à chaque clic, et toutes y passent', () => {
    for (const qui of LES_DEUX) {
      const vie = tranquille(11);
      const vues: string[] = [];
      for (let i = 0; i < 60; i++) { vie.toucher(qui); vues.push(vie.enReaction!.nom); vivre(vie, 1); }
      vues.forEach((nom, i) => i && expect(nom).not.toBe(vues[i - 1]));
      expect([...new Set(vues)].sort()).toEqual([...NOMS_DES_REACTIONS[qui]].sort());
    }
    expect(NOMS_DES_REACTIONS.kaka).toHaveLength(4);
    expect(NOMS_DES_REACTIONS.kakette).toHaveLength(3);
  });
  it.each(LES_DEUX)('cinq clics rapides sur %s : le tournis, assis par terre, et l’autre se moque', (qui: Qui) => {
    const vie = tranquille(5);
    vivre(vie, 1);
    for (let i = 0; i < 4; i++) vie.toucher(qui), vivre(vie, 0.2);
    expect(vie.enReaction!.nom).not.toBe('tournis');
    vie.toucher(qui);
    expect(vie.enReaction).toMatchObject({ qui, nom: 'tournis' });
    vivre(vie, 1.5);
    expect(vie.tableau()[qui]).toMatchObject({ humeur: 'tournis', assis: true });
    const lautre = qui === 'kaka' ? 'kakette' : 'kaka';
    expect(vie.tableau()[lautre].humeur).toBe('rit');
    vivre(vie, 1);
    expect(vie.tableau()[lautre].humeur).toBe('moque');
  });
  it('cinq clics lents, ou partagés entre les deux, ne donnent pas le tournis', () => {
    const vie = tranquille(5);
    for (let i = 0; i < 12; i++) { vie.toucher('kaka'); expect(vie.enReaction!.nom).not.toBe('tournis'); vivre(vie, 0.7); }
    for (let i = 0; i < 12; i++) { vie.toucher(i % 2 ? 'kaka' : 'kakette'); expect(vie.enReaction!.nom).not.toBe('tournis'); vivre(vie, 0.1); }
  });
  it('les bulles disent les mots demandés, le temps de les lire', () => {
    expect(TEXTES.bulles).toEqual({ chatouille: 'Hé ! Ça chatouille.', colle: 'Ça colle, hein ?', noeud: 'Pas le nœud !', mains: 'Va te laver les mains.', occupe: 'Occupé !' });
    const dites = new Set<string>();
    for (const qui of LES_DEUX) {
      const vie = tranquille(9);
      for (let i = 0; i < 40; i++) {
        vie.toucher(qui);
        const bulle = vie.bulles[0];
        if (bulle) { expect(bulle.reste).toBeGreaterThan(1.5); dites.add(bulle.texte); }
        expect(vie.bulles.length).toBeLessThanOrEqual(1);
        vivre(vie, 0.8);
      }
    }
    expect([...dites].sort()).toEqual(['chatouille', 'colle', 'mains', 'noeud']);
  });
  it('les zones à toucher font au moins 44 px, et s’arrêtent loin des boutons', () => {
    for (const largeur of [1920, 1280, 844, 667, 568]) {
      const px = 384 / largeur;
      const { demi, haut, bas } = zoneATouche(px);
      expect((demi * 2) / px).toBeGreaterThanOrEqual(44);
      expect((bas - haut) / px).toBeGreaterThanOrEqual(44);
      // Le plus haut que montent les boutons : 177, au doigt.
      expect(bas).toBeLessThan(177);
    }
    const vie = tranquille(1);
    const { kaka, kakette } = vie.tableau();
    expect(vie.quiEstLa(kaka.x, 140, 0.4)).toBe('kaka');
    expect(vie.quiEstLa(kakette.x, 140, 0.4)).toBe('kakette');
    expect(vie.quiEstLa(20, 140, 0.4)).toBeUndefined();
    expect(vie.quiEstLa(kaka.x, 190, 0.4)).toBeUndefined();
  });
});

describe('Les fesses', () => {
  it.each(GRAINES)('passent à 8 s, puis toutes les 15 à 20 s, six fois au moins en deux minutes, jamais la même paire (graine %i)', (graine) => {
    const vie = new VieDuCouple(graine);
    const debuts: number[] = [];
    const noms: string[] = [];
    let la = false;
    vivre(vie, 120, (t) => { if (vie.passage && !la) debuts.push(t), noms.push(vie.passage.nom); la = !!vie.passage; });
    expect(debuts.length).toBeGreaterThanOrEqual(6);
    expect(debuts[0]).toBeCloseTo(8, 1);
    debuts.slice(1).forEach((t, i) => {
      expect(t - debuts[i]!).toBeGreaterThan(14.9);
      expect(t - debuts[i]!).toBeLessThan(20.1);
      expect(noms[i + 1]).not.toBe(noms[i]);
    });
  });
  it('un passage dure 5 secondes, en cinq moments, et descend jusqu’à 122', () => {
    const vie = new VieDuCouple(1);
    const durees: Record<string, number> = {};
    let plusBas = 0;
    vivre(vie, 16, () => {
      const p = vie.passage;
      if (!p) return;
      durees[p.moment] = (durees[p.moment] ?? 0) + DT;
      if (p.moment === 'suspense') plusBas = Math.max(plusBas, vie.basDesFesses());
      if (p.moment === 'alerte') expect(vie.basDesFesses()).toBeLessThan(0);
    });
    expect(Object.keys(durees)).toEqual(['alerte', 'descente', 'suspense', 'brulure', 'fuite']);
    for (const [nom, duree] of Object.entries({ alerte: 1, descente: 1, suspense: 1.5, brulure: 0.5, fuite: 1 })) expect(durees[nom], nom).toBeCloseTo(duree, 1);
    expect(plusBas).toBeCloseTo(PLACE_DES_FESSES.bas, 0);
    expect(PLACE_DES_FESSES.bas).toBe(122);
  });
  it("le couple s'arrête, lève les yeux, se serre et crie, puis souffle et reprend sa scène", () => {
    const vie = new VieDuCouple(1);
    vivre(vie, 8.7);
    const [scene, t] = [vie.scene, vie.t];
    expect(vie.passage!.moment).toBe('alerte');
    expect(vie.tableau().kaka).toMatchObject({ humeur: 'inquiet', regard: [0, -1] });
    vivre(vie, 1.6);
    for (const qui of LES_DEUX) expect(vie.tableau()[qui]).toMatchObject({ humeur: 'terrorise', bras: 'calin' });
    expect(vie.bulles.map((b) => b.texte)).toEqual(['occupe', 'occupe']);
    vivre(vie, 3);
    expect(vie.passage).toBeUndefined();
    expect(vie.tableau().kaka.humeur).toBe('soulage');
    expect([vie.scene, vie.t]).toEqual([scene, t]);
    vivre(vie, 2.5);
    expect(vie.t).toBeGreaterThan(t);
    expect(vie.nuit).toBe(0);
  });
  it('pincées, elles sursautent et remontent plus vite', () => {
    const temps = (pince: boolean): number => {
      const vie = new VieDuCouple(1);
      vivre(vie, 10.5);
      expect(vie.passage!.moment).toBe('suspense');
      if (pince) expect(vie.pincer()).toContain('pince');
      let t = 0;
      while (vie.passage) vie.avancer(DT), (t += DT);
      return t;
    };
    expect(temps(true)).toBeLessThan(PASSAGES.fuite * 0.6);
    expect(temps(false)).toBeGreaterThan(2);
    const vie = new VieDuCouple(1);
    expect(vie.pincer()).toEqual([]);
    vivre(vie, 8.5);
    expect(vie.pincer(), "pas encore là : rien à pincer").toEqual([]);
  });
  it('on les touche partout où on les voit, et le couple passe devant', () => {
    const vie = new VieDuCouple(1);
    vivre(vie, 10.5);
    for (const [x, y] of [[112, 110], [272, 110], [60, 40], [330, 60]] as const) expect(vie.quiEstLa(x, y, 0.4)).toBe('fesses');
    expect(vie.quiEstLa(192, 119, 0.4)).not.toBe('fesses');
    expect(vie.quiEstLa(vie.tableau().kaka.x, 140, 0.4)).toBe('kaka');
    vie.toucher('kaka');
    expect(vie.enReaction!.qui).toBe('kaka');
    vivre(vie, 8);
    expect(vie.passage).toBeUndefined();
    expect(vie.enReaction).toBeUndefined();
  });
  it('moins d’animations : elles descendent doucement, sans se dandiner, et personne ne tremble', () => {
    const vie = new VieDuCouple(1, { calme: true });
    let descente = 0, dernier = vie.basDesFesses();
    vivre(vie, 16, () => {
      const bas = vie.basDesFesses();
      if (vie.passage?.moment === 'descente') { descente += DT; expect(bas - dernier).toBeLessThan(2); }
      expect(vie.dandinement()).toEqual({ dx: 0, cote: 0 });
      dernier = bas;
    });
    expect(descente).toBeGreaterThan(PASSAGES.descente * 1.9);
  });
  it('sont de grands ronds aux couleurs des paires du festival, et rougissent', () => {
    for (const nom of PAIRES_DU_TITRE) {
      const [normale, rouge] = [fessesGeantes(nom, false), fessesGeantes(nom, true)];
      const surLeRond = [GEANTES.milieu - 80, GEANTES.bas - 24] as const;
      expect(PEAUX[nom].map((p) => couleur(p)), nom).toContain(normale.lire(...surLeRond));
      expect(rouge.lire(...surLeRond)).not.toBe(normale.lire(...surLeRond));
      // D'un bord à l'autre de l'écran, et rien sous la ligne du bas.
      const ligne = Array.from({ length: GEANTES.l }, (_, x) => normale.lire(x, 20) !== 0);
      expect(ligne.filter(Boolean).length / ligne.length).toBeGreaterThan(0.95);
      for (let x = 0; x < GEANTES.l; x++) expect(normale.lire(x, GEANTES.bas + 1)).toBe(0);
    }
  });
});

describe('Le logo vit', () => {
  it.each(GRAINES)('un « ploc » toutes les 3 à 5 s, un reflet toutes les 6 s environ (graine %i)', (graine) => {
    const vie = new VieDuTitre(graine);
    const [plocs, reflets]: number[][] = [[], []];
    let brille = false;
    for (let t = 0; t < 120; t += DT) {
      if (vie.avancer(DT).includes('ploc')) plocs!.push(t);
      if (vie.reflet !== undefined && !brille) reflets!.push(t);
      brille = vie.reflet !== undefined;
    }
    const ecarts = (liste: number[]): number[] => liste.slice(1).map((t, i) => t - liste[i]!);
    for (const e of ecarts(plocs!)) { expect(e).toBeGreaterThan(2.9); expect(e).toBeLessThan(5.1); }
    for (const e of ecarts(reflets!)) { expect(e).toBeGreaterThan(5.5); expect(e).toBeLessThan(6.6); }
  });
  it('les flammes : 8 images qui bouclent, dans leur zone, cernées de rouge sombre, jaunes autour des lettres, sans flash', () => {
    expect(DANSE.images).toBeGreaterThanOrEqual(6);
    expect(DANSE.images).toBeLessThanOrEqual(8);
    expect(FOND.flammes).toEqual({ x: 40, l: 304, h: 97 });
    expect(FOND.logo).toEqual({ x: 79, y: 11 });
    const lettres = logo();
    const images = Array.from({ length: DANSE.images }, (_, n) => flammes(n, lettres));
    const clarte = images.map((c) => {
      let somme = 0, pleins = 0;
      c.pixels.forEach((p) => { if (p) pleins++, (somme += (p & 255) * 0.3 + ((p >> 8) & 255) * 0.6 + ((p >> 16) & 255) * 0.1); });
      return { somme, pleins };
    });
    clarte.forEach(({ somme, pleins }, i) => {
      const suivante = clarte[(i + 1) % clarte.length]!;
      expect(Math.abs(suivante.somme - somme) / somme).toBeLessThan(0.06);
      expect(Math.abs(suivante.pleins - pleins) / pleins).toBeLessThan(0.06);
    });
    expect(new Set(images.map((c) => c.pixels.join())).size).toBe(DANSE.images);
  });
});

describe('Le dessin du couple', () => {
  it('48 px de haut, et le nœud est leur seule différence', () => {
    const [kaka, kakette] = [false, true].map((noeud) => dessinerVedette({ noeud, humeur: 'content' }));
    const rangees = Array.from({ length: kaka!.h }, (_, y) => y).filter((y) => Array.from({ length: kaka!.l }, (_, x) => x).some((x) => kaka!.lire(x, y)));
    // 46 dessinées, plus le liseré clair d'une rangée en haut et en bas, comme en jeu.
    expect(rangees.length + 2).toBe(48);
    const rouges = ['#DE202E', '#96101E'].map((r) => couleur(r));
    for (let y = 0; y < kaka!.h; y++) for (let x = 0; x < kaka!.l; x++) {
      const t = kakette!.lire(x, y);
      if (t !== kaka!.lire(x, y)) expect(rouges).toContain(t);
    }
  });
  it('chaque humeur a sa tête', () => {
    const tetes = (Object.keys(HUMEURS) as Humeur[]).map((humeur) => dessinerVedette({ noeud: false, humeur }).pixels.join());
    expect(new Set(tetes).size).toBe(tetes.length);
    expect(Object.keys(HUMEURS)).toEqual(expect.arrayContaining(['content', 'amoureux', 'fache', 'essouffle', 'terrorise', 'soulage']));
    expect(COUPLE.bas).toBeLessThan(COUPLE.h);
  });
});

describe('Les boutons et le son', () => {
  it('disent ce qui est demandé', () => {
    expect([TEXTES.aventure, TEXTES.choisirNiveau, TEXTES.autreNiveau, TEXTES.reprendreALaBouee]).toEqual(['Tirer la chasse', 'Choisir un petit coin', 'Choisir un autre petit coin', 'Reprendre à la bouée']);
  });
  it('le plus long nom de lieu tient dans le bouton qui reprend la partie', () => {
    const lieux = [...NIVEAUX.flatMap((n) => n.monde.zones.map((z) => z.nom)), ...Object.values(QUARTIERS).flatMap((q) => q!.map((u) => u.nom))];
    const plusLong = Math.max(...lieux.map((nom) => largeurTexte(`Vie 3, ${nom}, 3:59`)));
    // 384 de large, moins les deux autres boutons, les marges et les bords.
    expect(plusLong + 28 + 60 + 67 + 12).toBeLessThanOrEqual(376);
  });
  it('chaque bruit du titre existe', () => {
    const vie = new VieDuTitre(4);
    const bruits = new Set<string>();
    for (let t = 0; t < 300; t += DT) for (const b of vie.avancer(DT)) bruits.add(b), expect(BRUITAGES[bruitDuTitre(b)]).toBeTypeOf('function');
    for (const b of ['ploc', 'ombre', 'occupe', 'brule', 'file', 'ouf', 'pschitt', 'ronfle']) expect(bruits).toContain(b);
  });
});
