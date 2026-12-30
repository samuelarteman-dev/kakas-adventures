// Le niveau 2, « La station » : le rôle, le décor et la place de chaque zone dans le monde, en tuiles.
// Tout se suit de gauche à droite, à la même hauteur. Le conduit (zone 2) n'a pas de gravité.
import { assembler, type NomDecor, type Role } from '../regles/monde';
import cabine from './station-1-cabine.txt?raw';
import conduit from './station-2-conduit.txt?raw';
import labo from './station-3-labo.txt?raw';
import serre from './station-4-serre.txt?raw';
import odile from './station-5-odile.txt?raw';
import cargo from './station-6-cargo.txt?raw';

const zone = (numero: number, nom: string, role: Role, decor: NomDecor, col: number, texte: string) => ({ numero, nom, role, decor, col, lig: 0, texte, pilier: col > 0 });

export const STATION_MONDE = assembler(
  [
    zone(1, 'La cabine', 'course', 'cabine', 0, cabine),
    zone(2, 'Le conduit', 'conduit', 'conduit', 40, conduit),
    zone(3, 'Le labo', 'course', 'labo', 110, labo),
    zone(4, 'La serre', 'course', 'serre', 324, serre),
    zone(5, 'ODILE', 'antre', 'salleOdile', 544, odile),
    zone(6, 'Le cargo', 'arrivee', 'cargo', 568, cargo),
  ],
  { boss: ['odile'], rate: { chrono: 'etoile', vies: 'etoile' } },
);
