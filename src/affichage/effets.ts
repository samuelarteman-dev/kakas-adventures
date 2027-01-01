// Ce que chaque événement du jeu fait voler, trembler ou briller.
import { dessinerRat } from '../dessins/bestiaire';
import type { Habits } from '../niveau/fiche';
import { Calque } from '../dessins/calque';
import { MAT } from '../dessins/lest';
import type { Humeur } from '../dessins/rats';
import { TUILE } from '../reglages';
import { placeDeLaVague } from '../regles/chasse';
import { profondeur } from '../regles/eau';
import { goutteDe } from '../regles/ennemis';
import { categorieDe } from '../regles/kaka';
import { tuileEn, zoneEn, type Point } from '../regles/monde';
import { etatDuBoss, type Evenement, type Partie } from '../regles/partie';
import type { Reglages } from '../reglages';
import { vientDeTomber } from '../regles/projectiles';
import { gouttesDeRaoul, type Phase } from '../regles/raoul';
import type { NomBruit } from '../son/bruitages';
import { versToile } from './images';
import { Particules } from './particules';
import { REPOS } from './rendu-station';

const BRUN = ['#8A4B20', '#B86C34', '#6B3716', '#3B1F0E'];
const ECUME = ['#FFFFFF', '#CFEFFF', '#7CC6F2'];
const JAVEL = ['#EEFF2E', '#B8CC00', '#FFFFFF'];
const DESINFECTANT = ['#5AF0F0', '#12B8C8', '#FFFFFF'];
const VERT = ['#5FAE3A', '#9CDB6A', '#E4F7C4', '#3E7F2A'];
const CITRON = ['#FFF06A', '#F2DE2A', '#FFFFDC'];
const OLIVE = ['#66782E', '#465420', '#2C3614'];
const NUAGE = ['#6FE07A', '#8CF29A', '#D2FFD8'];
const MATS = Object.values(MAT);
const POUSSIERE = ['#E8DCC8', '#BFB09C', '#94867A'];

/** Raoul change d'humeur : on l'entend. */
const BRUIT_DE_RAOUL: Partial<Record<Phase, NomBruit>> = { avertissement: 'gratte', charge: 'charge', releve: 'rugit', vacille: 'rugit' };

/** Les gouttes qui viennent de toucher le sol entre deux pas de calcul. */
export function impacts(avant: Partie, partie: Partie, reglages: Reglages): Point[] {
  const liste: Point[] = [];
  for (const s of partie.sources) {
    if (Math.abs(s.x - partie.kaka.x) > 230) continue;
    if (goutteDe(s, avant.temps, reglages).goutte?.y !== undefined && goutteDe(s, partie.temps, reglages).goutte?.y === undefined) liste.push({ x: s.x, y: s.sol });
  }
  if (partie.raoul && avant.raoul && partie.arene) {
    const encore = gouttesDeRaoul(partie.raoul, partie.arene, reglages);
    for (const g of gouttesDeRaoul(avant.raoul, partie.arene, reglages)) {
      if (g.y !== undefined && !encore.some((e) => e.x === g.x && e.y !== undefined)) liste.push({ x: g.x, y: g.sol });
    }
  }
  return liste;
}

/** Le lest dont on parle : celui qui vient de se mettre à flotter, ou celui qui n'est plus là. */
function remues(e: Evenement, avant: Partie, partie: Partie): Point[] {
  const meme = (a: { numero: number }) => (b: { numero: number }): boolean => a.numero === b.numero;
  return e === 'lestPlouf' ? partie.lests.filter((l) => l.flotte && !avant.lests.find(meme(l))?.flotte) : avant.lests.filter((l) => !partie.lests.some(meme(l)));
}

/** Un coup qui porte fige l'image un instant, en s. Le joueur le sent dans les doigts. */
const ARRETS: Partial<Record<Evenement, number>> = { rat: 0.05, choc: 0.07, bouchon: 0.05, dent: 0.12, raoulVaincu: 0.2, bouton: 0.12, odileVaincue: 0.2, mouche: 0.05, diode: 0.12, zonzonVaincue: 0.2, bain: 0.12, colombinRebond: 0.05 };

/** Une mouche écrasée, un boss touché : la foule adore. */
const JOIES: ReadonlySet<Evenement> = new Set(['mouche', 'diode', 'zonzonVaincue', 'bain', 'colombinVaincu']);

/** Ce que les habitants des murs en pensent, aux niveaux 1 et 2. */
const HUMEURS: Partial<Record<Evenement, Humeur>> = {
  choc: 'peur', mortEau: 'peur', mortChoc: 'peur', rat: 'bravo', passage: 'bravo', dent: 'bravo', raoulVaincu: 'bravo', bouton: 'bravo', odileVaincue: 'bravo', graineVie: 'bravo', affaire1: 'bravo', affaire2: 'bravo', affaire3: 'bravo', trognon: 'miam',
};
/** Combien de temps ça dure, en s. */
const DUREE_HUMEUR = 1.5;

/** Temps que met Kaka à regrossir à l'image, et sa barre à se remplir, en s. */
const CROISSANCE = 0.5;

export class Effets {
  readonly particules = new Particules();
  /** De quoi les ennemis du niveau ont l'air. */
  habits: Pick<Habits, 'rat' | 'goutte'> = { rat: 'rat', goutte: 'javel' };
  /** Force du tremblement, en px. */
  tremblement = 0;
  /** Temps écoulé depuis que la sortie est ouverte : la lumière entre. */
  lumiere = 0;
  /** Temps d'arrêt sur image encore à passer, en s. */
  arret = 0;
  /** Un trognon vient d'être mangé : temps écoulé, et taille de Kaka juste avant. */
  croissance: { age: number; depuis: number } | undefined;
  /** Temps écoulé depuis la dernière graine de vie : le nouveau cœur bat. */
  battement = Infinity;
  /** Les aspirobots renversés, et depuis combien de temps. */
  retournes: { x: number; y: number; age: number }[] = [];
  /** Au festival : depuis quand la foule crie de joie, depuis quand elle a fait « ohhh », et l'heure d'un drop commandé. En s. */
  joie = Infinity;
  frisson = Infinity;
  dropCommande: number | undefined;
  /** Aux niveaux 1 et 2 : l'humeur de ceux qui regardent, et depuis quand. */
  private emotion: { quoi: Humeur; age: number } = { quoi: 'calme', age: Infinity };
  private foulee = 0;
  private dansLeau = false;
  private bulles = 0;

  /** Lance les effets du dernier pas de calcul. Renvoie les bruits qui n'ont pas d'événement à eux. */
  reagir(evenements: readonly Evenement[], avant: Partie, partie: Partie, reglages: Reglages): NomBruit[] {
    const p = this.particules;
    const bruits: NomBruit[] = [];
    const { x, y } = partie.kaka;
    for (const e of evenements) {
      this.arret = Math.max(this.arret, ARRETS[e] ?? 0);
      if (partie.fesses && JOIES.has(e)) {
        this.joie = 0;
        bruits.push('acclame');
      }
      if (partie.fesses && (e === 'choc' || e === 'mortEau' || e === 'mortChoc')) {
        this.frisson = 0;
        bruits.push('ohhh');
      }
      const humeur = HUMEURS[e];
      if (humeur) this.emotion = { quoi: humeur, age: 0 };
      switch (e) {
        case 'saut':
        case 'atterrissage':
          p.jeter(x, y - 1, { nombre: 4, couleurs: POUSSIERE, cote: 34, haut: 26, poids: 90, duree: 0.3, etendue: [14, 1] });
          break;
        case 'passageMoyen':
        case 'passagePetit':
          p.jeter(x, y - 8, { nombre: 26, couleurs: BRUN, cote: 52, haut: 40, poids: -20, duree: 0.7, taille: 4, etendue: [18, 14] });
          break;
        case 'mortEau':
        case 'mortChoc': {
          this.croissance = undefined;
          const eau = e === 'mortEau';
          p.jeter(avant.kaka.x, avant.kaka.y - 8, {
            nombre: 40, couleurs: BRUN, cote: eau ? 34 : 120, haut: eau ? 60 : 190, poids: eau ? -60 : 520, duree: 0.95, taille: 3, etendue: [18, 16],
          });
          break;
        }
        case 'lest':
        case 'lestRepris':
          p.jeter(x, y, { nombre: 7, couleurs: MATS, cote: 40, haut: e === 'lest' ? 20 : 70, poids: 200, duree: 0.35, etendue: [14, 2] });
          break;
        case 'lestPlouf':
        case 'lestFond':
        case 'lestMange':
        case 'lestEcrase':
          for (const { x: lx, y: ly } of remues(e, avant, partie)) {
            const eau = e === 'lestPlouf';
            p.jeter(lx, ly - (eau ? 6 : 4), { nombre: eau ? 12 : 14, couleurs: eau ? (partie.fesses ? CITRON : ECUME) : MATS, cote: e === 'lestEcrase' ? 110 : 50, haut: eau ? 100 : 60, duree: 0.45, taille: eau ? 2 : 3, etendue: [14, 8] });
          }
          break;
        case 'choc':
          p.jeter(x, y - 9, { nombre: 14, couleurs: BRUN, cote: 95, haut: 130, duree: 0.6 });
          this.tremblement = 2;
          break;
        case 'grain':
          p.jeter(x, y - 14, { nombre: 8, couleurs: ['#FFF3A8', '#FFC61A', '#FFFFFF'], cote: 60, haut: 80, poids: 120, duree: 0.4 });
          break;
        case 'affaire1':
        case 'affaire2':
        case 'affaire3':
          p.jeter(x, y - 10, { nombre: 22, couleurs: ['#FFFFFF', '#FF6AB4', '#3CD8C4', '#FF7A3C'], cote: 100, haut: 140, poids: 200, duree: 0.8, taille: 2, etendue: [10, 10] });
          break;
        case 'trognon':
          this.croissance = { age: 0, depuis: avant.kaka.taille };
          p.jeter(x, y - 12, { nombre: 26, couleurs: VERT, cote: 80, haut: 130, poids: 180, duree: 0.7, etendue: [18, 16] });
          p.jeter(x, y - 14, { nombre: 6, couleurs: ['#FFF1C9', '#D8323A'], cote: 60, haut: 90, duree: 0.5 });
          break;
        case 'graineVie':
          this.battement = 0;
          p.jeter(x, y - 14, { nombre: 24, couleurs: ['#FFF3A8', '#FFC61A', '#F0304A', '#FFFFFF'], cote: 90, haut: 130, poids: 150, duree: 0.8, etendue: [16, 18] });
          break;
        case 'rat':
          p.jeter(x, y, { nombre: 12, couleurs: this.habits.rat === 'rat' ? ['#A69DB5', '#77708A', '#D98A8A'] : ['#E4E9EF', '#AEB7C4', '#58F0C0', '#FFE070'], cote: 90, haut: 90, duree: 0.45, etendue: [16, 6] });
          break;
        case 'bouchon':
          p.jeter(x + (partie.kaka.vx >= 0 ? 16 : -16), y - 14, { nombre: 34, couleurs: ['#FFFFFF', '#E8E6DC', '#CFCBBB'], cote: 120, haut: 150, duree: 0.8, taille: 3, etendue: [16, 32] });
          this.tremblement = 2;
          break;
        case 'passage':
          p.jeter(x, y - 26, { nombre: 22, couleurs: ['#F0303C', '#FFFFFF', '#FFD98A'], cote: 90, haut: 120, poids: 220, duree: 0.8 });
          break;
        case 'lingettePartie':
          p.jeter(x, y - 4, { nombre: 12, couleurs: ['#F4F7F2', '#C5D3CC'], cote: 90, haut: 110, duree: 0.5, taille: 3 });
          break;
        case 'raoulPercute': {
          const raoul = partie.raoul!;
          const mur = raoul.sens < 0 ? raoul.x + reglages.raoul.largeur : raoul.x;
          p.jeter(mur, partie.arene!.sol - 26, { nombre: 30, couleurs: ['#B75B4E', '#8C3234', '#E8DCC8'], cote: 120, haut: 150, duree: 0.8, taille: 3, etendue: [6, 46] });
          this.tremblement = 6;
          break;
        }
        case 'dent':
          p.jeter(x, y, { nombre: 1, couleurs: [''], cote: 70, haut: 0, poids: 420, duree: 1.6, image: dentVolante() });
          p.jeter(x, y, { nombre: 12, couleurs: ['#FFF6CF', '#FFFFFF', '#D8C98E'], cote: 110, haut: 150, duree: 0.6 });
          this.tremblement = 4;
          break;
        case 'sortieOuverte': {
          const { droite, sol } = partie.salle!;
          p.jeter(droite + 8, sol - 50, { nombre: 60, couleurs: ['#2B2A33', '#77757F', '#D9D2C8', '#FFD27A'], cote: 170, haut: 170, duree: 1.1, taille: 4, etendue: [14, 110] });
          this.tremblement = 8;
          break;
        }
        case 'poussee':
          // Le morceau éjecté part vers le bas, et pousse Kaka vers le haut.
          p.jeter(x, y, { nombre: 6, couleurs: BRUN, cote: 22, haut: -70, poids: 60, duree: 0.6, taille: 3, etendue: [8, 2] });
          break;
        case 'bulle':
          p.jeter(x, y - 8, { nombre: 10, couleurs: ECUME, cote: 60, haut: 60, poids: 60, duree: 0.45, etendue: [16, 10] });
          break;
        case 'odileTombe':
          p.jeter(partie.odile!.x, partie.salle!.sol - 2, { nombre: 26, couleurs: POUSSIERE, cote: 130, haut: 60, poids: 160, duree: 0.6, taille: 3, etendue: [60, 2] });
          this.tremblement = 5;
          break;
        case 'mouche':
          p.jeter(x, y, { nombre: 16, couleurs: NUAGE, cote: 70, haut: 60, poids: 20, duree: 0.6, taille: 3, etendue: [16, 8] });
          break;
        case 'marcheEnCaca': {
          const { projectiles, temps } = partie;
          for (const c of projectiles) if (vientDeTomber(c, temps, reglages) && c.sorte === 'caca') p.jeter(c.x, c.sol - 2, { nombre: 16, couleurs: OLIVE, cote: 90, haut: 80, duree: 0.45, taille: 3, etendue: [28, 2] });
          this.tremblement = Math.max(this.tremblement, 1.5);
          break;
        }
        case 'emballage':
          p.jeter(x, y - 2, { nombre: 10, couleurs: ['#FFFFFF', '#C9B4FF', '#8A5CFF'], cote: 80, haut: 50, duree: 0.45, etendue: [16, 2] });
          break;
        case 'nuage':
          p.jeter(x, y - 8, { nombre: 14, couleurs: NUAGE, cote: 40, haut: 50, poids: -30, duree: 0.8, taille: 3, etendue: [22, 14] });
          break;
        case 'ruee':
          this.tremblement = 5;
          break;
        case 'cri':
          p.jeter(partie.fesses!.milieu + (partie.fesses!.paires.find((q) => q.phase === 'fuit')?.ecart ?? 0), partie.fesses!.haut + 50, { nombre: 14, couleurs: ['#FFE05A', '#FFFFFF', '#FF8AC0'], cote: 120, haut: 40, poids: 260, duree: 0.6, etendue: [90, 8] });
          break;
        case 'diode':
          p.jeter(x, y, { nombre: 18, couleurs: ['#FF3B3B', '#1FC46C', '#FFFFFF'], cote: 120, haut: 140, duree: 0.6 });
          this.tremblement = 5;
          break;
        case 'enceinteEnPanne': {
          const { zonzon, salle } = partie;
          const cote = zonzon!.panne < 0 ? salle!.gauche + 88 : salle!.droite - 88;
          p.jeter(cote, salle!.sol - 32, { nombre: 30, couleurs: ['#1FC46C', '#0C2A1C', '#FFD84A'], cote: 90, haut: 90, duree: 0.8, taille: 3, etendue: [48, 8] });
          break;
        }
        case 'zonzonVaincue':
          p.jeter(x, y, { nombre: 30, couleurs: ['#1FC46C', '#C8FFDC', '#FFFFFF'], cote: 150, haut: 170, duree: 0.9, taille: 3 });
          break;
        case 'colombinAbat':
          this.tremblement = 5;
          break;
        case 'colombinRebond':
          p.jeter(x, y, { nombre: 8, couleurs: BRUN, cote: 80, haut: 60, duree: 0.4 });
          break;
        case 'bain':
          p.jeter(partie.colombin!.x, partie.salle!.sol, { nombre: 44, couleurs: CITRON, cote: 130, haut: 220, duree: 0.9, taille: 3, etendue: [44, 2] });
          this.tremblement = 6;
          break;
        case 'colombinVaincu':
          p.jeter(partie.colombin!.x, partie.salle!.sol, { nombre: 26, couleurs: CITRON, cote: 90, haut: 150, duree: 0.8, taille: 3, etendue: [24, 2] });
          break;
        case 'bouton':
          p.jeter(x, y, { nombre: 18, couleurs: ['#FF6A5A', '#D8202A', '#FFFFFF', '#3AF07A'], cote: 120, haut: 140, duree: 0.6 });
          this.tremblement = 5;
          break;
      }
    }

    // La chasse gargouille : le sol tremble tout du long, sans secouer trop fort.
    if (partie.fesses?.chasse) this.tremblement = Math.max(this.tremblement, 1.4);
    // La vague soulève de l'écume devant elle.
    const vague = partie.fesses?.vague;
    if (vague && this.bulles++ % 4 === 0) {
      p.jeter(placeDeLaVague(vague, partie.temps, reglages) + vague.sens * 20, vague.sol - 4, { nombre: 2, couleurs: ECUME, cote: 30, haut: 90, elan: [vague.sens * 90, 0], poids: 420, duree: 0.45, etendue: [10, 8] });
    }

    // Un rat assommé part les pattes en l'air, chacun de son côté. Sonné, pas plus.
    partie.rats.forEach((r, i) => {
      if (r.vivant || !avant.rats[i]?.vivant) return;
      const cote = r.x === x ? r.sens : Math.sign(r.x - x);
      // Un aspirobot, lui, reste sur place, sur le dos : il tourne, puis il s'éteint.
      if (this.habits.rat === 'aspirobot') this.retournes.push({ x: r.x, y: r.y, age: 0 });
      else p.jeter(r.x + cote * 4, r.y - 8, { nombre: 1, couleurs: [''], cote: 0, haut: 0, elan: [cote * 62, -140], poids: 620, duree: 1.4, etendue: [0, 0], image: ratAssomme() });
    });

    // Un demi-tour en pleine course, ou une longue course, soulève la poussière.
    const vite = Math.abs(partie.kaka.vx) > 60;
    if (partie.kaka.auSol && avant.kaka.auSol) {
      const demiTour = avant.kaka.vx * partie.kaka.vx < 0;
      this.foulee = vite ? this.foulee + Math.abs(x - avant.kaka.x) : 0;
      if (demiTour) p.jeter(x - Math.sign(partie.kaka.vx) * 6, y - 1, { nombre: 6, couleurs: POUSSIERE, cote: 40, haut: 34, poids: 90, duree: 0.35, etendue: [6, 1] });
      else if (this.foulee > 26) {
        this.foulee = 0;
        p.jeter(x - Math.sign(partie.kaka.vx) * 8, y - 1, { nombre: 1, couleurs: POUSSIERE, cote: 12, haut: 16, poids: 40, duree: 0.35, etendue: [4, 1] });
      }
    }

    // Entrer dans l'eau éclabousse, y rester fait des bulles brunes.
    const { monde, etat } = partie;
    const sousLesPieds = profondeur(tuileEn(monde, Math.floor(x / TUILE), Math.floor((y - 1) / TUILE)), reglages);
    const mouille = etat === 'jeu' && sousLesPieds > 0;
    if (mouille && !this.dansLeau) {
      p.jeter(x, y - Math.min(12, sousLesPieds), { nombre: sousLesPieds > 8 ? 22 : 8, couleurs: partie.fesses ? CITRON : ECUME, cote: 62, haut: sousLesPieds > 8 ? 150 : 70, duree: 0.5, etendue: [16, 2] });
      bruits.push('eau');
    }
    this.dansLeau = mouille;
    if (mouille && ++this.bulles % 7 === 0) {
      p.jeter(x, y - 4, { nombre: 2, couleurs: BRUN, cote: 16, haut: 36, poids: -30, duree: 0.7, etendue: [16, 6] });
    }
    // Raoul soulève la poussière quand il charge.
    if (partie.raoul?.phase === 'charge' && this.bulles++ % 3 === 0) {
      const { x: rx, sens } = partie.raoul;
      p.jeter(sens > 0 ? rx + 12 : rx + reglages.raoul.largeur - 12, partie.arene!.sol - 2, { nombre: 2, couleurs: ['#B75B4E', '#8C3234'], cote: 30, haut: 60, poids: 100, duree: 0.5, taille: 4 });
      this.tremblement = Math.max(this.tremblement, 1);
    }
    const phase = partie.raoul?.phase;
    if (phase && phase !== avant.raoul?.phase && BRUIT_DE_RAOUL[phase]) bruits.push(BRUIT_DE_RAOUL[phase]);
    const touches = impacts(avant, partie, reglages);
    for (const { x: gx, y: gy } of touches) p.jeter(gx, gy - 1, { nombre: 7, couleurs: this.habits.goutte === 'javel' ? JAVEL : DESINFECTANT, cote: 50, haut: 70, duree: 0.35, etendue: [6, 1] });
    if (touches.length > 0) bruits.push('goutte');
    return bruits;
  }

  avancer(partie: Partie, ecoule: number): void {
    this.particules.avancer(ecoule);
    this.battement += ecoule;
    this.joie += ecoule;
    this.frisson += ecoule;
    this.emotion.age += ecoule;
    for (const r of this.retournes) r.age += ecoule;
    this.retournes = this.retournes.filter((r) => r.age < REPOS);
    if (this.croissance && (this.croissance.age += ecoule) >= CROISSANCE) this.croissance = undefined;
    this.tremblement = Math.max(0, this.tremblement - ecoule * 14);
    const ouverte = etatDuBoss(partie) === 'vaincu' || zoneEn(partie.monde, partie.kaka)?.role === 'arrivee';
    this.lumiere = ouverte ? this.lumiere + ecoule : 0;
  }

  /** L'humeur du moment, dans les murs. */
  get humeur(): Humeur {
    return this.emotion.age < DUREE_HUMEUR ? this.emotion.quoi : 'calme';
  }

  /** La taille montrée sur la barre : elle se remplit en une demi-seconde après un trognon. */
  tailleMontree(taille: number): number {
    if (!this.croissance) return taille;
    const { age, depuis } = this.croissance;
    return depuis + (taille - depuis) * Math.min(1, age / CROISSANCE);
  }

  /** Kaka gonfle, dépasse un peu, et se remet en place. 1 : taille normale. */
  gonflement(reglages: Reglages, taille: number): number {
    if (!this.croissance) return 1;
    const { age, depuis } = this.croissance;
    const largeur = (t: number): number => reglages.categories[categorieDe(t, reglages)].largeur;
    const debut = Math.min(0.88, largeur(depuis) / largeur(taille));
    const p = Math.min(1, age / CROISSANCE);
    return 1 + (debut - 1) * (1 - p) ** 2 * Math.cos(p * 8);
  }

  /** Décalage de l'image, en px. */
  decalage(): readonly [number, number] {
    const f = this.tremblement;
    if (f < 0.5) return [0, 0];
    return [Math.round((Math.random() * 2 - 1) * f), Math.round((Math.random() * 2 - 1) * f * 0.6)];
  }

  vider(): void {
    this.particules.vider();
    this.retournes = [];
    this.croissance = undefined;
    this.battement = Infinity;
    this.joie = Infinity;
    this.frisson = Infinity;
    this.dropCommande = undefined;
    this.emotion = { quoi: 'calme', age: Infinity };
    this.tremblement = 0;
    this.lumiere = 0;
    this.arret = 0;
    this.foulee = 0;
    this.dansLeau = false;
  }
}

let assomme: HTMLCanvasElement | undefined;
function ratAssomme(): HTMLCanvasElement {
  if (!assomme) {
    const debout = dessinerRat(0);
    const retourne = new Calque(debout.l, debout.h);
    for (let j = 0; j < debout.h; j++) for (let i = 0; i < debout.l; i++) retourne.point(i, debout.h - 1 - j, debout.lire(i, j));
    assomme = versToile(retourne);
  }
  return assomme;
}

let dent: HTMLCanvasElement | undefined;
function dentVolante(): HTMLCanvasElement {
  dent ??= versToile(new Calque(8, 13).rect(1, 1, 6, 11, '#FFF6CF').rect(5, 1, 2, 11, '#D8C98E').rect(1, 1, 6, 2, '#C2404A').contour('#1B2118'));
  return dent;
}
