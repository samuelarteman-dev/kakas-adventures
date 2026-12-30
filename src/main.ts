// Le chef d'orchestre : relie règles, affichage et commandes. Aucune règle du jeu ici.
import './apparence.css';
import { Ecran } from './affichage/ecran';
import { dessiner } from './affichage/rendu';
import { brancherClavier } from './commandes/clavier';
import { Manette } from './commandes/commandes';
import { brancherTactile } from './commandes/tactile';
import texteNiveau from './niveau/essai.txt?raw';
import { creerPanneau, type Panneau } from './panneau/panneau';
import { copierReglages } from './reglages';
import { Horloge } from './regles/horloge';
import { categorieDe, imposerTaille, tailleAffichee } from './regles/kaka';
import { lireNiveau } from './regles/monde';
import { avancerPartie, creerPartie, type Evenement } from './regles/partie';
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
const boutonReprendre = element('#ecran-pause button');
element('#ecran-pause h2').textContent = TEXTES.pause;
boutonReprendre.textContent = TEXTES.reprendre;
element('#ecran-portrait p').textContent = TEXTES.portrait;

const reglages = copierReglages();
const niveau = lireNiveau(texteNiveau);
let partie = creerPartie(niveau, reglages);
const horloge = new Horloge();
const manette = new Manette();
const ecran = new Ecran(element<HTMLCanvasElement>('#jeu'), scene);

/** Position de Kaka au pas de calcul précédent, pour un mouvement fluide à l'écran. */
let precedent = { x: partie.kaka.x, y: partie.kaka.y };
const oublierPrecedent = (): void => {
  precedent = { x: partie.kaka.x, y: partie.kaka.y };
};

// Pause et sens du téléphone.
let enPause = false;
let enPortrait = false;
const auDoigt = window.matchMedia('(pointer: coarse)');

function mettreEnPause(oui: boolean): void {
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
  if (portrait && partie.temps > 0) mettreEnPause(true);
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
  if (document.hidden && partie.temps > 0) mettreEnPause(true);
});

// Messages.
const MESSAGES: Partial<Record<Evenement, string>> = {
  passageMoyen: TEXTES.passageMoyen,
  passagePetit: TEXTES.passagePetit,
  mortEau: TEXTES.mortEau,
};
let finMessage = 0;
function annoncer(evenement: Evenement): void {
  const texte = MESSAGES[evenement];
  if (!texte) return;
  message.textContent = texte;
  finMessage = partie.temps + reglages.dureeMessage;
}

// Panneau de réglages : adresse terminée par ?reglages=1, ou page d'essai qui le demande.
let panneau: Panneau | undefined;
if (
  new URLSearchParams(location.search).get('reglages') === '1' ||
  document.documentElement.dataset.reglages === '1'
) {
  panneau = creerPanneau(scene, reglages, {
    imposerTaille(categorie) {
      if (partie.etat === 'mort') return;
      imposerTaille(partie.kaka, partie.monde, reglages.categories[categorie].tailleMax, reglages);
      oublierPrecedent();
    },
    recommencer() {
      partie = creerPartie(niveau, reglages);
      finMessage = 0;
      oublierPrecedent();
    },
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
      oublierPrecedent();
      const evenements = avancerPartie(partie, manette.lire(), reglages);
      evenements.forEach(annoncer);
      if (evenements.includes('retour')) oublierPrecedent();
    }
  }

  const f = horloge.fraction;
  const { kaka } = partie;
  const position = {
    x: precedent.x + (kaka.x - precedent.x) * f,
    y: precedent.y + (kaka.y - precedent.y) * f,
  };
  dessiner(ecran, partie, position, reglages);
  message.hidden = partie.temps >= finMessage;
  panneau?.montrerTaille(tailleAffichee(kaka.taille), categorieDe(kaka.taille, reglages));
}
requestAnimationFrame(image);

if (import.meta.env.DEV) {
  // Pour les vérifications automatiques dans un navigateur. Absent du jeu publié.
  Object.assign(window, { essai: { lire: () => partie, reglages } });
}
