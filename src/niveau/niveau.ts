// Le niveau 1, « Les égouts » : le rôle, le décor et la place de chaque zone dans le monde, en tuiles.
// La colonne (zone 2) descend sous la bonde du siphon. Les zones 3 à 6 se suivent tout en bas.
import { assembler } from '../regles/monde';
import siphon from './zone-1-siphon.txt?raw';
import colonne from './zone-2-colonne.txt?raw';
import grandEgout from './zone-3-grand-egout.txt?raw';
import vieuxReseau from './zone-4-vieux-reseau.txt?raw';
import raoul from './zone-5-raoul.txt?raw';
import riviere from './zone-6-riviere.txt?raw';

export const NIVEAU = assembler(
  [
    { numero: 1, nom: 'Siphon', role: 'course', decor: 'siphon', texte: siphon, col: 0, lig: 0 },
    { numero: 2, nom: 'Colonne', role: 'chute', decor: 'colonne', texte: colonne, col: 26, lig: 14 },
    { numero: 3, nom: 'Grand égout', role: 'course', decor: 'grandEgout', pilier: true, texte: grandEgout, col: 50, lig: 60 },
    { numero: 4, nom: 'Vieux réseau', role: 'course', decor: 'vieuxReseau', pilier: true, texte: vieuxReseau, col: 309, lig: 60 },
    { numero: 5, nom: 'Raoul', role: 'antre', decor: 'antre', texte: raoul, col: 552, lig: 60 },
    { numero: 6, nom: 'Rivière', role: 'arrivee', decor: 'riviere', texte: riviere, col: 576, lig: 60 },
  ],
  { boss: ['raoul'], rate: { chrono: 'epuration', vies: 'gameover' } },
);
