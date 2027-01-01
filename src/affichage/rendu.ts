// Dessine une image du jeu : décor, objets, personnages, effets, compteurs et messages.
import type { Odile } from '../regles/odile';
import { battements } from './alerte';
import {
  dessinerBouee, dessinerCoeur, dessinerCoeurVide, dessinerEtiquette, dessinerFeuille, dessinerGoutte, dessinerGrain, dessinerGraineDeVie, dessinerLingette, dessinerNenuphar,
  dessinerRatEnnemi, dessinerTrognon,
} from '../dessins/bestiaire';
import { Calque, hasard } from '../dessins/calque';
import { halo } from '../dessins/details';
import { dessinerRouleau } from '../dessins/objets-festival';
import { dessinerAspirobot, dessinerDebouche, dessinerDesinfectant } from '../dessins/objets-station';
import { blocDeTexte, largeurTexte } from '../dessins/police';
import type { Fiche } from '../niveau/fiche';
import { quartierEn } from '../niveau/quartiers';
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR, type Reglages } from '../reglages';
import { dropEn } from '../regles/battement';
import { goutteDe, type Goutte } from '../regles/ennemis';
import { categorieDe } from '../regles/kaka';
import { AFFAIRES, tuileEn, TUILES, zoneEn, type Point } from '../regles/monde';
import { bullesEn, combatGagne, feuilleOuverte, plusDeBoss, secondesRestantes, type Partie } from '../regles/partie';
import { gouttesDeRaoul } from '../regles/raoul';
import { ETIQUETTE_LINGETTE } from '../textes';
import { AnimationKaka, clignement, collerCaca } from './animation';
import { Decor, dessinerEau, dessinerTuilesVives } from './decor';
import type { Effets } from './effets';
import { feteA, rebondDuDrop } from './fete';
import type { Vie } from './habitants';
import { caler, coller, image, rect, type Ctx } from './images';
import { cadreDuMessage, ligneMax, type PlaceMessage } from './place-message';
import {
  auFestival, dessinerBenne, dessinerCielFestival, dessinerEtatDeKaka, dessinerFondFestival, dessinerPQColle, dessinerSolFestival, placeDeKakette,
} from './rendu-festival';
import { dessinerLAffaire } from './rendu-affaires';
import { couvrirLesFlaques, dessinerLesCoeurs, dessinerLesLests } from './rendu-lest';
import { dessinerRaoul } from './rendu-raoul';
import { dessinerAlerte, dessinerAspirobotRetourne, dessinerBulles, dessinerCargo, dessinerJets, dessinerOdile, dessinerSouffles } from './rendu-station';

const PASSAGES = { 'bouée': dessinerBouee, 'débouche-toilettes': dessinerDebouche, 'rouleau de PQ': dessinerRouleau } as const;

/** Temps d'un clignotement de Kaka invincible, en s. */
const CLIGNOTEMENT = 0.08;

export interface Scene {
  partie: Partie;
  /** Coin supérieur gauche de la vue, en px du monde. */
  camera: Point;
  reglages: Reglages;
  decor: Decor;
  effets: Effets;
  animation: AnimationKaka;
  fiche: Pick<Fiche, 'habits' | 'chrono' | 'affaires'>;
  /** Horloge des petites animations : elle tourne même avant le premier appui. */
  horloge: number;
}

export function dessinerJeu(ctx: Ctx, scene: Scene): void {
  const { partie, reglages, decor, effets, animation, horloge } = scene;
  const { habits, chrono, affaires } = scene.fiche;
  const camera = { x: caler(scene.camera.x), y: caler(scene.camera.y) };
  const { monde, modele, kaka, temps, raoul, arene, odile, salle } = partie;
  const place = (p: Point): readonly [number, number] => [p.x - camera.x, p.y - camera.y];
  const visible = (p: Point): boolean =>
    p.x > camera.x - 70 && p.x < camera.x + VUE_LARGEUR + 70 && p.y > camera.y - 40 && p.y < camera.y + VUE_HAUTEUR + 60;

  const festival = auFestival(partie);
  const reste = partie.chrono / reglages.chrono.duree;
  const alerte = chrono === 'cargo' && !plusDeBoss(partie);
  const phase = battements(temps, reglages);
  // Tant que Kaka n'a pas bougé, la fête suit l'horloge de l'écran. Ensuite, elle suit celle de la partie, comme tout ce qui tombe.
  const fete = !festival ? undefined : partie.lancee
    ? feteA(temps, reglages, { joie: effets.joie, frisson: effets.frisson, scande: secondesRestantes(partie) <= reglages.chrono.alerte && !combatGagne(partie) }, effets.dropCommande)
    : { ...feteA(horloge % 5, reglages), temps: horloge };
  decor.dessinerFonds(ctx, camera, horloge, chrono === 'pluie' ? reste : 0, { alerte: alerte ? 1 - reste : 0, phase: alerte ? phase : horloge, kaka: kaka.x - camera.x }, fete, vieDesMurs(scene));
  if (arene) dessinerBar(ctx, arene.sommetGauche - camera.x, arene.sommet - camera.y);
  if (festival) dessinerFondFestival(ctx, partie, camera, horloge, reglages);
  dessinerEau(ctx, monde, camera, horloge, reglages, false);
  decor.dessinerMurs(ctx, camera);
  dessinerTuilesVives(ctx, monde, modele, camera, horloge, fete);
  dessinerSouffles(ctx, monde, camera, horloge, reglages);
  if (salle && effets.lumiere > 0) dessinerLumiere(ctx, salle.droite - camera.x, salle.sol - camera.y, effets.lumiere);

  if (fete) dessinerSolFestival(ctx, partie, camera, horloge, fete, reglages);

  modele.objets.forEach((o, i) => {
    // Au festival, Kakette vient de l'antre à pied : on la suit même si la porte n'est pas encore à l'écran.
    if (!visible(o) && !(o.type === 'kakette' && habits.kakette === 'à la porte')) return;
    const [x, y] = place(o);
    const fait = partie.faits.has(i);
    switch (o.type) {
      case 'grain':
        if (!fait) coller(ctx, image('grain', dessinerGrain), x - 4, y - 13 + Math.sin(horloge * 3.5 + o.col) * 1.4);
        break;
      case 'trognon':
        if (!fait) coller(ctx, image('trognon', dessinerTrognon), x - 8, y - 16);
        break;
      case 'graineVie': {
        if (fait) break;
        // Elle flotte dans un halo doré : impossible de la prendre pour un grain ordinaire.
        const haut = y - 21 + Math.sin(horloge * 2.6) * 2;
        ctx.globalAlpha = 0.8 + 0.2 * Math.sin(horloge * 4);
        for (const r of [26, 17]) coller(ctx, image(`halo doré ${r}`, () => halo(r, '#FFC61A')), x - r, haut + 9 - r);
        ctx.globalAlpha = 1;
        coller(ctx, image('graine de vie', dessinerGraineDeVie), x - 8, haut);
        break;
      }
      case 'affaire1':
      case 'affaire2':
      case 'affaire3':
        dessinerLAffaire(ctx, affaires[AFFAIRES.indexOf(o.type)]!, x, y, horloge + i, partie.trouvees.has(o.type));
        break;
      case 'passage':
        coller(ctx, image(`${habits.passage} ${fait}`, () => PASSAGES[habits.passage](fait)), x - 12, y - 42);
        break;
      case 'source':
        rect(ctx, x - 6, y - TUILE, 12, 4, '#120B22');
        rect(ctx, x - 5, y - TUILE, 10, 3, habits.goutte === 'javel' ? '#7C6D9E' : '#7E9AA6');
        rect(ctx, x - 3, y - TUILE + 3, 6, 3, '#120B22');
        rect(ctx, x - 2, y - TUILE + 3, 4, 2, habits.goutte === 'javel' ? '#EEFF2E' : '#5AF0F0');
        break;
      case 'kakette': {
        if (habits.kakette === 'à la porte') {
          const ici = placeDeKakette(partie, o, effets.lumiere);
          if (ici) collerCaca(ctx, { categorie: 'gros', noeud: true, yeux: clignement(horloge, 1.2) ? 'fermes' : 'ouverts' }, ici.x - camera.x, y - 1 - Math.abs(Math.sin(ici.x * 0.12)) * (ici.x < o.x ? 5 : 0), ici.x >= o.x);
          break;
        }
        const apesanteur = habits.kakette === 'en apesanteur';
        const flotte = Math.sin(horloge * 1.8) * (apesanteur ? 4 : 1) - (apesanteur ? 12 : 0);
        if (!apesanteur) coller(ctx, image('nénuphar', dessinerNenuphar), x - 23, y - 5 + flotte);
        collerCaca(ctx, { categorie: 'gros', noeud: true, yeux: clignement(horloge, 1.2) ? 'fermes' : 'ouverts' }, x, y - 1 + flotte, true);
        break;
      }
    }
  });

  if (raoul && arene) dessinerRaoul(ctx, raoul, arene, camera, horloge, reglages);
  if (odile && salle) dessinerOdile(ctx, odile, salle, camera, horloge, reglages, kaka.x);
  const bulles = bullesEn(partie, reglages, VUE_LARGEUR + 60);
  dessinerBulles(ctx, bulles, camera, reglages, false);

  if (partie.lests.length > 0) dessinerLesLests(ctx, partie, camera, horloge);

  for (const rat of partie.rats) {
    if (!rat.vivant || !visible(rat)) continue;
    const [x, sol] = place(rat);
    // Le nez dans son repas, il hoche la tête.
    const y = sol + (rat.occupe ? Math.floor(horloge * 7 + rat.bande) % 2 : 0);
    // Ses pattes suivent le chemin fait : elles ne patinent pas.
    const pas = Math.floor(rat.x / 6) % 2;
    if (habits.rat === 'rat') coller(ctx, image(`rat cerné ${pas}`, () => dessinerRatEnnemi(pas)), rat.sens > 0 ? x - 14 : x - 10, y - 14, rat.sens < 0);
    else coller(ctx, image(`${habits.rat} ${pas}`, () => dessinerAspirobot(pas)), rat.sens > 0 ? x - 13 : x - 9, y - 12, rat.sens < 0);
  }

  for (const r of effets.retournes) dessinerAspirobotRetourne(ctx, r.x - camera.x, r.y - camera.y, r.age);

  const lingettes = (etat: 'flotte' | 'accrochee'): void => {
    for (const lingette of partie.lingettes) {
      if (lingette.etat !== etat) continue;
      const accrochee = etat === 'accrochee';
      const [x, y] = place(accrochee ? kaka : { x: lingette.x, y: lingette.y + Math.sin(horloge * 3 + lingette.x) * (habits.lingette === 'dans l’air' ? 2 : 1) });
      if (x < -60 || x > VUE_LARGEUR + 60) continue;
      if (habits.lingette === 'en PQ') {
        dessinerPQColle(ctx, x, y, horloge);
        continue;
      }
      const etiquette = image('étiquette', () => dessinerEtiquette(ETIQUETTE_LINGETTE));
      const haut = accrochee ? y - 50 : y - 32;
      rect(ctx, x, haut + 13, 1, y - 5 - haut - 13, '#1E3A2A');
      coller(ctx, etiquette, x - etiquette.width / 2, haut);
      const onde = Math.floor(horloge * 6) % 6;
      coller(ctx, image(`lingette ${onde}`, () => dessinerLingette(onde)), x - 11, y - 8);
    }
  };
  lingettes('flotte');

  // Kaka. Il clignote quand il est invincible.
  if (festival && partie.etat !== 'mort') dessinerEtatDeKaka(ctx, partie, camera, horloge, reglages);
  if (partie.etat !== 'mort' && Math.floor(kaka.invincible / CLIGNOTEMENT) % 2 === 0) {
    const [x, sol] = place(kaka);
    // Au drop, les plateformes sautent, et Kaka saute avec celle qui le porte.
    const porte = fete && kaka.auSol && [-6, 0, 6].some((d) => tuileEn(monde, Math.floor((kaka.x + d) / TUILE), Math.floor((kaka.y + 1) / TUILE)) === TUILES.PLATEFORME);
    const y = porte ? sol + rebondDuDrop(fete) : sol;
    const ici = zoneEn(monde, kaka);
    const lisere = quartierEn(ici, kaka)?.lisere ?? (festival && ici?.role !== 'arrivee');
    const options = { ...animation.options(partie, reglages), ...(lisere && { lisere }) };
    if (feuilleOuverte(partie)) {
      const souffle = Math.floor(horloge * 8) % 2;
      const { hauteur } = reglages.categories[categorieDe(kaka.taille, reglages)];
      coller(ctx, image(`feuille ${souffle}`, () => dessinerFeuille(souffle)), x - 20, y - hauteur - 20);
    }
    const gonfle = effets.gonflement(reglages, kaka.taille);
    ctx.save();
    if (gonfle !== 1) ctx.translate(x, y), ctx.scale(gonfle, gonfle), ctx.translate(-x, -y);
    collerCaca(ctx, options, x, y, animation.tourneAGauche);
    ctx.restore();
  }
  lingettes('accrochee');
  dessinerEau(ctx, monde, camera, horloge, reglages, true);
  if (partie.lests.length > 0) {
    couvrirLesFlaques(ctx, partie, camera);
    dessinerLesCoeurs(ctx, partie, camera, horloge, reglages);
  }
  dessinerBulles(ctx, bulles, camera, reglages, true);
  if (festival) dessinerCielFestival(ctx, partie, camera, horloge, reglages);

  for (const s of partie.sources) {
    const { goutte } = goutteDe(s, temps, reglages);
    if (goutte && visible({ x: s.x, y: s.sol })) dessinerJavel(ctx, goutte, camera, habits.goutte);
  }
  dessinerJets(ctx, partie.jets, temps, camera, reglages);
  if (raoul && arene) for (const goutte of gouttesDeRaoul(raoul, arene, reglages)) dessinerJavel(ctx, goutte, camera, habits.goutte);
  effets.particules.dessiner(ctx, camera);
  if (alerte) dessinerAlerte(ctx, phase, reste, VUE_HAUTEUR);
}

/** L'ombre d'abord, qui grandit, puis la goutte. */
function dessinerJavel(ctx: Ctx, { x, y, sol, annonce }: Goutte, camera: Point, habit: Fiche['habits']['goutte']): void {
  const [ex, es] = [x - camera.x, sol - camera.y];
  const ombre = 4 + Math.round(6 * annonce) * 2;
  ctx.globalAlpha = 0.45 + 0.4 * annonce;
  rect(ctx, ex - ombre / 2, es - 1, ombre, 3, '#0B0616');
  rect(ctx, ex - ombre / 2 + 2, es - 2, ombre - 4, 1, '#0B0616');
  ctx.globalAlpha = 1;
  if (y !== undefined) coller(ctx, habit === 'javel' ? image('goutte', dessinerGoutte) : image('désinfectant', dessinerDesinfectant), ex - 4, y - camera.y - 11);
}

/** ODILE s'énerve : sa pièce rougit quand elle vise, brûle quand elle aspire, et garde rancune de chaque voyant perdu. */
function colereDe({ phase, reste, voyants }: Odile, { odile }: Reglages): number {
  if (phase === 'absente' || phase === 'eteinte' || phase === 's’éteint') return 0;
  const rancune = (3 - voyants) * 0.16;
  const vise = 1 - Math.max(0, Math.min(1, reste / odile.visee[Math.min(2, 3 - voyants)]!));
  return Math.min(1, rancune + (phase === 'aspire' ? 0.3 + 0.7 * Math.min(1, reste / 0.3) : phase === 'vise' ? 0.2 + 0.8 * vise : phase === 'remonte' || phase === 'recrache' ? 0.45 : 0));
}

/** Ce que les murs savent de la partie : où est Kaka, ce qui vient de lui arriver, et où en est le grand moment. */
function vieDesMurs({ partie, effets, camera, reglages }: Scene): Vie {
  const { raoul, odile, kaka, temps, lancee } = partie;
  const combat = (raoul !== undefined && raoul.phase !== 'absent' && raoul.phase !== 'vaincu') || (odile !== undefined && !['absente', 's’éteint', 'eteinte'].includes(odile.phase));
  return { temps, kaka: kaka.x - camera.x, humeur: effets.humeur, combat, ...(odile && { colere: colereDe(odile, reglages) }), depuis: lancee ? dropEn(temps, effets.dropCommande).depuis : Infinity };
}

/** Au centre du club : le grand comptoir, vu de face. Les marches, ce sont deux tables pliantes. */
function dessinerBar(ctx: Ctx, x: number, y: number): void {
  if (x < -100 || x > VUE_LARGEUR + 40) return;
  coller(ctx, image('bar', () => {
    const c = new Calque(120, 50);
    c.rect(32, 0, 56, 50, '#0E0408').rect(33, 0, 54, 50, '#34141E').rect(33, 0, 2, 50, '#6A3040');
    for (let i = 0; i < 3; i++) c.rect(38 + i * 16, 5, 13, 38, '#240C14').rect(38 + i * 16, 5, 13, 1, '#6A3040').ovale(44 + i * 16, 22, 4, 8, '#3E1A26').ovale(43 + i * 16, 19, 2, 4, '#5E2A38');
    return c.rect(30, 46, 60, 4, '#1A080E').rect(32, 44, 56, 1, '#8A6040');
  }), x - 28, y + 14);
  for (const dx of [-32, 64]) coller(ctx, image('pieds de table', () => new Calque(32, 20).trait(6, 0, 22, 19, '#4A4852', 2).trait(24, 0, 8, 19, '#4A4852', 2).rect(12, 9, 8, 1, '#33323B')), x + dx, y + 44);
}

/** La sortie est ouverte : la lumière du dehors entre dans l'antre. */
function dessinerLumiere(ctx: Ctx, x: number, sol: number, age: number): void {
  const part = Math.min(1, age / 0.8);
  for (const [portee, force] of [[250, 0.1], [170, 0.13], [90, 0.16]] as const) {
    ctx.globalAlpha = force * part;
    ctx.fillStyle = '#FFD27A';
    ctx.beginPath();
    ctx.moveTo(x + 16, sol - 128);
    ctx.lineTo(x + 16, sol);
    ctx.lineTo(x - portee * part, sol);
    ctx.lineTo(x - portee * part * 0.75, sol - 40);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const ENCRE = '#17121C';
/** Durée du battement d'un cœur gagné, en s. */
const BATTEMENT = 0.9;

/** « 1:58 ». */
export const chronoLisible = (secondes: number): string => `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;

/** En haut de l'écran : taille de Kaka, grains, temps restant, vies. */
export function dessinerCompteurs(ctx: Ctx, partie: Partie, reglages: Reglages, horloge: number, effets: Effets, chrono: Fiche['chrono']): void {
  const taille = effets.tailleMontree(partie.kaka.taille);
  const texte = (t: string, x: number, y: number, c = '#FFFFFF'): void => coller(ctx, image(`compteur ${t} ${c}`, () => blocDeTexte(t, 200, c)), x - 1, y - 1);
  const cadre = (x: number, l: number): void => {
    rect(ctx, x + 1, 4, l - 2, 15, ENCRE);
    rect(ctx, x, 5, l, 13, ENCRE);
  };

  // Barre de taille : pleine à 100, un repère à chaque changement de taille.
  const max = reglages.categories.gros.tailleMax;
  cadre(4, max + 22);
  collerCaca(ctx, { categorie: 'petit' }, 13, 18);
  const plein = Math.round(taille);
  rect(ctx, 22, 8, max, 7, '#43333F');
  rect(ctx, 22, 8, plein, 7, '#8A4B20');
  rect(ctx, 22, 8, plein, 2, '#D08A4E');
  rect(ctx, 22, 14, plein, 1, '#6B3716');
  for (const categorie of ['gros', 'moyen'] as const) rect(ctx, 21 + reglages.categories[categorie].tailleMin, 7, 1, 9, '#FFFFFF');

  cadre(130, 32);
  coller(ctx, image('grain', dessinerGrain), 134, 6);
  const grains = String(partie.grains);
  texte(grains, 158 - largeurTexte(grains), 8);

  const secondes = secondesRestantes(partie);
  const urgent = secondes <= reglages.chrono.alerte && !combatGagne(partie);
  cadre(166, 52);
  if (urgent) rect(ctx, 167, 5, 50, 13, Math.floor(horloge * 3) % 2 ? '#DE202E' : '#96101E');
  if (chrono === 'pluie') dessinerNuage(ctx, 170, 6, horloge, secondes / reglages.chrono.duree);
  else (chrono === 'cargo' ? dessinerCargo : dessinerBenne)(ctx, 170, 6, horloge, secondes / reglages.chrono.duree);
  const lisible = chronoLisible(secondes);
  texte(lisible, 213 - largeurTexte(lisible), 8);

  // Une vie, un cœur. Une vie perdue n'en laisse que le contour.
  cadre(222, 5 + 9 * partie.coeurs);
  for (let i = 0; i < partie.coeurs; i++) {
    const [x, plein] = [226 + 9 * i, i < partie.vies];
    const toile = plein ? image('cœur false', () => dessinerCoeur()) : image('cœur vide', dessinerCoeurVide);
    // Le cœur gagné bat deux fois.
    const age = i === partie.vies - 1 ? effets.battement : Infinity;
    const e = age < BATTEMENT ? 1 + 0.7 * Math.abs(Math.sin((age / BATTEMENT) * Math.PI * 2)) * (1 - age / BATTEMENT / 2) : 1;
    ctx.drawImage(toile, caler(x + 3.5 - 3.5 * e), caler(11.5 - 3.5 * e), 7 * e, 7 * e);
  }
}

/** La partie vient d'être sauvegardée : une disquette, au bout de la rangée des compteurs. Aucun message ne monte jusque-là. */
export function dessinerDisquette(ctx: Ctx, { coeurs }: Pick<Partie, 'coeurs'>): void {
  const x = 222 + 5 + 9 * coeurs + 4;
  rect(ctx, x + 1, 4, 17, 15, ENCRE);
  rect(ctx, x, 5, 19, 13, ENCRE);
  coller(ctx, image('disquette', dessinerLaDisquette), x + 4, 6);
}
function dessinerLaDisquette(): Calque {
  return new Calque(11, 11)
    .rect(0, 0, 11, 11, '#2E5AA8').rect(0, 0, 11, 1, '#7CA8F0').rect(0, 1, 1, 9, '#5C88D8').rect(10, 1, 1, 10, '#1C3A74').rect(0, 10, 11, 1, '#1C3A74').point(10, 0, 0)
    // Le volet de métal, puis l'étiquette, avec un trait de feutre.
    .rect(3, 0, 6, 4, '#D8DCE8').rect(6, 1, 2, 2, '#2A3244').rect(2, 6, 7, 5, '#FFF8DC').rect(3, 7, 5, 1, '#8A4B20').rect(3, 9, 3, 1, '#8A4B20');
}

/** Un petit nuage : il pleut de moins en moins. */
function dessinerNuage(ctx: Ctx, x: number, y: number, horloge: number, force: number): void {
  rect(ctx, x + 1, y + 2, 13, 4, '#C9D6E6');
  rect(ctx, x + 4, y, 6, 3, '#E8F0F8');
  rect(ctx, x + 3, y + 1, 9, 2, '#E8F0F8');
  for (let i = 0; i < 4; i++) {
    if (hasard(i, 77) > 0.15 + force) continue;
    rect(ctx, x + 2 + i * 3, y + 7 + ((Math.floor(horloge * 9) + i * 2) % 4), 1, 2, '#7CC6F2');
  }
}

/** Le message du moment, à sa place. Le boss a droit à son nom en grand. */
export function dessinerMessage(ctx: Ctx, texte: string, tous: Fiche['boss'], place: PlaceMessage): void {
  const milieu = VUE_LARGEUR / 2;
  const boss = tous.find(({ nom }) => texte.startsWith(nom));
  if (boss) {
    const nom = image(`nom ${boss.nom}`, () => blocDeTexte(boss.nom, 300, '#FFCB7A', '#14040A'));
    const haut = place === 'haut' ? 22 : BAS;
    fondSombre(ctx, milieu - nom.width - 6, haut, nom.width * 2 + 12, nom.height * 2 + 4);
    ctx.drawImage(nom, milieu - nom.width, haut + 2, nom.width * 2, nom.height * 2);
    const replique = image(`réplique ${boss.nom}`, () => blocDeTexte(boss.replique, 300, ENCRE));
    // ODILE et DJ ZONZON attendent au plafond, au fond de la salle : leur bulle se range à gauche.
    if (boss.attend === 'au plafond') bulleDeParole(ctx, 262 - replique.width, 36, replique, 'droite');
    else bulleDeParole(ctx, VUE_LARGEUR - replique.width - 24, 54, replique, 'bas');
    return;
  }
  const bloc = image(`message ${ligneMax(place)} ${texte}`, () => blocDeTexte(texte, ligneMax(place), '#FFFFFF'));
  const { x, y, l, h, dx, dy } = cadreDuMessage(place, bloc.width, bloc.height);
  fondSombre(ctx, x, y, l, h);
  coller(ctx, bloc, x + dx, y + dy);
}

/** Le nom d'un boss, sous le plancher. */
const BAS = 160;

/** Le même fond pour tous les messages : sombre, coins cassés, un filet brun en bas. */
function fondSombre(ctx: Ctx, x: number, y: number, l: number, h: number): void {
  ctx.globalAlpha = 0.88;
  rect(ctx, x + 1, y, l - 2, h, ENCRE);
  rect(ctx, x, y + 1, 1, h - 2, ENCRE);
  rect(ctx, x + l - 1, y + 1, 1, h - 2, ENCRE);
  ctx.globalAlpha = 1;
  rect(ctx, x + 2, y + h - 2, l - 4, 1, '#B86C34');
}

function bulleDeParole(ctx: Ctx, x: number, y: number, texte: HTMLCanvasElement, pointe: 'bas' | 'droite'): void {
  const [l, h] = [texte.width + 10, texte.height + 6];
  rect(ctx, x + 1, y - 1, l - 2, h + 2, ENCRE);
  rect(ctx, x - 1, y + 1, l + 2, h - 2, ENCRE);
  rect(ctx, x, y, l, h, ENCRE);
  rect(ctx, x + 1, y, l - 2, h, '#FFFFFF');
  rect(ctx, x, y + 1, l, h - 2, '#FFFFFF');
  for (let i = 0; i < 9; i++) {
    if (pointe === 'droite') {
      const demi = Math.max(0, 5 - (i >> 1));
      rect(ctx, x + l + i, y + h / 2 - demi, 1, 2 * demi + 1, ENCRE);
      rect(ctx, x + l + i - 1, y + h / 2 - demi + 1, 1, Math.max(0, 2 * demi - 1), '#FFFFFF');
      continue;
    }
    rect(ctx, x + l * 0.45 + i - 1, y + h + i, 11 - i, 1, ENCRE);
    rect(ctx, x + l * 0.45 + i, y + h + i - 1, 9 - i, 1, '#FFFFFF');
  }
  coller(ctx, texte, x + 5, y + 3);
}
