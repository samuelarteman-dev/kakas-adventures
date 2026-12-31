// Les fesses géantes : elles descendent du haut de l'écran, visent là où Kaka sera, tirent la chasse et remontent.
// Tout leur hasard vient de la graine de la partie. Aucune fiche ne change sur place : on la remplace.
import { PAS, TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { prochainBattement } from './battement';
import { dureeDeLaHoule, lancerLaVague, vagueFinie, type Chasse, type Vague } from './chasse';
import { seTouchent, type Boite } from './ennemis';
import { semer, tirer, tirerEntre, tirerParmi, type Fil } from './hasard';
import type { Kaka } from './kaka';
import type { Monde } from './monde';
import { blesse, dureeDeChute, etendueDe, fenetreDe, solSous, type NomProjectile, type Projectile } from './projectiles';

export type Temperament = keyof Reglages['fesses']['temperaments'];
export const TEMPERAMENTS: readonly Temperament[] = ['presse', 'fontaine', 'constipe', 'raveuse', 'punk', 'licorne'];

/** Une paire de fesses. Le Régulier garde la première graine de vie, la Siffleuse vient quand Colombin l'appelle. */
export interface Paire {
  readonly numero: number;
  readonly nom: Temperament | 'regulier' | 'siffleuse';
  /** Seule au milieu, ou serrée d'un côté pendant une cohue. */
  readonly place: -1 | 0 | 1;
  /** « finit » : elle a tout lâché, et attend sa voisine pour tirer la chasse. */
  readonly phase: 'descend' | 'agit' | 'finit' | 'chasse' | 'remonte' | 'fuit';
  readonly debut: number;
  /** Écart entre son milieu et celui de l'écran, et là où elle glisse, en px. */
  readonly ecart: number;
  readonly cible: number;
  /** Combien de fois elle agira encore, et quand. */
  readonly reste: number;
  readonly prochaine: number;
  /** Le dernier départ prévu : pas de chasse avant. */
  readonly dernier: number;
  /** Les deux derniers tirages : jamais trois fois le même de suite. */
  readonly avant: readonly (NomProjectile | undefined)[];
  /** Appelée par la page d'essai : elle vient même là où personne ne vient. */
  readonly invitee?: true;
}

/** Tout ce qui se passe au-dessus de Kaka. */
export interface Fesses extends Fil {
  /** Ce que l'écran montre : son milieu, son bord haut, et l'avance de la caméra, en px. */
  milieu: number;
  haut: number;
  devant: number;
  /** De quel côté Kaka regarde. */
  sens: -1 | 1;
  /** Le couloir où l'on est. Quand il change, tout le monde s'en va. */
  lieu: number;
  paires: readonly Paire[];
  numero: number;
  /** Personne n'arrive avant cet instant. */
  suivante: number;
  /** Les deux derniers tempéraments tirés. */
  derniers: readonly Temperament[];
  chasse: Chasse | undefined;
  vague: Vague | undefined;
  /** Dans le mur : le début de la dernière montée d'un coup. */
  houle: number | undefined;
  /** Les emballages du décor que la vague a emportés. */
  laves: ReadonlySet<number>;
}

export type EvenementFesses = 'fesses' | 'contraction' | 'effort' | 'lache' | 'chasse' | 'vague' | 'cri';

/** Où l'on est, en px : les bords de l'endroit, ceux que l'écran peut montrer, et le bord haut de l'image, au plus haut et au plus bas. */
export interface Lieu {
  numero: number;
  genre: 'couloir' | 'mur' | 'rien';
  gauche: number;
  droite: number;
  vue: readonly [number, number];
  haut: number;
  bas: number;
}

export interface Contexte {
  temps: number;
  kaka: Kaka;
  boite: Boite;
  monde: Monde;
  /** Un couloir, le mur, ou rien : là, seules les invitées et la Siffleuse restent. */
  lieu: Lieu;
  /** Au calme, plus personne n'arrive, et celle qui est là finit. */
  calme: boolean;
  /** Deux paires à la fois. */
  cohue: boolean;
  /** La première graine de vie est là, et Kaka tourne autour. */
  regulier: boolean;
  /** Dans le mur, la surface du liquide. */
  surface: number | undefined;
  projectiles: readonly Projectile[];
}

export function creerFesses(graine: number, temps: number): Fesses {
  return {
    alea: semer(graine, 0), milieu: 0, haut: 0, devant: 0, sens: 1, lieu: -1, paires: [], numero: 0, suivante: temps, derniers: [],
    chasse: undefined, vague: undefined, houle: undefined, laves: new Set(),
  };
}

const borner = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), Math.max(min, max));
const entier = (fil: Fil, [min, max]: readonly [number, number]): number => Math.floor(tirerEntre(fil, min, max + 1));
const rythme = (c: Pick<Contexte, 'cohue'>): 0 | 1 => (c.cohue ? 1 : 0);
/** La même avance que la caméra : là où l'écran regarde, en px et en s. */
const [AVANCE, REACTION] = [34, 0.45];
/** Dans le mur, Kaka reste à cette hauteur de l'image, et l'image le suit sans hâte. */
const [KAKA_AU_MUR, GRIMPE] = [152, 0.2];

/** Suit l'écran, sans rien demander à l'affichage : la partie reste la même, image ou pas. */
function regarder(f: Fesses, { kaka, lieu }: Contexte): void {
  if (Math.abs(kaka.vx) > 30) {
    f.sens = kaka.vx < 0 ? -1 : 1;
    f.devant += (f.sens * AVANCE - f.devant) * (1 - Math.exp(-PAS / REACTION));
  }
  f.milieu = borner(kaka.x + f.devant, lieu.vue[0] + VUE_LARGEUR / 2, lieu.vue[1] - VUE_LARGEUR / 2);
  const voulu = lieu.genre === 'mur' ? borner(kaka.y - KAKA_AU_MUR, lieu.haut, lieu.bas) : lieu.bas;
  f.haut = f.lieu !== lieu.numero ? voulu : f.haut + (voulu - f.haut) * (1 - Math.exp(-PAS / GRIMPE));
}

/** De combien elle dépasse en haut de l'image, en px. */
export function depasse(p: Paire, temps: number, { fesses: r }: Reglages): number {
  const age = temps - p.debut;
  const vers = (duree: number): number => Math.min(1, Math.max(0, age / duree));
  const doux = (t: number): number => t * t * (3 - 2 * t);
  switch (p.phase) {
    case 'descend': return r.hauteur * doux(vers(p.nom === 'siffleuse' ? r.siffleuse.descente : r.descente));
    case 'remonte': return r.hauteur * (1 - doux(vers(r.remonte)));
    // Elle sursaute, puis file.
    case 'fuit': return r.hauteur * (1 - vers(r.fuite) ** 2);
    default: return r.hauteur;
  }
}

/** Ce que Kaka touche s'il les atteint par en dessous. Un peu large : le secret doit pouvoir se trouver. */
export function boiteFesses(f: Fesses, p: Paire, temps: number, reglages: Reglages): Boite {
  const demi = (p.nom === 'siffleuse' ? 0.4 : 1) * (reglages.fesses.largeur / 2) - 12;
  const x = f.milieu + p.ecart;
  return { gauche: x - demi, droite: x + demi, haut: f.haut - 200, bas: f.haut + depasse(p, temps, reglages) + 6 };
}

/** Jusqu'où elle peut glisser, à cette place. */
function limites(place: Paire['place'], genre: Contexte['lieu']['genre'], { fesses: r }: Reglages): readonly [number, number] {
  const bord = (VUE_LARGEUR - r.largeur) / 2;
  if (place !== 0) return place < 0 ? [-bord, -72] : [72, bord];
  // Le mur a deux parois : elle ne s'assoit pas dedans.
  return genre === 'mur' ? [48 - bord, bord - 48] : [-bord, bord];
}

function arriver(f: Fesses, nom: Paire['nom'], place: Paire['place'], c: Contexte, reglages: Reglages): Paire {
  const { fesses: r } = reglages;
  const [min, max] = limites(place, c.lieu.genre, reglages);
  const cible = borner(c.kaka.x - f.milieu, min, max);
  const reste = nom === 'presse' ? entier(f, [r.actions[1] - 1, r.actions[1]])
    : nom === 'fontaine' ? 2
    : nom === 'constipe' || nom === 'raveuse' || nom === 'siffleuse' ? 1
    : nom === 'licorne' ? r.actions[0]
    : nom === 'regulier' ? Infinity
    : entier(f, r.actions);
  f.numero++;
  return { numero: f.numero, nom, place, phase: 'descend', debut: c.temps, ecart: cible, cible, reste, prochaine: Infinity, dernier: 0, avant: [] };
}

/** Un tempérament, jamais un des deux derniers. */
function tirerTemperament(f: Fesses, { fesses }: Reglages): Temperament {
  const poids = { ...fesses.temperaments };
  for (const nom of f.derniers) poids[nom] = 0;
  // Un seul tempérament possible, dans les essais : il revient, faute de mieux.
  const nom = tirerParmi(f, Object.values(poids).some((n) => n > 0) ? poids : fesses.temperaments);
  f.derniers = [nom, ...f.derniers.slice(0, 1)];
  return nom;
}

/** L'endroit visé : pile là où il sera, autour, ou n'importe où à l'écran. */
function viser(f: Fesses, p: Paire, sera: number, c: Contexte, { fesses: r }: Reglages): number {
  if (p.nom === 'siffleuse' || p.nom === 'regulier') return c.kaka.x;
  const demi = VUE_LARGEUR / 2 - 12;
  const partout = (): number => f.milieu + tirerEntre(f, -demi, demi);
  if (p.nom === 'punk') return partout();
  const [vise, autour] = [r.vise[rythme(c)], r.autour[rythme(c)]];
  // Le Constipé n'a qu'un coup : il ne le gâche pas n'importe où, et il vise deux fois mieux.
  const seul = p.nom === 'constipe' && vise + autour > 0;
  const de = tirer(f) * (seul ? vise + autour : 100);
  const large = de < vise ? r.justesse : seul ? r.alentour / 2 : r.alentour;
  return de < vise + autour ? sera + tirerEntre(f, -large, large) : partout();
}

/** Ce qui tombe : jamais trois fois de suite la même chose. */
function tirerSorte(f: Fesses, p: Paire, reglages: Reglages): NomProjectile {
  if (p.nom === 'constipe' || p.nom === 'regulier') return 'caca';
  if (p.nom === 'fontaine') return 'pipi';
  const { pipi, caca, pq, emballage } = reglages;
  const repete = p.avant[0] !== undefined && p.avant[0] === p.avant[1] ? p.avant[0] : undefined;
  return tirerParmi(f, p.nom === 'punk' ? reglages.fesses.punk : { pipi: pipi.chances, caca: caca.chances, pq: pq.chances, emballage: emballage.chances }, repete);
}

/** Un bon endroit : pas dans un mur, pas à cheval sur une marche. Cherche au plus près de l'endroit voulu. */
function poserAuSol(x: number, demi: number, c: Contexte, haut: number): { x: number; sol: number; coule: boolean } {
  const [min, max] = [c.lieu.gauche + demi + 2, c.lieu.droite - demi - 2];
  let secours: { x: number; sol: number; coule: boolean } | undefined;
  for (let pas = 0; pas <= 160; pas += 4) {
    for (const cote of pas === 0 ? [0] : [-pas, pas]) {
      const ici = borner(x + cote, min, max);
      const milieu = solSous(c.monde, ici, haut);
      if (milieu.sol < haut + 40) continue;
      secours ??= { x: ici, ...milieu };
      if (milieu.coule || [-demi, demi - 1].every((d) => solSous(c.monde, ici + d, haut).sol === milieu.sol)) return { x: ici, ...milieu };
      if (pas > 24) return secours;
    }
  }
  return secours ?? { x: borner(x, min, max), ...solSous(c.monde, x, haut) };
}

/** Deux chutes qui blessent en même temps : au même endroit, ou à distance. Rend la place la plus proche, s'il y en a une. */
function ecarter(essai: Projectile, autres: readonly Projectile[], reglages: Reglages): number | undefined {
  const [debut, fin] = fenetreDe(essai, reglages);
  const demi = (etendueDe(essai, reglages).droite - etendueDe(essai, reglages).gauche) / 2;
  const { ecart } = reglages.fesses;
  const genants = autres.filter((a) => blesse(a) && fenetreDe(a, reglages)[0] < fin + 0.15 && fenetreDe(a, reglages)[1] > debut - 0.15);
  const tient = (x: number): boolean => genants.every((a) => {
    const e = etendueDe(a, reglages);
    return Math.abs(a.x - x) < 0.5 && !a.balaye && !essai.balaye || x - demi - e.droite >= ecart || e.gauche - (x + demi) >= ecart;
  });
  if (tient(essai.x)) return essai.x;
  const places = genants.flatMap((a) => {
    const e = etendueDe(a, reglages);
    return [a.x, e.droite + ecart + demi + 1, e.gauche - ecart - demi - 1];
  });
  return places.filter(tient).sort((a, b) => Math.abs(a - essai.x) - Math.abs(b - essai.x))[0];
}

/** Elle se contracte, et une ombre apparaît au sol, exactement là où ça va tomber. */
function annoncer(f: Fesses, p: Paire, depart: number, deja: readonly Projectile[], c: Contexte, reglages: Reglages): Projectile {
  const { temps, kaka } = c;
  const { fesses: r } = reglages;
  const haut = f.haut + r.hauteur - 8;
  let sorte: Projectile['sorte'] = p.nom === 'licorne' ? 'paillettes' : tirerSorte(f, p, reglages);
  const formes = {
    ...(p.nom === 'constipe' && { largeur: r.constipe.largeur }),
    ...(p.nom === 'fontaine' && { balaye: r.fontaine.balaye * (tirer(f) < 0.5 ? -1 : 1) }),
  };
  const base = c.surface ?? c.lieu.bas + VUE_HAUTEUR - 64;
  /** Le temps que ça mette à arriver à sa hauteur. Un jet qui balaye vise le milieu de son passage. */
  const chute = Math.max(0, dureeDeChute({ sorte, haut, sol: Math.min(base, kaka.y) - 10 }, reglages)) + (formes.balaye ? Math.abs(formes.balaye) / r.fontaine.vitesse / 4 : 0);
  // Dans le mur, il zigzague : on ne parie pas sur une longue ligne droite.
  const avance = kaka.vx * (depart + chute - temps);
  const sera = borner(kaka.x + (c.lieu.genre === 'mur' ? borner(avance, -48, 48) : avance), c.lieu.gauche + 20, c.lieu.droite - 20);
  const composer = (x: number): Projectile => {
    const demi = Math.max(sorte === 'caca' ? (formes.largeur ? r.constipe.largeurMarche : reglages.caca.largeurMarche) / 2 : 0, (etendueDe({ sorte, x, ...formes }, reglages).droite - x));
    const pose = c.surface === undefined ? poserAuSol(x, demi, c, haut) : { x: borner(x, c.lieu.gauche + 50 + demi, c.lieu.droite - 50 - demi), sol: c.surface, coule: true };
    return {
      sorte, de: p.numero, x: pose.x, haut, sol: sorte === 'paillettes' ? (c.surface === undefined ? pose.sol : kaka.y) - reglages.paillettes.hauteur : pose.sol, depart, annonce: temps,
      ...(sorte === 'caca' && formes.largeur && { largeur: formes.largeur }), ...(sorte === 'pipi' && formes.balaye && { balaye: formes.balaye }),
      ...(pose.coule && { coule: true }),
    };
  };
  const voulu = composer(viser(f, p, sera, c, reglages));
  if (!blesse(voulu)) return voulu;
  const place = ecarter(voulu, deja, reglages);
  if (place !== undefined) {
    const deplace = place === voulu.x ? voulu : composer(place);
    // Le sol l'a peut-être fait glisser un peu : on vérifie encore une fois.
    if (ecarter(deplace, deja, reglages) === deplace.x) return deplace;
  }
  sorte = p.avant[0] === 'pq' || (p.avant[0] !== 'emballage' && tirer(f) < 0.5) ? 'emballage' : 'pq';
  return composer(voulu.x);
}

/** Avance tout ce monde d'un pas. Rend ce qui vient de se passer, et la nouvelle liste de projectiles. */
export function avancerFesses(f: Fesses, c: Contexte, reglages: Reglages): { evenements: EvenementFesses[]; projectiles: readonly Projectile[] } {
  const { fesses: r } = reglages;
  const { temps, lieu } = c;
  const evenements: EvenementFesses[] = [];
  let { projectiles } = c;
  const { chasse: enCours, lieu: avant } = f;
  regarder(f, c);
  if (avant !== lieu.numero) {
    // Nouveau couloir : ceux d'avant restent derrière, et leurs ombres s'effacent.
    f.lieu = lieu.numero;
    f.paires = f.paires.filter((p) => p.invitee);
    projectiles = projectiles.filter((p) => p.de === 0 || p.depart <= temps || f.paires.some((q) => q.numero === p.de));
    // Au tout premier pas, rien à effacer : si une chasse gargouille déjà, c'est qu'un bouton d'essai l'a demandée.
    if (avant >= 0) Object.assign(f, { chasse: undefined, vague: undefined, houle: undefined, suivante: Math.max(f.suivante, temps + 0.6) });
    else f.suivante = Math.max(f.suivante, temps);
  }
  if (f.vague && vagueFinie(f.vague, temps, f.milieu, [lieu.gauche, lieu.droite], c.monde, reglages)) f.vague = undefined;
  if (f.houle !== undefined && temps - f.houle > dureeDeLaHoule(reglages)) f.houle = undefined;

  // Qui arrive ? Le Régulier n'attend personne, les autres attendent leur tour.
  const occupe = f.chasse !== undefined || f.vague !== undefined || f.houle !== undefined;
  if (lieu.genre !== 'rien' && f.paires.length === 0 && temps >= f.suivante - 1e-6 && !f.chasse) {
    if (c.regulier) f.paires = [arriver(f, 'regulier', 0, c, reglages)];
    else if (!c.calme) f.paires = (c.cohue ? ([-1, 1] as const) : ([0] as const)).map((place) => arriver(f, tirerTemperament(f, reglages), place, c, reglages));
    if (f.paires.length > 0) evenements.push('fesses');
  }
  // Une ruée commence : la paire déjà là se pousse, une deuxième s'assoit à côté.
  const [seule] = f.paires;
  if (c.cohue && !c.calme && !c.regulier && seule && f.paires.length === 1 && seule.place === 0 && !seule.invitee && (seule.phase === 'descend' || seule.phase === 'agit')) {
    const place = seule.ecart < 0 ? -1 : 1;
    f.paires = [{ ...seule, place }, arriver(f, tirerTemperament(f, reglages), place < 0 ? 1 : -1, c, reglages)];
    evenements.push('fesses');
  }

  const suite: Paire[] = [];
  for (const paire of f.paires) {
    let p: Paire = paire;
    const passer = (phase: Paire['phase']): void => void (p = { ...p, phase, debut: temps });
    const age = temps - p.debut + 1e-6;
    // Le secret : touchée par en dessous, elle sursaute, crie, et s'enfuit sans finir.
    if ((p.phase === 'descend' || p.phase === 'agit' || p.phase === 'finit') && seTouchent(c.boite, boiteFesses(f, p, temps, reglages))) {
      passer('fuit');
      projectiles = projectiles.filter((q) => q.de !== p.numero || q.depart <= temps);
      evenements.push('cri');
    }
    // Personne ne reste assis là où c'est calme, ni là où le Régulier a ses habitudes.
    const depart = !p.invitee && p.nom !== 'siffleuse' && (p.nom === 'regulier' ? !c.regulier : c.calme || c.regulier);
    switch (p.phase) {
      case 'descend':
        if (age < (p.nom === 'siffleuse' ? r.siffleuse.descente : r.descente)) break;
        passer('agit');
        if (p.nom === 'constipe') evenements.push('effort');
        p = { ...p, prochaine: p.nom === 'siffleuse' ? Infinity : p.nom === 'constipe' ? prochainBattement(temps + r.constipe.effort - 0.25, reglages) - r.constipe.avertissement : temps + tirerEntre(f, 0.05, 0.35) };
        break;
      case 'agit': {
        if (p.reste > 0 && !depart && temps >= p.prochaine - 1e-6) {
          const combien = p.nom === 'raveuse' ? 4 : 1;
          // Déjà trop de choses à l'écran : elle se retient.
          if (projectiles.length + combien > r.max) {
            p = { ...p, prochaine: temps + 0.25 };
            break;
          }
          const premier = p.nom === 'constipe' ? temps + r.constipe.avertissement : prochainBattement(temps + r.avertissement[rythme(c)], reglages);
          for (let i = 0; i < combien; i++) {
            const neuf = annoncer(f, p, premier + i * reglages.battement.duree, projectiles, c, reglages);
            projectiles = [...projectiles, neuf];
            const [min, max] = limites(p.place, lieu.genre, reglages);
            p = { ...p, dernier: neuf.depart, cible: borner(neuf.x - f.milieu, min, max), avant: neuf.sorte === 'paillettes' ? p.avant : [neuf.sorte, p.avant[0]] };
          }
          const [min, max] = [r.entreMin[rythme(c)], Math.max(r.entreMin[rythme(c)], r.entreMax[rythme(c)])];
          const entre = p.nom === 'regulier' ? r.regulier.toutesLes : p.nom === 'presse' ? min + tirer(f) * Math.min(0.2, max - min) : tirerEntre(f, min, max);
          p = { ...p, reste: p.reste - 1, prochaine: temps + entre };
          evenements.push('contraction');
        }
        if ((p.reste === 0 || depart) && temps > p.dernier + (p.nom === 'presse' ? 0 : 0.25)) passer('finit');
        break;
      }
      case 'remonte':
        if (age >= r.remonte) continue;
        break;
      case 'fuit':
        if (age >= r.fuite) continue;
        break;
    }
    // Elle glisse, jamais plus vite que permis, et se balade entre deux envies.
    const pas = r.glisse * PAS;
    if (p.phase === 'agit' || p.phase === 'finit') {
      if (Math.abs(p.cible - p.ecart) < 0.01 && temps > p.dernier) {
        const [min, max] = limites(p.place, lieu.genre, reglages);
        p = { ...p, cible: p.nom === 'regulier' ? borner(c.kaka.x - f.milieu, min, max) : tirerEntre(f, min, max) };
      }
      p = { ...p, ecart: p.ecart + borner(p.cible - p.ecart, -pas, pas) };
    }
    suite.push(p);
  }
  if (f.paires.length > 0 && suite.length === 0) f.suivante = Math.max(f.suivante, temps + tirerEntre(f, r.calmeMin[rythme(c)], Math.max(r.calmeMin[rythme(c)], r.calmeMax[rythme(c)])));
  f.paires = suite;

  // Quand tout le monde a fini, on tire la chasse, une seule fois pour tous. La Siffleuse, elle, file en douce.
  const assises = f.paires.filter((p) => p.phase !== 'fuit' && p.phase !== 'remonte');
  if (assises.length > 0 && assises.every((p) => p.phase === 'finit') && !occupe) {
    if (assises.every((p) => p.nom === 'siffleuse')) f.paires = f.paires.map((p) => (p.phase === 'finit' ? { ...p, phase: 'remonte', debut: temps } : p));
    else evenements.push(tirerLaChasse(f, temps));
  }
  if (enCours && f.chasse && temps - enCours.debut >= reglages.chasse.gargouille - 1e-6) {
    f.chasse = undefined;
    if (lieu.genre === 'mur') f.houle = temps;
    else f.vague = lancerLaVague(f.milieu, lieu.bas + VUE_HAUTEUR - 4 * TUILE, enCours.sens, temps, reglages);
    evenements.push('vague');
    f.paires = f.paires.map((p) => (p.phase === 'chasse' ? { ...p, phase: 'remonte', debut: temps } : p));
  }

  // Ce qui part : on note d'où, la paire a peut-être bougé depuis l'ombre.
  projectiles = projectiles.map((q) => {
    if (q.de === 0 || q.origine !== undefined || q.depart > temps + 1e-6) return q;
    const p = f.paires.find((a) => a.numero === q.de);
    evenements.push('lache');
    const x = p ? f.milieu + p.ecart : q.x;
    const demi = p?.nom === 'siffleuse' ? 14 : r.largeur / 2 - 36;
    const haut = c.surface === undefined ? q.haut : f.haut + r.hauteur - 8;
    return { ...q, origine: borner(q.x, x - demi, x + demi), haut, ...(c.surface !== undefined && q.sorte !== 'paillettes' && { sol: c.surface }) };
  });
  return { evenements, projectiles };
}

/** Clonk. Une main tire la chaîne, et tout gargouille. */
export function tirerLaChasse(f: Fesses, temps: number): 'chasse' {
  f.chasse = { debut: temps, sens: f.sens };
  f.paires = f.paires.map((p) => (p.phase === 'finit' ? { ...p, phase: 'chasse', debut: temps } : p));
  return 'chasse';
}

/** Colombin siffle : une petite paire passe la tête, si l'on peut dire, au-dessus de Kaka. */
export function siffler(f: Fesses, c: Contexte, reglages: Reglages): readonly Projectile[] | undefined {
  if (f.paires.some((p) => p.nom === 'siffleuse') || c.projectiles.length >= reglages.fesses.max) return undefined;
  regarder(f, c);
  const p: Paire = { ...arriver(f, 'siffleuse', 0, c, reglages), ecart: c.kaka.x - f.milieu, cible: c.kaka.x - f.milieu };
  const neuf = annoncer(f, p, prochainBattement(c.temps + reglages.fesses.siffleuse.avertissement, reglages), c.projectiles, c, reglages);
  f.paires = [...f.paires, { ...p, reste: 0, dernier: neuf.depart }];
  return [...c.projectiles, neuf];
}

/** Fait venir ce tempérament tout de suite, à la place de ceux qui sont là. Pour les essais. */
export function faireVenir(f: Fesses, nom: Temperament, c: Contexte, reglages: Reglages): readonly Projectile[] {
  regarder(f, c);
  const partis = new Set(f.paires.map((p) => p.numero));
  f.paires = [{ ...arriver(f, nom, 0, c, reglages), invitee: true }];
  f.derniers = [nom, ...f.derniers.slice(0, 1)];
  f.chasse = undefined;
  return c.projectiles.filter((q) => !partis.has(q.de) || q.depart <= c.temps);
}
