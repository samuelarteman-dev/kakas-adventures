// Le panneau de réglages. Il n'existe que dans la page d'essai : le jeu normal n'en contient pas une ligne.
import allure from './panneau.css?inline';
import { CATEGORIES, type Categorie, type Reglages } from '../reglages';
import { appliquer, CURSEURS, NOMS, resultat, texteACopier, valeursOrigine, type Valeurs } from './valeurs';

const CASE_MEMOIRE = 'kaka-reglages-etape-3';

/** Raccourcis pour tester une zone sans refaire tout le chemin. */
const ZONES = ['Siphon', 'Colonne', 'Grand égout', 'Vieux réseau', 'Raoul', 'Rivière'];

interface Actions {
  imposerTaille(categorie: Categorie): void;
  allerEnZone(numero: number): void;
  /** Donne une vie (1) ou en retire une (-1). */
  changerVies(combien: 1 | -1): void;
  recommencer(): void;
}

export interface Panneau {
  /** Montre la taille et les vies du moment. Appelé à chaque image. */
  montrer(taille: number, categorie: Categorie, vies: number): void;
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
function relire(): Valeurs {
  const valeurs = valeursOrigine();
  try {
    const memoire = JSON.parse(localStorage.getItem(CASE_MEMOIRE) ?? 'null') as {
      origine: Valeurs;
      valeurs: Valeurs;
    } | null;
    if (!memoire || JSON.stringify(memoire.origine) !== JSON.stringify(valeurs)) return valeurs;
    for (const c of CURSEURS) {
      const v = memoire.valeurs[c.id];
      if (typeof v === 'number' && v >= c.min && v <= c.max) valeurs[c.id] = v;
    }
  } catch {
    // Mémoire du navigateur absente ou illisible : on garde les valeurs d'origine.
  }
  return valeurs;
}

function memoriser(valeurs: Valeurs): void {
  try {
    localStorage.setItem(CASE_MEMOIRE, JSON.stringify({ origine: valeursOrigine(), valeurs }));
  } catch {
    // Navigation privée ou mémoire pleine : tant pis, le jeu continue.
  }
}

export function creerPanneau(scene: HTMLElement, reglages: Reglages, actions: Actions): Panneau {
  let valeurs = relire();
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

  const boutonsZone = ZONES.map((nom, i) => {
    const bouton = creer('button', { type: 'button', textContent: `${i + 1}. ${nom}` });
    bouton.addEventListener('click', () => actions.allerEnZone(i + 1));
    return bouton;
  });

  // Curseurs, rangés par groupe.
  const rafraichir: (() => void)[] = [];
  const blocs: Node[] = [];
  let groupe = '';
  for (const c of CURSEURS) {
    if (c.groupe !== groupe) {
      groupe = c.groupe;
      blocs.push(creer('h3', { textContent: groupe }));
      if (groupe === 'Gravité') {
        blocs.push(creer('p', { textContent: 'Change la durée du saut. La hauteur choisie au-dessus ne bouge pas.' }));
      }
    }
    const lecture = creer('output');
    const curseur = creer('input', { type: 'range', id: c.id });
    // Les bornes d'abord : sinon le navigateur ramène la valeur entre 0 et 100.
    Object.assign(curseur, { min: String(c.min), max: String(c.max), step: '1' });
    const etiquette = creer('label', { htmlFor: c.id }, c.nom, lecture, curseur);
    curseur.addEventListener('input', () => {
      valeurs[c.id] = curseur.valueAsNumber;
      toutAppliquer();
    });
    blocs.push(etiquette);
    rafraichir.push(() => {
      const valeur = valeurs[c.id]!;
      curseur.value = String(valeur);
      lecture.textContent = `${valeur} ${c.unite}`;
      etiquette.classList.toggle('change', valeur !== c.origine);
    });
  }
  const resultats = CATEGORIES.map((c) => {
    const ligne = creer('p');
    rafraichir.push(() => (ligne.textContent = `${NOMS[c]} : ${resultat(c, reglages)}.`));
    return ligne;
  });

  // Affiché seulement si le navigateur refuse la copie. Il disparaît dès qu'une valeur change.
  const secours = creer('textarea', { readOnly: true, hidden: true, ariaLabel: 'Mes réglages' });
  const toutAppliquer = (): void => {
    secours.hidden = true;
    appliquer(valeurs, reglages);
    for (const maj of rafraichir) maj();
    memoriser(valeurs);
  };

  // Copier et revenir en arrière.
  const copier = creer('button', {
    type: 'button',
    className: 'large principal',
    textContent: 'Copier mes réglages',
  });
  let retourTexte = 0;
  copier.addEventListener('click', () => {
    void copierTexte(texteACopier(valeurs, reglages), secours).then((reussi) => {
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
    valeurs = valeursOrigine();
    toutAppliquer();
  });

  panneau.append(
    creer('div', { className: 'tete' }, creer('h2', { textContent: 'Réglages' }), fermer),
    creer('h3', {}, 'Taille de Kaka', tailleDuMoment),
    creer('div', { className: 'rangee' }, ...boutonsTaille.values()),
    creer('h3', {}, 'Vies', viesDuMoment),
    creer('div', { className: 'rangee' }, ...boutonsVie),
    creer('h3', { textContent: 'Aller directement à une zone' }),
    creer('div', { className: 'grille' }, ...boutonsZone),
    creer('p', { textContent: 'Kaka garde sa taille du moment, et le chrono repart de 4 minutes.' }),
    recommencer,
    ...blocs,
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
  toutAppliquer();

  let dejaMontree = '';
  return {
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
