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
import { versToile } from './affichage/images';
import { Messages } from './affichage/messages';
import { dessinerCompteurs, dessinerJeu, dessinerMessage, messageEnBas } from './affichage/rendu';
import { brancherClavier } from './commandes/clavier';
import { Manette } from './commandes/commandes';
import { brancherTactile } from './commandes/tactile';
import { dessinerCaca } from './dessins/caca';
import { lireSon, MeilleurScore, NiveauxOuverts, prouveUneVictoire, retenirSon } from './memoire';
import type { SceneDeFin } from './niveau/fiche';
import { NIVEAUX } from './niveau/niveaux';
import { creerPanneau, type Panneau } from './panneau/panneau';
import { CURSEURS, CURSEURS_FESTIVAL, CURSEURS_STATION } from './panneau/valeurs';
import { copierReglages, PAS, TUILE, type Categorie } from './reglages';
import { DROP, prochainBattement } from './regles/battement';
import { TEMPERAMENTS, type Temperament } from './regles/fesses';
import { nouvelleGraine } from './regles/hasard';
import { Horloge } from './regles/horloge';
import { categorieDe, imposerTaille, tailleAffichee } from './regles/kaka';
import { zoneEn } from './regles/monde';
import { avancerPartie, changerVies, commencerZone, copierPartie, creerPartie, etatDuBoss, inviter, lacherSur, lancerLaChasse, lancerRuee, plusDeBoss, type Evenement, type Fin, type Partie } from './regles/partie';
import type { Repere } from './scenes/deroule';
import { rideau } from './scenes/outils';
import { dessinerTitre } from './scenes/titre';
import { clameurs } from './son/ambiance';
import { BRUIT_DE } from './son/bruitages';
import { Son, type NomMusique } from './son/moteur';
import { TEXTES } from './textes';

function element<T extends HTMLElement>(selecteur: string): T {
  const el = document.querySelector<T>(selecteur);
  if (!el) throw new Error(`Élément absent de la page : ${selecteur}`);
  return el;
}

const scene = element('#scene');
const message = element('#message');
const tactile = element('#tactile');
const ecranTitre = element('#ecran-titre');
const ecranPause = element('#ecran-pause');
const ecranPortrait = element('#ecran-portrait');
const ecranFin = element('#ecran-fin');
const boutonDepart = element('#bouton-depart');
const boutonPasser = element('#bouton-passer');
const boutonReprendre = element('#bouton-reprendre');
const boutonRejouer = element('#bouton-rejouer');
const boutonSuivante = element('#bouton-suivante');
const choixNiveau = element('#choix-niveau');

const ENCRE = '#3B1F0E';
const BLANC = '#FFFFFF';
element('#ecran-titre h1').textContent = TEXTES.titre;
ecrireEnPixels(boutonDepart, TEXTES.depart, { couleur: ENCRE });
ecrireEnPixels(boutonPasser, TEXTES.passer, { couleur: BLANC });
ecrireEnPixels(element('#ecran-pause h2'), TEXTES.pause, { couleur: BLANC, grossi: 3 });
ecrireEnPixels(boutonReprendre, TEXTES.reprendre, { couleur: ENCRE });
ecrireEnPixels(boutonRejouer, TEXTES.rejouer, { couleur: ENCRE });
ecrireEnPixels(boutonSuivante, TEXTES.suivante, { couleur: ENCRE });
ecrireEnPixels(element('#ecran-portrait p'), TEXTES.portrait, { couleur: BLANC, largeur: 150 });
element<HTMLLinkElement>('link[rel=icon]').href = versToile(dessinerCaca({ categorie: 'gros' })).toDataURL();

// Le niveau choisi, et tout ce qui va avec lui. Au départ : le dernier ouvert.
const ouverts = new NiveauxOuverts(NIVEAUX.length);
const reglagesDe = NIVEAUX.map((n) => copierReglages(n.reglages));
const records = NIVEAUX.map((n) => new MeilleurScore(undefined, n.caseRecord));
// Un niveau gagné avant que le suivant existe l'ouvre quand même.
NIVEAUX.forEach(({ monde, reglages: r }, i) => {
  const grains = monde.objets.filter((o) => o.type === 'grain').length;
  if (i < ouverts.nombre && prouveUneVictoire(records[i]!.valeur, grains, r.score.grain)) ouverts.gagner(i);
});
let rang = ouverts.nombre - 1;
let fiche = NIVEAUX[rang]!;
let reglages = reglagesDe[rang]!;
let record = records[rang]!;
let messages = new Messages(fiche.messages);
/** Les décors d'un seul niveau à la fois : ceux des autres ne prennent ni temps ni mémoire. */
let decor = new Decor(fiche.monde);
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

// Où on en est : l'affiche, le passage d'une vie à l'autre s'il y en a un, l'ouverture, le jeu, une scène de fin, puis le score.
type Etape = 'titre' | 'reincarnation' | 'ouverture' | 'jeu' | 'fin' | 'score';
let etape: Etape = 'titre';
/** Temps passé dans cette étape, en s. */
let age = 0;
/** Horloge des petites animations du jeu. */
let anime = 0;
let enPause = false;
let enPortrait = false;
const auDoigt = window.matchMedia('(pointer: coarse)');
let doigtVu = auDoigt.matches;

// Un bouton qui apparaît n'obéit qu'à un appui neuf : un saut tenu ne saute pas une scène.
let appuiNeuf = false;
let changement = 0;
/** Le cadre autour du bouton choisi ne se montre qu'à ceux qui jouent au clavier. */
let auClavier = false;
window.addEventListener('pointerdown', () => ([appuiNeuf, auClavier] = [true, false]), true);
window.addEventListener('keydown', (e) => ([appuiNeuf, auClavier] = [appuiNeuf || !e.repeat, true]), true);
function choisir(bouton: HTMLElement): void {
  if (!doigtVu) bouton.focus({ preventScroll: true, focusVisible: auClavier } as FocusOptions);
}
/** En ms : le temps de voir le bouton, puis le délai après lequel tout appui compte. */
const [ATTENTE, CONFIANCE] = [700, 2500];
function pretAObeir(): boolean {
  const depuis = performance.now() - changement;
  return (appuiNeuf && depuis >= ATTENTE) || depuis >= CONFIANCE;
}

/** Le bouton qui fait avancer chaque écran. */
const PRINCIPAL: Record<Etape, HTMLElement | undefined> = { titre: boutonDepart, reincarnation: boutonPasser, ouverture: boutonPasser, jeu: undefined, fin: boutonPasser, score: boutonRejouer };
window.addEventListener('keydown', (e) => {
  // Un clic à côté fait perdre le bouton choisi : Entrée et espace marchent quand même.
  if (e.repeat || (e.key !== 'Enter' && e.key !== ' ') || document.activeElement instanceof HTMLButtonElement || e.target instanceof HTMLInputElement) return;
  PRINCIPAL[etape]?.click();
});

function changerEtape(nouvelle: Etape): void {
  etape = nouvelle;
  age = 0;
  appuiNeuf = false;
  changement = performance.now();
  enPause = false;
  ecranPause.hidden = true;
  manette.toutRelacher();
  horloge.vider();
  montrerLesBoutons();
  regarderLeSon();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  const principal = PRINCIPAL[nouvelle];
  if (!principal) return;
  // Le clavier attend un peu lui aussi : Entrée ou espace agissent sur le bouton principal.
  window.setTimeout(() => {
    if (etape === nouvelle) choisir(principal);
  }, nouvelle === 'titre' ? 0 : ATTENTE);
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
  panneau?.montrerNiveau(rang);
}

function montrerLeChoix(): void {
  choixNiveau.hidden = ouverts.nombre < 2;
  ecranTitre.classList.toggle('avec-choix', !choixNiveau.hidden);
  choixNiveau.replaceChildren(...NIVEAUX.slice(0, ouverts.nombre).map((n, i) => {
    const bouton = Object.assign(document.createElement('button'), { type: 'button', className: 'bouton discret', ariaPressed: String(i === rang) });
    ecrireEnPixels(bouton, `${i + 1}. ${n.nom}`, { couleur: i === rang ? ENCRE : BLANC });
    bouton.addEventListener('click', () => {
      choisirNiveau(i);
      montrerLesBoutons();
      // Entrée et espace lancent ensuite la partie, pas le choix une deuxième fois.
      if (doigtVu) boutonDepart.blur();
      else choisir(boutonDepart);
    });
    return bouton;
  }));
}

function montrerLesBoutons(): void {
  ecranTitre.hidden = etape !== 'titre';
  boutonPasser.hidden = etape !== 'reincarnation' && etape !== 'ouverture' && etape !== 'fin';
  ecranFin.hidden = etape !== 'score';
  tactile.hidden = etape !== 'jeu' || !doigtVu;
  if (etape !== 'titre') return;
  montrerLeChoix();
  element('#sous-titre').textContent = fiche.affiche.sousTitre;
  element('#record').hidden = record.valeur === 0;
  if (record.valeur > 0) {
    ecrireEnPixels(element('#record'), TEXTES.record.replace('{score}', nombre(record.valeur)), { couleur: '#FFF8DC', contour: '#5A1F3E' });
  }
}

const nombre = (n: number): string => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0');

/** Kaka change de place d'un coup : rien à lisser, la caméra le suit d'un coup aussi. */
function couper(): void {
  precedente = partie;
  camera.couper();
}

function commencer(nouvelle: Partie): void {
  partie = nouvelle;
  messages.vider();
  effets.vider();
  changerEtape('jeu');
  couper();
}

/** Une nouvelle partie passe toujours par l'affiche, avec sa musique. */
function revenirAuTitre(): void {
  partie = neuve();
  messages.vider();
  effets.vider();
  changerEtape('titre');
  couper();
}

function commencerOuverture(): void {
  if (!pretAObeir()) return;
  son.demarrer();
  ouvrir();
}

/** `enchaine` : la réincarnation vient de finir, sa musique continue si c'est déjà la bonne. */
function ouvrir(enchaine = false): void {
  if (!enchaine || fiche.reincarnation?.depart === undefined) son.recommencerMusique(fiche.musiques.ouverture, fiche.ouverture.depart);
  changerEtape('ouverture');
}

/** Après une fin heureuse : on renaît ailleurs, sans repasser par l'affiche. */
function vieSuivante(): void {
  if (!pretAObeir()) return;
  choisirNiveau(rang + 1);
  effets.vider();
  son.demarrer();
  if (!fiche.reincarnation) return ouvrir();
  const { depart, musique } = fiche.reincarnation;
  if (depart !== undefined) son.recommencerMusique(musique(0)!, depart);
  changerEtape('reincarnation');
}

function passer(): void {
  if (!pretAObeir()) return;
  if (etape === 'reincarnation') ouvrir();
  else if (etape === 'ouverture') commencer(neuve());
  else if (etape === 'fin') montrerScore();
}

let fin: Fin = { type: 'entier', score: 0, grains: 0, secondes: 0, taille: 100 };
let categorieFinale: Categorie = 'gros';
/** Kaka a perdu sa dernière vie : la fin se joue avec ce qu'il en reste. */
let enRestes = false;
/** La scène de la fin en cours. Les règles d'un niveau ne donnent que des fins de sa fiche. */
const sceneDeFin = (): SceneDeFin => fiche.fins[fin.type]!;

function montrerScore(): void {
  const { titre, texte } = sceneDeFin();
  const nouveau = record.proposer(fin.score);
  ecrireEnPixels(element('#ecran-fin h2'), titre, { couleur: '#FFE9A0', contour: '#5A1F3E', grossi: 2, largeur: 180 });
  ecrireEnPixels(element('#ecran-fin .recit'), texte, { couleur: BLANC, largeur: 270 });
  ecrireEnPixels(element('#ecran-fin .score'), TEXTES.score.replace('{score}', nombre(fin.score)), { couleur: BLANC });
  ecrireEnPixels(element('#ecran-fin .record'), nouveau ? TEXTES.nouveauRecord : TEXTES.record.replace('{score}', nombre(record.valeur)), { couleur: '#FFD84A' });
  // Une fin heureuse ouvre le niveau suivant, s'il y en a un.
  const heureuse = fin.type === 'entier' || fin.type === 'grain';
  if (heureuse) ouverts.gagner(rang);
  boutonSuivante.hidden = !heureuse || rang + 1 >= NIVEAUX.length;
  PRINCIPAL.score = boutonSuivante.hidden ? boutonRejouer : boutonSuivante;
  changerEtape('score');
}

function mettreEnPause(oui: boolean): void {
  if (etape !== 'jeu' || oui === enPause) return;
  enPause = oui;
  ecranPause.hidden = !oui;
  manette.toutRelacher();
  horloge.vider();
  regarderLeSon();
  if (oui) choisir(boutonReprendre);
  else if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
}

function regarderLeSens(): void {
  const portrait = auDoigt.matches && window.innerHeight > window.innerWidth;
  if (portrait === enPortrait) return;
  enPortrait = portrait;
  ecranPortrait.hidden = !portrait;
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
brancherClavier(manette, () => (etape === 'jeu' ? mettreEnPause(!enPause) : passer()));
element('#bouton-pause').addEventListener('pointerdown', () => mettreEnPause(true));
boutonDepart.addEventListener('click', commencerOuverture);
boutonPasser.addEventListener('click', passer);
boutonReprendre.addEventListener('click', () => mettreEnPause(false));
boutonRejouer.addEventListener('click', () => {
  if (!pretAObeir()) return;
  son.demarrer();
  son.bruit('chasse');
  revenirAuTitre();
});
boutonSuivante.addEventListener('click', vieSuivante);
window.addEventListener('blur', () => manette.toutRelacher());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && partie.lancee) mettreEnPause(true);
  regarderLeSon();
});

const boutonsSon = [...document.querySelectorAll<HTMLElement>('.bouton-son')];
const ecrireLeSon = (): void => boutonsSon.forEach((b) => ecrireEnPixels(b, son.actif ? TEXTES.sonOui : TEXTES.sonNon, { couleur: BLANC }));
for (const bouton of boutonsSon) {
  bouton.addEventListener('click', () => {
    son.basculer();
    retenirSon(son.actif);
    ecrireLeSon();
  });
}
ecrireLeSon();
ajuster();
changerEtape('titre');
// À l'arrivée sur la page, aucun double appui à craindre : le bouton obéit tout de suite.
changement = -ATTENTE;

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
            { nom: "Revoir l'ouverture", agir: () => { son.demarrer(); partie = neuve(); couper(); ouvrir(); } },
          ],
        },
        {
          titre: 'Faire tomber sur Kaka',
          boutons: ([['Pipi', 'pipi'], ['Caca', 'caca'], ['PQ', 'pq'], ['Emballage', 'emballage']] as const).map(([nom, sorte]) => ({ nom, agir: () => essayer(() => lacherSur(partie, sorte, reglages)) })),
        },
      ],
    },
  ];
  const niveaux = NIVEAUX.map((n, i) => ({ nom: n.nom, zones: n.monde.zones, reglages: reglagesDe[i]!, origine: n.reglages, ...propres[i]! }));
  panneau = creerPanneau(scene, niveaux, rang, {
    choisirNiveau(nouveau) {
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

/** Joue les bruitages d'une scène, chacun à son moment. */
function jouerReperes(reperes: readonly Repere[], avant: number): void {
  for (const [moment, bruit] of reperes) if (moment >= avant && moment < age) son.bruit(bruit);
}

/** La musique qui va avec ce qui se passe. */
function musiqueVoulue(): NomMusique | 'la même' | undefined {
  if (etape === 'titre') return fiche.musiques.titre ?? 'titre';
  if (etape === 'reincarnation') return fiche.reincarnation?.musique(age);
  if (etape === 'ouverture') return fiche.musiques.ouverture;
  if (etape !== 'jeu') return sceneDeFin().musique(etape === 'score' ? Infinity : age);
  switch (etatDuBoss(partie)) {
    case 'absent': return fiche.musiques.zones?.[zoneEn(partie.monde, partie.kaka)?.numero ?? 0] ?? fiche.musiques.parcours;
    case 'combat': return fiche.boss[partie.rang]!.musique;
    case 'à terre': return undefined;
    case 'vaincu': return fiche.musiques.victoire;
  }
}

/** Le filtre des toilettes : les huit premières secondes, puis le temps de chaque chasse. Et quand l'ouverture passe la porte. */
function portesFermees(): boolean {
  if (etape === 'ouverture') return fiche.ouverture.etouffe?.(age) ?? false;
  if (etape === 'reincarnation') return fiche.reincarnation?.etouffe?.(age) ?? false;
  if (etape !== 'jeu' || !partie.fesses) return false;
  return Boolean(partie.fesses.chasse) || (partie.temps < DROP.premier && zoneEn(partie.monde, partie.kaka) === partie.monde.zones[0]);
}

/** De 0 à 1 : où en est Kaka dans le mur. Plus il grimpe, plus la musique brille. */
function hauteurDansLeMur(): number {
  const zone = zoneEn(partie.monde, partie.kaka);
  return zone?.role === 'montee' ? Math.min(1, Math.max(0, 1 - (partie.kaka.y / TUILE - zone.lig) / zone.lignes)) : 1;
}

/** Force de la pluie, de 0 à 1 : dans les égouts, l'orage est le chrono. */
function pluieVoulue(): number {
  if (etape === 'fin') return sceneDeFin().pluie?.(age) ?? 0;
  if (etape !== 'jeu' || fiche.chrono !== 'pluie' || plusDeBoss(partie)) return 0;
  return partie.chrono / reglages.chrono.duree;
}

const RIDEAU = 0.6;
function dessiner(ecoule: number): void {
  const { ctx } = ecran;
  if (etape === 'titre') return dessinerTitre(ctx, age, fiche.affiche);
  if (etape === 'reincarnation') return fiche.reincarnation?.dessiner(ctx, age, decor);
  if (etape === 'ouverture') return fiche.ouverture.dessiner(ctx, age, decor);
  if (etape !== 'jeu') return sceneDeFin().dessiner(ctx, etape === 'score' ? sceneDeFin().duree + age : age, categorieFinale, decor, enRestes);
  const vue = entreDeux(precedente, partie, horloge.fraction);
  const place = camera.avancer(vue, ecoule);
  dessinerJeu(ctx, { partie: vue, camera: place, reglages, decor, effets, animation, fiche, horloge: anime });
  dessinerCompteurs(ctx, vue, reglages, anime, effets, fiche.chrono);
  if (messages.actuel !== undefined) dessinerMessage(ctx, messages.actuel, fiche.boss, messageEnBas(vue));
  rideau(ctx, vue.kaka.x - place.x, vue.kaka.y - 10 - place.y, 0.05 + age / RIDEAU);
}

// La boucle : des calculs à pas fixe, un affichage au rythme de l'écran.
let dernierInstant = performance.now();
/** Vitesse des scènes. Seules les vérifications automatiques y touchent. */
let vitesse = 1;
function image(instant: number): void {
  requestAnimationFrame(image);
  const reel = (instant - dernierInstant) / 1000;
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
  } else if (etape === 'fin') {
    const { silence = Infinity } = sceneDeFin();
    if (avant < silence && age >= silence) son.couper();
    jouerReperes(sceneDeFin().reperes, avant);
    if (age >= sceneDeFin().duree) montrerScore();
  }
  const enFete = etape === 'jeu' && partie.fesses !== undefined;
  son.suivre(enFete && partie.lancee ? { temps: partie.temps, drop: effets.dropCommande, eclat: hauteurDansLeMur() } : undefined);
  const voulue = musiqueVoulue();
  if (voulue !== 'la même') son.musique(voulue);
  son.pluie(pluieVoulue());
  son.etouffer(portesFermees());
  son.foule(enFete ? (zoneEn(partie.monde, partie.kaka)?.role === 'arrivee' ? 0.15 : 0.7) : fiche.foule?.(etape, age) ?? 0);
  son.avancer();

  ecran.preparer(...(etape === 'jeu' ? effets.decalage() : ([0, 0] as const)));
  dessiner(ecoule);
  const texte = etape === 'jeu' ? (messages.actuel ?? '') : '';
  if (message.textContent !== texte) message.textContent = texte;
  const { kaka } = partie;
  panneau?.montrer(tailleAffichee(kaka.taille), categorieDe(kaka.taille, reglages), partie.vies);
  // Les décors se peignent d'avance, une zone par image, derrière l'écran titre ou le carton du niveau.
  if (etape === 'titre' || etape === 'ouverture' || (etape === 'reincarnation' && age > fiche.reincarnation!.pose)) decor.preparerUneZone();
}
requestAnimationFrame(image);

if (import.meta.env.DEV) {
  // Pour les vérifications automatiques dans un navigateur. Absent du jeu publié.
  const essai = {
    lire: () => partie,
    etape: () => etape,
    age: () => age,
    commencer, manette, commencerZone, son, effets, camera, choisirNiveau,
    get reglages() { return reglages; },
    get NIVEAU() { return fiche.monde; },
    /** Montre un instant précis d'une scène, et s'y arrête. */
    figer(nom: Etape, moment: number, type: Fin['type'] = 'entier', categorie: Categorie = 'gros', score = 0, restes = false): void {
      fin = { type, score, grains: 0, secondes: 0, taille: 100 };
      categorieFinale = categorie;
      enRestes = restes;
      if (nom === 'score') montrerScore();
      else changerEtape(nom);
      age = moment;
      vitesse = 0;
    },
    defiger: () => (vitesse = 1),
  };
  Object.assign(window, { essai });
}
