// Les éléments de la page : écrans, boutons, et les textes qui ne changent pas.
import { ecrireEnPixels } from './affichage/ecriture';
import { versToile } from './affichage/images';
import { dessinerCaca } from './dessins/caca';
import { dessinerFrise, ROBES } from './dessins/frises';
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
  score: element('#ecran-fin'),
  portrait: element('#ecran-portrait'),
} as const;

export const BOUTONS = {
  aventure: element('#bouton-aventure'),
  niveaux: element('#bouton-niveaux'),
  portes: [...ECRANS.portes.querySelectorAll<HTMLElement>('.porte')],
  depart: element('#bouton-depart'),
  passer: element('#bouton-passer'),
  reprendre: element('#bouton-reprendre'),
  quitter: element('#bouton-quitter'),
  suite: element('#bouton-suite'),
  autre: element('#bouton-autre'),
  retour: element('#bouton-retour'),
  son: [...document.querySelectorAll<HTMLElement>('.bouton-son')],
} as const;

export const nombre = (n: number): string => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0');

/** Un texte à trous : « Record : {score} ». */
export const remplir = (texte: string, valeurs: Readonly<Record<string, number>>): string =>
  texte.replace(/\{(\w+)\}/g, (_, nom: string) => nombre(valeurs[nom]!));

export function ecrireLaPage(): void {
  for (const h1 of document.querySelectorAll('h1')) h1.textContent = TEXTES.titre;
  ECRANS.accueil.querySelector('.phrase')!.textContent = TEXTES.phraseGenerale;
  ecrireEnPixels(BOUTONS.depart, TEXTES.depart, { couleur: ENCRE });
  ecrireEnPixels(BOUTONS.passer, TEXTES.passer, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.retour, TEXTES.retour, { couleur: BLANC });
  ecrireEnPixels(BOUTONS.quitter, TEXTES.quitter, { couleur: BLANC });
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
  ecrireEnPixels(element('#ecran-pause h2'), TEXTES.pause, { couleur: robe.titre, contour: robe.contour, grossi: 3 });
  ecrireEnPixels(BOUTONS.reprendre, TEXTES.reprendre, { couleur: robe.encre });
}

/** Les deux boutons de l'écran titre. `vie` : laquelle on peut reprendre, si une aventure attend. */
export function ecrireLAccueil(vie: number | undefined): void {
  ecrireEnPixels(BOUTONS.aventure, vie ? remplir(TEXTES.reprendreALaVie, { vie }) : TEXTES.aventure, { couleur: ENCRE });
  ecrireEnPixels(BOUTONS.niveaux, vie ? TEXTES.repartirDeZero : TEXTES.choisirNiveau, { couleur: BLANC });
}

/** L'affiche d'un niveau : sa phrase, et le record à battre. */
export function ecrireLAffiche(phrase: string, record: number): void {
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
  const ligne = (ou: string, texte: string | undefined, couleur: string, largeur = 360): void => {
    const el = element(`#ecran-fin ${ou}`);
    el.hidden = !texte;
    if (texte) ecrireEnPixels(el, texte, { couleur, largeur });
  };
  ligne('.vie', vie, robe.accent);
  ecrireEnPixels(element('#ecran-fin h2'), titre, { couleur: robe.titre, contour: robe.contour, grossi: 2, largeur: 180 });
  ligne('.recit', recit, BLANC, 270);
  ligne('.score', score, BLANC);
  ligne('.record', record, robe.accent);
  ecrireEnPixels(BOUTONS.suite, suite, { couleur: robe.encre });
  BOUTONS.autre.hidden = !autre;
}
