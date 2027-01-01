// Les parois des niveaux 1 et 2 : chaque quartier a son peintre, et un pilier sépare deux quartiers.
import { QUARTIERS } from '../niveau/quartiers';
import { TUILE } from '../reglages';
import { tuileEn, TUILES, type Monde, type NomDecor, type Tuile, type Zone } from '../regles/monde';
import { pilier } from './batir';
import { Calque, eteindre } from './calque';
import { Chantier, type Paroi, type Peintres } from './paroi';
import { PEINTRES_EGOUTS, PILIERS_EGOUTS } from './paroi-egouts';
import { PEINTRES_STATION, PILIERS_STATION } from './paroi-station';

const PEINTRES: Peintres = { ...PEINTRES_EGOUTS, ...PEINTRES_STATION };
const PILIERS: Partial<Record<NomDecor, readonly [string, string, string, string]>> = { ...PILIERS_EGOUTS, ...PILIERS_STATION };

/** Cette zone a-t-elle une paroi à elle ? Au festival, c'est peindreParoi qui s'en charge. */
export const aUneParoi = (decor: NomDecor): boolean => QUARTIERS[decor]?.some((q) => PEINTRES[q.cle]) ?? false;

/** Un mur en travaux : on le peint un quartier à la fois. `reste` : ce qu'il y a encore à faire. */
interface Travaux { chantier: Chantier; reste: (() => void)[] }
const travaux = new WeakMap<Zone, Travaux>();

function ouvrir(monde: Monde, zone: Zone): Travaux {
  let t = travaux.get(zone);
  if (t) return t;
  // On regarde d'abord ce qu'il y a dans la zone d'avant.
  const avant = monde.zones[monde.zones.indexOf(zone) - 1];
  const vus = avant && aUneParoi(avant.decor) ? batirParoi(monde, avant).details.map((d) => ({ quoi: d.quoi, x: d.x + (avant.col - zone.col) * TUILE, y: d.y + (avant.lig - zone.lig) * TUILE })) : [];
  const chantier = new Chantier(monde, zone, vus);
  const quartiers = QUARTIERS[zone.decor] ?? [];
  const limites = quartiers.slice(1).map((q) => q.debut * TUILE);
  for (const x of limites) chantier.reserver(x - 18, 0, 36, chantier.h);
  const teintes = PILIERS[zone.decor];
  const reste = quartiers.map((q) => (): void => PEINTRES[q.cle]?.(chantier, q));
  if (teintes) reste.push(() => limites.forEach((x) => pilier(chantier, x, teintes)));
  reste.push(() => ombrerLesTunnels(chantier));
  travaux.set(zone, (t = { chantier, reste }));
  return t;
}

/** Dans un tunnel d'une seule case, sous un meuble ou une terrasse, il fait sombre : ce qui brille au fond se voit mieux, et Kaka aussi. */
function ombrerLesTunnels({ calque, monde, zone }: Chantier): void {
  const tuile = (col: number, lig: number): Tuile => tuileEn(monde, zone.col + col, zone.lig + lig);
  for (let lig = 1; lig < zone.lignes - 1; lig++) for (let col = 0; col < zone.colonnes; col++) {
    if (tuile(col, lig) !== TUILES.VIDE || tuile(col, lig - 1) !== TUILES.MUR || tuile(col, lig + 1) !== TUILES.MUR) continue;
    const bout = new Calque(TUILE, TUILE);
    for (let y = 0; y < TUILE; y++) for (let x = 0; x < TUILE; x++) bout.point(x, y, calque.lire(col * TUILE + x, lig * TUILE + y));
    calque.coller(eteindre(bout, '#06060E', 0.5), col * TUILE, lig * TUILE);
  }
}

/** Peint un quartier de plus. Faux quand le mur est fini : on peut en faire un par image sans rien figer. */
export function avancerParoi(monde: Monde, zone: Zone): boolean {
  const { reste } = ouvrir(monde, zone);
  reste.shift()?.();
  return reste.length > 0;
}

/** Le mur d'une zone entière, avec ses habitants. S'il n'est pas fini, on le finit. */
export function batirParoi(monde: Monde, zone: Zone): Paroi {
  while (avancerParoi(monde, zone));
  return ouvrir(monde, zone).chantier;
}
