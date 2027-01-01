// Le chef d'orchestre : relie règles, affichage, son et commandes. Aucune règle du jeu ici.
import './apparence.css';
import { unBipEntre } from './affichage/alerte';
import { Allure } from './affichage/allure';
import { AnimationKaka } from './affichage/animation';
import { Camera } from './affichage/camera';
import { Decor } from './affichage/decor';
import { Ecran } from './affichage/ecran';
import { Effets } from './affichage/effets';
import { entreDeux } from './affichage/fluide';
import { Messages, messagesDeKevin } from './affichage/messages';
import { Oreilles, type Oreille } from './affichage/oreilles';
import { placeDuMessage, type PlaceMessage } from './affichage/place-message';
import { chronoLisible, dessinerCompteurs, dessinerDisquette, dessinerJeu, dessinerMessage } from './affichage/rendu';
import { Appuis } from './commandes/appuis';
import { brancherClavier } from './commandes/clavier';
import { Manette } from './commandes/commandes';
import { brancherTactile } from './commandes/tactile';
import type { Humeur } from './dessins/rats';
import { AffairesDeKevin, Aventure, MeilleurScore, NiveauxGagnes, ReglageDuSon, Sauvegardes, type Sauvegarde } from './memoire';
import type { Fiche, SceneDeFin } from './niveau/fiche';
import { NIVEAUX } from './niveau/niveaux';
import { BOUTONS, ecrireLaConfirmation, ecrireLAccueil, ecrireLAffiche, ecrireLaPage, ecrireLaPause, ecrireLAvis, ecrireLeDecompte, ecrireLeScore, ecrireLeSon, ECRANS, element, habiller, remplir, type AReprendre, type Infos } from './page';
import { creerPanneau, type Panneau } from './panneau/panneau';
import { CURSEURS, CURSEURS_FESTIVAL, CURSEURS_STATION } from './panneau/valeurs';
import { copierReglages, PAS, TUILE, VUE_LARGEUR, type Categorie } from './reglages';
import { DROP, dropEn, prochainBattement } from './regles/battement';
import { TEMPERAMENTS, type Temperament } from './regles/fesses';
import { nouvelleGraine } from './regles/hasard';
import { Horloge } from './regles/horloge';
import { categorieDe, imposerTaille, tailleAffichee } from './regles/kaka';
import { AFFAIRES, zoneEn } from './regles/monde';
import { lieuEn, QUARTIERS, quartierEn, voisinEn, type NomQuartier } from './niveau/quartiers';
import { commencerQuartier } from './panneau/aller';
import { commencerDevant, SECRETS } from './panneau/secrets';
import { eclatDe } from './son/eclat';
import { avancerPartie, bonusMaintenant, calculerScore, changerVies, commencerZone, copierPartie, creerPartie, etatDuBoss, inviter, lacherSur, lancerLaChasse, lancerRuee, plusDeBoss, secondesRestantes, type Evenement, type Fin, type Partie } from './regles/partie';
import { aRetenir, derniereBouee, reprendre, retenir, seReprend } from './regles/sauvegarde';
import { allumerLeLogo, dessinerAccueil, dessinerTourbillon, FOND, preparerAccueil } from './scenes/accueil';
import { dessinerBoucle } from './scenes/boucle';
import { BOUCLE, ENTREE, REPERES_BOUCLE, TOURBILLON, type Repere } from './scenes/deroule';
import { rideau } from './scenes/outils';
import { Couloir, type Etiquette } from './scenes/portes';
import { dessinerTitre } from './scenes/titre';
import { NOMS_DES_SCENES, type NomScene } from './scenes/vie-du-couple';
import { VieDuTitre } from './scenes/vie-du-titre';
import { clameurs } from './son/ambiance';
import { BRUIT_DE } from './son/bruitages';
import { bruitDuTitre } from './son/bruitages-titre';
import { Son, type NomMusique } from './son/moteur';
import { TEXTES } from './textes';

const scene = element('#scene');
const message = element('#message');
const tactile = element('#tactile');
const chiffres = element('#decompte');
const avis = element('#avis');
ecrireLaPage();

// Ce que la page retient : les records, les niveaux gagnés, et l'aventure en cours. Les trois niveaux sont ouverts à tout le monde.
const reglagesDe = NIVEAUX.map((n) => copierReglages(n.reglages));
const records = NIVEAUX.map((n) => new MeilleurScore(undefined, n.caseRecord));
const gagnes = new NiveauxGagnes();
const kevin = new AffairesDeKevin();
const grainsDe = NIVEAUX.map(({ monde }) => monde.objets.filter((o) => o.type === 'grain').length);
// Un niveau gagné avant que les cœurs existent a droit au sien.
records.forEach((r, i) => r.prouveUneVictoire(grainsDe[i]!) && gagnes.gagner(i));
const aventure = new Aventure(NIVEAUX.map((n) => n.cle));
const sauvegardes = new Sauvegardes();
/** Les trois vies à la suite, ou un seul niveau choisi derrière sa porte. */
let mode: Sauvegarde['mode'] = 'aventure';
/** Une partie lancée depuis le panneau de la page d'essai ne touche à aucune sauvegarde. */
let partieDEssai = false;

// Le niveau du moment, et tout ce qui va avec lui.
let rang = aventure.rang;
let fiche = NIVEAUX[rang]!;
let reglages = reglagesDe[rang]!;
let record = records[rang]!;
const messagesDe = (f: Fiche): Messages => new Messages({ ...f.messages, ...messagesDeKevin(f.affaires) });
let messages = messagesDe(fiche);
/** Les décors d'un seul niveau à la fois : ceux des autres ne prennent ni temps ni mémoire. */
let decor = new Decor(fiche.monde);
habiller(rang);
const oreilles = new Oreilles();
/** Une partie neuve. Dans un niveau qui tire au sort, chacune a sa graine. Ailleurs, on ne dérange pas le hasard. */
const neuve = (): Partie => avecKevin(creerPartie(fiche.monde, reglages, undefined, graine()));
/** Ce qui est déjà trouvé l'est pour toutes les parties : neuve, reprise ou d'essai. */
function avecKevin(nouvelle: Partie): Partie {
  const deja = kevin.parmi(fiche.affaires);
  nouvelle.trouvees = new Set(AFFAIRES.filter((_, i) => deja.includes(fiche.affaires[i]!)));
  return nouvelle;
}
const graine = (): number | undefined => (fiche.monde.regles.hasard ? nouvelleGraine(Math.random()) : undefined);
let partie = neuve();
/** La partie au pas de calcul précédent, pour un mouvement fluide à l'écran. */
let precedente = partie;
const horloge = new Horloge();
const manette = new Manette();
const ecran = new Ecran(element<HTMLCanvasElement>('#jeu'), scene);
const allure = new Allure();
const camera = new Camera();
const effets = new Effets();
effets.habits = fiche.habits;
const animation = new AnimationKaka();
const reglageDuSon = new ReglageDuSon();
const son = new Son(reglageDuSon);

// Où on en est. L'aventure : l'écran titre, la chasse, puis les vies l'une après l'autre, et la boucle.
// Un seul niveau : les trois portes, l'entrée dans une cabine, l'affiche, l'ouverture, le jeu, une fin, le score.
type Etape = 'accueil' | 'tourbillon' | 'portes' | 'entree' | 'titre' | 'reincarnation' | 'ouverture' | 'jeu' | 'fin' | 'score' | 'boucle';
let etape: Etape = 'accueil';
/** Temps passé dans cette étape, en s. */
let age = 0;
/** Horloge des petites animations du jeu. */
let anime = 0;
let enPause = false;
let enPortrait = false;
/** Après « Reprendre » : 3, 2, 1. Temps restant, en s. Rien ne bouge encore. */
let decompte = 0;
const DECOMPTE = 1.5;
/** Ce que fera « Oui, je recommence », tant que la question est posée. */
let confirmation: { agir(): void; depuis: HTMLElement } | undefined;
/** Tout est arrêté : le jeu, le chrono, les images et le son. */
const fige = (): boolean => enPause || enPortrait || decompte > 0;
const auDoigt = window.matchMedia('(pointer: coarse)');
let doigtVu = auDoigt.matches;

// Les écrans et leurs boutons : au doigt, à la souris ou au clavier.
const appuis = new Appuis();
function choisir(bouton: HTMLElement): void {
  if (!doigtVu) bouton.focus({ preventScroll: true, focusVisible: appuis.auClavier } as FocusOptions);
}
/** La porte choisie, de 0 à 2. */
let porte = rang;
const couloir = new Couloir();
let etiquettes: Etiquette[] = [];
/** Qui demande moins d'animations à son appareil : flammes fixes, pas de tremblement, des fesses qui descendent doucement. */
const calmement = window.matchMedia('(prefers-reduced-motion: reduce)');
const confort = { calme: calmement.matches };
calmement.addEventListener('change', () => (confort.calme = calmement.matches));
/** Tout ce qui vit sur l'écran titre. Il renaît à chaque retour. */
let titre = new VieDuTitre(1, confort);
/** Le couple ne fait aucun bruit avant un premier geste, même si le navigateur laisse déjà passer la musique. */
let unGeste = false;
/** Où est la souris sur l'écran titre, en px du jeu. */
let souris: { x: number; y: number } | undefined;

const SCENES: readonly Etape[] = ['reincarnation', 'ouverture', 'fin', 'boucle'];
/** En ms : le temps de voir un écran avant qu'il obéisse. */
const attente = (e: Etape): number => (e === 'score' || SCENES.includes(e) ? 700 : 450);
/** La pause s'ouvre en jeu et dans les cinématiques. */
const seMetEnPause = (): boolean => etape === 'jeu' || SCENES.includes(etape);

/** Les boutons entre lesquels les flèches se promènent. Le premier est celui d'Entrée et de la barre d'espace. */
function boutonsDuMoment(): readonly HTMLElement[] {
  const visibles = (...boutons: HTMLElement[]): HTMLElement[] => boutons.filter((b) => !b.hidden);
  if (confirmation) return [BOUTONS.non, BOUTONS.oui];
  if (enPause) return visibles(BOUTONS.reprendre, BOUTONS.scene, BOUTONS.recommencer, BOUTONS.musique, BOUTONS.bruitages, BOUTONS.quitter);
  switch (etape) {
    case 'accueil': return visibles(BOUTONS.aventure, BOUTONS.zero, BOUTONS.niveaux);
    case 'portes': return BOUTONS.portes;
    case 'titre': return visibles(BOUTONS.bouee, BOUTONS.depart);
    case 'score': return visibles(BOUTONS.suite, BOUTONS.autre);
    default: return SCENES.includes(etape) ? [BOUTONS.passer] : [];
  }
}
const principal = (): HTMLElement | undefined => (etape === 'portes' && !confirmation ? BOUTONS.portes[porte] : boutonsDuMoment()[0]);

const FLECHES: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
  const pas = FLECHES[e.key];
  if (pas) {
    const boutons = boutonsDuMoment();
    if (boutons.length < 2) return;
    const ici = boutons.indexOf(document.activeElement as HTMLElement);
    const depart = ici >= 0 ? ici : etape === 'portes' ? porte : pas > 0 ? 0 : 1;
    // Le menu de la pause fait le tour : flèche haut depuis « Reprendre » mène à « Sauvegarder et quitter ».
    const tour = enPause && !confirmation;
    const suivant = boutons[tour ? (depart + pas + boutons.length) % boutons.length : Math.min(boutons.length - 1, Math.max(0, depart + pas))]!;
    return suivant.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
  }
  // Un clic à côté fait perdre le bouton choisi : Entrée et espace marchent quand même.
  if (e.repeat || (e.key !== 'Enter' && e.key !== ' ') || document.activeElement instanceof HTMLButtonElement) return;
  const bouton = principal();
  if (!bouton) return;
  // Cette touche a servi : elle ne fait pas sauter Kaka en plus.
  e.preventDefault();
  e.stopImmediatePropagation();
  bouton.click();
});

function changerEtape(nouvelle: Etape): void {
  etape = nouvelle;
  age = 0;
  appuis.changer(attente(nouvelle));
  fermerLaPause();
  avis.hidden = true;
  manette.toutRelacher();
  horloge.vider();
  montrerLesBoutons();
  regarderLeSon();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  // Le clavier attend un peu lui aussi : Entrée ou espace agissent sur le bouton principal.
  window.setTimeout(() => {
    const bouton = etape === nouvelle && !fige() ? principal() : undefined;
    if (bouton && !(document.activeElement instanceof HTMLButtonElement)) choisir(bouton);
  }, attente(nouvelle));
}

/** Le panneau de réglages de la page d'essai, tout en bas de ce fichier. Absent du jeu normal. */
let panneau: Panneau | undefined;

/** Change de niveau. Ses décors se préparent ensuite, une zone par image. */
function choisirNiveau(nouveau: number): void {
  if (nouveau === rang) return;
  rang = nouveau;
  fiche = NIVEAUX[rang]!;
  reglages = reglagesDe[rang]!;
  record = records[rang]!;
  messages = messagesDe(fiche);
  effets.habits = fiche.habits;
  decor = new Decor(fiche.monde);
  partie = neuve();
  couper();
  habiller(rang);
  panneau?.montrerNiveau(rang);
}

function montrerLesBoutons(): void {
  ECRANS.accueil.hidden = etape !== 'accueil' && etape !== 'tourbillon';
  ECRANS.accueil.classList.toggle('aspire', etape === 'tourbillon');
  ECRANS.portes.hidden = etape !== 'portes';
  ECRANS.titre.hidden = etape !== 'titre';
  ECRANS.score.hidden = etape !== 'score';
  BOUTONS.passer.hidden = !SCENES.includes(etape) || enPause;
  BOUTONS.retour.hidden = !(etape === 'portes' || etape === 'titre' || (etape === 'score' && mode === 'aventure'));
  // Dans une cinématique, il ne reste que le bouton pause.
  tactile.hidden = !seMetEnPause() || !doigtVu;
  tactile.classList.toggle('en-scene', etape !== 'jeu');
}

/** Kaka change de place d'un coup : rien à lisser, la caméra le suit d'un coup aussi. */
function couper(): void {
  precedente = partie;
  camera.couper();
}

function commencer(nouvelle: Partie): void {
  partie = avecKevin(nouvelle);
  messages.vider();
  effets.vider();
  oreilles.vider();
  changerEtape('jeu');
  couper();
}

/** Une partie neuve attend, l'écran est propre. */
function ranger(): void {
  partie = neuve();
  messages.vider();
  effets.vider();
  oreilles.vider();
  couper();
}

/** L'écran titre de tout le jeu. `instant` : son âge, quand la boucle s'est déjà posée dessus. */
function allerAccueil(instant = 0): void {
  mode = 'aventure';
  partieDEssai = false;
  // Les décors de la première vie à jouer se préparent derrière lui.
  choisirNiveau(aventure.enCours ? aventure.rang : 0);
  ranger();
  const attendue = partieSauvee('aventure', rang);
  // Une vie réussie, et la suivante pas encore commencée : rien à remettre en place, mais bien une aventure à reprendre.
  ecrireLAccueil(attendue ? aReprendre('aventure', attendue) : aventure.enCours ? { bouton: remplir(TEXTES.reprendreALaVie, { vie: rang + 1 }), detail: fiche.nom } : undefined);
  changerEtape('accueil');
  age = instant;
  titre = new VieDuTitre(nouvelleGraine(Math.random()), confort);
  titre.avancer(instant);
}

/** Met la partie à l'abri. Vrai si elle l'est. Reprendre saute les cinématiques : pendant qu'elles jouent, on retient le début du niveau. */
function sauver(): boolean {
  if (partieDEssai || !(etape === 'jeu' || etape === 'reincarnation' || etape === 'ouverture') || !seReprend(partie)) return false;
  return sauvegardes.garder(mode, fiche.cle, retenir(partie), mode === 'aventure' ? aventure.avant : []);
}

/** La partie sauvegardée, Kaka déjà à sa bouée. Illisible ou absente : rien, et le jeu continue sans elle. */
function partieSauvee(de: Sauvegarde['mode'], niveau: number): Partie | undefined {
  const { cle, monde } = NIVEAUX[niveau]!;
  const retenu = sauvegardes.lire(de, cle, de === 'aventure' ? aventure.avant : []);
  try {
    return retenu && reprendre(monde, reglagesDe[niveau]!, retenu);
  } catch {
    return undefined;
  }
}

/** Le bouton qui la reprend : « Reprendre à la bouée », et dessous « Vie 2, La quarantaine, 1:58 ». Sans bouée, il ne la promet pas. */
function aReprendre(de: Sauvegarde['mode'], sauvee: Partie): AReprendre {
  const vie = rang + 1;
  const ou = `${lieuEn(sauvee.modele, sauvee.passage.position)}, ${chronoLisible(secondesRestantes(sauvee))}`;
  if (derniereBouee(sauvee)) return { bouton: TEXTES.reprendreALaBouee, detail: de === 'aventure' ? `${remplir(TEXTES.vie, { vie })}, ${ou}` : ou };
  return { bouton: de === 'aventure' ? remplir(TEXTES.reprendreALaVie, { vie }) : TEXTES.reprendre, detail: ou };
}

/** Kaka est à sa bouée, sans cinématique. Rien ne bouge avant la première touche. */
function reprendreLaPartie(sauvee: Partie): void {
  partieDEssai = false;
  commencer(sauvee);
}

/** Chaque bouton tourne autour du siphon pendant que l'eau l'avale : il lui faut savoir où il est. */
function viserLeSiphon(): void {
  const cadre = ECRANS.accueil.getBoundingClientRect();
  const px = cadre.width / VUE_LARGEUR;
  for (const bouton of ECRANS.accueil.querySelectorAll<HTMLElement>('.bouton')) {
    const b = bouton.getBoundingClientRect();
    bouton.style.setProperty('--vers-x', `${cadre.left + FOND.siphon.x * px - b.left - b.width / 2}px`);
    bouton.style.setProperty('--vers-y', `${cadre.top + FOND.siphon.y * px - b.top - b.height / 2}px`);
  }
}

/** La chasse part, et l'aventure avec. */
function tirerLaChasse(): void {
  viserLeSiphon();
  changerEtape('tourbillon');
  son.bruit('chasse');
}

/** La vie suivante de l'aventure. La première commence dans les égouts, les autres par un passage : on renaît ailleurs. */
function lancerLaVie(): void {
  mode = 'aventure';
  partieDEssai = false;
  choisirNiveau(aventure.rang);
  ranger();
  if (rang === 0) ouvrir();
  else renaitre();
}

function renaitre(): void {
  son.demarrer();
  if (!fiche.reincarnation) return ouvrir();
  const { depart, musique } = fiche.reincarnation;
  if (depart !== undefined) son.recommencerMusique(musique(0)!, depart);
  changerEtape('reincarnation');
}

/** « Kévin : 1 / 3 ». */
const compteurDeKevin = ({ affaires }: Fiche): string => remplir(TEXTES.kevin, { trouvees: kevin.parmi(affaires).length, total: affaires.length });

function allerAuxPortes(): void {
  if (etape !== 'accueil') porte = rang;
  etiquettes = NIVEAUX.map((n, i) => {
    const record = records[i]!.valeur ? remplir(TEXTES.record, { score: records[i]!.valeur }) : undefined;
    const etiquette = { nom: `${i + 1}. ${n.nom}`, record, kevin: compteurDeKevin(n), gagne: gagnes.a(i) };
    BOUTONS.portes[i]!.ariaLabel = `${etiquette.nom}${etiquette.gagne ? ', gagné' : ''}${record ? `. ${record}` : ''}. ${etiquette.kevin}`;
    return etiquette;
  });
  changerEtape('portes');
}

function entrer(i: number): void {
  if (!appuis.pret) return;
  porte = i;
  son.demarrer();
  changerEtape('entree');
  son.bruit((['porteEgouts', 'porteStation', 'porteFestival'] as const)[i]!);
}

/** L'affiche du niveau choisi, avec sa musique. */
function allerALAffiche(): void {
  mode = 'seul';
  partieDEssai = false;
  choisirNiveau(porte);
  ranger();
  const attendue = partieSauvee('seul', rang);
  ecrireLAffiche(fiche.affiche.sousTitre, record.valeur, attendue && aReprendre('seul', attendue));
  changerEtape('titre');
}

/** `enchaine` : la réincarnation vient de finir, sa musique continue si c'est déjà la bonne. */
function ouvrir(enchaine = false): void {
  const debut = enchaine ? (fiche.ouverture.enchaine ?? 0) : 0;
  if (!enchaine || fiche.reincarnation?.depart === undefined) son.recommencerMusique(fiche.musiques.ouverture, (fiche.ouverture.depart ?? 0) + debut);
  changerEtape('ouverture');
  age = debut;
}

function passer(): void {
  if (!appuis.pret) return;
  if (etape === 'reincarnation') ouvrir();
  else if (etape === 'ouverture') commencer(neuve());
  else if (etape === 'fin') montrerScore();
  else if (etape === 'boucle') allerAccueil();
}

/** Un écran en arrière. */
function revenir(): void {
  if (!appuis.pret) return;
  if (etape === 'portes' || (etape === 'score' && mode === 'aventure')) allerAccueil();
  else if (etape === 'titre' || etape === 'score') allerAuxPortes();
}

let fin: Fin = { type: 'entier', score: 0, grains: 0, secondes: 0, taille: 100 };
let categorieFinale: Categorie = 'gros';
/** Kaka a perdu sa dernière vie : la fin se joue avec ce qu'il en reste. */
let enRestes = false;
/** La scène de la fin en cours. Les règles d'un niveau ne donnent que des fins de sa fiche. */
const sceneDeFin = (): SceneDeFin => fiche.fins[fin.type]!;

const estHeureuse = (): boolean => fin.type === 'entier' || fin.type === 'grain';

let nouveauRecord = false;
/** La vie est finie : tout se compte à l'instant même. Fermer la page pendant la dernière scène ne fait rien perdre. */
function compter(): void {
  nouveauRecord = record.proposer(fin.score, reglages.score.grain);
  if (!partieDEssai) sauvegardes.effacer(mode, fiche.cle);
  if (!estHeureuse()) return;
  gagnes.gagner(rang);
  if (mode === 'aventure') aventure.reussir(rang, { score: fin.score, grains: fin.grains });
}

function montrerScore(): void {
  const { titre, texte } = sceneDeFin();
  const heureuse = estHeureuse();
  const vie = rang + 1;
  const lignes = { titre, recit: texte, score: remplir(TEXTES.score, { score: fin.score }), record: nouveauRecord ? TEXTES.nouveauRecord : remplir(TEXTES.record, { score: record.valeur }) };
  const total = remplir(TEXTES.scoreTotal, { score: aventure.score });
  if (mode === 'seul') ecrireLeScore({ ...lignes, suite: TEXTES.rejouer, autre: true });
  else if (!heureuse) ecrireLeScore({ ...lignes, vie: remplir(TEXTES.vieRatee, { vie }), suite: TEXTES.retenter, autre: false });
  else if (!aventure.finie) ecrireLeScore({ ...lignes, vie: remplir(TEXTES.vieReussie, { vie }), record: total, suite: TEXTES.suivante, autre: false });
  // Après le festival, l'écran de score devient un bilan.
  else ecrireLeScore({ vie: remplir(TEXTES.vieReussie, { vie }), titre: TEXTES.bilan, score: total, record: remplir(TEXTES.grains, { grains: aventure.grains, total: grainsDe.reduce((a, b) => a + b, 0) }), suite: TEXTES.suivante, autre: false });
  changerEtape('score');
}

/** Le grand bouton de l'écran de score. */
function continuer(): void {
  if (!appuis.pret) return;
  son.demarrer();
  if (mode === 'seul') {
    son.bruit('chasse');
    porte = rang;
    allerALAffiche();
  } else if (!estHeureuse()) commencer(neuve());
  else if (aventure.finie) changerEtape('boucle');
  else lancerLaVie();
}

/** Ce que dit la pause. Dans une cinématique, ni score ni bouée. */
function infosDeLaPause(): Infos {
  const refus = !partieDEssai && sauvegardes.refusees;
  // La boucle joue quand l'aventure est finie : il n'y a plus ni niveau, ni vie à recommencer.
  const base = { refus, essai: partieDEssai, scene: etape !== 'jeu', vie: etape !== 'boucle' };
  const niveau = `${rang + 1}. ${fiche.nom}`;
  if (etape !== 'jeu') return { ...base, ...(etape !== 'boucle' && { lieu: niveau }) };
  const { kaka, modele, passage, grains } = partie;
  const bouee = derniereBouee(partie);
  return {
    ...base,
    lieu: `${niveau}, ${lieuEn(modele, kaka, passage.position)}`,
    score: calculerScore(grains, 0, 0, reglages),
    grains,
    total: grainsDe[rang]!,
    kevin: compteurDeKevin(fiche),
    bonus: bonusMaintenant(partie, reglages),
    ...(mode === 'aventure' && { avant: aventure.score }),
    record: record.valeur,
    bouee: bouee ? remplir(TEXTES.derniereBouee, { lieu: lieuEn(modele, bouee)! }) : TEXTES.pasDeBouee,
  };
}

/** Tout se fige, et la partie se met à l'abri. Pendant le décompte aussi. */
function ouvrirLaPause(): void {
  if (enPause || !seMetEnPause()) return;
  enPause = true;
  decompte = 0;
  chiffres.hidden = true;
  sauver();
  ecrireLaPause(infosDeLaPause());
  ECRANS.pause.hidden = false;
  manette.toutRelacher();
  horloge.vider();
  montrerLesBoutons();
  regarderLeSon();
  lacherLeBouton();
  choisir(BOUTONS.reprendre);
}

/** La pause, la question et le décompte s'en vont d'un coup, sans rien relancer. */
function fermerLaPause(): void {
  [enPause, decompte, confirmation] = [false, 0, undefined];
  for (const ecran of [ECRANS.pause, ECRANS.confirmer, chiffres]) ecran.hidden = true;
}

/** « Reprendre ». En jeu, 3, 2, 1 : le temps de replacer ses doigts. */
function quitterLaPause(): void {
  if (!enPause) return;
  fermerLaPause();
  if (etape === 'jeu') decompte = DECOMPTE;
  compterALEnvers(0);
  manette.toutRelacher();
  horloge.vider();
  montrerLesBoutons();
  regarderLeSon();
  lacherLeBouton();
  if (etape !== 'jeu') choisir(BOUTONS.passer);
}

function compterALEnvers(ecoule: number): void {
  if (decompte <= 0) return;
  decompte = Math.max(0, decompte - ecoule);
  chiffres.hidden = decompte === 0;
  if (decompte > 0) return ecrireLeDecompte(Math.ceil((decompte / DECOMPTE) * 3));
  // Un saut appuyé puis relâché pendant le décompte ne part pas tout seul. Une touche encore tenue, oui.
  manette.oublierLesBrefs();
  horloge.vider();
  regarderLeSon();
}

const lacherLeBouton = (): void => {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
};

/** « Tu perdras tout… » Le bouton prudent est choisi d'avance, et un double appui ne répond pas à la question. */
function demander(texte: string, depuis: HTMLElement, agir: () => void): void {
  confirmation = { agir, depuis };
  ecrireLaConfirmation(texte);
  ECRANS.pause.hidden = true;
  ECRANS.confirmer.hidden = false;
  appuis.changer(350);
  lacherLeBouton();
  choisir(BOUTONS.non);
}
function repondre(oui: boolean): void {
  if (!confirmation || (oui && !appuis.pret)) return;
  const { agir, depuis } = confirmation;
  confirmation = undefined;
  ECRANS.confirmer.hidden = true;
  ECRANS.pause.hidden = !enPause;
  lacherLeBouton();
  if (oui) agir();
  else choisir(depuis);
}

/** Cette vie repart de son début. Juste après une fin heureuse, elle ne compte plus. */
function recommencerLaVie(): void {
  if (etape === 'fin' && mode === 'aventure' && estHeureuse()) aventure.reprendreA(rang);
  if (!partieDEssai) sauvegardes.effacer(mode, fiche.cle);
  commencer(neuve());
}

/** Retour à l'écran titre. Un mot dit si la partie est à l'abri. */
function sauverEtQuitter(): void {
  const [enJeu, aLAbri] = [etape === 'jeu', sauver()];
  let mot: string | undefined;
  if (!partieDEssai && sauvegardes.refusees) mot = TEXTES.refus;
  // Une dernière vie déjà perdue n'a plus rien à sauver. Après une fin, le score est déjà retenu.
  else if (aLAbri || (!partieDEssai && !enJeu)) mot = enJeu && derniereBouee(partie) ? TEXTES.sauvegarde : TEXTES.sauvegardeSansBouee;
  allerAccueil();
  if (!mot) return;
  ecrireLAvis(mot);
  avis.hidden = false;
  window.clearTimeout(finDeLAvis);
  finDeLAvis = window.setTimeout(() => (avis.hidden = true), 2000);
}
let finDeLAvis = 0;

function regarderLeSens(): void {
  const portrait = auDoigt.matches && window.innerHeight > window.innerWidth;
  if (portrait === enPortrait) return;
  enPortrait = portrait;
  ECRANS.portrait.hidden = !portrait;
  // Au retour, « Reprendre » laisse le temps de replacer ses pouces.
  if (portrait) ouvrirLaPause();
  regarderLeSon();
}

/** Tout se tait pendant la pause et son décompte, en portrait, ou quand la page est cachée. */
function regarderLeSon(): void {
  if (fige() || document.hidden) son.suspendre();
  else son.reprendre();
}

const ajuster = (): void => {
  regarderLeSens();
  ecran.ajuster();
};
new ResizeObserver(ajuster).observe(scene);
window.addEventListener('resize', ajuster);

window.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || doigtVu) return;
  doigtVu = true;
  montrerLesBoutons();
});
brancherTactile(tactile, manette);
brancherClavier(manette, (echap) => {
  if (confirmation) repondre(false);
  else if (enPause) quitterLaPause();
  else if (seMetEnPause()) ouvrirLaPause();
  else if (echap) revenir();
});
element('#bouton-pause').addEventListener('pointerdown', ouvrirLaPause);
BOUTONS.aventure.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'accueil') return;
  son.demarrer();
  const attendue = partieSauvee('aventure', rang);
  if (attendue) return reprendreLaPartie(attendue);
  if (!aventure.enCours) aventure.repartir();
  tirerLaChasse();
});
BOUTONS.zero.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'accueil') return;
  son.demarrer();
  demander(TEXTES.perdreLAventure, BOUTONS.zero, () => {
    sauvegardes.effacer('aventure', fiche.cle);
    aventure.repartir();
    tirerLaChasse();
  });
});
BOUTONS.niveaux.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'accueil') return;
  son.demarrer();
  allerAuxPortes();
});
// Un clic ou un doigt sur Kaka, sur Kakette ou sur les fesses. Les boutons passent toujours devant.
const placeDe = (e: PointerEvent): { x: number; y: number } | undefined => {
  if (etape !== 'accueil' || (e.target as Element).closest('button')) return undefined;
  const cadre = ECRANS.accueil.getBoundingClientRect();
  return { x: ((e.clientX - cadre.left) / cadre.width) * VUE_LARGEUR, y: ((e.clientY - cadre.top) / cadre.width) * VUE_LARGEUR };
};
const sousLePointeur = ({ x, y }: { x: number; y: number }) => titre.couple.quiEstLa(x, y, VUE_LARGEUR / ECRANS.accueil.getBoundingClientRect().width);
ECRANS.accueil.addEventListener('pointerdown', (e) => {
  const place = placeDe(e);
  const cible = place && sousLePointeur(place);
  if (!cible) return;
  for (const bruit of cible === 'fesses' ? titre.couple.pincer() : titre.couple.toucher(cible)) son.bruit(bruitDuTitre(bruit));
});
ECRANS.accueil.addEventListener('pointermove', (e) => (souris = e.pointerType === 'mouse' ? placeDe(e) : undefined));
ECRANS.accueil.addEventListener('pointerleave', () => (souris = undefined));
BOUTONS.portes.forEach((bouton, i) => {
  // La souris qui passe, la flèche ou le doigt qui se pose : la porte s'ouvre un peu plus, et on entend son monde.
  for (const geste of ['focus', 'pointerdown']) bouton.addEventListener(geste, () => (porte = i));
  bouton.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && (porte = i));
  bouton.addEventListener('click', () => entrer(i));
});
BOUTONS.bouee.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'titre') return;
  son.demarrer();
  const attendue = partieSauvee('seul', rang);
  if (attendue) reprendreLaPartie(attendue);
});
BOUTONS.depart.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'titre') return;
  son.demarrer();
  if (BOUTONS.bouee.hidden) return ouvrir();
  // Une partie attend à sa bouée : on ne la jette pas sur un clic.
  demander(TEXTES.perdreLaVie, BOUTONS.depart, () => {
    sauvegardes.effacer('seul', fiche.cle);
    ouvrir();
  });
});
BOUTONS.passer.addEventListener('click', passer);
BOUTONS.retour.addEventListener('click', revenir);
BOUTONS.reprendre.addEventListener('click', quitterLaPause);
BOUTONS.scene.addEventListener('click', () => {
  quitterLaPause();
  passer();
});
BOUTONS.recommencer.addEventListener('click', () => demander(TEXTES.perdreLaVie, BOUTONS.recommencer, recommencerLaVie));
BOUTONS.quitter.addEventListener('click', sauverEtQuitter);
BOUTONS.non.addEventListener('click', () => repondre(false));
BOUTONS.oui.addEventListener('click', () => repondre(true));
BOUTONS.suite.addEventListener('click', continuer);
BOUTONS.autre.addEventListener('click', () => appuis.pret && allerAuxPortes());
// Une fenêtre en arrière-plan, un onglet caché : tout se fige.
window.addEventListener('blur', () => {
  manette.toutRelacher();
  ouvrirLaPause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    ouvrirLaPause();
    sauver();
  }
  regarderLeSon();
});
// La page se ferme. C'est un filet de plus, jamais le seul : une batterie vide ne prévient pas.
window.addEventListener('pagehide', sauver);

const changerLeSon = (changer: () => void): void => {
  changer();
  son.regler(reglageDuSon);
  ecrireLeSon(reglageDuSon);
};
for (const bouton of BOUTONS.son) bouton.addEventListener('click', () => changerLeSon(() => reglageDuSon.basculerTout()));
BOUTONS.musique.addEventListener('click', () => changerLeSon(() => reglageDuSon.basculer('musique')));
BOUTONS.bruitages.addEventListener('click', () => changerLeSon(() => reglageDuSon.basculer('bruitages')));
ecrireLeSon(reglageDuSon);
ajuster();
allumerLeLogo();
allerAccueil();
// À l'arrivée sur la page, aucun double appui à craindre : le bouton obéit tout de suite.
appuis.changer(0);
choisir(BOUTONS.aventure);

// La musique du titre est prête tout de suite. Si le navigateur la retient, le premier appui, n'importe où, la libère.
son.demarrer();
for (const geste of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
  window.addEventListener(geste, () => {
    unGeste = true;
    if (son.musele && !fige() && !document.hidden) son.demarrer();
  }, true);
}

// Panneau de réglages : dans la page d'essai, et sur l'ordinateur de développement avec ?reglages=1.
// Le jeu normal ne le contient pas : cette partie disparaît de sa construction.
/** Comment la page d'essai appelle chaque tempérament. */
const NOMS_DES_PAIRES: Record<Temperament, string> = { presse: 'Le Pressé', fontaine: 'La Fontaine', constipe: 'Le Constipé', raveuse: 'La Raveuse', punk: 'Le Punk', licorne: 'La Licorne' };
const ESSAI = import.meta.env.DEV ? new URLSearchParams(location.search).get('reglages') === '1' : import.meta.env.MODE === 'essai';
if (ESSAI) {
  const enJeu = (): boolean => etape === 'jeu' && partie.etat === 'jeu';
  /** Un bouton d'essai agit tout de suite, même si Kaka n'a pas encore bougé et que le monde l'attend. */
  /** Avant toute partie lancée d'ici : la vraie se met à l'abri, et celle qui vient n'écrira nulle part. */
  const passerALEssai = (): void => {
    sauver();
    mode = 'seul';
    partieDEssai = true;
    son.demarrer();
  };
  const essayer = (agir: () => void): void => {
    if (!enJeu()) return;
    partie.lancee = true;
    agir();
  };
  /** Un jeu de curseurs par niveau, dans l'ordre de `NIVEAUX`. */
  const propres = [
    { curseurs: CURSEURS, titre: 'étape 3', caseMemoire: 'kaka-reglages-etape-3' },
    { curseurs: CURSEURS_STATION, titre: 'niveau 2, La station', caseMemoire: 'kaka-reglages-station' },
    {
      curseurs: CURSEURS_FESTIVAL,
      titre: 'niveau 3, Le festival',
      caseMemoire: 'kaka-reglages-festival',
      essais: [
        { titre: 'Faire venir une paire', boutons: TEMPERAMENTS.map((nom) => ({ nom: NOMS_DES_PAIRES[nom], agir: () => essayer(() => inviter(partie, nom, reglages).forEach(annoncer)) })) },
        {
          titre: 'Déclencher',
          boutons: [
            { nom: 'Chasse', agir: () => essayer(() => lancerLaChasse(partie).forEach(annoncer)) },
            { nom: 'Drop', agir: () => essayer(() => void (effets.dropCommande = prochainBattement(partie.temps + DROP.montee + DROP.silence, reglages))) },
            { nom: 'Ruée', agir: () => essayer(() => annoncer(lancerRuee(partie))) },
          ],
        },
        {
          titre: 'Faire tomber sur Kaka',
          boutons: ([['Pipi', 'pipi'], ['Caca', 'caca'], ['PQ', 'pq'], ['Emballage', 'emballage']] as const).map(([nom, sorte]) => ({ nom, agir: () => essayer(() => lacherSur(partie, sorte, reglages)) })),
        },
      ],
    },
  ];
  /** Les scènes à revoir, les mêmes boutons dans les trois niveaux. */
  const voir = (nom: string, agir: () => void): { nom: string; agir(): void } => ({
    nom,
    agir: () => {
      passerALEssai();
      ranger();
      agir();
    },
  });
  const passage = (vers: number) => (): void => (choisirNiveau(vers), renaitre());
  const scenes = {
    titre: 'Revoir une scène',
    boutons: [
      voir("L'ouverture", () => ouvrir()),
      voir('Passage 1 : vers la station', passage(1)),
      voir('Passage 2 : vers le festival', passage(2)),
      voir('Passage 3 : la boucle', () => (son.musique('finGuitare'), changerEtape('boucle'))),
    ],
  };
  /** Un bouton par quartier. Le festival n'en a pas : ses zones ont déjà les leurs. */
  const quartiers = ({ monde }: Fiche) => monde.zones.flatMap((zone) => (QUARTIERS[zone.decor] ?? []).map((q) => ({
    nom: q.nom,
    agir: () => {
      const taille = enJeu() ? partie.kaka.taille : partie.passage.taille;
      passerALEssai();
      commencer(commencerQuartier(fiche.monde, reglages, zone, q, taille, graine()));
    },
  })));
  const grandMoment = { titre: 'Déclencher', boutons: [{ nom: 'Grand moment', agir: () => essayer(() => void (effets.dropCommande = partie.temps + 0.05)) }] };
  const secrets = ({ cle }: Fiche) => (SECRETS[cle] ?? []).map(({ titre, taille, lieux }) => ({
    titre,
    boutons: lieux.map((lieu) => ({ nom: lieu.nom, agir: () => (passerALEssai(), commencer(commencerDevant(fiche.monde, reglages, lieu, taille, graine()))) })),
  }));
  const affaires = {
    titre: 'Affaires de Kévin',
    boutons: [{
      nom: 'Tout oublier',
      agir: () => {
        kevin.toutOublier();
        partie = avecKevin(partie);
        if (etape === 'portes') allerAuxPortes();
      },
    }],
  };
  const niveaux = NIVEAUX.map((n, i) => {
    const liste = quartiers(n);
    return {
      nom: n.nom, zones: n.monde.zones, reglages: reglagesDe[i]!, origine: n.reglages, ...propres[i]!,
      essais: [...secrets(n), affaires, ...(liste.length ? [{ titre: 'Aller dans un quartier', boutons: liste }, grandMoment] : []), scenes, ...(propres[i]!.essais ?? [])],
    };
  });
  /** L'écran titre : chaque scène du couple, et les fesses. D'ailleurs, on y retourne d'abord, la partie à l'abri. */
  const auTitre = (nom: string, agir: () => void): { nom: string; agir(): void } => ({
    nom,
    agir: () => {
      son.demarrer();
      if (etape !== 'accueil') sauver(), allerAccueil();
      agir();
    },
  });
  const NOMS: Record<NomScene, string> = { mains: 'Main dans la main', dispute: 'Dispute', course: 'Course', calin: 'Câlin', trempette: 'Pied dans l’eau', sieste: 'Sieste' };
  const ecranTitre = { titre: 'Écran titre', boutons: [...NOMS_DES_SCENES.map((scene) => auTitre(NOMS[scene], () => titre.couple.jouerLaScene(scene))), auTitre('Fesses', () => titre.couple.appelerLesFesses())] };
  panneau = creerPanneau(scene, niveaux, rang, {
    choisirNiveau(nouveau) {
      passerALEssai();
      choisirNiveau(nouveau);
      commencer(neuve());
    },
    imposerTaille(categorie) {
      if (!enJeu()) return;
      imposerTaille(partie.kaka, partie.monde, reglages.categories[categorie].tailleMax, reglages);
      precedente = partie;
    },
    changerVies(combien) {
      if (enJeu() && partie.vies + combien > 0) changerVies(partie, combien, reglages);
    },
    allerEnZone(numero) {
      // Kaka garde sa taille du moment, et le chrono repart de 4 minutes.
      const taille = enJeu() ? partie.kaka.taille : partie.passage.taille;
      passerALEssai();
      commencer(commencerZone(fiche.monde, reglages, numero, taille, graine()));
    },
    recommencer() {
      passerALEssai();
      commencer(neuve());
    },
  }, [ecranTitre]);
}

/** Un événement des règles se lit à l'écran, et s'entend. */
function annoncer(evenement: Evenement): void {
  messages.annoncer(evenement, doigtVu);
  const bruit = fiche.bruits?.[evenement] ?? BRUIT_DE[evenement];
  // On ne tire au sort que s'il y a plusieurs bruits.
  if (typeof bruit === 'string') son.bruit(bruit);
  else if (bruit) son.bruit(bruit[Math.floor(Math.random() * bruit.length)]!);
}

/** Un pas de calcul du jeu, et tout ce qu'il déclenche à l'image et au son. */
function avancerJeu(): void {
  precedente = copierPartie(partie);
  const humeurAvant = effets.humeur;
  const evenements = avancerPartie(partie, manette.lire(), reglages);
  // Trouvée, donc retenue, avant tout le reste : la page peut se fermer la seconde d'après.
  AFFAIRES.forEach((affaire, i) => evenements.includes(affaire) && kevin.trouver(fiche.affaires[i]!));
  for (const evenement of evenements) annoncer(evenement);
  // Le chrono de la station s'entend : ses bips se rapprochent, et montent un peu.
  // Au festival, seule la fin s'entend : les bips de marche arrière de la benne.
  const bips = fiche.chrono === 'cargo' || (fiche.chrono === 'benne' && partie.chrono < reglages.chrono.alerte);
  if (bips && !plusDeBoss(partie) && unBipEntre(precedente.chrono, partie.chrono, reglages)) {
    son.bruit('bip', 1 - 0.6 * (partie.chrono / reglages.chrono.duree));
  }
  for (const bruit of effets.reagir(evenements, precedente, partie, reglages)) son.bruit(bruit);
  if (partie.fesses && partie.lancee) {
    const scande = partie.chrono <= reglages.chrono.alerte && !plusDeBoss(partie);
    for (const [bruit, force] of clameurs(precedente.temps, partie.temps, reglages, { scande, drop: effets.dropCommande, de: Math.random() })) son.bruit(bruit, force, true);
  }
  ecouterLesMurs(precedente, humeurAvant);
  // Pendant la chute, un étage, un voisin, une seconde de sa musique.
  const voisin = voisinEn(zoneEn(partie.monde, partie.kaka), partie.kaka);
  if (voisin !== undefined && voisin > (voisinEn(zoneEn(partie.monde, precedente.kaka), precedente.kaka) ?? -1)) son.voisin(voisin);
  animation.avancer(partie, evenements, PAS);
  // Tant que le joueur n'a rien touché, le premier message reste.
  if (partie.lancee) messages.avancer(PAS, reglages);
  if (evenements.includes('retour')) couper();
  if (!partieDEssai) {
    // La dernière vie est perdue : il n'y a plus rien à reprendre, même si on ferme la page avant la fin.
    if (!seReprend(partie)) {
      if (seReprend(precedente)) sauvegardes.effacer(mode, fiche.cle);
    } else if (aRetenir(precedente, partie) || Math.floor(precedente.temps) !== Math.floor(partie.temps)) {
      // À chaque événement qui compte, et à chaque seconde : le chrono ne remonte jamais, même batterie vide.
      if (sauver() && evenements.includes('passage')) disquette = DISQUETTE;
    }
  }
  if (partie.fin && etape === 'jeu') {
    fin = partie.fin;
    categorieFinale = categorieDe(partie.kaka.taille, reglages);
    enRestes = partie.vies <= 0;
    messages.vider();
    compter();
    changerEtape('fin');
  }
}
/** La disquette reste une seconde à l'écran. Temps restant, en s. */
let disquette = 0;
const DISQUETTE = 1;

/** Aux niveaux 1 et 2, les murs ont des habitants, et les habitants font du bruit. */
function ecouterLesMurs(avant: Partie, humeurAvant: Humeur): void {
  const zone = zoneEn(partie.monde, partie.kaka);
  const paroi = zone && !partie.fesses && partie.lancee && decor.murale(zone)?.paroi;
  if (!paroi) return;
  const oreille = ({ kaka, temps }: Partie, humeur: Humeur): Oreille => ({ kaka, temps, humeur, depuis: dropEn(temps, effets.dropCommande).depuis });
  for (const [bruit, force] of oreilles.ecouter(paroi, zone, oreille(avant, humeurAvant), oreille(partie, effets.humeur))) son.bruit(bruit, force, true);
}

/** Joue les bruitages d'une scène, chacun à son moment. */
function jouerReperes(reperes: readonly Repere[], avant: number): void {
  for (const [moment, bruit] of reperes) if (moment >= avant && moment < age) son.bruit(bruit);
}

/** Celle de son affiche, et de derrière sa porte. */
const musiqueDe = ({ musiques }: Fiche): NomMusique => musiques.titre ?? musiques.parcours;

/** La musique qui va avec ce qui se passe. */
function musiqueVoulue(): NomMusique | 'la même' | undefined {
  if (etape === 'accueil') return 'titre';
  // L'eau emporte tout, la musique aussi.
  if (etape === 'tourbillon') return age < TOURBILLON.tourne ? 'titre' : undefined;
  if (etape === 'portes' || etape === 'entree') return musiqueDe(NIVEAUX[porte]!);
  if (etape === 'titre') return musiqueDe(fiche);
  // La fête finit de sonner. Une fenêtre s'allume, et l'air du début revient.
  if (etape === 'boucle') return age < BOUCLE.facade ? 'la même' : age < BOUCLE.lumiere + 0.3 ? undefined : 'titre';
  if (etape === 'reincarnation') return fiche.reincarnation?.musique(age);
  if (etape === 'ouverture') return fiche.musiques.ouverture;
  if (etape !== 'jeu') return sceneDeFin().musique(etape === 'score' ? Infinity : age);
  switch (etatDuBoss(partie)) {
    case 'absent': return fiche.musiques.quartiers?.[quartierEntendu()!] ?? fiche.musiques.zones?.[zoneEn(partie.monde, partie.kaka)?.numero ?? 0] ?? fiche.musiques.parcours;
    case 'combat': return fiche.boss[partie.rang]!.musique;
    case 'à terre': return undefined;
    case 'vaincu': return fiche.musiques.victoire;
  }
}

/** Le filtre des toilettes : les huit premières secondes, puis le temps de chaque chasse. Et quand l'ouverture passe la porte. */
function portesFermees(): boolean {
  if (etape === 'portes') return true;
  if (etape === 'entree') return age < ENTREE.ouvre;
  if (etape === 'ouverture') return fiche.ouverture.etouffe?.(age) ?? false;
  if (etape === 'reincarnation') return fiche.reincarnation?.etouffe?.(age) ?? false;
  if (etape !== 'jeu' || !partie.fesses) return false;
  return Boolean(partie.fesses.chasse) || (partie.temps < DROP.premier && zoneEn(partie.monde, partie.kaka) === partie.monde.zones[0]);
}

/** Le quartier dont on entend la musique. Kaka doit y entrer pour de bon : un pas de côté à la frontière ne relance pas tout. */
let entendu: NomQuartier | undefined;
const FRONTIERE = 2 * TUILE;
function quartierEntendu(): NomQuartier | undefined {
  const { kaka, monde } = partie;
  const zone = zoneEn(monde, kaka);
  const [ici, avant, apres] = [0, -FRONTIERE, FRONTIERE].map((dx) => quartierEn(zone, { x: kaka.x + dx })?.cle);
  if (ici === avant && ici === apres) entendu = ici;
  // Une autre zone, ou un retour au point de passage : plus de frontière à respecter.
  else if (entendu !== avant && entendu !== apres) entendu = ici;
  return entendu;
}

/** Force de la pluie, de 0 à 1 : dans les égouts, l'orage est le chrono. */
function pluieVoulue(): number {
  if (etape === 'fin') return sceneDeFin().pluie?.(age) ?? 0;
  if (etape !== 'jeu' || fiche.chrono !== 'pluie' || plusDeBoss(partie)) return 0;
  return partie.chrono / reglages.chrono.duree;
}

/** Hors du jeu, combien de monde on entend. */
function fouleVoulue(): number {
  switch (etape) {
    case 'accueil': case 'tourbillon': case 'boucle': return 0;
    case 'portes': case 'entree': return NIVEAUX[porte]!.foule?.('titre', age) ?? 0;
    default: return fiche.foule?.(etape, age) ?? 0;
  }
}

const RIDEAU = 0.6;
let texteAffiche: string | undefined;
let placeDuTexte: PlaceMessage | undefined;
function dessiner(ecoule: number): void {
  const { ctx } = ecran;
  if (etape === 'accueil') return dessinerAccueil(ctx, titre);
  if (etape === 'tourbillon') return dessinerTourbillon(ctx, age, titre);
  if (etape === 'portes' || etape === 'entree') {
    const entree = etape === 'entree' ? age : undefined;
    couloir.avancer(ecoule, porte, entree);
    return couloir.dessiner(ctx, porte, etiquettes, entree);
  }
  if (etape === 'titre') return dessinerTitre(ctx, age, fiche.affiche);
  if (etape === 'boucle') return dessinerBoucle(ctx, age);
  if (etape === 'reincarnation') return fiche.reincarnation?.dessiner(ctx, age, decor);
  if (etape === 'ouverture') return fiche.ouverture.dessiner(ctx, age, decor);
  if (etape !== 'jeu') return sceneDeFin().dessiner(ctx, etape === 'score' ? sceneDeFin().duree + age : age, categorieFinale, decor, enRestes);
  const vue = entreDeux(precedente, partie, horloge.fraction);
  const place = camera.avancer(vue, ecoule);
  dessinerJeu(ctx, { partie: vue, camera: place, reglages, decor, effets, animation, fiche, horloge: anime });
  dessinerCompteurs(ctx, vue, reglages, anime, effets, fiche.chrono);
  if (disquette > 0) dessinerDisquette(ctx, vue);
  const texte = messages.actuel;
  // Un message garde sa place tant qu'on le lit.
  placeDuTexte = texte === undefined ? undefined : placeDuMessage(vue, texte === texteAffiche ? placeDuTexte : undefined);
  texteAffiche = texte;
  if (texte !== undefined) dessinerMessage(ctx, texte, fiche.boss, placeDuTexte!);
  rideau(ctx, vue.kaka.x - place.x, vue.kaka.y - 10 - place.y, 0.05 + age / RIDEAU);
}

// La boucle : des calculs à pas fixe, un affichage au rythme de l'écran.
let dernierInstant = performance.now();
/** Vitesse des scènes. Seules les vérifications automatiques y touchent. */
let vitesse = 1;
function image(instant: number): void {
  requestAnimationFrame(image);
  // À l'ouverture de la page, la première image peut dater d'avant ce compteur : le temps ne recule jamais.
  const reel = Math.max(0, instant - dernierInstant) / 1000;
  dernierInstant = instant;
  if (!enPause && !enPortrait) compterALEnvers(Math.min(reel, 0.1));
  // Rien ne bouge en pause, en portrait ou dans un onglet caché. Un long arrêt ne fait pas sauter une scène.
  const ecoule = fige() || document.hidden ? 0 : Math.min(reel, 0.1);
  const avant = age;
  age += ecoule * vitesse;
  anime += ecoule;
  disquette = Math.max(0, disquette - ecoule);

  if (etape === 'accueil' || etape === 'tourbillon') {
    const bruits = titre.avancer(ecoule * vitesse);
    if (etape === 'accueil' && unGeste) for (const bruit of bruits) son.bruit(bruitDuTitre(bruit));
    ECRANS.accueil.style.cursor = souris && sousLePointeur(souris) ? 'pointer' : '';
  }
  if (etape === 'jeu' && !fige()) {
    const crans = allure.noter(reel * 1000);
    if (crans && !ecran.changerFinesse(crans)) allure.arreter();
    // Un coup qui porte fige tout quelques centièmes de seconde.
    const arret = Math.min(effets.arret, reel);
    effets.arret -= arret;
    for (let pas = horloge.ajouter(reel - arret); pas > 0 && etape === 'jeu'; pas--) avancerJeu();
    effets.avancer(partie, ecoule);
  } else if (etape === 'reincarnation') {
    const { reperes, duree } = fiche.reincarnation!;
    jouerReperes(reperes, avant);
    if (age >= duree) ouvrir(true);
  } else if (etape === 'ouverture') {
    jouerReperes(fiche.ouverture.reperes, avant);
    if (age >= fiche.ouverture.duree) commencer(neuve());
  } else if (etape === 'tourbillon') {
    if (age >= TOURBILLON.duree) lancerLaVie();
  } else if (etape === 'entree') {
    if (age >= ENTREE.duree) allerALAffiche();
  } else if (etape === 'boucle') {
    jouerReperes(REPERES_BOUCLE, avant);
    if (age >= BOUCLE.duree) allerAccueil(BOUCLE.duree - BOUCLE.accueil);
  } else if (etape === 'fin') {
    const { silence = Infinity } = sceneDeFin();
    if (avant < silence && age >= silence) son.couper();
    jouerReperes(sceneDeFin().reperes, avant);
    if (age >= sceneDeFin().duree) montrerScore();
  }
  const enFete = etape === 'jeu' && partie.fesses !== undefined;
  son.suivre(etape === 'jeu' && partie.lancee ? { temps: partie.temps, drop: effets.dropCommande, eclat: eclatDe(zoneEn(partie.monde, partie.kaka), partie.kaka) } : undefined);
  const voulue = musiqueVoulue();
  if (voulue !== 'la même') son.musique(voulue);
  son.pluie(pluieVoulue());
  son.etouffer(portesFermees());
  son.foule(enFete ? (zoneEn(partie.monde, partie.kaka)?.role === 'arrivee' ? 0.15 : 0.7) : fouleVoulue());
  son.avancer();

  ecran.preparer(...(etape === 'jeu' ? effets.decalage() : ([0, 0] as const)));
  dessiner(ecoule);
  const texte = etape === 'jeu' ? (messages.actuel ?? '') : '';
  if (message.textContent !== texte) message.textContent = texte;
  const { kaka } = partie;
  panneau?.montrer(tailleAffichee(kaka.taille), categorieDe(kaka.taille, reglages), partie.vies);
  // Les décors se peignent d'avance, une zone par image, derrière l'écran titre, l'affiche ou le carton du niveau.
  if (etape === 'accueil') preparerAccueil(titre) || decor.preparerUneZone();
  else if (etape === 'titre' || etape === 'ouverture' || (etape === 'reincarnation' && age > fiche.reincarnation!.pose)) decor.preparerUneZone();
}
requestAnimationFrame(image);

if (import.meta.env.DEV) {
  // Pour les vérifications automatiques dans un navigateur. Absent du jeu publié.
  const essai = {
    lire: () => partie,
    etape: () => etape,
    age: () => age,
    mode: () => mode,
    porte: () => porte,
    aventure, sauvegardes, commencer, manette, commencerZone, son, effets, camera, choisirNiveau, ouvrirLaPause,
    enPause: () => enPause,
    decompte: () => decompte,
    seul: () => ([mode, partieDEssai] = ['seul', false]),
    get reglages() { return reglages; },
    get NIVEAU() { return fiche.monde; },
    /** Montre un instant précis d'une scène, et s'y arrête. */
    figer(nom: Etape, moment: number, type: Fin['type'] = 'entier', categorie: Categorie = 'gros', score = 0, restes = false): void {
      fin = { type, score, grains: 0, secondes: 0, taille: 100 };
      categorieFinale = categorie;
      enRestes = restes;
      if (nom === 'score') {
        compter();
        montrerScore();
      }
      else if (nom === 'portes') allerAuxPortes();
      else if (nom === 'accueil') allerAccueil(), (titre = new VieDuTitre(1, confort)), this.vivre(moment);
      else changerEtape(nom);
      age = moment;
      vitesse = 0;
    },
    defiger: () => (vitesse = 1),
    get titre() { return titre; },
    confort,
    /** L'écran titre, tel qu'il sera dans `duree` secondes. */
    vivre(duree: number): void { for (let s = 0; s < duree; s += PAS) titre.avancer(Math.min(PAS, duree - s)); },
  };
  Object.assign(window, { essai });
}
