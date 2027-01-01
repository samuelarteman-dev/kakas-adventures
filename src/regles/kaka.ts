// La physique de Kaka : course, saut, chute, collisions. Aucun lien avec le navigateur.
import { PAS, TUILE, type Categorie, type Reglages, type ReglagesCategorie } from '../reglages';
import { arrete, casserBouchon, porteSeulement, tuileEn, TUILES, type Monde, type Point } from './monde';

export interface Commandes {
  gauche: boolean;
  droite: boolean;
  saut: boolean;
  /** Lâcher du lest, ou le reprendre. Les robots des preuves s'en passent : aucune route ne le demande. */
  lest?: boolean;
}

export interface Kaka {
  /** Milieu du corps, en px. */
  x: number;
  /** Dessous des pieds, en px. L'axe descend. */
  y: number;
  vx: number;
  vy: number;
  /** De 100 à 0. C'est la barre de vie. */
  taille: number;
  auSol: boolean;
  /** Temps écoulé depuis le dernier contact avec le sol, en s. */
  tempsEnLair: number;
  /** Temps restant avant d'oublier un appui sur le saut, en s. */
  sautEnMemoire: number;
  /** Vrai pendant la montée d'un saut encore raccourcissable. */
  monteeCoupable: boolean;
  /** État du bouton au pas précédent, pour repérer l'appui et le relâchement. */
  sautTenu: boolean;
  /** Temps d'invincibilité restant après un choc, en s. */
  invincible: number;
  /** Rebond imposé vers le côté : Kaka ne se dirige pas tant qu'il dure. */
  pousse?: { vx: number; reste: number } | undefined;
  /** Temps restant pour transformer un petit rebond en saut complet, en s. */
  rebondRattrapable: number;
}

/** Ce que l'endroit change à la physique : colonne, courant, lingette accrochée. */
export interface Milieu {
  chuteMax: number;
  /** Poussée de l'eau, en px/s, positive vers la droite. */
  courant: number;
  /** Part de la vitesse normale : 1, ou moins si Kaka est freiné. */
  allure: number;
  /** Plus de gravité : chaque appui sur le saut éjecte un petit morceau de Kaka et le pousse vers le haut. */
  conduit?: boolean;
  /** Il baigne dans une bulle d'eau : il peut y ressauter. */
  bulle?: boolean;
  /** Un souffle le porte vers le haut. */
  porte?: boolean;
  /** Il plane : part de gravité qui lui reste. */
  gravite?: number;
  /** Il glisse : il met ce nombre de fois plus de temps à s'arrêter et à tourner. */
  glisse?: number;
  /** Des marches qui ne sont pas dans le décor : elles portent par-dessus et se traversent par en dessous. */
  marches?: readonly Marche[];
}

export interface Marche {
  gauche: number;
  droite: number;
  haut: number;
}

export type EvenementKaka = 'saut' | 'atterrissage' | 'bouchon' | 'poussee';

/** Marge contre les erreurs d'arrondi de l'ordinateur. */
const EPS = 1e-6;

export function creerKaka(position: Point, taille: number): Kaka {
  return {
    x: position.x,
    y: position.y,
    vx: 0,
    vy: 0,
    taille,
    auSol: true,
    tempsEnLair: 0,
    sautEnMemoire: 0,
    monteeCoupable: false,
    sautTenu: false,
    invincible: 0,
    rebondRattrapable: 0,
  };
}

/** Renvoie Kaka en l'air, sans qu'il ait appuyé sur le saut. */
export function rebondir(kaka: Kaka, vitesse: number): void {
  kaka.vy = -vitesse;
  kaka.auSol = false;
  kaka.tempsEnLair = Infinity;
  kaka.monteeCoupable = false;
}

/** Une taille de 66,2 compte encore comme 67 : on arrondit toujours au-dessus. */
export function tailleAffichee(taille: number): number {
  return Math.max(0, Math.ceil(taille - EPS));
}

export function categorieDe(taille: number, reglages: Reglages): Categorie {
  const affichee = tailleAffichee(taille);
  if (affichee >= reglages.categories.gros.tailleMin) return 'gros';
  if (affichee >= reglages.categories.moyen.tailleMin) return 'moyen';
  return 'petit';
}

function vers(valeur: number, cible: number, pas: number): number {
  return valeur < cible ? Math.min(valeur + pas, cible) : Math.max(valeur - pas, cible);
}

/** Avance Kaka d'un pas de 1/60 s. */
export function avancerKaka(
  kaka: Kaka,
  monde: Monde,
  commandes: Commandes,
  reglages: Reglages,
  milieu: Milieu = { chuteMax: reglages.chuteMax, courant: 0, allure: 1 },
): EvenementKaka[] {
  const evenements: EvenementKaka[] = [];
  const categorie = categorieDe(kaka.taille, reglages);
  const c = reglages.categories[categorie];

  // Course : même élan et même arrêt au sol et en l'air.
  if (kaka.pousse) {
    kaka.vx = kaka.pousse.vx;
    const reste = kaka.pousse.reste - PAS;
    kaka.pousse = reste > EPS ? { vx: kaka.pousse.vx, reste } : undefined;
  } else {
    const sens = Number(commandes.droite) - Number(commandes.gauche);
    // Changer de sens, c'est freiner fort puis repartir : Kaka répond tout de suite.
    const { conduit } = reglages;
    const duree = milieu.conduit
      ? sens === 0 ? conduit.tempsArret : conduit.tempsElan
      : sens === 0 ? reglages.tempsArret * (milieu.glisse ?? 1) : sens * kaka.vx < 0 ? reglages.tempsDemiTour * (milieu.glisse ?? 1) : reglages.tempsElan;
    kaka.vx = vers(kaka.vx, sens * c.vitesse * milieu.allure, (c.vitesse / duree) * PAS);
  }

  // Saut : un appui trop tôt reste en mémoire, un bord quitté depuis peu compte encore.
  const appui = commandes.saut && !kaka.sautTenu;
  const relachement = !commandes.saut && kaka.sautTenu;
  kaka.sautTenu = commandes.saut;
  if (appui) kaka.sautEnMemoire = reglages.memoireSaut;
  if (milieu.bulle) kaka.tempsEnLair = 0;
  const appuiValable = appui || kaka.sautEnMemoire > EPS;
  if (milieu.conduit) {
    kaka.sautEnMemoire = 0;
    kaka.monteeCoupable = false;
    if (appui) {
      kaka.vy = Math.min(kaka.vy, -reglages.conduit.poussee);
      // Une poussée ne tue jamais : au dernier point de taille, elle est gratuite.
      if (kaka.taille > 1) kaka.taille = Math.max(1, kaka.taille - reglages.conduit.cout);
      evenements.push('poussee');
    }
  } else if (appuiValable && kaka.tempsEnLair <= reglages.delaiBord + EPS) {
    kaka.vy = -c.vitesseSaut;
    kaka.auSol = false;
    kaka.tempsEnLair = Infinity;
    kaka.sautEnMemoire = 0;
    kaka.monteeCoupable = true;
    evenements.push('saut');
  } else if (appui && kaka.rebondRattrapable > EPS) {
    // L'appui arrive juste après l'écrasement d'un rat : le rebond devient un vrai saut.
    kaka.vy = -c.vitesseSaut;
    kaka.sautEnMemoire = 0;
    kaka.rebondRattrapable = 0;
  } else {
    kaka.sautEnMemoire = Math.max(0, kaka.sautEnMemoire - PAS);
  }
  kaka.rebondRattrapable = Math.max(0, kaka.rebondRattrapable - PAS);
  if (kaka.monteeCoupable && relachement && kaka.vy < 0) {
    kaka.vy *= reglages.coupeSaut;
    kaka.monteeCoupable = false;
  }

  // Gravité, puis déplacement : dans cet ordre, comme dans la simulation du document.
  const gravite = milieu.conduit ? reglages.conduit.gravite : (kaka.vy < 0 ? reglages.graviteMontee : reglages.graviteDescente) * (milieu.gravite ?? 1);
  const porte = milieu.porte && kaka.vy > -reglages.souffle.haut;
  const chute = porte ? Math.max(kaka.vy - reglages.souffle.prise * PAS, -reglages.souffle.haut) : kaka.vy + gravite * PAS;
  // Trop vite pour l'endroit (feuille qui s'ouvre) : Kaka freine au lieu de s'arrêter net.
  kaka.vy =
    kaka.vy > milieu.chuteMax && !porte
      ? Math.max(kaka.vy - reglages.colonne.freinage * PAS, milieu.chuteMax)
      : Math.min(chute, milieu.chuteMax);
  if (kaka.vy >= 0) kaka.monteeCoupable = false;

  let bouchonCasse = deplacerX(kaka, monde, categorie, c, milieu.courant, reglages.coinPieds);
  const etaitAuSol = kaka.auSol;
  bouchonCasse = deplacerY(kaka, monde, categorie, c, reglages.coinTete, milieu.marches) || bouchonCasse;
  if (bouchonCasse) evenements.push('bouchon');

  if (kaka.auSol) {
    if (!etaitAuSol) evenements.push('atterrissage');
    kaka.tempsEnLair = 0;
  } else {
    kaka.tempsEnLair += PAS;
  }
  return evenements;
}

/** Regarde les tuiles d'un bord du corps. Gros casse le papier au lieu d'être arrêté. */
function heurte(
  monde: Monde,
  categorie: Categorie,
  [col1, col2]: readonly [number, number],
  [lig1, lig2]: readonly [number, number],
): { bloque: boolean; casse: boolean } {
  let bloque = false;
  let casse = false;
  for (let lig = lig1; lig <= lig2; lig++) {
    for (let col = col1; col <= col2; col++) {
      const tuile = tuileEn(monde, col, lig);
      if (arrete(tuile, categorie)) bloque = true;
      else if (tuile === TUILES.BOUCHON) {
        casserBouchon(monde, col, lig);
        casse = true;
      }
    }
  }
  return { bloque, casse };
}

const debut = (px: number): number => Math.floor((px + EPS) / TUILE);
const fin = (px: number): number => Math.floor((px - EPS) / TUILE);

function deplacerX(
  kaka: Kaka,
  monde: Monde,
  categorie: Categorie,
  c: ReglagesCategorie,
  courant: number,
  coinPieds: number,
): boolean {
  const vitesse = kaka.vx + courant;
  if (vitesse === 0) return false;
  kaka.x += vitesse * PAS;
  const versDroite = vitesse > 0;
  const demi = c.largeur / 2;
  const col = versDroite ? fin(kaka.x + demi) : debut(kaka.x - demi);
  const lignes = [debut(kaka.y - c.hauteur), fin(kaka.y)] as const;
  const { bloque, casse } = heurte(monde, categorie, [col, col], lignes);
  // Raté d'un cheveu : ses pieds arrivent juste sous le rebord, il se hisse dessus.
  const rebord = lignes[1] * TUILE;
  if (bloque && !kaka.auSol && kaka.vy >= 0 && kaka.y - rebord <= coinPieds && tientEn(monde, categorie, c, kaka.x, rebord)) {
    kaka.y = rebord;
    kaka.vy = 0;
    return casse;
  }
  if (bloque) {
    kaka.x = versDroite ? col * TUILE - demi : (col + 1) * TUILE + demi;
    kaka.vx = 0;
  }
  return casse;
}

function deplacerY(kaka: Kaka, monde: Monde, categorie: Categorie, c: ReglagesCategorie, coinTete: number, marches?: readonly Marche[]): boolean {
  kaka.auSol = false;
  if (kaka.vy === 0) {
    // Il vient de se hisser sur un rebord : il est posé, pas en l'air.
    kaka.auSol = surUnSol(monde, categorie, c, kaka);
    return false;
  }
  const piedsAvant = kaka.y;
  kaka.y += kaka.vy * PAS;
  const versBas = kaka.vy > 0;
  const demi = c.largeur / 2;
  const lig = versBas ? fin(kaka.y) : debut(kaka.y - c.hauteur);
  const colonnes = [debut(kaka.x - demi), fin(kaka.x + demi)] as const;
  const { bloque, casse } = heurte(monde, categorie, colonnes, [lig, lig]);
  // Un coin de plafond accroché du bout de la tête : Kaka glisse à côté et continue de monter.
  if (bloque && !versBas) {
    for (let d = 1; d <= coinTete; d++) {
      const dx = [d, -d].find((e) => tientEn(monde, categorie, c, kaka.x + e, kaka.y));
      if (dx === undefined) continue;
      kaka.x += dx;
      return casse;
    }
  }
  // Une plateforme ne porte que si les pieds arrivent d'au-dessus.
  const porte = versBas && piedsAvant <= lig * TUILE + EPS && surPlateforme(monde, colonnes, lig);
  if (bloque || porte) {
    kaka.y = versBas ? lig * TUILE : (lig + 1) * TUILE + c.hauteur;
    kaka.vy = 0;
    kaka.auSol = versBas;
  }
  // Une marche posée sur le sol : même règle qu'une plateforme.
  if (versBas && marches) {
    for (const { gauche, droite, haut } of marches) {
      if (piedsAvant > haut + EPS || kaka.y < haut || kaka.x + demi <= gauche || kaka.x - demi >= droite) continue;
      Object.assign(kaka, { y: haut, vy: 0, auSol: true });
    }
  }
  return casse;
}

/** Y a-t-il un sol juste sous ses pieds ? */
function surUnSol(monde: Monde, categorie: Categorie, c: ReglagesCategorie, { x, y }: Kaka): boolean {
  return !tientEn(monde, categorie, c, x, y + 1);
}

function surPlateforme(monde: Monde, [col1, col2]: readonly [number, number], lig: number): boolean {
  for (let col = col1; col <= col2; col++) {
    if (porteSeulement(tuileEn(monde, col, lig))) return true;
  }
  return false;
}

/** Le corps tient-il ici sans toucher de mur ? */
export function tientEn(monde: Monde, categorie: Categorie, c: ReglagesCategorie, x: number, y: number): boolean {
  const demi = c.largeur / 2;
  for (let lig = debut(y - c.hauteur); lig <= fin(y); lig++) {
    for (let col = debut(x - demi); col <= fin(x + demi); col++) {
      if (arrete(tuileEn(monde, col, lig), categorie)) return false;
    }
  }
  return true;
}

/**
 * Change la taille d'un coup, sans jamais coincer Kaka dans un mur : s'il grossit
 * dans un endroit trop étroit, il se retrouve à la place libre la plus proche.
 */
export function imposerTaille(kaka: Kaka, monde: Monde, taille: number, reglages: Reglages): void {
  kaka.taille = taille;
  const categorie = categorieDe(taille, reglages);
  const c = reglages.categories[categorie];
  if (tientEn(monde, categorie, c, kaka.x, kaka.y)) return;
  const places: Point[] = [];
  for (let dx = -6 * TUILE; dx <= 6 * TUILE; dx++) {
    for (let dy = -6 * TUILE; dy <= TUILE; dy++) places.push({ x: dx, y: dy });
  }
  places.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  const libre = places.find((p) => tientEn(monde, categorie, c, kaka.x + p.x, kaka.y + p.y));
  if (libre) {
    kaka.x += libre.x;
    kaka.y += libre.y;
  }
}
