// Le chef d'orchestre : relie règles, affichage, son et commandes. Aucune règle du jeu ici.
import './apparence.css';
import { unBipEntre } from './affichage/alerte';
import { Allure } from './affichage/allure';
import { AnimationKaka } from './affichage/animation';
import { Camera } from './affichage/camera';
import { Decor } from './affichage/decor';
import { ecrireEnPixels } from './affichage/ecriture';
import { Ecran } from './affichage/ecran';
import { Effets } from './affichage/effets';
import { entreDeux } from './affichage/fluide';
import { Messages } from './affichage/messages';
import { Oreilles, type Oreille } from './affichage/oreilles';
import { placeDuMessage, type PlaceMessage } from './affichage/place-message';
import { dessinerCompteurs, dessinerJeu, dessinerMessage } from './affichage/rendu';
import { Appuis } from './commandes/appuis';
import { brancherClavier } from './commandes/clavier';
import { Manette } from './commandes/commandes';
import { brancherTactile } from './commandes/tactile';
import type { Humeur } from './dessins/rats';
import { Aventure, lireSon, MeilleurScore, NiveauxGagnes, retenirSon } from './memoire';
import type { Fiche, SceneDeFin } from './niveau/fiche';
import { NIVEAUX } from './niveau/niveaux';
import { BLANC, BOUTONS, ecrireLAccueil, ecrireLAffiche, ecrireLaPage, ecrireLeScore, ECRANS, element, habiller, remplir } from './page';
import { creerPanneau, type Panneau } from './panneau/panneau';
import { CURSEURS, CURSEURS_FESTIVAL, CURSEURS_STATION } from './panneau/valeurs';
import { copierReglages, PAS, TUILE, type Categorie } from './reglages';
import { DROP, dropEn, prochainBattement } from './regles/battement';
import { TEMPERAMENTS, type Temperament } from './regles/fesses';
import { nouvelleGraine } from './regles/hasard';
import { Horloge } from './regles/horloge';
import { categorieDe, imposerTaille, tailleAffichee } from './regles/kaka';
import { zoneEn } from './regles/monde';
import { QUARTIERS, quartierEn, voisinEn, type NomQuartier } from './niveau/quartiers';
import { commencerQuartier } from './panneau/aller';
import { eclatDe } from './son/eclat';
import { avancerPartie, changerVies, commencerZone, copierPartie, creerPartie, etatDuBoss, inviter, lacherSur, lancerLaChasse, lancerRuee, plusDeBoss, type Evenement, type Fin, type Partie } from './regles/partie';
import { dessinerAccueil, dessinerTourbillon } from './scenes/accueil';
import { dessinerBoucle } from './scenes/boucle';
import { BOUCLE, ENTREE, REPERES_BOUCLE, TOURBILLON, type Repere } from './scenes/deroule';
import { rideau } from './scenes/outils';
import { Couloir, type Etiquette } from './scenes/portes';
import { dessinerTitre } from './scenes/titre';
import { clameurs } from './son/ambiance';
import { BRUIT_DE } from './son/bruitages';
import { Son, type NomMusique } from './son/moteur';
import { TEXTES } from './textes';

const scene = element('#scene');
const message = element('#message');
const tactile = element('#tactile');
ecrireLaPage();

// Ce que la page retient : les records, les niveaux gagnés, et l'aventure en cours. Les trois niveaux sont ouverts à tout le monde.
const reglagesDe = NIVEAUX.map((n) => copierReglages(n.reglages));
const records = NIVEAUX.map((n) => new MeilleurScore(undefined, n.caseRecord));
const gagnes = new NiveauxGagnes();
const grainsDe = NIVEAUX.map(({ monde }) => monde.objets.filter((o) => o.type === 'grain').length);
// Un niveau gagné avant que les cœurs existent a droit au sien.
records.forEach((r, i) => r.prouveUneVictoire(grainsDe[i]!) && gagnes.gagner(i));
const aventure = new Aventure(NIVEAUX.length);
/** Les trois vies à la suite, ou un seul niveau choisi derrière sa porte. */
let mode: 'aventure' | 'seul' = 'aventure';

// Le niveau du moment, et tout ce qui va avec lui.
let rang = aventure.rang;
let fiche = NIVEAUX[rang]!;
let reglages = reglagesDe[rang]!;
let record = records[rang]!;
let messages = new Messages(fiche.messages);
/** Les décors d'un seul niveau à la fois : ceux des autres ne prennent ni temps ni mémoire. */
let decor = new Decor(fiche.monde);
habiller(rang);
const oreilles = new Oreilles();
/** Une partie neuve. Dans un niveau qui tire au sort, chacune a sa graine. Ailleurs, on ne dérange pas le hasard. */
const neuve = (): Partie => creerPartie(fiche.monde, reglages, undefined, graine());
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
const son = new Son(lireSon());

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
/** « Reprendre à la vie 2 » ou « Repartir de zéro » : les deux boutons de l'écran titre changent de rôle. */
let choixOuvert = false;
/** L'âge de l'écran titre quand la chasse part : l'image continue, puis disparaît dans la cuvette. */
let instantDeLaChasse = 0;

const SCENES: readonly Etape[] = ['reincarnation', 'ouverture', 'fin', 'boucle'];
/** En ms : le temps de voir un écran avant qu'il obéisse. */
const attente = (e: Etape): number => (e === 'score' || SCENES.includes(e) ? 700 : 450);

/** Les boutons entre lesquels les flèches se promènent. Le premier est celui d'Entrée et de la barre d'espace. */
function boutonsDuMoment(): readonly HTMLElement[] {
  if (enPause) return [BOUTONS.reprendre, BOUTONS.quitter];
  switch (etape) {
    case 'accueil': return [BOUTONS.aventure, BOUTONS.niveaux];
    case 'portes': return BOUTONS.portes;
    case 'titre': return [BOUTONS.depart];
    case 'score': return [BOUTONS.suite, BOUTONS.autre].filter((b) => !b.hidden);
    default: return SCENES.includes(etape) ? [BOUTONS.passer] : [];
  }
}
const principal = (): HTMLElement | undefined => (etape === 'portes' ? BOUTONS.portes[porte] : boutonsDuMoment()[0]);

const FLECHES: Readonly<Record<string, number>> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
  const pas = FLECHES[e.key];
  if (pas) {
    const boutons = boutonsDuMoment();
    if (boutons.length < 2) return;
    const ici = boutons.indexOf(document.activeElement as HTMLElement);
    const depart = ici >= 0 ? ici : etape === 'portes' ? porte : pas > 0 ? 0 : 1;
    const suivant = boutons[Math.min(boutons.length - 1, Math.max(0, depart + pas))]!;
    return suivant.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
  }
  // Un clic à côté fait perdre le bouton choisi : Entrée et espace marchent quand même.
  if (e.repeat || (e.key !== 'Enter' && e.key !== ' ') || document.activeElement instanceof HTMLButtonElement) return;
  principal()?.click();
});

function changerEtape(nouvelle: Etape): void {
  etape = nouvelle;
  age = 0;
  appuis.changer(attente(nouvelle));
  enPause = false;
  ECRANS.pause.hidden = true;
  manette.toutRelacher();
  horloge.vider();
  montrerLesBoutons();
  regarderLeSon();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  // Le clavier attend un peu lui aussi : Entrée ou espace agissent sur le bouton principal.
  window.setTimeout(() => {
    const bouton = etape === nouvelle && !enPause ? principal() : undefined;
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
  messages = new Messages(fiche.messages);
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
  BOUTONS.passer.hidden = !SCENES.includes(etape);
  BOUTONS.retour.hidden = !(etape === 'portes' || etape === 'titre' || (etape === 'accueil' && choixOuvert) || (etape === 'score' && mode === 'aventure'));
  tactile.hidden = etape !== 'jeu' || !doigtVu;
}

/** Kaka change de place d'un coup : rien à lisser, la caméra le suit d'un coup aussi. */
function couper(): void {
  precedente = partie;
  camera.couper();
}

function commencer(nouvelle: Partie): void {
  partie = nouvelle;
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
  // Les décors de la première vie à jouer se préparent derrière lui.
  choisirNiveau(aventure.enCours ? aventure.rang : 0);
  ranger();
  ouvrirLeChoix(false);
  changerEtape('accueil');
  age = instant;
}

function ouvrirLeChoix(oui: boolean): void {
  choixOuvert = oui;
  ecrireLAccueil(oui ? aventure.rang + 1 : undefined);
  BOUTONS.retour.hidden = !oui;
}

/** La chasse part, et l'aventure avec. */
function tirerLaChasse(): void {
  instantDeLaChasse = age;
  changerEtape('tourbillon');
  son.bruit('chasse');
}

/** La vie suivante de l'aventure. La première commence dans les égouts, les autres par un passage : on renaît ailleurs. */
function lancerLaVie(): void {
  mode = 'aventure';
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

function allerAuxPortes(): void {
  if (etape !== 'accueil') porte = rang;
  etiquettes = NIVEAUX.map((n, i) => {
    const record = records[i]!.valeur ? remplir(TEXTES.record, { score: records[i]!.valeur }) : undefined;
    const etiquette = { nom: `${i + 1}. ${n.nom}`, record, gagne: gagnes.a(i) };
    BOUTONS.portes[i]!.ariaLabel = `${etiquette.nom}${etiquette.gagne ? ', gagné' : ''}${record ? `. ${record}` : ''}`;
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
  choisirNiveau(porte);
  ranger();
  ecrireLAffiche(fiche.affiche.sousTitre, record.valeur);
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
  if (etape === 'accueil' && choixOuvert) {
    ouvrirLeChoix(false);
    appuis.changer(attente('accueil'));
    choisir(BOUTONS.aventure);
  } else if (etape === 'portes' || (etape === 'score' && mode === 'aventure')) allerAccueil();
  else if (etape === 'titre' || etape === 'score') allerAuxPortes();
}

let fin: Fin = { type: 'entier', score: 0, grains: 0, secondes: 0, taille: 100 };
let categorieFinale: Categorie = 'gros';
/** Kaka a perdu sa dernière vie : la fin se joue avec ce qu'il en reste. */
let enRestes = false;
/** La scène de la fin en cours. Les règles d'un niveau ne donnent que des fins de sa fiche. */
const sceneDeFin = (): SceneDeFin => fiche.fins[fin.type]!;

const estHeureuse = (): boolean => fin.type === 'entier' || fin.type === 'grain';

function montrerScore(): void {
  const { titre, texte } = sceneDeFin();
  const nouveau = record.proposer(fin.score, reglages.score.grain);
  const heureuse = estHeureuse();
  if (heureuse) gagnes.gagner(rang);
  const vie = rang + 1;
  if (mode === 'aventure' && heureuse) aventure.reussir(rang, { score: fin.score, grains: fin.grains });
  const lignes = { titre, recit: texte, score: remplir(TEXTES.score, { score: fin.score }), record: nouveau ? TEXTES.nouveauRecord : remplir(TEXTES.record, { score: record.valeur }) };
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

function mettreEnPause(oui: boolean): void {
  if (etape !== 'jeu' || oui === enPause) return;
  enPause = oui;
  ECRANS.pause.hidden = !oui;
  manette.toutRelacher();
  horloge.vider();
  regarderLeSon();
  if (oui) choisir(BOUTONS.reprendre);
  else if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
}

function regarderLeSens(): void {
  const portrait = auDoigt.matches && window.innerHeight > window.innerWidth;
  if (portrait === enPortrait) return;
  enPortrait = portrait;
  ECRANS.portrait.hidden = !portrait;
  // Au retour, « Reprendre » laisse le temps de replacer ses pouces.
  if (portrait && partie.lancee) mettreEnPause(true);
  regarderLeSon();
}

/** Tout se tait pendant la pause, en portrait, ou quand la page est cachée. */
function regarderLeSon(): void {
  if (enPause || enPortrait || document.hidden) son.suspendre();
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
  if (etape === 'jeu') mettreEnPause(!enPause);
  else if (SCENES.includes(etape)) passer();
  else if (echap) revenir();
});
element('#bouton-pause').addEventListener('pointerdown', () => mettreEnPause(true));
BOUTONS.aventure.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'accueil') return;
  son.demarrer();
  if (aventure.enCours && !choixOuvert) {
    ouvrirLeChoix(true);
    return appuis.changer(attente('accueil'));
  }
  if (!aventure.enCours) aventure.repartir();
  tirerLaChasse();
});
BOUTONS.niveaux.addEventListener('click', () => {
  if (!appuis.pret || etape !== 'accueil') return;
  son.demarrer();
  if (!choixOuvert) return allerAuxPortes();
  aventure.repartir();
  tirerLaChasse();
});
BOUTONS.portes.forEach((bouton, i) => {
  // La souris qui passe, la flèche ou le doigt qui se pose : la porte s'ouvre un peu plus, et on entend son monde.
  for (const geste of ['focus', 'pointerdown']) bouton.addEventListener(geste, () => (porte = i));
  bouton.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && (porte = i));
  bouton.addEventListener('click', () => entrer(i));
});
BOUTONS.depart.addEventListener('click', () => {
  if (!appuis.pret) return;
  son.demarrer();
  ouvrir();
});
BOUTONS.passer.addEventListener('click', passer);
BOUTONS.retour.addEventListener('click', revenir);
BOUTONS.reprendre.addEventListener('click', () => mettreEnPause(false));
BOUTONS.quitter.addEventListener('click', () => allerAccueil());
BOUTONS.suite.addEventListener('click', continuer);
BOUTONS.autre.addEventListener('click', () => appuis.pret && allerAuxPortes());
window.addEventListener('blur', () => manette.toutRelacher());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && partie.lancee) mettreEnPause(true);
  regarderLeSon();
});

const ecrireLeSon = (): void => BOUTONS.son.forEach((b) => ecrireEnPixels(b, son.actif ? TEXTES.sonOui : TEXTES.sonNon, { couleur: BLANC }));
for (const bouton of BOUTONS.son) {
  bouton.addEventListener('click', () => {
    son.basculer();
    retenirSon(son.actif);
    ecrireLeSon();
  });
}
ecrireLeSon();
ajuster();
allerAccueil();
// À l'arrivée sur la page, aucun double appui à craindre : le bouton obéit tout de suite.
appuis.changer(0);
choisir(BOUTONS.aventure);

// La musique du titre est prête tout de suite. Si le navigateur la retient, le premier appui, n'importe où, la libère.
son.demarrer();
for (const geste of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
  window.addEventListener(geste, () => {
    if (son.musele && !enPause && !enPortrait && !document.hidden) son.demarrer();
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
      son.demarrer();
      mode = 'seul';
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
      son.demarrer();
      commencer(commencerQuartier(fiche.monde, reglages, zone, q, taille, graine()));
    },
  })));
  const grandMoment = { titre: 'Déclencher', boutons: [{ nom: 'Grand moment', agir: () => essayer(() => void (effets.dropCommande = partie.temps + 0.05)) }] };
  const niveaux = NIVEAUX.map((n, i) => {
    const liste = quartiers(n);
    return {
      nom: n.nom, zones: n.monde.zones, reglages: reglagesDe[i]!, origine: n.reglages, ...propres[i]!,
      essais: [...(liste.length ? [{ titre: 'Aller dans un quartier', boutons: liste }, grandMoment] : []), scenes, ...(propres[i]!.essais ?? [])],
    };
  });
  panneau = creerPanneau(scene, niveaux, rang, {
    choisirNiveau(nouveau) {
      mode = 'seul';
      choisirNiveau(nouveau);
      son.demarrer();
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
      son.demarrer();
      commencer(commencerZone(fiche.monde, reglages, numero, taille, graine()));
    },
    recommencer() {
      son.demarrer();
      commencer(neuve());
    },
  });
}

/** Un événement des règles se lit à l'écran, et s'entend. */
function annoncer(evenement: Evenement): void {
  messages.annoncer(evenement);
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
  if (partie.fin && etape === 'jeu') {
    fin = partie.fin;
    categorieFinale = categorieDe(partie.kaka.taille, reglages);
    enRestes = partie.vies <= 0;
    messages.vider();
    changerEtape('fin');
  }
}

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
  if (etape === 'accueil') return dessinerAccueil(ctx, age);
  if (etape === 'tourbillon') return dessinerTourbillon(ctx, age, instantDeLaChasse);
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
  // Rien ne bouge en pause ou en portrait. Un long arrêt ne fait pas sauter une scène.
  const ecoule = enPause || enPortrait ? 0 : Math.min(reel, 0.1);
  const avant = age;
  age += ecoule * vitesse;
  anime += ecoule;

  if (etape === 'jeu' && !enPause && !enPortrait) {
    const crans = allure.noter(reel * 1000);
    if (crans && !ecran.changerFinesse(crans)) allure.arreter();
    // Un coup qui porte fige tout quelques centièmes de seconde.
    const fige = Math.min(effets.arret, reel);
    effets.arret -= fige;
    for (let pas = horloge.ajouter(reel - fige); pas > 0 && etape === 'jeu'; pas--) avancerJeu();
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
  if (etape === 'accueil' || etape === 'titre' || etape === 'ouverture' || (etape === 'reincarnation' && age > fiche.reincarnation!.pose)) decor.preparerUneZone();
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
    aventure, commencer, manette, commencerZone, son, effets, camera, choisirNiveau,
    get reglages() { return reglages; },
    get NIVEAU() { return fiche.monde; },
    /** Montre un instant précis d'une scène, et s'y arrête. */
    figer(nom: Etape, moment: number, type: Fin['type'] = 'entier', categorie: Categorie = 'gros', score = 0, restes = false): void {
      fin = { type, score, grains: 0, secondes: 0, taille: 100 };
      categorieFinale = categorie;
      enRestes = restes;
      if (nom === 'score') montrerScore();
      else if (nom === 'portes') allerAuxPortes();
      else changerEtape(nom);
      age = moment;
      vitesse = 0;
    },
    defiger: () => (vitesse = 1),
  };
  Object.assign(window, { essai });
}
