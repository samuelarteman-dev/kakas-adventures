// La caméra : quelle partie du monde on voit. Sans navigateur, donc testable.
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { zoneEn, type Point, type Zone } from '../regles/monde';
import { combatGagne, type Partie } from '../regles/partie';

/** Dans une chute, Kaka reste en haut de l'écran, juste sous les messages : on voit où il va tomber. */
const KAKA_EN_CHUTE = 92;
/** Vitesse du raccord entre deux cadrages : plus petit, plus vif. En s. */
const RACCORD = 0.14;
/** La caméra regarde devant : Kaka voit venir le danger. En px, puis temps de réaction en s. */
const AVANCE = 34;
const REACTION = 0.45;

interface Cadrage extends Point {
  /** Deux cadrages du même nom se suivent sans raccord. */
  nom: string;
}

const borner = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), Math.max(min, max));

/** Le cadrage voulu pour Kaka à cet endroit. `devant` : décalage vers là où il va, en px. */
export function cadrer(partie: Partie, devant = 0): Cadrage {
  const { kaka, monde } = partie;
  const { zones } = monde;
  const ici = Math.max(0, zones.indexOf(zoneEn(monde, kaka)!));
  const zone = zones[ici]!;
  const bas = (z: Zone): number => (z.lig + z.lignes) * TUILE - VUE_HAUTEUR;
  /** Suit Kaka de gauche à droite, de la première zone à la dernière. */
  const suivre = (debut: Zone, fin: Zone, gauche = debut.col): Cadrage => ({
    nom: `${debut.numero} à ${fin.numero}`,
    x: borner(kaka.x + devant - VUE_LARGEUR / 2, gauche * TUILE, (fin.col + fin.colonnes) * TUILE - VUE_LARGEUR),
    y: bas(fin),
  });
  /** On les parcourt de gauche à droite, sur la hauteur d'un écran. */
  const enLong = (z?: Zone): boolean => z?.role === 'course' || z?.role === 'conduit';
  /** Les zones de course qui se suivent partagent un cadre. Au pied d'une chute, il commence sous la chute. */
  const course = (n: number): Cadrage => {
    let [debut, fin] = [n, n];
    while (enLong(zones[debut - 1])) debut--;
    while (enLong(zones[fin + 1])) fin++;
    const avant = zones[debut - 1];
    return suivre(zones[debut]!, zones[fin]!, avant?.role === 'chute' ? avant.col : undefined);
  };

  switch (zone.role) {
    case 'course':
    case 'conduit':
      return course(ici);
    case 'chute': {
      const y = kaka.y - KAKA_EN_CHUTE;
      // Une fois le fond en vue, le cadre de la zone suivante prend le relais.
      if (y >= bas(zones[ici + 1]!)) return course(ici + 1);
      return { nom: `${zone.numero}`, x: zone.col * TUILE, y: Math.max(y, bas(zones[ici - 1]!)) };
    }
    case 'antre':
    case 'arrivee': {
      // L'antre tient dans un seul écran, jusqu'à ce que le boss tombe et ouvre la sortie.
      const [antre, arrivee] = zone.role === 'antre' ? [zone, zones[ici + 1]!] : [zones[ici - 1]!, zone];
      return suivre(antre, combatGagne(partie) ? arrivee : antre);
    }
  }
}

export class Camera {
  private nom = '';
  /** Ce qu'il reste à rattraper depuis le cadrage précédent. */
  private ecart: Point = { x: 0, y: 0 };
  private derniere: Point = { x: 0, y: 0 };
  private devant = 0;

  /** Le prochain cadrage sera immédiat : départ, retour à un point de passage. */
  couper(): void {
    this.nom = '';
  }

  /** Place de la caméra après `ecoule` secondes : coin supérieur gauche de la vue, en px. */
  avancer(partie: Partie, ecoule: number): Point {
    // Elle glisse vers l'avant quand il court, et garde sa place quand il s'arrête : pas de va-et-vient.
    const { vx } = partie.kaka;
    if (this.nom === '') this.devant = 0;
    else if (Math.abs(vx) > 30) this.devant += (Math.sign(vx) * AVANCE - this.devant) * (1 - Math.exp(-ecoule / REACTION));
    const { nom, x, y } = cadrer(partie, this.devant);
    if (this.nom === '') this.ecart = { x: 0, y: 0 };
    else if (nom !== this.nom) this.ecart = { x: this.derniere.x - x, y: this.derniere.y - y };
    this.nom = nom;
    const garde = Math.exp(-ecoule / RACCORD);
    const reste = (v: number): number => (Math.abs(v * garde) < 0.05 ? 0 : v * garde);
    this.ecart = { x: reste(this.ecart.x), y: reste(this.ecart.y) };
    this.derniere = { x: x + this.ecart.x, y: y + this.ecart.y };
    return this.derniere;
  }
}
