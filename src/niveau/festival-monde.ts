// Le niveau 3, « Le festival » : le rôle, le décor et la place de chaque zone dans le monde, en tuiles.
// Les zones 1 et 2 sont au fond de la fosse. La zone 3 grimpe de 45 tuiles. Les zones 4 à 7 se suivent tout en haut.
import { assembler, type NomDecor, type Role } from '../regles/monde';
import cuvette from './festival-1-cuvette.txt?raw';
import rangee from './festival-2-rangee.txt?raw';
import mur from './festival-3-mur.txt?raw';
import zonzon from './festival-4-zonzon.txt?raw';
import ruee from './festival-5-ruee.txt?raw';
import colombin from './festival-6-colombin.txt?raw';
import porte from './festival-7-porte.txt?raw';

const FOND = 45;
const zone = (numero: number, nom: string, role: Role, decor: NomDecor, col: number, lig: number, texte: string) => ({ numero, nom, role, decor, col, lig, texte, pilier: col > 0 });

export const FESTIVAL_MONDE = assembler(
  [
    zone(1, 'La cuvette', 'course', 'cuvette', 0, FOND, cuvette),
    zone(2, 'La rangée', 'course', 'rangee', 35, FOND, rangee),
    zone(3, 'Le mur', 'montee', 'paroi', 155, 0, mur),
    zone(4, 'Sous le toit', 'antre', 'sousLeToit', 179, 0, zonzon),
    zone(5, 'La ruée', 'course', 'ruee', 203, 0, ruee),
    zone(6, 'Le carré VIP', 'antre', 'carreVip', 318, 0, colombin),
    zone(7, 'La porte', 'arrivee', 'porte', 342, 0, porte),
  ],
  { boss: ['zonzon', 'colombin'], hasard: true, rate: { chrono: 'engrais', vies: 'engrais' } },
);
