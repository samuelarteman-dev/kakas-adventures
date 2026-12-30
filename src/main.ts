// Le chef d'orchestre : relie règles, affichage et commandes. Aucune règle du jeu ici.
import './apparence.css';
import { Camera } from './affichage/camera';
import { Ecran } from './affichage/ecran';
import { entreDeux } from './affichage/fluide';
import { Messages } from './affichage/messages';
import { dessiner } from './affichage/rendu';
import { brancherClavier } from './commandes/clavier';
import { Manette } from './commandes/commandes';
import { brancherTactile } from './commandes/tactile';
import { NIVEAU } from './niveau/niveau';
import { creerPanneau, type Panneau } from './panneau/panneau';
import { copierReglages, PAS } from './reglages';
import { Horloge } from './regles/horloge';
import { categorieDe, imposerTaille, tailleAffichee } from './regles/kaka';
import { avancerPartie, commencerZone, copierPartie, creerPartie, type Partie } from './regles/partie';
import { TEXTES } from './textes';

function element<T extends HTMLElement>(selecteur: string): T {
  const el = document.querySelector<T>(selecteur);
  if (!el) throw new Error(`Élément absent de la page : ${selecteur}`);
  return el;
}

const scene = element('#scene');
const message = element('#message');
const tactile = element('#tactile');
const ecranPause = element('#ecran-pause');
const ecranPortrait = element('#ecran-portrait');
const ecranFin = element('#ecran-fin');
const boutonReprendre = element('#ecran-pause button');
const boutonRejouer = element('#ecran-fin button');
element('#ecran-pause h2').textContent = TEXTES.pause;
boutonReprendre.textContent = TEXTES.reprendre;
boutonRejouer.textContent = TEXTES.rejouer;
element('#ecran-portrait p').textContent = TEXTES.portrait;

const reglages = copierReglages();
let partie = creerPartie(NIVEAU, reglages);
/** La partie au pas de calcul précédent, pour un mouvement fluide à l'écran. */
let precedente = partie;
const horloge = new Horloge();
const manette = new Manette();
const ecran = new Ecran(element<HTMLCanvasElement>('#jeu'), scene);
const camera = new Camera();
const messages = new Messages();

/** Kaka change de place d'un coup : rien à lisser, la caméra le suit d'un coup aussi. */
function couper(): void {
  precedente = partie;
  camera.couper();
}

function commencer(nouvelle: Partie): void {
  partie = nouvelle;
  ecranFin.hidden = true;
  boutonRejouer.blur();
  messages.vider();
  mettreEnPause(false);
  couper();
}

// Pause et sens du téléphone.
let enPause = false;
let enPortrait = false;
const auDoigt = window.matchMedia('(pointer: coarse)');

function mettreEnPause(oui: boolean): void {
  if (oui && partie.etat === 'fin') return;
  enPause = oui;
  ecranPause.hidden = !oui;
  manette.toutRelacher();
  horloge.vider();
  if (oui) boutonReprendre.focus({ preventScroll: true });
  else boutonReprendre.blur();
}

function regarderLeSens(): void {
  const portrait = auDoigt.matches && window.innerHeight > window.innerWidth;
  if (portrait === enPortrait) return;
  enPortrait = portrait;
  ecranPortrait.hidden = !portrait;
  // Au retour, « Reprendre » laisse le temps de replacer ses pouces.
  if (portrait && partie.lancee) mettreEnPause(true);
}

const ajuster = (): void => {
  regarderLeSens();
  ecran.ajuster();
};
new ResizeObserver(ajuster).observe(scene);
window.addEventListener('resize', ajuster);
ajuster();

tactile.hidden = !auDoigt.matches;
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') tactile.hidden = false;
});
brancherTactile(tactile, manette);
brancherClavier(manette, () => mettreEnPause(!enPause));
element('#bouton-pause').addEventListener('pointerdown', () => mettreEnPause(true));
boutonReprendre.addEventListener('click', () => mettreEnPause(false));
window.addEventListener('blur', () => manette.toutRelacher());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && partie.lancee) mettreEnPause(true);
});

// Écran de fin.
/** Le bouton n'écoute pas tout de suite : on lit la fin avant de relancer. En ms. */
const ATTENTE_REJOUER = 700;
let finMontree = 0;
/** Faux tant que le joueur n'a rien appuyé de neuf : un saut tenu à l'arrivée ne relance rien. */
let appuiNeuf = false;
window.addEventListener('pointerdown', () => (appuiNeuf = true));
window.addEventListener('keydown', (e) => (appuiNeuf ||= !e.repeat));
function montrerFin(): void {
  const { fin } = partie;
  if (!fin) return;
  const { titre, texte } = TEXTES.fins[fin.type];
  element('#ecran-fin h2').textContent = titre;
  element('#ecran-fin .recit').textContent = texte;
  element('#ecran-fin .score').textContent = TEXTES.score.replace('{score}', fin.score.toLocaleString('fr-FR'));
  messages.vider();
  manette.toutRelacher();
  ecranFin.hidden = false;
  finMontree = performance.now();
  appuiNeuf = false;
  const celleCi = partie;
  window.setTimeout(() => {
    if (partie === celleCi) boutonRejouer.focus({ preventScroll: true });
  }, ATTENTE_REJOUER);
}
boutonRejouer.addEventListener('click', () => {
  if (!appuiNeuf || performance.now() - finMontree < ATTENTE_REJOUER) return;
  commencer(creerPartie(NIVEAU, reglages));
});

// Panneau de réglages : adresse terminée par ?reglages=1, ou page d'essai qui le demande.
let panneau: Panneau | undefined;
if (
  new URLSearchParams(location.search).get('reglages') === '1' ||
  document.documentElement.dataset.reglages === '1'
) {
  const enJeu = (): boolean => partie.etat === 'jeu';
  panneau = creerPanneau(scene, reglages, {
    imposerTaille(categorie) {
      if (!enJeu()) return;
      imposerTaille(partie.kaka, partie.monde, reglages.categories[categorie].tailleMax, reglages);
      precedente = partie;
    },
    allerEnZone(numero) {
      // Kaka garde sa taille du moment, et le chrono repart de 3 minutes.
      const taille = enJeu() ? partie.kaka.taille : partie.passage.taille;
      commencer(commencerZone(NIVEAU, reglages, numero, taille));
    },
    recommencer: () => commencer(creerPartie(NIVEAU, reglages)),
  });
}

// La boucle : des calculs à pas fixe, un affichage au rythme de l'écran.
let dernierInstant = performance.now();
function image(instant: number): void {
  requestAnimationFrame(image);
  const ecoule = (instant - dernierInstant) / 1000;
  dernierInstant = instant;

  if (!enPause && !enPortrait) {
    for (let pas = horloge.ajouter(ecoule); pas > 0; pas--) {
      precedente = copierPartie(partie);
      const evenements = avancerPartie(partie, manette.lire(), reglages);
      for (const evenement of evenements) messages.annoncer(evenement);
      // Tant que le joueur n'a rien touché, le premier message reste.
      if (partie.lancee) messages.avancer(PAS, reglages);
      if (evenements.includes('retour')) couper();
      if (evenements.includes('fin')) montrerFin();
    }
  }

  const vue = entreDeux(precedente, partie, horloge.fraction);
  dessiner(ecran, vue, camera.avancer(vue, enPause ? 0 : Math.min(ecoule, 0.1)), reglages);
  const texte = messages.actuel;
  message.hidden = texte === undefined;
  if (texte !== undefined && message.textContent !== texte) message.textContent = texte;
  const { kaka } = partie;
  panneau?.montrerTaille(tailleAffichee(kaka.taille), categorieDe(kaka.taille, reglages));
}
requestAnimationFrame(image);

if (import.meta.env.DEV) {
  // Pour les vérifications automatiques dans un navigateur. Absent du jeu publié.
  Object.assign(window, { essai: { lire: () => partie, commencer, manette, reglages, NIVEAU, commencerZone } });
}
