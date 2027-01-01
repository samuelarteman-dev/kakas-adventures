// Les affaires de Kévin. Toutes ont le même liseré blanc, comme un autocollant : rien d'autre dans le jeu n'en porte.
import { Calque, depuisTexte } from './calque';

const PALETTE = {
  W: '#FFFFFF', w: '#D8D4E4', g: '#8E8AA0', n: '#3A3448', K: '#1E1828',
  O: '#FF7A3C', o: '#C84E1E', R: '#F0304A', r: '#A81830', P: '#FF6AB4', p: '#C03A84', T: '#3CD8C4', t: '#1E9A8E', V: '#8A62F0', v: '#5C3CB4', C: '#FFF0CC', c: '#D8BE8C', M: '#7A4E2C', m: '#4E2E18',
} as const;

/** Chaque affaire, et son dessin : 12 px de côté au plus, le liseré vient autour. Le nom est celui que la mémoire retient : on ne le change jamais. */
const MODELES = {
  // Le pied droit, vu de dessus : le gros orteil est à gauche.
  tongDroite: [
    '..OOOO......',
    '.OOOOOOO....',
    'OOOTOOOOO...',
    'OOTTTOOOO...',
    'OTTOTTOOo...',
    'OTOOOTTOo...',
    'TTOOOOTTo...',
    'TOOOOOOTo...',
    '.OOOOOOo....',
    '.OOOOOOo....',
    '.OOOOOOo....',
    '..OOOoo.....',
  ],
  telephone: [
    '.nnnnnnnRRR.',
    'nVVVVVVRWRRR',
    'nVVVVVVRWRRR',
    'nVVWVVVRRWRR',
    'nVVVWVVVRRR.',
    'nVWWVVVVn...',
    'nVVVWVVVn...',
    'nVVVVVVVn...',
    'nvPPvTTvn...',
    'nvPPvTTvn...',
    'nvvvvvvvn...',
    '.nnnwnnn....',
  ],
  addition: [
    '.CCCCCCCCC..',
    '.CCgggggCC..',
    '.CCCCCCCCC..',
    '.CgggCCgCC..',
    '.CCCCCCCCC..',
    '.CggCCCgCC..',
    '.CCCCCCCCC..',
    '.CRRRRRRCC..',
    '.CRRRRRRCC..',
    '.CCCCCCCCc..',
    '.CCCCCCCCc..',
    '.C.CC.CC.c..',
  ],
  badge: [
    '...P....P...',
    '....P..P....',
    '.....PP.....',
    '.WWWWnnWWWW.',
    '.WTTTTTWgggW',
    '.WTTMMTWWWRW',
    '.WTTCCTWRRWW',
    '.WTTCCRRRWgW',
    '.WTRRRTWWWWW',
    '.WRRVVTWgggW',
    '.WWWWWWWWWWw',
    '.wwwwwwwwwww',
  ],
  bouton: [
    '...RRRRRR...',
    '..RPPRRRRR..',
    '.RPRRRRRRRr.',
    '.RRRRRRRRrr.',
    '.RRRRRRRrrr.',
    'wwwwwwwwwwwg',
    'wgggggggggnn',
    '.nnnnnnnnnn.',
    '...T..P.....',
    '...T..PP..T.',
    '..TT...P.TT.',
    '..T....PTT..',
  ],
  chaussette: [
    '...PPPPPP...',
    '...WWWWWW...',
    '...PPPPPP...',
    '...WWWWWW...',
    '...PPPPPP...',
    '...WWWWWWw..',
    '...PPPPPPPp.',
    '..WWWWWWWWPP',
    '.PPPPPPPPPPP',
    '.WWWWWWWWPPp',
    '..PPPPPPPpp.',
    '............',
  ],
  // La pointe à gauche.
  botteGauche: [
    '.....RRRRRR.',
    '.....PRRRRR.',
    '.....RRRRRr.',
    '.....RRRRRr.',
    '.....RPRRRr.',
    '.....RRRRRr.',
    '...RRRPRRRr.',
    '.RRRRRRRRrr.',
    'RPRRRRRRRrr.',
    'RRRRRRRRrMr.',
    'MMMMmMMMMMM.',
    '.mmM..mmmm..',
  ],
  bracelet: [
    '............',
    '...TTTTTT...',
    '.PPt....tTT.',
    'PP........TT',
    'Pp........tT',
    'PVVpp..ttTTT',
    'VVVPPPTTTOOO',
    '.VVPPPTTTOO.',
    '...PPPTT....',
    '....nnn.....',
    '....nn......',
    '....P.P.....',
  ],
  cleDeLaCabine: [
    '.wwww.......',
    'wwggww.PPP..',
    'wg..gwPPPPP.',
    'wg..gwPWPWP.',
    'wwggwwPWWWP.',
    '.wwww.PPWPP.',
    '..wg...PPP..',
    '..wg........',
    '..wwww......',
    '..wggg......',
    '..wwwww.....',
    '..ggggg.....',
  ],
} as const satisfies Record<string, readonly string[]>;

export type NomAffaire = keyof typeof MODELES;
export const NOMS_DES_AFFAIRES = Object.keys(MODELES) as NomAffaire[];
/** Côté de l'image, liseré compris. */
export const COTE_AFFAIRE = 16;

export function dessinerAffaire(nom: NomAffaire): Calque {
  return new Calque(COTE_AFFAIRE, COTE_AFFAIRE).coller(depuisTexte(MODELES[nom], PALETTE), 2, 2).contour(PALETTE.K).contour(PALETTE.W);
}
