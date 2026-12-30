# Décisions

Une ligne par choix que le document ne tranche pas.

## Étape 1

### Physique

- Le calcul applique d'abord la gravité, puis le déplacement : c'est l'ordre qui redonne ton tableau (40, 56 et 72 px).
- En l'air, Kaka se dirige aussi bien qu'au sol : même élan, même arrêt.
- Un appui trop tôt, relâché avant l'atterrissage, donne un saut complet et non un petit bond.
- Gauche et droite appuyées ensemble : le dernier appui gagne.
- Quand Kaka change de taille, ses pieds et son milieu ne bougent pas.
- Une taille à virgule compte arrondie au-dessus : 33,2 vaut 34, donc encore Moyen.

### Eau

- « Pieds dans l'eau » : n'importe quelle partie du corps trempe. « Corps sous l'eau » : le milieu du corps est sous la surface.
- Les deux pertes ne s'additionnent pas : sous l'eau, Kaka perd 12 points par seconde, pas 17.
- L'eau ne change ni la vitesse ni le saut, et Kaka ne nage pas : le document n'en parle pas.
- Une flaque a 4 px d'eau, pour que même Petit n'y ait que les pieds.

### Obstacles

- Le bouchon casse en entier dès que Gros le pousse, le heurte ou tombe dessus.
- La grille et le tuyau s'enjambent aussi par-dessus : aucune taille n'est bloquée.
- Les trous du décor d'essai ont un fond à 2 tuiles, donc on en ressort toujours : le document ne prévoit pas de mort par chute.
- Le décor d'essai est bordé de murs à gauche et à droite.

### Mort et retour

- « Dissous. » reste 1 seconde, puis Kaka revient au départ avec sa taille de départ (100). Les bouchons cassés reviennent aussi.
- La mort par choc et « En miettes. » attendent l'étape 2, avec les ennemis.

### Affichage

- La barre de taille est en haut à gauche, sans texte, avec un repère à chaque changement de taille.
- L'image remplit l'écran au lieu de se limiter à un agrandissement entier (×2, ×3) : chaque bord est calé sur un point réel de l'écran, donc aucun flou.
- Le mouvement est lissé entre deux calculs, pour les écrans à 120 Hz.
- Le nuage brun, la bulle et le regard vers les pieds attendent l'étape 3 : à l'étape 1, seule la couleur signale le changement.

### Commandes et pause

- Le clavier suit la lettre écrite sur la touche, pas sa place : Q, D et Z marchent en AZERTY.
- Les boutons tactiles n'apparaissent que sur un écran tactile, et le pouce gauche peut glisser d'une flèche à l'autre.
- Le jeu se met en pause quand l'onglet passe à l'arrière-plan.
- Au retour du mode portrait, le jeu attend « Reprendre », sauf si la partie n'a pas commencé.
- Le bouton « Son » attend l'étape 3 : il n'y a encore aucun son.

### Panneau de réglages

- Le curseur « Hauteur de saut » se règle en px, et le jeu calcule la vitesse de départ. Bouger la gravité garde la hauteur et change la durée du saut.
- Le confort du saut n'a pas de curseur : le document le rend obligatoire, avec ses valeurs.
- Deux boutons ajoutés, « Recommencer au départ » et « Remettre les valeurs d'origine » : sans eux, un essai raté oblige à recharger la page.
- Les curseurs déplacés restent en mémoire dans le navigateur, et n'agissent que si le panneau est actif.
- Forcer une taille dans un endroit trop étroit déplace Kaka à la place libre la plus proche.
- Les libellés du panneau ne viennent pas de la section 9 : c'est un outil de réglage, absent du jeu normal.

### Technique

- Outils de fabrication : Vite, TypeScript et Vitest (pour les tests). Aucun n'est livré avec le jeu.
- `npm run page` réunit le jeu en une seule page, panneau compris, pour l'essayer d'un clic.
- `src/textes.ts` ne contient que les textes déjà affichés. Les autres arrivent avec leurs scènes.
