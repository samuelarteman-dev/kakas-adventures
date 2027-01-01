// Entre deux calculs, l'affichage montre une position intermédiaire : mouvement fluide à 120 Hz.
import type { Partie } from '../regles/partie';

/** L'image à montrer à la fraction `f` (de 0 à 1) entre deux états qui se suivent. */
export function entreDeux(avant: Partie, apres: Partie, f: number): Partie {
  if (avant === apres) return apres;
  const mi = (a: number | undefined, b: number): number => (a === undefined ? b : a + (b - a) * f);
  const { kaka, raoul, zonzon, colombin } = apres;
  return {
    ...apres,
    temps: mi(avant.temps, apres.temps),
    kaka: { ...kaka, x: mi(avant.kaka.x, kaka.x), y: mi(avant.kaka.y, kaka.y) },
    rats: apres.rats.map((r, i) => ({ ...r, x: mi(avant.rats[i]?.x, r.x) })),
    lingettes: apres.lingettes.map((l, i) => {
      const x = avant.lingettes[i]?.x;
      // Renvoyée à son point de départ : elle y est d'un coup.
      return { ...l, x: mi(x !== undefined && Math.abs(x - l.x) < 8 ? x : undefined, l.x) };
    }),
    lests: apres.lests.map((l) => ({ ...l, y: mi(avant.lests.find((a) => a.numero === l.numero)?.y, l.y) })),
    zonzon: zonzon && { ...zonzon, x: mi(avant.zonzon?.x, zonzon.x), dos: mi(avant.zonzon?.dos, zonzon.dos) },
    colombin: colombin && { ...colombin, x: mi(avant.colombin?.x, colombin.x) },
    raoul: raoul && {
      ...raoul,
      x: mi(avant.raoul?.x, raoul.x),
      // Une nouvelle série de gouttes repart de zéro : rien à raccorder.
      gouttes: raoul.gouttes.map((g, i) => {
        const age = avant.raoul?.gouttes[i]?.age;
        return { ...g, age: mi(age !== undefined && age <= g.age ? age : undefined, g.age) };
      }),
    },
  };
}
