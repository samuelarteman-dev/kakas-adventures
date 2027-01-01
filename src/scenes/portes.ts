// « Choisir un niveau » : trois cabines côte à côte. Chaque porte est entrouverte, et son monde vit derrière.
import { clignement, collerCaca } from '../affichage/animation';
import { coller, image, rect, type Ctx } from '../affichage/images';
import { laser, maree, VIFS } from '../affichage/vie-festival';
import { dessinerCoeur, dessinerRat } from '../dessins/bestiaire';
import { Calque, degrade, hasard } from '../dessins/calque';
import { blocDeTexte } from '../dessins/police';
import { battant, couloirDesPortes, disqueDuSas, porteEnBois, PORTES, porteTurquoise, SAS, TROUS } from '../dessins/portes';
import { dessinerTerre } from '../dessins/terre';
import { VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { ENTREE } from './deroule';
import { bras, doux, entre, part, tourne, voile } from './outils';
import { feteDeScene } from './prairie';

/** Ce qui est écrit sous une porte. */
export interface Etiquette {
  nom: string;
  record: string | undefined;
  /** « Kévin : 1 / 3 ». */
  kevin: string;
  gagne: boolean;
}
/** De combien une porte est ouverte : de 0 (fermée) à 1 (en grand). */
const [ENTROUVERTE, CHOISIE] = [0.34, 0.62];

/** L'état du couloir : ce que chaque porte a d'ouverture, et où en est le couple. */
export class Couloir {
  private readonly ouvertures = [ENTROUVERTE, ENTROUVERTE, ENTROUVERTE];
  private x = VUE_LARGEUR / 2;
  private temps = 0;
  private pose = false;

  /** `choix` : la porte choisie. `entree` : depuis quand on y entre, en s. */
  avancer(ecoule: number, choix: number, entree?: number): void {
    this.temps += ecoule;
    const but = PORTES.x[choix]! + PORTES.l / 2;
    if (!this.pose) [this.x, this.pose] = [but, true];
    const pas = 210 * ecoule;
    this.x += Math.max(-pas, Math.min(pas, but - this.x));
    this.ouvertures.forEach((o, i) => {
      const cible = i !== choix ? ENTROUVERTE : entree === undefined ? CHOISIE : 1;
      this.ouvertures[i] = o + (cible - o) * Math.min(1, ecoule * (entree === undefined ? 9 : 14));
    });
  }

  dessiner(ctx: Ctx, choix: number, etiquettes: readonly Etiquette[], entree?: number): void {
    const p = entree === undefined ? 0 : part(entree, ENTREE.plonge, ENTREE.duree);
    const trou = TROUS[choix]!;
    const [cx, cy] = [PORTES.x[choix]! + trou.x + trou.l / 2, trou.y + trou.h * 0.52];
    tourne(ctx, cx, cy, 0, () => this.peindre(ctx, choix, etiquettes, entree), Math.exp(Math.log(7) * p * p));
    voile(ctx, '#04060E', part(p, 0.72, 1));
  }

  private peindre(ctx: Ctx, choix: number, etiquettes: readonly Etiquette[], entree?: number): void {
    const t = this.temps;
    for (const [i, x] of PORTES.x.entries()) {
      ctx.save();
      ctx.beginPath();
      const { x: tx, y, l, h } = TROUS[i]!;
      ctx.rect(x + tx, y, l, h);
      ctx.clip();
      [mondeDesEgouts, mondeDeLaStation, mondeDuFestival][i]!(ctx, x + tx, y, t);
      // Le sas coulisse dans le mur : on ne voit que ce qui reste devant le trou.
      if (i === 1) coller(ctx, image('disque du sas', disqueDuSas), x + SAS.x - SAS.r - this.ouvertures[1]! * (2 * SAS.r + 2), SAS.y - SAS.r);
      ctx.restore();
    }
    coller(ctx, image('couloir des portes', couloirDesPortes), 0, 0);
    voyants(ctx, choix, t);
    for (const i of [0, 2] as const) {
      const cran = Math.round(this.ouvertures[i]! * 30) / 30;
      const angle = cran * 1.5;
      const trou = TROUS[i];
      const toile = image(`battant ${i} ${cran}`, () => battant(i ? porteTurquoise() : porteEnBois(), angle, i ? '#14586C' : '#3A241A'));
      coller(ctx, toile, PORTES.x[i] + trou.x, trou.y - 12);
    }
    // La lumière de chaque monde déborde sur le carrelage.
    for (const [i, teinte] of (['#7CC8A0', '#8CC8F0', VIFS[Math.floor(t / 2) % 5]!] as const).entries()) {
      const [x, large] = [PORTES.x[i]! + TROUS[i]!.x + TROUS[i]!.l, TROUS[i]!.l * this.ouvertures[i]!];
      for (let k = 0; k < 10; k++) {
        ctx.globalAlpha = (i === choix ? 0.2 : 0.1) * (1 - k / 10);
        rect(ctx, x - large - k * 2, PORTES.sol + 1 + k * 2, large + k * 4, 2, teinte);
      }
    }
    ctx.globalAlpha = 1;
    // Les autres portes attendent dans l'ombre.
    const bords = [0, 130, 253, VUE_LARGEUR] as const;
    for (const i of [0, 1, 2] as const) if (i !== choix) {
      ctx.globalAlpha = 0.36;
      rect(ctx, bords[i], 0, bords[i + 1]! - bords[i], VUE_HAUTEUR, '#07060E');
      ctx.globalAlpha = 1;
    }
    this.lampe(ctx, choix, t);
    this.couple(ctx, choix, entree);
    etiquettes.forEach((e, i) => etiqueter(ctx, e, i, i === choix));
  }

  /** Une lampe s'allume au-dessus de la porte choisie. */
  private lampe(ctx: Ctx, choix: number, t: number): void {
    const x = PORTES.x[choix]! + PORTES.l / 2;
    ctx.fillStyle = '#FFE9A8';
    for (const [large, force] of [[62, 0.05], [44, 0.05]] as const) {
      ctx.globalAlpha = force + 0.008 * Math.sin(t * 2);
      ctx.beginPath();
      ctx.moveTo(x - 5, 5), ctx.lineTo(x + 5, 5), ctx.lineTo(x + large, PORTES.sol + 12), ctx.lineTo(x - large, PORTES.sol + 12);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    rect(ctx, x - 9, 0, 18, 3, '#1A1826');
    rect(ctx, x - 6, 3, 12, 2, '#5A5468');
    rect(ctx, x - 5, 5, 10, 2, '#FFF3C8');
  }

  private couple(ctx: Ctx, choix: number, entree?: number): void {
    const t = this.temps;
    const but = PORTES.x[choix]! + PORTES.l / 2;
    const marche = Math.abs(but - this.x) > 1;
    const entre_ = entree === undefined ? 0 : doux(part(entree, 0.12, 0.7));
    const [y, e] = [entre(171, 160, entre_), 1 - 0.3 * entre_];
    const yeux = clignement(t) ? 'fermes' : 'ouverts';
    const pied = (n: number): 0 | 1 | 2 => (marche || entre_ > 0 ? ([1, 0, 2, 0] as const)[Math.floor(t * 12 + n) % 4]! : 0);
    tourne(ctx, this.x, y, 0, () => {
      bras(ctx, this.x - 6, y - 8, this.x + 4, y - 8, 3);
      collerCaca(ctx, { categorie: 'gros', yeux, pied: pied(0), lisere: true }, this.x - 14, y, marche && but < this.x);
      collerCaca(ctx, { categorie: 'gros', noeud: true, yeux, pied: pied(2), lisere: true }, this.x + 14, y, marche && but < this.x);
    }, e);
  }
}

function etiqueter(ctx: Ctx, { nom, record, kevin, gagne }: Etiquette, i: number, choisie: boolean): void {
  const milieu = PORTES.x[i]! + PORTES.l / 2;
  const bloc = image(`étiquette ${nom} ${choisie}`, () => blocDeTexte(nom, 108, choisie ? '#FFE97A' : '#D8CCE0', '#0E0C14'));
  const large = bloc.width + (gagne ? 12 : 0);
  coller(ctx, bloc, milieu - large / 2, 178);
  if (gagne) coller(ctx, image('cœur false', () => dessinerCoeur()), milieu + large / 2 - 9, 180);
  // Dessous : les affaires de Kévin, puis le record s'il y en a un.
  [kevin, record].forEach((texte, n) => {
    if (!texte) return;
    const toile = image(`étiquette ${texte} ${choisie}`, () => blocDeTexte(texte, 108, choisie ? '#FFF8DC' : '#A89CB4', '#0E0C14'));
    coller(ctx, toile, milieu - toile.width / 2, 190 + n * 11);
  });
}

/** Les petites lumières du sas : une ronde lente, verte quand il est choisi. */
function voyants(ctx: Ctx, choix: number, t: number): void {
  const [x, y] = [PORTES.x[1] + SAS.x, SAS.y];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const allume = Math.floor(t * 2.5) % 8 === i || choix === 1;
    rect(ctx, x + Math.cos(a) * (SAS.r + 7.5) - 1, y + Math.sin(a) * (SAS.r + 7.5) - 1, 3, 3, allume ? (choix === 1 ? '#6AF0A0' : '#FFC24A') : '#26344A');
  }
}

/** Une galerie qui s'enfonce, l'eau verte, une lampe, et un rat qui passe. */
function mondeDesEgouts(ctx: Ctx, x: number, y: number, t: number): void {
  coller(ctx, image('monde derrière la porte 1', () => {
    const c = new Calque(68, 123).rect(0, 0, 68, 123, '#0A1412');
    // Des anneaux de brique, de plus en plus petits, de plus en plus sombres.
    const tons = [['#567A66', '#4A6C5A'], ['#456656', '#3C5A4C'], ['#36503F', '#2F4638'], ['#28402F', '#233829'], ['#1C2E24', '#182820'], ['#14221A', '#121E18']] as const;
    for (let py = 0; py < 88; py++) for (let px = 0; px < 68; px++) {
      const d = Math.hypot((px - 36) * 1.15, Math.min(0, py - 58));
      const rang = Math.max(0, Math.log(84 / Math.max(d, 1)) / Math.log(1.25));
      const i = Math.floor(rang);
      if (i > 9) continue;
      const brique = (Math.floor(Math.atan2(Math.min(0, py - 58) - 0.01, px - 36) * 7) + i) % 2;
      c.point(px, py, rang - i < 0.09 ? '#16241E' : tons[Math.min(5, Math.floor(i * 0.7))]![Math.abs(brique)]!);
    }
    // Tout au fond, une lueur.
    c.ovale(36, 62, 9, 9, '#3A4A2C').ovale(36, 62, 6, 6, '#8A8A4A').ovale(36, 62, 3, 3, '#F0D890');
    c.rect(0, 86, 68, 3, '#8A967E').rect(0, 89, 68, 6, '#4A584E').rect(0, 95, 68, 28, '#1E4A40');
    return c;
  }), x, y);
  const passe = ((t * 16) % 150) - 40;
  const vue = Math.floor(t * 7) % 2;
  coller(ctx, image(`petit rat ${vue}`, () => dessinerRat(vue)), x + passe, y + 74);
  for (let i = 0; i < 12; i++) rect(ctx, x + ((hasard(i, 1121) * 90 + t * (6 + i % 4 * 2)) % 90) - 14, y + 97 + (i % 6) * 4, 10 + (i % 3) * 5, 1, i % 4 ? '#3A8268' : '#D8C070');
  for (let i = 0; i < 68; i += 4) rect(ctx, x + i, y + 95 + Math.round(Math.sin(i * 0.2 + t * 2.2) * 0.8), 4, 1, '#7CC8A0');
  const b = Math.sin(t * 1.1) * 2;
  rect(ctx, x + 47, y, 1, 20, '#101814');
  ctx.globalAlpha = 0.16;
  rect(ctx, x + 34 + b, y + 14, 28, 24, '#FFD86A');
  ctx.globalAlpha = 1;
  rect(ctx, x + 44 + b, y + 20, 7, 8, '#FFC04A');
  rect(ctx, x + 45 + b, y + 21, 4, 4, '#FFF3C0');
}

/** Le noir, les étoiles, et la Terre qui tourne. Une chaussette passe. */
function mondeDeLaStation(ctx: Ctx, x: number, y: number, t: number): void {
  rect(ctx, x, y, 100, 100, '#070A1E');
  for (let i = 0; i < 40; i++) rect(ctx, x + hasard(i, 1131) * 98, y + hasard(i, 1132) * 98, 1, 1, i % 5 ? '#6C78B8' : Math.sin(t * 2 + i) > 0 ? '#FFFFFF' : '#B8C4F0');
  const vue = Math.floor(t * 1.2) % 180;
  const terre = image(`Terre de la porte ${vue}`, () => dessinerTerre(40, vue / 180));
  coller(ctx, terre, x + 58 - terre.width / 2, y + 66 - terre.height / 2);
  const passe = ((t * 9) % 170) - 30;
  tourne(ctx, x + passe, y + 26, t * 0.7, () => coller(ctx, image('chaussette', chaussette), x + passe - 6, y + 20));
}
/** Une chaussette rayée, orpheline. */
export const chaussette = (): Calque => {
  const c = new Calque(15, 16).forme([[3, 1], [9, 1], [9, 8], [13, 11], [12, 14], [6, 14], [3, 10]], '#F0E8D8').rect(3, 1, 6, 2, '#D8584A').rect(3, 5, 6, 1, '#D8584A').rect(3, 7, 6, 1, '#D8584A');
  return c.contour('#1A1830');
};

/** La nuit, les lasers, l'écran qui bat, et la foule. */
function mondeDuFestival(ctx: Ctx, x: number, y: number, t: number): void {
  coller(ctx, image('monde derrière la porte 3', () => {
    const c = new Calque(60, 105);
    degrade(c, ['#0C0824', '#1A0E40', '#3C1C62', '#7A2F72']);
    // Un bout de la grande scène.
    c.rect(6, 34, 48, 40, '#0C0724').rect(4, 32, 52, 3, '#6A4AA8').rect(4, 32, 52, 1, '#FF7AB4').rect(8, 62, 44, 2, '#FFD8F0');
    return c;
  }), x, y);
  const fete = feteDeScene(t);
  rect(ctx, x + 10, y + 38, 40, 22, VIFS[(fete.mesure % 5 + 5) % 5]!);
  ctx.globalAlpha = 0.35;
  rect(ctx, x + 10, y + 38, 40, 6, '#FFFFFF');
  for (const i of [0, 1, 2, 3, 4]) laser(ctx, x + 30, y + 34, -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(t * 0.9 + i) * 0.3, 80, VIFS[i]!, 0.8);
  ctx.globalAlpha = 1;
  maree(ctx, t * 3 - x, y + 52, 44, '#3A1A50', fete, 21);
  maree(ctx, -x + 40, y + 66, 52, '#1C0C34', fete, 22);
}
