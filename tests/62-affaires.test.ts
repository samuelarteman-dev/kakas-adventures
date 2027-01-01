// Étape 2 : les neuf affaires de Kévin. Trouvées un jour, trouvées pour toujours, et toujours par leur nom.
import { describe, expect, it } from 'vitest';
import { Messages, messagesDeKevin } from '../src/affichage/messages';
import { ECLAT } from '../src/affichage/rendu-affaires';
import { COTE_AFFAIRE, dessinerAffaire, NOMS_DES_AFFAIRES } from '../src/dessins/affaires';
import { couleur } from '../src/dessins/calque';
import { AffairesDeKevin, Aventure, MeilleurScore, NiveauxGagnes, ReglageDuSon, Sauvegardes } from '../src/memoire';
import { NIVEAUX } from '../src/niveau/niveaux';
import { commencerDevant, SECRETS } from '../src/panneau/secrets';
import { AFFAIRES, piedsEn, type Affaire } from '../src/regles/monde';
import { avancerPartie, boiteAffaire, copierPartie, creerPartie, type Partie } from '../src/regles/partie';
import { reprendre, retenir } from '../src/regles/sauvegarde';
import { TEXTES } from '../src/textes';
import { RIEN } from './outils';
import { PLANS, poser } from './secrets';

function memoire(contenu: Record<string, string> = {}) {
  return { contenu, getItem: (c: string) => contenu[c] ?? null, setItem: (c: string, v: string) => void (contenu[c] = v) };
}
const interdite = (): never => {
  throw new Error('Mémoire interdite');
};
/** Kaka a les pieds juste sous cette affaire. */
function dessous(niveau: number, affaire: Affaire, taille = 33): Partie {
  const fiche = NIVEAUX[niveau]!;
  const o = fiche.monde.objets.find((x) => x.type === affaire)!;
  return poser(fiche, fiche.reglages, { x: o.x, y: o.y }, taille);
}

describe('Neuf affaires, trois par niveau', () => {
  it('chacune a son nom, et aucune ne sert deux fois', () => {
    const noms = NIVEAUX.flatMap((n) => [...n.affaires]);
    expect(noms).toEqual(['tongDroite', 'telephone', 'addition', 'badge', 'bouton', 'chaussette', 'botteGauche', 'bracelet', 'cleDeLaCabine']);
    expect(new Set(noms).size).toBe(noms.length);
    // Un dessin et un texte pour chacune, et rien qui traîne.
    expect([...NOMS_DES_AFFAIRES].sort()).toEqual([...noms].sort());
    expect(Object.keys(TEXTES.affaires).sort()).toEqual([...noms].sort());
  });
  it.each(NIVEAUX.map((n) => [n.nom, n] as const))('%s : la carte porte exactement une fois 1, 2 et 3', (_, { monde }) => {
    for (const a of AFFAIRES) expect(monde.objets.filter((o) => o.type === a), a).toHaveLength(1);
  });
  it('les textes sont ceux du document, au caractère près', () => {
    const dits = NIVEAUX.map(({ affaires }) => {
      const table = messagesDeKevin(affaires);
      return AFFAIRES.map((a) => {
        const m = new Messages(table);
        m.annoncer(a);
        return m.actuel;
      });
    });
    expect(dits).toEqual([
      ['La tong de Kévin. Il court toujours.', 'Le téléphone de Kévin. 47 appels de maman.', "L'addition du cassoulet. Tout s'explique."],
      ['Le badge de Kévin. Périmé depuis mardi.', "Le bouton de Kévin. Il ne l'a jamais lâché.", "La chaussette de Kévin. Seule dans l'espace."],
      ['La botte gauche de Kévin. Affaire classée.', 'Le bracelet de Kévin. Trois jours, porté neuf.', 'La clé de la cabine. Donc il y est encore.'],
    ]);
  });
  it('se voient de loin : le même liseré blanc, neuf dessins différents, un éclat toutes les 4 secondes', () => {
    const [blanc, vus] = [couleur('#FFFFFF'), new Set<string>()];
    for (const nom of NOMS_DES_AFFAIRES) {
      const c = dessinerAffaire(nom);
      expect([c.l, c.h]).toEqual([COTE_AFFAIRE, COTE_AFFAIRE]);
      vus.add(c.pixels.join());
      // De l'extérieur vers l'intérieur : le premier pixel de chaque rangée est blanc, le suivant est un trait sombre.
      for (let y = 2; y < c.h - 2; y++) {
        const x = Array.from({ length: c.l }, (_, i) => i).find((i) => c.lire(i, y) !== 0);
        if (x !== undefined) expect(c.lire(x, y), `${nom}, rangée ${y}`).toBe(blanc);
      }
    }
    expect(vus.size).toBe(9);
    expect(ECLAT.chaque).toBe(4);
  });
});

describe.each(NIVEAUX.flatMap((n, i) => AFFAIRES.map((a, k) => [n.nom, n.affaires[k]!, i, a] as const)))('%s, %s', (_, __, niveau, affaire) => {
  const { reglages, monde } = NIVEAUX[niveau]!;
  it('se ramasse une fois, et survit à une mort', () => {
    const p = dessous(niveau, affaire);
    const b = boiteAffaire(monde.objets.find((o) => o.type === affaire)!);
    p.kaka.y = b.bas + 1;
    const evenements = avancerPartie(p, RIEN, reglages);
    expect(evenements).toContain(affaire);
    expect([...p.trouvees]).toEqual([affaire]);
    // Ni points, ni grain, ni vie : seulement un souvenir.
    expect([p.grains, p.vies]).toEqual([0, reglages.vies.depart]);
    for (let n = 0; n < 5; n++) expect(avancerPartie(p, RIEN, reglages)).not.toContain(affaire);
    Object.assign(p, { etat: 'mort', attenteRetour: 0 });
    expect(avancerPartie(p, RIEN, reglages)).toContain('retour');
    expect([...p.trouvees]).toEqual([affaire]);
  });
  it('déjà trouvée, elle ne se ramasse plus', () => {
    const p = dessous(niveau, affaire);
    p.trouvees = new Set([affaire]);
    for (let n = 0; n < 10; n++) expect(avancerPartie(p, RIEN, reglages)).not.toContain(affaire);
  });
});

describe('La mémoire de Kévin', () => {
  const EGOUTS = NIVEAUX[0]!.affaires;
  it('écrit à l’instant même, par nom, et survit à une page fermée', () => {
    const m = memoire();
    new AffairesDeKevin(() => m).trouver('telephone');
    expect(m.contenu).toEqual({ 'kaka-affaires': 'telephone' });
    expect(new AffairesDeKevin(() => m).parmi(EGOUTS)).toEqual(['telephone']);
  });
  it('deux onglets : chacun ajoute, aucun n’efface', () => {
    const m = memoire();
    const [un, deux] = [new AffairesDeKevin(() => m), new AffairesDeKevin(() => m)];
    un.trouver('tongDroite');
    deux.trouver('addition');
    un.trouver('addition');
    expect(new AffairesDeKevin(() => m).parmi(EGOUTS)).toEqual(['tongDroite', 'addition']);
    expect(un.parmi(EGOUTS)).toEqual(['tongDroite', 'addition']);
  });
  it('garde les affaires d’un niveau qu’elle ne connaît pas encore', () => {
    const m = memoire({ 'kaka-affaires': 'peigneDuNiveauSept,badge' });
    new AffairesDeKevin(() => m).trouver('bouton');
    expect(m.contenu['kaka-affaires']).toBe('peigneDuNiveauSept,badge,bouton');
  });
  it('une case abîmée ne casse rien, et une mémoire interdite tient le temps de la visite', () => {
    for (const texte of ['', ',,,', '{"a":1}', '<b>', '1,2,3', 'x'.repeat(5000)]) expect(new AffairesDeKevin(() => memoire({ 'kaka-affaires': texte })).parmi(EGOUTS)).toEqual([]);
    const sans = new AffairesDeKevin(interdite);
    sans.trouver('tongDroite');
    expect(sans.parmi(EGOUTS)).toEqual(['tongDroite']);
  });
  it('ne touche ni aux records, ni aux cœurs, ni à l’aventure, ni aux parties, ni au son', () => {
    const { monde, reglages, cle } = NIVEAUX[1]!;
    const avant = { 'kaka-record': '12650', 'kaka-record-2': '9800', 'kaka-gagnes': '0,1', 'kaka-aventure': '12650/41', 'kaka-aventure-niveaux': '12650/41=egouts', 'kaka-son': 'non' };
    const m = memoire({ ...avant });
    new Sauvegardes(() => m).garder('seul', cle, retenir(creerPartie(monde, reglages)));
    const gardee = { ...m.contenu };
    const k = new AffairesDeKevin(() => m);
    for (const nom of NOMS_DES_AFFAIRES) k.trouver(nom);
    const { 'kaka-affaires': trouvees, ...reste } = m.contenu;
    expect(reste).toEqual(gardee);
    expect(trouvees!.split(',')).toHaveLength(9);
    expect(new MeilleurScore(() => m).valeur).toBe(12650);
    expect(new NiveauxGagnes(() => m).a(1)).toBe(true);
    expect(new Aventure(NIVEAUX.map((n) => n.cle), () => m).rang).toBe(1);
    expect(new ReglageDuSon(() => m)).toBeDefined();
    expect(reprendre(monde, reglages, new Sauvegardes(() => m).lire('seul', cle)!).grains).toBe(0);
  });
  it('les affaires ne comptent pas dans la sauvegarde d’une partie : son format n’a pas bougé', () => {
    const { monde, reglages } = NIVEAUX[0]!;
    const p = creerPartie(monde, reglages);
    const sans = JSON.stringify(retenir(p));
    const avec = copierPartie(p);
    avec.trouvees = new Set(AFFAIRES);
    expect(JSON.stringify(retenir(avec))).toBe(sans);
  });
});

describe('Les boutons de la page d’essai', () => {
  it('mènent devant chaque passage, chaque mur et chaque endroit à lest, comme les tests les comptent', () => {
    for (const { fiche, petits, murs, lests } of PLANS) expect(SECRETS[fiche.cle]!.map((g) => g.lieux.length)).toEqual([petits.length, murs.length, lests.length]);
  });
  it.each(NIVEAUX.flatMap((n) => SECRETS[n.cle]!.flatMap(({ taille, lieux }) => lieux.map((l) => [`${n.nom}, ${l.nom}`, n, l, taille] as const))))('%s : Kaka est posé là, et rien ne l’y blesse', (_, { monde, reglages }, lieu, taille) => {
    const p = commencerDevant(monde, reglages, lieu, taille, 7);
    const zone = monde.zones.find((z) => z.numero === lieu.zone)!;
    const la = piedsEn(zone.col + lieu.devant[0], zone.lig + lieu.devant[1]);
    for (let n = 0; n < 60; n++) avancerPartie(p, RIEN, reglages);
    expect(p.etat).toBe('jeu');
    expect(Math.hypot(p.kaka.x - la.x, p.kaka.y - la.y)).toBeLessThan(2);
  });
});
