// La liste des niveaux, dans l'ordre où ils s'ouvrent. Pour en ajouter un : voir « NIVEAUX.md ».
import { EGOUTS } from './egouts';
import { FESTIVAL } from './festival';
import type { Fiche } from './fiche';
import { STATION } from './station';

export const NIVEAUX: readonly Fiche[] = [EGOUTS, STATION, FESTIVAL];
