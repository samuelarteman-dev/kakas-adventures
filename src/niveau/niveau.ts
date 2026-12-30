// Le niveau complet : la place de chaque zone dans le monde, en tuiles.
// La colonne (zone 2) descend sous la bonde du siphon. Les zones 3 à 6 se suivent tout en bas.
import { assembler } from '../regles/monde';
import siphon from './zone-1-siphon.txt?raw';
import colonne from './zone-2-colonne.txt?raw';
import grandEgout from './zone-3-grand-egout.txt?raw';
import vieuxReseau from './zone-4-vieux-reseau.txt?raw';
import raoul from './zone-5-raoul.txt?raw';
import riviere from './zone-6-riviere.txt?raw';

export const NIVEAU = assembler([
  { numero: 1, texte: siphon, col: 0, lig: 0 },
  { numero: 2, texte: colonne, col: 26, lig: 14 },
  { numero: 3, texte: grandEgout, col: 50, lig: 60 },
  { numero: 4, texte: vieuxReseau, col: 180, lig: 60 },
  { numero: 5, texte: raoul, col: 300, lig: 60 },
  { numero: 6, texte: riviere, col: 324, lig: 60 },
]);
