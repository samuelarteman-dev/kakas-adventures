// La caméra : quelle partie du monde on voit. Sans navigateur, donc testable.
import { TUILE, VUE_HAUTEUR, VUE_LARGEUR } from '../reglages';
import { zoneEn, type Monde, type Point, type Zone } from '../regles/monde';
import type { Partie } from '../regles/partie';

/** Dans la colonne, Kaka reste en haut de l'écran, juste sous les messages : on voit où il va tomber. */
const KAKA_EN_COLONNE = 92;
/** Vitesse du raccord entre deux cadrages : plus petit, plus vif. En s. */
const RACCORD = 0.14;

interface Cadrage extends Point {
  /** Deux cadrages du même nom se suivent sans raccord. */
  nom: string;
}

const borner = (v: number, min: number, max: number): number => Math.min(Math.max(v, min), Math.max(min, max));

/** Le cadrage voulu pour Kaka à cet endroit. */
export function cadrer(partie: Partie): Cadrage {
  const { kaka, monde, raoul } = partie;
  const numero = zoneEn(monde, kaka)?.numero ?? 0;
  const zone = (n: number): Zone => trouver(monde, n);
  const bas = (z: Zone): number => (z.lig + z.lignes) * TUILE - VUE_HAUTEUR;
  /** Suit Kaka de gauche à droite, de la première zone à la dernière. */
  const suivre = (nom: string, debut: Zone, fin: Zone): Cadrage => ({
    nom,
    x: borner(kaka.x - VUE_LARGEUR / 2, debut.col * TUILE, (fin.col + fin.colonnes) * TUILE - VUE_LARGEUR),
    y: bas(fin),
  });

  if (numero <= 1) return suivre('siphon', zone(numero), zone(numero));
  if (numero === 2) {
    const y = kaka.y - KAKA_EN_COLONNE;
    // Une fois le fond en vue, le cadre de l'égout prend le relais.
    if (y < bas(zone(3))) return { nom: 'colonne', x: zone(2).col * TUILE, y: Math.max(y, bas(zone(1))) };
  }
  if (numero <= 4) return suivre('egout', { ...zone(3), col: zone(2).col }, zone(4));
  // L'antre tient dans un seul écran, jusqu'à ce que Raoul bascule vers la sortie.
  if (raoul?.phase === 'vacille' || raoul?.phase === 'vaincu') return suivre('riviere', zone(5), zone(6));
  return suivre('antre', zone(5), zone(5));
}

function trouver(monde: Monde, numero: number): Zone {
  const zone = monde.zones.find((z) => z.numero === numero);
  if (!zone) throw new Error(`Zone ${numero} absente du niveau.`);
  return zone;
}

export class Camera {
  private nom = '';
  /** Ce qu'il reste à rattraper depuis le cadrage précédent. */
  private ecart: Point = { x: 0, y: 0 };
  private derniere: Point = { x: 0, y: 0 };

  /** Le prochain cadrage sera immédiat : départ, retour à un point de passage. */
  couper(): void {
    this.nom = '';
  }

  /** Place de la caméra après `ecoule` secondes : coin supérieur gauche de la vue, en px. */
  avancer(partie: Partie, ecoule: number): Point {
    const { nom, x, y } = cadrer(partie);
    if (this.nom === '') this.ecart = { x: 0, y: 0 };
    else if (nom !== this.nom) this.ecart = { x: this.derniere.x - x, y: this.derniere.y - y };
    this.nom = nom;
    const garde = Math.exp(-ecoule / RACCORD);
    const reste = (v: number): number => (Math.abs(v * garde) < 0.25 ? 0 : v * garde);
    this.ecart = { x: reste(this.ecart.x), y: reste(this.ecart.y) };
    this.derniere = { x: x + this.ecart.x, y: y + this.ecart.y };
    return this.derniere;
  }
}
