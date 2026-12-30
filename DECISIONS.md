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

## Étape 2

### Niveau

- Les six zones forment un seul monde continu, sans écran de chargement : la colonne tombe sous la bonde du siphon, le reste se suit tout en bas.
- L'eau impossible à éviter est un coude noyé dans le siphon, que Kaka traverse en plongeant. Partout ailleurs, l'eau se contourne ou se saute.
- Le rat obligatoire de la zone 3 : une fosse étroite dont deux rats occupent tout le fond, sous un mur infranchissable. On y tombe forcément sur une tête.
- Les trous ont tous un fond, avec ou sans eau : pas de mort par chute, le document n'en parle pas.
- Dans la colonne, la feuille s'ouvre dès que le saut est appuyé pendant la chute, autant de fois qu'on veut.
- 40 grains : une trentaine sur le chemin, une dizaine dans les détours.

### Ennemis

- Kaka rebondit plus haut sur un rat quand le saut est tenu.
- Un rat fait aussi demi-tour devant un mur ou un autre rat, pas seulement au bord.
- Une goutte tombe quand son ombre est complète, 0,7 seconde après le début de l'ombre.
- Les gouttes voisines tombent en décalé, avec un rythme fixe : on peut l'apprendre.
- Une seule lingette à la fois s'accroche à Kaka, et elle ne se raccroche pas après être partie.
- Le changement de taille dû à un choc affiche le même message que celui dû à l'eau.

### Raoul

- La porte se ferme derrière Kaka, et Raoul prend 3,2 secondes pour se présenter.
- Quand il se relève, il ne blesse pas et ne peut pas être touché : 1,5 seconde, comme son invincibilité.
- Entre deux charges à la suite, il marque un arrêt de 0,4 seconde contre le mur.
- Debout ou en pleine charge, lui sauter sur la tête blesse Kaka : la tête ne compte que quand il est sonné.
- Les gouttes suivent des séries fixes, avec toujours 28 px libres au moins, à gauche, à droite ou au milieu.
- Après une mort, le combat reprend depuis l'entrée de Raoul, avec les dents qui lui restent.

### Chrono, mort et score

- Le chrono démarre au premier appui du joueur, pas à l'ouverture de la page.
- Il s'arrête à la troisième dent : une fois Raoul vaincu, l'épuration n'est plus possible.
- La dernière seconde entamée compte dans le score.
- À l'épuration, Kaka n'est pas arrivé : la taille et le temps valent 0, seuls les grains comptent.
- Au retour à un point de passage, rats, lingettes et bouchons reviennent. Les grains déjà pris restent pris.
- La limite entre les fins suit la taille affichée : 33,2 s'affiche 34, donc fin « Entier ».

### Affichage

- Toujours des formes simples et du gris. En couleur : Kaka, l'eau, les grains, la javel, les yeux de Raoul, le nœud de Kakette, les drapeaux des points de passage.
- En haut de l'écran : la taille, le nombre de grains, le chrono. Des chiffres, aucun texte ajouté.
- Le chrono passe en rouge à 30 secondes. La pluie qu'on voit et qu'on entend faiblir arrive à l'étape 3.
- Un message reste 2,5 secondes, ou 1,3 seconde si un autre attend. La mort, la lingette et la victoire passent devant.
- Dans la colonne, Kaka reste vers le haut de l'écran pour qu'on voie où il tombe.
- Sur l'écran de fin, le bouton attend 0,7 seconde et un appui neuf : un saut tenu à l'arrivée ne relance pas la partie.
- Le record, l'écran titre et le bouton du son arrivent à l'étape 3, comme prévu en section 12.

### Panneau et tests

- Six boutons ajoutés au panneau pour aller directement à une zone. Le jeu normal ne les montre pas.
- Le joueur robot n'a que les trois commandes d'un joueur. Ses appuis sont rejoués dans une partie neuve pour vérifier le résultat.
- Le décor d'essai de l'étape 1 ne sert plus qu'aux tests.

## Étape 3

### Image

- Le jeu est peint en 384 × 216 puis agrandi sans flou. En dessous de 4 fois, l'agrandissement est un nombre entier quand on y perd moins de 12 % de place. Le reste devient des bandes noires.
- Tous les textes sont écrits avec un alphabet en pixels dessiné pour le jeu. Aucune police téléchargée.
- La taille de Kaka se lit sur une barre avec deux repères, un par changement de taille.
- Un petit nuage à côté du chrono pleut de moins en moins, comme la pluie du décor.
- Le jaune vif est réservé à la javel qui tombe. Les vieilles traînées du décor sont ternes, pour ne tromper personne.
- Au changement de zone, les briques des deux couleurs se mélangent sur deux tuiles, et un gros tuyau cache le raccord.
- Les points de passage sont des bouées de sauvetage, à cause du message « Sauvé des eaux. ».
- L'antre de Raoul a des projecteurs et un cordon de velours : il est videur.
- Sous l'eau, une ligne sur trois passe devant Kaka : on le voit tremper sans perdre son brun.
- Aux moments forts des scènes, un gros plan montre la moitié de l'image deux fois plus grande.

### Écran titre, scènes et boutons

- L'écran titre reprend l'affiche d'un film d'amour : soleil couchant, couple main dans la main, sur un rebord de toilettes. Le bouton de départ pend au bout de la chaîne de la chasse.
- L'ouverture dure 11,5 secondes, chaque scène de fin 10 secondes. « Passer » marche pour les quatre.
- « Tirer encore la chasse » relance directement le jeu, sans repasser l'ouverture.
- « Passer » et le bouton de l'écran de score attendent 0,7 seconde et un appui neuf : un saut tenu ne fait rien sauter.
- Échap et P passent aussi une scène.
- Le bouton du son est sur l'écran titre et dans la pause. Le choix est retenu d'une visite à l'autre.
- Pendant la pause, en portrait ou quand l'onglet est caché, le son se tait.

### Son

- Trois musiques originales en boucle : la ballade (32 secondes), les égouts (31 secondes), Raoul (20 secondes). La ballade revient dès que Raoul est à terre.
- Le bruit de la pluie suit le chrono, seconde par seconde. Il s'arrête quand Raoul est vaincu.
- La goutte de javel s'entend quand elle touche le sol, pour les gouttes proches de Kaka.

### Record

- Un premier score supérieur à zéro est un nouveau record.
- L'écran de score montre « Nouveau record ! » ou, à la même place, « Record : {score} ».
- Si le navigateur refuse de retenir le record, il vit le temps de la visite.

### Panneau

- Il reste accessible avec `?reglages=1`, fermé au départ. Le jeu normal ne le montre pas.
