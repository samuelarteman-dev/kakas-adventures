// Ce qu'écoutent les gens de l'immeuble. Pendant la chute, on attrape une seconde de chaque étage, à travers le mur.
import type { Concert } from './concerts';
import { accords, chant, motif, type Note } from './morceaux';

const extrait = (genre: string, pas: number, reste: Pick<Concert, 'voix'> & Partial<Concert>): Concert => ({ genre, pas, longueur: 16, niveau: 1, ...reste });
/** Le chat du premier marche sur le piano. Ses maîtres sont partis, il en profite. */
const PATTES: readonly Note[] = [[62, 0], [63, 1], [66, 3], [61, 4], [73, 6], [74, 6.5], [70, 8], [57, 10], [58, 10.4]].map(([hauteur, debut]) => ({ hauteur: hauteur!, debut: debut!, duree: 1.4 }));

/** Du cinquième au premier, dans l'ordre où Kaka les croise. */
export const VOISINS_ENTENDUS: readonly Concert[] = [
  extrait('java de cuisine', 0.07, { niveau: 0.7, voix: [
    { timbre: 'accordeon', volume: 0.12, notes: chant('A5:2 Bb5:2 A5:2 F5:2 D5:4 A5:4', 16) },
    { timbre: 'accordeon', volume: 0.05, notes: accords(['F4 A4 D5'], 16, [[4, 1], [6, 1], [10, 1], [12, 1]]) },
    { timbre: 'tuba', volume: 0.24, notes: motif(['D3'], 16, [[0, 0, 2], [7, 8, 2]]) },
  ] }),
  extrait('gymnastique du quatrième', 0.105, { kit: 'disco', batterie: { k: ['x---x---x---x---'], c: ['----x-------x---'], o: ['--x---x---x---x-'] }, voix: [
    { timbre: 'poing', volume: 0.1, notes: accords(['G4 B4 D5 G5'], 16, [[0, 2], [3, 1], [6, 2]]) },
    { timbre: 'slap', volume: 0.3, notes: motif(['G2'], 16, [[0, 0, 2], [12, 2, 1], [0, 4, 2], [12, 6, 1], [0, 8, 2]]) },
  ] }),
  // Kévin, trop longtemps assis. Il sifflote.
  extrait('Kévin sifflote', 0.11, { niveau: 0.75, voix: [{ timbre: 'bouche', volume: 0.3, echo: 0.3, notes: chant('E5:2 G5:1 A5:3 G5:2 C6:4 B5:1 A5:3', 16) }] }),
  extrait('opéra du deuxième', 0.09, { voix: [
    { timbre: 'refrain', volume: 0.4, echo: 0.4, notes: chant('A5:3 G#5:1 A5:2 C6:6 B5:4', 16) },
    { timbre: 'section', volume: 0.06, notes: accords(['A4 C5 E5'], 16, [[0, 5], [6, 8]]) },
  ] }),
  extrait('le chat au piano', 0.1, { niveau: 1.5, voix: [{ timbre: 'piano', volume: 0.24, echo: 0.2, notes: PATTES }] }),
];
