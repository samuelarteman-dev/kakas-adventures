// Où en est Kaka dans son quartier, de 0 à 1 : la musique s'en sert pour briller, s'emballer ou se rapprocher.
import { QUARTIERS } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import type { Point, Zone } from '../regles/monde';

const borner = (n: number): number => Math.min(1, Math.max(0, n));

export function eclatDe(zone: Zone | undefined, kaka: Point): number {
  if (!zone) return 1;
  const [col, lig] = [kaka.x / TUILE - zone.col, kaka.y / TUILE - zone.lig];
  // Plus il grimpe dans le mur du son, plus la trance brille.
  if (zone.role === 'montee') return borner(1 - lig / zone.lignes);
  switch (zone.decor) {
    // Le siphon est au pas. Dans la colonne, plus il tombe, plus ça s'emballe.
    case 'siphon': return 0;
    case 'colonne': return borner(lig / zone.lignes);
    // On n'entend le club qu'à partir de la file, et de plus en plus fort.
    case 'vieuxReseau': {
      const { debut, fin } = QUARTIERS.vieuxReseau!.find((q) => q.cle === 'file')!;
      return borner((col - debut + 4) / (fin - debut));
    }
    default: return 1;
  }
}
