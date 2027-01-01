// Le panneau de réglages. Il n'existe que dans la page d'essai : le jeu normal n'en contient pas une ligne.
import allure from './panneau.css?inline';
import { CATEGORIES, type Categorie, type Reglages } from '../reglages';
import type { Zone } from '../regles/monde';
import { appliquer, enClair, NOMS, resultat, texteACopier, valeursOrigine, type Curseur, type Valeurs } from './valeurs';

/** Ce que le panneau sait d'un niveau. */
export interface NiveauReglable {
  nom: string;
  zones: readonly Zone[];
  curseurs: readonly Curseur[];
  /** Les réglages en cours, que les curseurs modifient, et ceux d'origine. */
  reglages: Reglages;
  origine: Reglages;
  /** Titre du texte à copier. */
  titre: string;
  /** Où ses curseurs survivent à une page rechargée. */
  caseMemoire: string;
  /** Des boutons propres à ce niveau, rangés par groupe, pour déclencher tout de suite ce qu'on veut essayer. */
  essais?: readonly Essais[];
}

interface Actions {
  choisirNiveau(rang: number): void;
  imposerTaille(categorie: Categorie): void;
  allerEnZone(numero: number): void;
  /** Donne une vie (1) ou en retire une (-1). */
  changerVies(combien: 1 | -1): void;
  recommencer(): void;
}

export interface Panneau {
  /** Montre la taille et les vies du moment. Appelé à chaque image. */
  montrer(taille: number, categorie: Categorie, vies: number): void;
  /** Le jeu a changé de niveau : ses zones et ses curseurs prennent la place des autres. */
  montrerNiveau(rang: number): void;
}

function creer<K extends keyof HTMLElementTagNameMap>(
  balise: K,
  proprietes: Partial<HTMLElementTagNameMap[K]> = {},
  ...enfants: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const el = Object.assign(document.createElement(balise), proprietes);
  el.append(...enfants);
  return el;
}

/** Les curseurs déplacés survivent à une page rechargée, tant que l'origine n'a pas bougé. */
function relire({ curseurs, caseMemoire }: NiveauReglable): Valeurs {
  const valeurs = valeursOrigine(curseurs);
  try {
    const memoire = JSON.parse(localStorage.getItem(caseMemoire) ?? 'null') as {
      origine: Valeurs;
      valeurs: Valeurs;
    } | null;
    if (!memoire || JSON.stringify(memoire.origine) !== JSON.stringify(valeurs)) return valeurs;
    for (const c of curseurs) {
      const v = memoire.valeurs[c.id];
      if (typeof v === 'number' && v >= c.min && v <= c.max) valeurs[c.id] = v;
    }
  } catch {
    // Mémoire du navigateur absente ou illisible : on garde les valeurs d'origine.
  }
  return valeurs;
}

function memoriser({ curseurs, caseMemoire }: NiveauReglable, valeurs: Valeurs): void {
  try {
    localStorage.setItem(caseMemoire, JSON.stringify({ origine: valeursOrigine(curseurs), valeurs }));
  } catch {
    // Navigation privée ou mémoire pleine : tant pis, le jeu continue.
  }
}

/** Des boutons rangés sous un titre, pour voir tout de suite ce qu'on veut essayer. */
export interface Essais { titre: string; boutons: readonly { nom: string; agir(): void }[] }

export function creerPanneau(scene: HTMLElement, niveaux: readonly NiveauReglable[], rangDepart: number, actions: Actions, communs: readonly Essais[] = []): Panneau {
  let rang = rangDepart;
  const valeursDe = niveaux.map(relire);
  // Même un niveau jamais ouvert dans le panneau se joue avec ses curseurs retenus.
  niveaux.forEach((n, i) => appliquer(valeursDe[i]!, n.reglages, n.origine));
  document.head.append(creer('style', { textContent: allure }));

  const ouvrir = creer('button', { type: 'button', id: 'ouvrir-panneau', textContent: 'Réglages' });
  const panneau = creer('aside', { id: 'panneau', ariaLabel: 'Réglages' });
  const basculer = (ouvert: boolean): void => {
    panneau.hidden = !ouvert;
    ouvrir.hidden = ouvert;
  };
  ouvrir.addEventListener('click', () => basculer(true));
  const fermer = creer('button', { type: 'button', textContent: 'Fermer' });
  fermer.addEventListener('click', () => basculer(false));

  // Taille de Kaka.
  const tailleDuMoment = creer('output');
  const boutonsTaille = new Map<Categorie, HTMLButtonElement>();
  for (const c of CATEGORIES) {
    const bouton = creer('button', { type: 'button', textContent: NOMS[c] });
    bouton.addEventListener('click', () => actions.imposerTaille(c));
    boutonsTaille.set(c, bouton);
  }
  // Vies de Kaka.
  const viesDuMoment = creer('output');
  const boutonsVie = ([['+ 1 vie', 1], ['- 1 vie', -1]] as const).map(([nom, combien]) => {
    const bouton = creer('button', { type: 'button', textContent: nom });
    bouton.addEventListener('click', () => actions.changerVies(combien));
    return bouton;
  });

  const recommencer = creer('button', {
    type: 'button',
    className: 'large',
    textContent: 'Recommencer au départ',
  });
  recommencer.addEventListener('click', () => actions.recommencer());

  // Le niveau : tous sont ouverts ici, gagnés ou pas.
  const boutonsNiveau = niveaux.map(({ nom }, i) => {
    const bouton = creer('button', { type: 'button', textContent: `${i + 1}. ${nom}` });
    bouton.addEventListener('click', () => actions.choisirNiveau(i));
    return bouton;
  });

  // Raccourcis pour tester une zone sans refaire tout le chemin.
  const boutonsZone = (zones: readonly Zone[]): HTMLElement[] =>
    zones.map(({ numero, nom }) => {
      const bouton = creer('button', { type: 'button', textContent: `${numero}. ${nom}` });
      bouton.addEventListener('click', () => actions.allerEnZone(numero));
      return bouton;
    });
  const grilleZones = creer('div', { className: 'grille' });
  const essais = creer('div');
  const boutonsEssai = (groupes: readonly Essais[]): Node[] => {
    return groupes.flatMap(({ titre, boutons }) => [
      creer('h3', { textContent: titre }),
      creer('div', { className: 'grille' }, ...boutons.map(({ nom, agir }) => {
        const bouton = creer('button', { type: 'button', textContent: nom });
        bouton.addEventListener('click', agir);
        return bouton;
      })),
    ]);
  };

  // Curseurs du niveau choisi, rangés par groupe.
  let rafraichir: (() => void)[] = [];
  const blocs = creer('div');
  const creerCurseurs = (curseurs: readonly Curseur[]): Node[] => {
    const blocs: Node[] = [];
    let groupe = '';
    for (const c of curseurs) {
      if (c.groupe !== groupe) {
        groupe = c.groupe;
        blocs.push(creer('h3', { textContent: groupe }));
        if (groupe === 'Gravité') {
          blocs.push(creer('p', { textContent: 'Change la durée du saut. La hauteur choisie ne bouge pas.' }));
        }
      }
      const lecture = creer('output');
      const curseur = creer('input', { type: 'range', id: c.id });
      // Les bornes d'abord : sinon le navigateur ramène la valeur entre 0 et 100.
      Object.assign(curseur, { min: String(c.min), max: String(c.max), step: String(c.cran ?? 1) });
      const etiquette = creer('label', { htmlFor: c.id }, c.nom, lecture, curseur);
      curseur.addEventListener('input', () => {
        valeursDe[rang]![c.id] = curseur.valueAsNumber;
        toutAppliquer();
      });
      blocs.push(etiquette);
      rafraichir.push(() => {
        const valeur = valeursDe[rang]![c.id]!;
        curseur.value = String(valeur);
        lecture.textContent = `${enClair(valeur)} ${c.unite}`;
        etiquette.classList.toggle('change', valeur !== c.origine);
      });
    }
    return blocs;
  };
  const resultats = CATEGORIES.map(() => creer('p'));

  // Affiché seulement si le navigateur refuse la copie. Il disparaît dès qu'une valeur change.
  const secours = creer('textarea', { readOnly: true, hidden: true, ariaLabel: 'Mes réglages' });
  const toutAppliquer = (): void => {
    secours.hidden = true;
    const [niveau, valeurs] = [niveaux[rang]!, valeursDe[rang]!];
    appliquer(valeurs, niveau.reglages, niveau.origine);
    for (const maj of rafraichir) maj();
    CATEGORIES.forEach((c, i) => (resultats[i]!.textContent = `${NOMS[c]} : ${resultat(c, niveau.reglages)}.`));
    memoriser(niveau, valeurs);
  };

  // Copier et revenir en arrière.
  const copier = creer('button', {
    type: 'button',
    className: 'large principal',
    textContent: 'Copier mes réglages',
  });
  let retourTexte = 0;
  copier.addEventListener('click', () => {
    const { reglages, curseurs, titre } = niveaux[rang]!;
    void copierTexte(texteACopier(valeursDe[rang]!, reglages, curseurs, titre), secours).then((reussi) => {
      copier.textContent = reussi ? 'Copié !' : 'Copie le texte ci-dessous';
      window.clearTimeout(retourTexte);
      retourTexte = window.setTimeout(() => (copier.textContent = 'Copier mes réglages'), 2500);
    });
  });
  const origine = creer('button', {
    type: 'button',
    className: 'large',
    textContent: "Remettre les valeurs d'origine",
  });
  origine.addEventListener('click', () => {
    valeursDe[rang] = valeursOrigine(niveaux[rang]!.curseurs);
    toutAppliquer();
  });

  panneau.append(
    creer('div', { className: 'tete' }, creer('h2', { textContent: 'Réglages' }), fermer),
    ...boutonsEssai(communs),
    creer('h3', { textContent: 'Niveau' }),
    creer('div', { className: 'grille' }, ...boutonsNiveau),
    creer('h3', {}, 'Taille de Kaka', tailleDuMoment),
    creer('div', { className: 'rangee' }, ...boutonsTaille.values()),
    creer('h3', {}, 'Vies', viesDuMoment),
    creer('div', { className: 'rangee' }, ...boutonsVie),
    creer('h3', { textContent: 'Aller directement à une zone' }),
    grilleZones,
    creer('p', { textContent: 'Kaka garde sa taille du moment, et le chrono repart de 4 minutes.' }),
    recommencer,
    essais,
    blocs,
    creer('h3', { textContent: 'Ce que ça donne' }),
    ...resultats,
    copier,
    secours,
    origine,
  );
  // Après un clic ou un curseur lâché, le clavier revient au jeu.
  const rendreLeClavier = (e: Event): void => {
    const el = document.activeElement;
    const parPointeur = e.type === 'pointerup' || (e as MouseEvent).detail > 0;
    if (parPointeur && (el instanceof HTMLButtonElement || el instanceof HTMLInputElement)) el.blur();
  };
  for (const el of [panneau, ouvrir]) {
    el.addEventListener('click', rendreLeClavier);
    el.addEventListener('pointerup', rendreLeClavier);
  }

  scene.append(ouvrir);
  scene.after(panneau);
  // Fermé au départ : on joue d'abord, on règle ensuite.
  basculer(false);
  const montrerNiveau = (nouveau: number): void => {
    rang = nouveau;
    boutonsNiveau.forEach((b, i) => (b.ariaPressed = String(i === rang)));
    grilleZones.replaceChildren(...boutonsZone(niveaux[rang]!.zones));
    essais.replaceChildren(...boutonsEssai(niveaux[rang]!.essais ?? []));
    rafraichir = [];
    blocs.replaceChildren(...creerCurseurs(niveaux[rang]!.curseurs));
    toutAppliquer();
  };
  montrerNiveau(rang);

  let dejaMontree = '';
  return {
    montrerNiveau,
    montrer(taille, categorie, vies) {
      const texte = `${taille} sur 100`;
      if (texte + vies === dejaMontree) return;
      dejaMontree = texte + vies;
      tailleDuMoment.textContent = texte;
      viesDuMoment.textContent = String(vies);
      for (const [c, bouton] of boutonsTaille) bouton.ariaPressed = String(c === categorie);
    },
  };
}

/** Copie dans le presse-papiers. Si le navigateur refuse, montre le texte à copier soi-même. */
async function copierTexte(texte: string, secours: HTMLTextAreaElement): Promise<boolean> {
  secours.hidden = true;
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    secours.value = texte;
    secours.hidden = false;
    secours.focus();
    secours.select();
    const reussi = document.execCommand('copy');
    if (reussi) secours.hidden = true;
    return reussi;
  }
}
