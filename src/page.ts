// Les éléments de la page : écrans, boutons, et les textes qui ne changent pas.
import { ecrireEnPixels } from './affichage/ecriture';
import { versToile } from './affichage/images';
import { dessinerCaca } from './dessins/caca';
import { dessinerFrise, ROBES } from './dessins/frises';
import { largeurTexte } from './dessins/police';
import { TEXTES } from './textes';

export function element<T extends HTMLElement>(selecteur: string): T {
  const el = document.querySelector<T>(selecteur);
  if (!el) throw new Error(`Élément absent de la page : ${selecteur}`);
  return el;
}

export const ENCRE = '#3B1F0E';
export const BLANC = '#FFFFFF';

export const ECRANS = {
  accueil: element('#ecran-accueil'),
  portes: element('#ecran-portes'),
  titre: element('#ecran-titre'),
  pause: element('#ecran-pause'),
  confirmer: element('#ecran-confirmer'),
  score: element('#ecran-fin'),
  portrait: element('#ecran-portrait'),
} as const;

export const BOUTONS = {
  aventure: element('#bouton-aventure'),
  zero: element('#bouton-zero'),
  niveaux: element('#bouton-niveaux'),
  portes: [...ECRANS.portes.querySelectorAll<HTMLElement>('.porte')],
  bouee: element('#bouton-bouee'),
  depart: element('#bouton-depart'),
  passer: element('#bouton-passer'),
  reprendre: element('#bouton-reprendre'),
  scene: element('#bouton-scene'),
  recommencer: element('#bouton-recommencer'),
  musique: element('#bouton-musique'),
  bruitages: element('#bouton-bruitages'),
  quitter: element('#bouton-quitter'),
  non: element('#bouton-non'),
  oui: element('#bouton-oui'),
  suite: element('#bouton-suite'),
  autre: element('#bouton-autre'),
  retour: element('#bouton-retour'),
  son: [...document.querySelectorAll<HTMLElement>('.bouton-son')],
} as const;

export const nombre = (n: number): string => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0');

/** Un texte à trous : « Record : {score} ». */
export const remplir = (texte: string, valeurs: Readonly<Record<string, number | string>>): string =>
  texte.replace(/\{(\w+)\}/g, (_, nom: string) => { const v = valeurs[nom]!; return typeof v === 'number' ? nombre(v) : v; });

/** Un élément et son texte. Sans texte, il ne prend pas de place. */
function ligne(el: HTMLElement, texte: string | undefined, couleur: string, options: { largeur?: number; grossi?: number; contour?: string; aGauche?: boolean } = {}): void {
  el.hidden = !texte;
  if (texte) ecrireEnPixels(el, texte, { couleur, ...options });
}

export function ecrireLaPage(): void {
  for (const h1 of document.querySelectorAll('h1')) h1.textContent = TEXTES.titre;
  ECRANS.accueil.querySelector('.phrase')!.textContent = TEXTES.phraseGenerale;
  ecrireEnPixels(BOUTONS.depart, TEXTES.depart, { couleur: ENCRE });
  ecrireEnPixels(BOUTONS.passer, TEXTES.passer, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.retour, TEXTES.retour, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.scene, TEXTES.passerLaScene, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.recommencer, TEXTES.recommencer, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.oui, TEXTES.toutPerdre, { couleur: BLANC });
  ecrireEnPixels(element('#ecran-pause .commandes'), TEXTES.commandes, { couleur: BLANC, largeur: 372 });
  ecrireEnPixels(BOUTONS.autre, TEXTES.autreNiveau, { couleur: BLANC });
  ecrireEnPixels(element('#ecran-portrait p'), TEXTES.portrait, { couleur: BLANC, largeur: 150 });
  element<HTMLLinkElement>('link[rel=icon]').href = versToile(dessinerCaca({ categorie: 'gros' })).toDataURL();
}

/** La robe du niveau en cours : la pause et le score prennent ses couleurs. */
let robe: (typeof ROBES)[number] = ROBES[0];
export function habiller(niveau: number): void {
  robe = ROBES[niveau]!;
  const scene = element('#scene');
  scene.dataset.monde = robe.nom;
  for (const bas of [false, true]) scene.style.setProperty(bas ? '--frise-bas' : '--frise-haut', `url(${versToile(dessinerFrise(niveau, bas)).toDataURL()})`);
  ecrireEnPixels(element('#ecran-pause h2'), TEXTES.pause, { couleur: robe.titre, contour: robe.contour, grossi: 2, largeur: 100 });
  ecrireEnPixels(BOUTONS.reprendre, TEXTES.reprendre, { couleur: robe.encre });
  ecrireEnPixels(BOUTONS.non, TEXTES.continuer, { couleur: robe.encre });
}

/** Une partie à reprendre : le bouton, et où elle en est, en dessous. */
export interface AReprendre {
  bouton: string;
  detail: string;
}
function ecrireAReprendre(bouton: HTMLElement, { bouton: texte, detail }: AReprendre): void {
  ecrireEnPixels(bouton, `${texte}\n${detail}`, { couleur: ENCRE });
}

/** Les boutons de l'écran titre. `attente` : l'aventure sauvegardée, s'il y en a une. */
export function ecrireLAccueil(attente: AReprendre | undefined): void {
  if (attente) ecrireAReprendre(BOUTONS.aventure, attente);
  else ecrireEnPixels(BOUTONS.aventure, TEXTES.aventure, { couleur: ENCRE });
  BOUTONS.zero.hidden = !attente;
  // À trois, les deux autres passent sur deux lignes : tout tient côte à côte, même avec le plus long des quartiers.
  ecrireEnPixels(BOUTONS.zero, TEXTES.repartirDeZero, { couleur: BLANC, largeur: 60 });
  ecrireEnPixels(BOUTONS.niveaux, TEXTES.choisirNiveau, { couleur: BLANC, largeur: attente ? 70 : 360 });
}

/** Un mot pour dire que la partie est à l'abri, ou ne l'est pas. */
export function ecrireLAvis(texte: string): void {
  ecrireEnPixels(element('#avis'), texte, { couleur: BLANC });
}

const ouiOuNon = (oui: boolean): string => (oui ? TEXTES.oui : TEXTES.non);
/** Les deux réglages de la pause, et le bouton « Son » des autres écrans. */
export function ecrireLeSon({ musique, bruitages, son }: { musique: boolean; bruitages: boolean; son: boolean }): void {
  const ecrire = (bouton: HTMLElement, texte: string, oui: boolean): void => {
    ecrireEnPixels(bouton, remplir(texte, { choix: ouiOuNon(oui) }), { couleur: BLANC });
  };
  ecrire(BOUTONS.musique, TEXTES.musique, musique);
  ecrire(BOUTONS.bruitages, TEXTES.bruitages, bruitages);
  for (const bouton of BOUTONS.son) ecrire(bouton, TEXTES.son, son);
}

/** La colonne de gauche de la pause. Dans une cinématique, seul le lieu s'affiche. */
export interface Infos {
  lieu?: string;
  score?: number;
  grains?: number;
  total?: number;
  kevin?: string;
  bonus?: number;
  /** Les points des vies précédentes, en aventure. */
  avant?: number;
  record?: number;
  bouee?: string;
  refus: boolean;
  /** Une partie d'essai ne se sauvegarde pas : le bouton le dit. */
  essai: boolean;
  scene: boolean;
  /** Y a-t-il une vie à recommencer ? */
  vie: boolean;
}
/** La largeur de la colonne, en px du jeu. */
const COLONNE = 186;
/** Trop long pour une ligne : on coupe après la virgule ou les deux points, pas au milieu d'un nom. */
const couper = (texte: string): string => (largeurTexte(texte) < COLONNE ? texte : texte.replace(/(,| :) /, '$1\n'));
export function ecrireLaPause(infos: Infos): void {
  const { lieu, score, grains, total, kevin, bonus, avant, record, bouee, refus, essai, scene, vie } = infos;
  const info = (ou: string, texte: string | undefined, couleur: string = BLANC, grossi = 1): void => ligne(element(`#ecran-pause ${ou}`), texte, couleur, { largeur: COLONNE / grossi, grossi, aGauche: true });
  info('.lieu', lieu && couper(lieu), robe.accent);
  info('.score', score === undefined ? undefined : remplir(TEXTES.scoreActuel, { score }), BLANC, 2);
  info('.grains', grains === undefined ? undefined : remplir(TEXTES.grainsPris, { grains, total: total! }));
  info('.kevin', kevin);
  info('.bonus', bonus === undefined ? undefined : remplir(TEXTES.bonus, { bonus }));
  info('.avant', avant === undefined ? undefined : remplir(TEXTES.viesDAvant, { score: avant }));
  info('.record', record ? remplir(TEXTES.record, { score: record }) : undefined);
  info('.bouee', essai ? TEXTES.partieDEssai : bouee && couper(bouee), robe.accent);
  info('.refus', refus ? TEXTES.refus : undefined, '#FFB0A0');
  BOUTONS.scene.hidden = !scene;
  BOUTONS.recommencer.hidden = !vie;
  ecrireEnPixels(BOUTONS.quitter, essai ? TEXTES.quitter : TEXTES.sauverEtQuitter, { couleur: BLANC });
}

/** « Tu perdras tout… » : deux boutons, le prudent est choisi d'avance. */
export function ecrireLaConfirmation(texte: string): void {
  ecrireEnPixels(element('#ecran-confirmer h2'), texte, { couleur: robe.titre, contour: robe.contour, largeur: 340 });
}

/** 3, 2, 1. */
export function ecrireLeDecompte(chiffre: number): void {
  ecrireEnPixels(element('#decompte'), String(chiffre), { couleur: robe.titre, contour: robe.contour, grossi: 6 });
}

/** L'affiche d'un niveau : sa phrase, le record à battre, et la partie à reprendre s'il y en a une. */
export function ecrireLAffiche(phrase: string, record: number, attente: AReprendre | undefined): void {
  BOUTONS.bouee.hidden = !attente;
  if (attente) ecrireAReprendre(BOUTONS.bouee, attente);
  ECRANS.titre.querySelector('.phrase')!.textContent = phrase;
  element('#record').hidden = record === 0;
  if (record > 0) ecrireEnPixels(element('#record'), remplir(TEXTES.record, { score: record }), { couleur: '#FFF8DC', contour: '#5A1F3E' });
}

/** L'écran de score. Une ligne absente ne prend pas de place. */
export interface Bilan {
  vie?: string;
  titre: string;
  recit?: string;
  score: string;
  record?: string;
  suite: string;
  /** « Choisir un autre niveau » : seulement après un niveau choisi seul. */
  autre: boolean;
}
export function ecrireLeScore({ vie, titre, recit, score, record, suite, autre }: Bilan): void {
  const ecrire = (ou: string, texte: string | undefined, couleur: string, largeur = 360): void => ligne(element(`#ecran-fin ${ou}`), texte, couleur, { largeur });
  ecrire('.vie', vie, robe.accent);
  ecrireEnPixels(element('#ecran-fin h2'), titre, { couleur: robe.titre, contour: robe.contour, grossi: 2, largeur: 180 });
  ecrire('.recit', recit, BLANC, 270);
  ecrire('.score', score, BLANC);
  ecrire('.record', record, robe.accent);
  ecrireEnPixels(BOUTONS.suite, suite, { couleur: robe.encre });
  BOUTONS.autre.hidden = !autre;
}
