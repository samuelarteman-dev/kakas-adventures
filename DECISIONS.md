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
- `npm run page` réunit le jeu en une seule page, pour l'essayer d'un clic. (Deux pages depuis les finitions.)
- `src/textes.ts` ne contient que les textes déjà affichés. Les autres arrivent avec leurs scènes.

## Étape 2

### Niveau

- Les six zones forment un seul monde continu, sans écran de chargement : la colonne tombe sous la bonde du siphon, le reste se suit tout en bas.
- L'eau impossible à éviter est un coude noyé dans le siphon, que Kaka traverse en plongeant. Partout ailleurs, l'eau se contourne ou se saute.
- Le rat obligatoire de la zone 3 : une fosse occupée par des rats, sous un mur infranchissable. On y tombe forcément sur une tête. (Revue après ton essai, voir « Retouches ».)
- Les trous ont tous un fond, avec ou sans eau : pas de mort par chute, le document n'en parle pas.
- Dans la colonne, la feuille s'ouvre dès que le saut est appuyé pendant la chute, autant de fois qu'on veut.
- 40 grains (52 depuis les finitions) : une trentaine sur le chemin, une dizaine dans les détours.

### Ennemis

- Kaka rebondit plus haut sur un rat quand le saut est tenu.
- Un rat fait aussi demi-tour devant un mur, pas seulement au bord.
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

- Le jeu est pensé en 384 × 216 gros pixels, peints à la finesse de l'écran (voir « Retouches »). En dessous de 4 fois, l'agrandissement est un nombre entier quand on y perd moins de 12 % de place. Le reste devient des bandes noires.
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
- L'ouverture dure 11,5 secondes, chaque scène de fin 10 secondes, sauf « Game over » qui en dure 6. « Passer » marche pour toutes.
- « Tirer encore la chasse » ramène à l'écran titre (changé après ton essai : avant, le jeu repartait directement).
- « Passer » et le bouton de l'écran de score attendent 0,7 seconde et un appui neuf : un saut tenu ne fait rien sauter.
- Échap et P passent aussi une scène.
- Le bouton du son est sur l'écran titre et dans la pause. Le choix est retenu d'une visite à l'autre.
- Pendant la pause, en portrait ou quand l'onglet est caché, le son se tait.

### Son

- Quatre musiques originales en boucle : le titre (37 secondes, ajoutée après ton essai), la ballade (32 secondes), les égouts (31 secondes), Raoul (20 secondes). La ballade revient dès que Raoul est à terre.
- Le bruit de la pluie suit le chrono, seconde par seconde. Il s'arrête quand Raoul est vaincu.
- La goutte de javel s'entend quand elle touche le sol, pour les gouttes proches de Kaka.

### Record

- Un premier score supérieur à zéro est un nouveau record.
- L'écran de score montre « Nouveau record ! » ou, à la même place, « Record : {score} ».
- Si le navigateur refuse de retenir le record, il vit le temps de la visite.

### Panneau

- Il est fermé au départ. Le jeu normal ne le contient pas (voir « Finitions »).

## Retouches après ton premier essai

### Titre et fin de partie

- Le document fait démarrer le son au premier appui sur « Tirer la chasse ». Ta demande d'une musique sur l'écran titre passe devant : elle part dès que le navigateur le permet, sinon au premier appui, n'importe où.
- À ce moment-là, le jeu n'avait pas de vies : « game over » voulait dire partie finie. (Il en a trois depuis les finitions.) Après le score, retour à l'écran titre, puis l'ouverture, que « Passer » saute.
- Une mort en route ramène toujours à la dernière bouée, comme le demande le document.
- Entrée et espace lancent la partie même si aucun bouton n'est choisi.

### Rats

- Les deux rats figés vivaient dans la fosse de la zone 3, dans une promenade large de zéro : ils se retournaient 60 fois par seconde sur place. La fosse est élargie de trois tuiles.
- Quatre rats y patrouillent en file, espacés de 24 px. Ils tournent tous ensemble. On ne peut toujours pas passer sans en écraser un, un test le vérifie aux trois tailles.
- Partout, deux rats du même sol forment une file au lieu de se servir de mur l'un à l'autre.
- Les pattes suivent le chemin parcouru : elles ne patinent plus.
- Un rat assommé s'envole pattes en l'air.

### Image

- Tout se place au pixel de l'écran, plus au gros pixel du jeu : le décor lointain glisse au lieu de sauter.
- Si l'appareil affiche moins de 48 images par seconde, la finesse baisse d'un ou deux crans. Si ça ne change rien, elle revient.
- La caméra regarde 34 px devant Kaka. Elle ne revient pas en arrière quand il s'arrête.
- Les six zones ont chacune leurs détails fixes (« src/dessins/details.ts ») et animés (« src/affichage/vie.ts »). Les cascades du fond sont ternes : la seule eau bien bleue est celle qui dissout.
- Aucun mot nouveau dans le décor : les bouteilles n'ont pas d'étiquette, les enseignes n'existent pas.

### Jouabilité

- Déjà là et gardés : saut possible 0,1 s après un bord, appui retenu 0,12 s avant l'atterrissage, saut coupé quand on relâche, chute plus lourde que la montée.
- Coin de plafond : accroché de 5 px ou moins, Kaka glisse à côté et garde son saut.
- Rebord raté de 4 px ou moins : il se hisse dessus.
- Demi-tour : il freine deux fois plus vite quand on change de sens (0,05 s au lieu de 0,1 s).
- Rat : le corps qui blesse fait 2 px de moins que le dessin sur trois côtés, et la tolérance du saut sur la tête passe de 4 à 5 px.
- Rebond sur un rat : un appui jusqu'à 0,1 s après l'écrasement donne encore le saut complet.
- Un coup qui porte fige l'image quelques centièmes de seconde : 0,05 s pour un rat, 0,12 s pour une dent.
- Poussière au demi-tour et pendant la course, corps étiré dans la chute, marche en quatre temps.
- Téléphone : la zone sensible déborde largement des trois boutons, sans changer leur dessin.
- Écarté : le petit flottement en haut du saut. Il aurait changé le tableau de la section 3. Hauteurs et longueurs de saut n'ont pas bougé.

## Finitions

### Trognons de pomme

- « À 100 » se lit sur la taille affichée : à 99,2, la barre montre 100, donc le trognon reste en place.
- Kaka regagne 33 points tout rond, virgule comprise : il remonte d'un cran, jamais de deux.
- Un trognon mangé efface « Tu as fondu » et « Il ne reste presque rien de toi » s'ils attendaient encore leur tour : ils ne sont plus vrais.
- Kaka qui regrossit garde sa place et son élan. S'il est trop à l'étroit, il est posé à la place libre la plus proche, comme avec les boutons du panneau.

### Vies

- Une graine de vie remplit d'abord un cœur vide. S'il n'y en a pas, elle ajoute un cœur.
- À 5 vies, une graine reste en place. Avec deux graines dans le niveau, cela n'arrive que dans la page d'essai.
- Le contour des cœurs vides est éclairci : d'origine, il se perdait sur le cadre sombre.
- La dernière disparition garde son animation d'une seconde. La scène « Game over » vient après.
- « Dernière chance. » passe devant les autres messages, avec un bruit de battement de cœur.

### Fin « Game over »

- Le ciel, le village, la berge et le nénuphar sont ceux des autres scènes. La nuit, les étoiles s'allument, puis les fenêtres du village.
- Un petit cœur monte au-dessus de Kakette à la fin. Elle regarde vers les égouts jusqu'au bout.
- La ballade est jouée une fois et demie plus lentement. Elle continue sous l'écran de score.

### Niveau

- La zone 3 passe de 130 à 259 tuiles, la zone 4 de 120 à 243. C'est plus que « la moitié » : le robot court si vite qu'à moitié en plus, il finissait avant tes 112 secondes. La durée mesurable est passée devant.
- La graine de vie de la zone 3 est dans un placard sous une terrasse, porte du côté droit : on la voit en descendant, puis on revient de deux pas.
- Le chenal monte en escalier et le courant pousse vers l'arrière. Le premier courant est une simple flaque, pour comprendre sans risque.
- Le tuyau des deux routes est coupé en deux : on peut changer d'avis au milieu.
- Les neuf gouttes du métronome tombent ensemble. L'eau n'y a qu'une tuile de fond : on en ressort toujours, à toutes les tailles.
- Sur le parcours, les quatre objets sont à 9,7 %, 29,3 %, 38,6 % et 93,7 %.

### Pages et panneau

- Le panneau n'est plus caché dans le jeu normal, il n'y est plus du tout, même avec `?reglages=1`. Cette adresse ne sert que sur l'ordinateur de développement.
- Seul le jeu normal part sur Netlify.
- « - 1 vie » s'arrête à 1 : pour voir le game over, il faut disparaître.
- Les vies données au panneau n'augmentent pas le score.

### Technique

- Les murs d'une zone sont découpés en tranches de 1024 px : la zone 3 dépassait la largeur d'image que certains téléphones savent garder.

## Plusieurs niveaux

- Une zone se reconnaît à son **rôle** (course, chute, antre, arrivée) et à son **décor**, jamais à son numéro. Le numéro ne sert plus qu'au panneau de la page d'essai et aux messages d'aide.
- La fiche du niveau 1 est dans `src/niveau/egouts.ts`. Les fichiers de zones n'ont pas bougé.
- À l'arrivée sur la page, le dernier niveau ouvert est choisi d'office. Pendant la visite, « Tirer encore la chasse » ramène au niveau qu'on vient de jouer : sinon « encore » serait un mensonge.
- Le navigateur retient les niveaux ouverts dans la case `kaka-niveaux`. Le record du niveau 1 reste dans `kaka-record`.
- Les décors d'un seul niveau à la fois sont en mémoire. En changer efface les précédents.
- Un seul ancien test a été adapté : le 19 appelait les décors par leur numéro, il les appelle par leur nom. Il vérifie toujours la même chose.

## Niveau 2, « La station »

**Le parcours**

- Les zones 3 et 4 font 214 et 220 tuiles. Ta fiche disait que la durée passe devant la longueur : parti en Gros, le robot met 119,6 s, pour une cible de 115 à 130 s.
- Une bulle d'eau fait 40 px de large. Elle monte et descend de 24 px, en 4 secondes. Dedans, Kaka fond comme dans l'eau des égouts, coule à 60 px/s, et peut ressauter à tout moment.
- Un souffle de côté pousse à 60 px/s, un souffle vers le haut porte à 90 px/s. Le souffle seul, sans piège, se présente avant la cheminée.
- Un jet de côté coûte 15 points, comme une goutte. Le premier passe au-dessus de la tête de Kaka, pour se montrer sans blesser.
- Un point de passage compte jusqu'à 200 px de haut dans la station, contre 60 px dans les égouts. Sinon, Petit, qui saute à 118 px, passait par-dessus celui d'ODILE et elle n'arrivait jamais.
- Dans le conduit, le premier appui après l'entrée est déjà une poussée. À 1 point ou moins, une poussée ne coûte plus rien : on ne meurt pas d'avoir trop poussé.

**ODILE**

- Le bouton compte dès qu'un bout de Kaka le touche en tombant, sur ses 32 px de large. Et ODILE se juge « au-dessus de lui » à 8 px près.
- Les bulles de la salle flottent à 132 et 252 px du bord, à 72 px du sol, donc entre les lingettes. 81 combats joués avec elles, dans les trois tailles : tous gagnés.
- Elle entre par le fond de la salle, et ses messages passent sous le plancher. En haut de l'écran, ils cachaient sa tête et ses trois voyants.

**Les décors**

- Chaque zone a ses détails qui vivent : bulles de savon et papier dans la cabine, câbles lumineux dans le conduit, fioles et centrifugeuse dans le labo. Dans la serre, les plantes se penchent vers Kaka et lui lancent des cœurs. Pour elles, c'est un repas de fête.
- Un hublot sur deux montre la Terre qui tourne, l'autre les étoiles et un panneau solaire. Deux Terres côte à côte, ça faisait une de trop.
- Un sas sépare deux zones, là où les égouts ont un gros pilier. Rien ne tombe du ciel : la pluie reste dans les égouts.
- Le seul mot qu'on lit dans le décor est « biodégradable », sur la première lingette. Il est à toi.

**Le chrono**

- Un bip par tour de gyrophare : l'œil et l'oreille suivent la même horloge. On part d'un bip toutes les 3 secondes, doux. Sous 30 secondes, deux bips par tour, et pour finir un bip tous les quarts de seconde.
- Tout se tait et se calme dès qu'ODILE est vaincue, comme la pluie du niveau 1.

**La réincarnation, l'ouverture et les fins**

- La réincarnation dure 8 s, l'ouverture 11,6 s, chaque fin 10 s. « Passer » agit après 0,7 s, comme partout.
- La réincarnation garde la ballade du niveau 1, la musique de la vie d'avant. Elle s'éteint quand le cœur éclate, et la valse commence avec l'ouverture. « Vie suivante » est le seul chemin vers cette scène : lancé depuis l'écran titre, le niveau 2 commence à son ouverture.
- Les décors du niveau se peignent pendant le carton de titre, quand l'image ne bouge plus. Aucun à-coup ne se voit.
- Étoile filante : la musique du moment joue jusqu'à l'ouverture du sas, puis tout est coupé d'un seul coup, bruits en cours compris. Le silence dure 4,8 s, jusqu'au village. En bas il y a de l'air, donc du son : la ballade revient, au ralenti, puis une note quand la fenêtre s'allume. Une seule fenêtre.
- Dernière vie perdue : la même fin se joue avec un Kaka troué, les yeux fermés.
- La lumière orange du sas bat lentement. Un clignotement rapide sur tout l'écran peut faire du mal à certains yeux.

**L'écran titre**

- Quand « 2. La station » est choisie, l'affiche change : la Terre remplace le soleil, une sangle remplace la chaîne, le couple flotte. La phrase du niveau remplace « L'amour, ça coule de source. ». Quand « 1. Les égouts » est choisi, rien ne bouge d'un pixel.

**Le son**

- La valse : chaque phrase glisse d'un demi-ton et se rattrape, et le troisième temps arrive toujours un rien en retard. C'est ça, l'ivresse. L'instrument est une scie musicale.
- ODILE redit la même politesse trois fois, chaque fois un demi-ton plus haut. Puis elle insiste.
- Les poussées tirent au hasard entre trois petits bruits. Ce hasard ne touche pas au niveau 1.

**Le panneau de la page d'essai**

- Il ouvre les deux niveaux, gagnés ou pas, sans toucher au niveau retenu par le jeu.
- Chaque niveau a ses curseurs et sa mémoire. La vitesse au sol et la dissolution sont communes : elles se règlent dans les égouts, et n'agissent pour l'instant que là.

**La première lingette** : « Secoue-toi ! Saute, saute, saute. » sert dans les deux niveaux. Tu as choisi de le garder.

## Niveau 3, « Le festival »

Étapes 1 et 2 : le niveau se joue de bout en bout, sans habillage. L'étape 3 attend ton feu vert.

**Aucune contradiction trouvée dans la fiche.** Deux phrases auraient pu se gêner, voici comment je les lis :

- « Jamais trois fois de suite le même projectile » parle des trous tirés au sort. L'escalier fourni, lui, lâche toujours un caca : c'est son métier.
- « Ce qui blesse », c'est le pipi (le jet et sa flaque) et le caca. Le PQ colle et l'emballage fait glisser, mais aucun des deux n'enlève de taille. L'abri de 3 tuiles se mesure donc entre un pipi et un caca.

**Le moteur (étape 1)**

- La zone `montee` a sa caméra, qui suit Kaka vers le haut, et son liquide. Un niveau peut avoir plusieurs antres, chacun avec son boss et son point de passage. Rien de tout ça ne s'allume dans les niveaux 1 et 2.
- Une seule horloge donne le battement, un tous les 0,5 seconde de jeu. Son coupé, la partie est la même.

**Les trous**

- Un trou ne vit que si Kaka est à moins de 304 px. Plus loin, il attend, et reprend quand Kaka approche.
- Chaque trou a son propre hasard, tiré de la graine de la partie. Deux trous ne se volent jamais leurs tirages.
- Si le voisin blesse encore, le trou reste allumé un peu plus longtemps. C'est comme ça qu'il reste toujours un abri.
- Le trou d'essai lâche toujours dans le même ordre : caca, pipi, PQ, emballage. Derrière sa grille, rien ne blesse.
- Les projectiles traversent les plateformes `=`. Seul le vrai sol les arrête. Sinon, une étagère serait un parapluie, et le niveau se jouerait dessous.
- Un PQ disparaît au sol. Un caca tombé sur une ancienne marche la remplace.
- Si Kaka meurt avant le pied du mur, la ruée du milieu de la rangée se rejoue à son nouveau passage. Les trous de la zone 5 sont toujours au rythme de la ruée.

**Les mouches et les nuages**

- Écraser la mouche du planeur donne un deuxième nuage. C'est permis : celui qui y pense l'a mérité.
- Petit saute assez haut pour atteindre l'étagère du planeur sans nuage. Gros et Moyen en ont besoin.
- Un robot parfait ne gagne que 0,3 seconde en passant par le haut : le vrai cadeau, ce sont les grains. Un joueur normal perd plus de temps en bas.

**Le mur**

- Les projectiles y entrent 200 px au-dessus de Kaka et finissent dans le liquide.
- Après 6 secondes d'attente en bas, Gros a déjà les pieds dans le liquide. Il en sort en moins de 1,2 seconde et n'est plus rattrapé.

**Les boss**

- Marge pour sauter sur DJ ZONZON, mesurée dans le jeu : 0,43 à 0,58 seconde, contre 0,40 à 0,57 dans ta simulation. Au troisième coup, le nuage change la durée du saut : il reste au moins 0,35 seconde partout dans la salle.
- Pendant sa réplique, DJ ZONZON danse sur place : sa bulle reste accrochée à elle.
- Kaka a toujours le temps de sauter quand Colombin siffle : c'est vérifié sur des combats joués avec les projectiles, ce qui manquait à ta simulation.

**Le parcours**

- La zone 5 fait 115 tuiles, pour « environ 110 ».
- Les pourcentages des graines de vie et des trognons se comptent sur la longueur des zones, plus la hauteur du mur.
- Un joueur qui fonce sans regarder prend en moyenne 1 coup toutes les 100 tuiles au palier 1, 1,3 au palier 2, et 2,9 pendant la ruée. Ta fourchette de 1 à 3 tient.

**L'affichage**

- Les messages passent sous le plancher : en haut, ils cacheraient les trous. Dans le mur, c'est l'inverse, ils restent en haut.
- Les nuages passent derrière Kaka. Il ne disparaît jamais dedans.
- Les messages « premier ceci, premier cela » ne s'affichent qu'une fois par partie.

**Ce qui est provisoire jusqu'à l'étape 3**

- Les musiques et presque tous les bruits sont empruntés aux niveaux 1 et 2. Seul le loquet est neuf : c'est l'avertissement, il fallait l'entendre.
- La réincarnation, l'ouverture et les trois fins sont des écrans de texte de 4 secondes. L'affiche du titre est celle du niveau 1.
- L'étiquette « PUR AMOUR » est posée sur un rectangle vert. Le sac viendra.

**La porte du niveau**

- Si tu as déjà gagné la station avant l'arrivée du festival, il s'ouvre tout seul. Le jeu le sait grâce à ton record : une partie perdue ne compte que ses grains, donc un record au-dessus du total des grains est une victoire.

**La page d'essai**

- Un projectile lancé par un bouton tombe tout de suite, sans lumière éteinte : c'est un essai, pas un piège.
- Le curseur de l'avertissement s'arrête à 0,8 seconde. En dessous, Gros n'a plus le temps de sortir.
- Si le temps libre « au plus long » passe sous le « au plus court », c'est le plus court qui compte.
