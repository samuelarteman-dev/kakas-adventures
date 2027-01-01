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

Deux documents l'ont dessiné. Le second (« version 2 ») remplace le premier là où il le contredit : plus aucun trou fixe, de grosses paires de fesses à la place. **Aucune contradiction trouvée.** Quatre phrases auraient pu se gêner, voici comment je les lis :

- « Jamais trois fois de suite le même projectile » parle des tirages au sort. Le Régulier, La Fontaine et Le Constipé font toujours la même chose : c'est leur caractère.
- « Ce qui blesse », c'est le pipi (le jet et sa flaque) et le caca. Le PQ colle et l'emballage fait glisser, mais aucun des deux n'enlève de taille. Les 64 px libres se mesurent donc entre un pipi et un caca.
- « Temps entre deux actions » se compte d'un début à l'autre. Compté d'une fin à l'autre, un pipi de 1,2 seconde ferait traîner tout le cycle.
- « Une marche en caca est un abri » et « la vague nettoie les marches » : la marche tient jusqu'à ce que la vague soit passée, puis elle part avec.

**Le moteur**

- La zone `montee` a sa caméra, qui suit Kaka vers le haut, et son liquide. Un niveau peut avoir plusieurs antres, chacun avec son boss et son point de passage. Rien de tout ça ne s'allume dans les niveaux 1 et 2.
- Une seule horloge donne le battement, un tous les 0,5 seconde de jeu. La musique se cale sur elle, jamais l'inverse. Son coupé, la partie est la même.

**Les fesses**

- La paire est attachée à l'écran, pas au décor. Ses projectiles partent du bord le plus proche de l'ombre et rejoignent son aplomb en tombant. Ils ne blessent qu'une fois alignés avec elle : l'ombre ne ment jamais.
- Jamais deux fois de suite le même tempérament, et jamais un des deux derniers non plus. Sur 100 paires : Le Pressé 22, La Raveuse 22, La Fontaine 18, Le Constipé 15, Le Punk 13, La Licorne 10.
- Le Punk tire n'importe où. Le Constipé vise, mais une seule fois.
- Le Régulier porte un pyjama rayé, un journal et un cœur tatoué. Il reste tant que la graine de vie est là et que Kaka est à moins de 9 tuiles.
- En cohue, les deux paires tirent une seule chasse, ensemble.
- La zone qui vaut pour « touchée par en dessous » est un peu plus grande que le dessin. Un secret trouvé doit marcher du premier coup.
- La première paire, derrière sa grille, rejoue toujours la même scène. Elle ne dépend que de l'heure.
- Dans les endroits calmes, personne n'arrive : 6 tuiles à chaque fois. C'était dans le premier document, je l'ai gardé.

**La vague**

- Elle arrive de derrière Kaka, selon le sens de son dernier pas au moment du clonk.
- Elle court au niveau du sol. Les blocs, les plateformes et les marches en caca sont des abris. Un vide de plus de 3 tuiles l'avale.
- Ce qui ronge est plus petit que le dessin de 4 px. Un saut presque parfait reste un bon saut.
- Quand Colombin siffle, la petite paire repart sans tirer la chasse. Une vague dans une pièce de 24 tuiles avec un boss dedans, ce serait mesquin.

**Le parcours**

- Les zones 1, 2 et 5 font 42, 141 et 135 tuiles, plus que prévu. Sans ça, Gros arrivait avant 120 secondes.
- Un joueur qui fonce prend 1,91 coup pour 100 tuiles au rythme normal, 2,82 en cohue. Un joueur qui regarde le sol : 0. Avec La Fontaine seule : 2,73 et 2,42, contre 0,02 et 0. Avec Le Constipé seul : 1,33 et 3,01, contre 0 et 0.
- Le robot ne connaît plus l'avenir : il découvre les ombres comme un joueur, et marque une pause de 0,4 seconde sur chaque marche du mur.
- Les pourcentages des graines de vie et des trognons se comptent sur la longueur des zones, plus la hauteur du mur.
- Écraser la mouche du planeur donne un deuxième nuage. C'est permis : celui qui y pense l'a mérité.
- Petit saute assez haut pour atteindre l'étagère du planeur sans nuage. Gros et Moyen en ont besoin.

**Les boss**

- Marge pour sauter sur DJ ZONZON, mesurée dans le jeu : 0,43 à 0,58 seconde. Au troisième coup, le nuage change la durée du saut : il reste au moins 0,35 seconde partout dans la salle.
- Pendant sa réplique, DJ ZONZON danse sur place : sa bulle reste accrochée à elle.
- Kaka a toujours le temps de sauter quand Colombin siffle : c'est vérifié sur des combats joués avec les projectiles.

**L'image**

- Le brun est réservé à Kaka, Kakette et Colombin. La boue tire donc vers le vert, le bleu ou le prune, les cacas qui tombent sont olive foncé, et le caca-smiley est jaune.
- Kaka porte un liseré ambre et un léger halo sombre. Dans toutes les zones, ce liseré a en médiane au moins 5,9 fois le contraste de ce qui l'entoure. La porte n'a pas de liseré : au petit matin, son contour sombre suffit.
- Six graffitis au moins par écran dans les zones 1, 2, 3 et 5 : le test le compte pour chaque position de la caméra. Les autocollants du caca-smiley comptent, les mots géants à moitié effacés non.
- Les ombres se dessinent aussi sur les plateformes, sinon elles mentiraient à qui est perché.
- Les messages passent sous le plancher : en haut, ils cacheraient les fesses. Dans le mur, c'est l'inverse.
- L'affiche a été élargie à 146 px pour que « RAGE AGAINST THE LATRINE » tienne sur une ligne.
- Rien ne clignote plus de 3 fois par seconde sur une grande partie de l'image. J'ai ralenti les anneaux du tuyau dans « Pur engrais » pour ça.

**Les scènes**

- L'hymne entre 12,5 secondes après son début, pour que son refrain tombe pile sur le feu d'artifice. La réincarnation joue le même hymne, plus tôt et étouffé : la musique ne coupe jamais entre les deux.
- L'occupant de la cabine, dans l'ouverture, est Le Régulier.
- Sur l'écran titre, la nuit tombe un peu : le feu d'artifice se lit mieux.
- « Entier » : ils regardent le concert, donc on les voit de dos. Un gros plan de face montre le concert dans leurs lunettes.
- « Grain » : Kaka passe de face sur l'écran géant, sinon personne ne le reconnaîtrait.
- « Pur engrais » : ils gardent leur tenue jusqu'à l'usine, puis leurs deux bobs sèchent sur la clôture. Le sac montre deux paires d'yeux, donc pas de lunettes.
- Les trois musiques de fin ne sont pas à 120 battements par minute : la fête est finie, le tempo aussi.

**Le son**

- La trance commence dans l'approche de DJ ZONZON, le hardcore dans celle de Colombin. L'hymne revient après chaque boss battu.
- La phrase du carré VIP s'affiche 9 tuiles avant la porte, pour être lue en marchant.

**La porte du niveau**

- (Remplacé par l'aventure complète : tous les niveaux sont ouverts.) Si tu as déjà gagné la station avant l'arrivée du festival, il s'ouvre tout seul. Le jeu le sait grâce à ton record : une partie perdue ne compte que ses grains, donc un record au-dessus du total des grains est une victoire.

**La page d'essai**

- Un projectile lancé par un bouton tombe tout de suite, sans prévenir : c'est un essai, pas un piège.
- Le curseur « part de tirs qui visent Kaka » règle le rythme normal et la cohue ensemble.
- L'avertissement ne descend jamais sous ce que demande la règle. En dessous, Gros n'a plus le temps de sortir.
- Si un temps « au plus long » passe sous le « au plus court », c'est le plus court qui compte.

## L'aventure complète

**Partie 1 : le festival sous verrou**

- Trois parties témoins du festival, 40 images et l'empreinte de tous ses sons sont enregistrées avant le chantier. `tests/26`, `tests/48` et `node outils/images-festival.cjs comparer` les revérifient.

**Partie 2 : l'écran titre et l'aventure**

(Le décor de cet écran titre a été remplacé depuis : voir « L'écran titre, version cuvette ».)

- Une aventure reprise à la vie 2 ou 3 commence par le passage qui y mène (le cœur de bulles, l'étoile filante), puis l'ouverture. « Passer » saute l'un et l'autre.
- L'aventure se retient à la fin de chaque vie réussie. Une page rechargée au milieu d'un niveau recommence ce niveau, avec ce qui est déjà gagné.
- Rejouer un niveau derrière sa porte ne touche ni à l'aventure en cours, ni à son total. Le record et le petit cœur, eux, comptent dans les deux cas.
- Une vie ratée affiche son score et le record, mais pas de total : seules les fins heureuses y entrent.
- Le bilan remplace le texte de la fin du festival : ses trois lignes, et « Vie 3 sur 3 : réussie » au-dessus.
- « Retour » existe aussi sur l'écran de score de l'aventure, et dans le petit choix « Reprendre » ou « Repartir de zéro ». Sans lui, un doigt restait coincé.
- L'écran de score d'un niveau choisi seul mène aux portes avec Échap.
- « Tirer encore la chasse » ramène à l'affiche du niveau, comme avant.
- Le petit cœur se donne à la fin « Entier » et à la fin « Grain ». Un record d'avant les cœurs, assez haut pour prouver une victoire, donne le sien.
- Derrière sa porte, un niveau sans musique d'affiche fait entendre celle de son parcours.
- La phrase « Kévin a faim. Tout recommence. » reste 3,2 secondes à l'écran. La main porte le pyjama rayé, et le nœud rouge reste sur la tomate : c'est tout ce que le jeu dira.
- L'étincelle de l'écran titre fait son tour en 16 secondes : station, scène, cuvette, galerie, tuyau, cœur de bulles, station.
- Un écran n'obéit qu'à un appui neuf, 0,45 seconde après son arrivée. Une touche tenue qui se répète ne compte jamais.

**Partie 3 : les outils communs**

- Un « quartier » est du décor : le mur, la matière des blocs, le liseré, les objets perdus et la musique le suivent. Les règles, elles, n'en savent rien. Tout est dans `src/niveau/quartiers.ts`.
- Dans la colonne, le tuyau de la chasse d'en haut est vertical : la bosse descend avec Kaka au lieu de courir sous le plafond.
- La pluie du décor passe à moitié devant les murs peints, sinon elle raye les textes. Le chrono, lui, ne change pas.
- Le pilier entre deux quartiers compte pour un détail à voir, jamais pour un détail à lire.
- Un habitant ne cache jamais un texte : s'il est dans le chemin, il se décale.
- « Au moins 3 pour 1 » pour le liseré : le test le vérifie en médiane, et sur 85 % du mur visible au moins. Un néon ou une ampoule restent plus clairs que lui par endroits.

**Partie 4 : les égouts**

- La musique change quand Kaka est entré de deux blocs dans un quartier : un pas de côté sur la frontière ne relance rien.
- Le siphon et la colonne partagent un morceau. Il va au pas dans le siphon, et presque deux fois plus vite en bas de la chute.
- Dans la file, les basses du club sont à 120 par minute sous un trip-hop à 80 : trois battements pour deux. On entend vraiment une autre musique, derrière un mur.
- Les cinq voisins de la colonne écoutent chacun leur truc : la cuisinière une java, le quatrième sa gymnastique, Kévin sifflote, le deuxième un opéra, et le chat du premier marche sur le piano. Le sous-sol n'a pas de musique : c'est chez Kaka.
- La partie perdue garde la ballade au ralenti, au violoncelle.
- L'écran titre général garde sa musique d'avant : elle n'est ni aux égouts, ni à la station.
- Sur l'affiche, le bouton « Tirer la chasse » reste où il était. Raoul est donc à droite du bouton, et l'accordéoniste joue devant son arche : il lui tourne le dos, il n'a pas choisi la meilleure place.
- La phrase et le nom du niveau sont gravés sur la plaque d'égout, bien au milieu, dans un métal uni : les picots de la fonte restent autour, sinon on ne lit rien.
- Dans la rue, la caméra part de la plaque et remonte l'immeuble. Sur une image fixe, cinq étages et une plaque lisible ne tenaient pas ensemble.
- L'ouverture se termine dans le vrai décor du siphon, à l'endroit exact où le jeu commence : le rideau se referme et se rouvre sur la même image.

**Partie 5 : la station en mode nuit**

- « ODILE un peu partout », « l'avis de recherche de plus en plus souvent » : aucun avis dans la cabine, un dans le conduit, cinq au laboratoire, sept dans la serre. Le test compte.
- Rien n'est écrit au feutre : écrans, étiquettes, notes collantes et pancartes. Un écran ou une note peut se coller sur une vitre, comme dans un vrai bureau.
- Une seule Terre par écran : dans le conduit, les hublots ne montrent que des étoiles, parce que la grande baie de la sortie dans l'espace a déjà la sienne.
- La salle d'ODILE rougit pendant qu'elle vise et qu'elle aspire, un peu plus à chaque voyant perdu. L'image seule change : son rythme est le même.
- Le lever de soleil ne touche ni au chrono, ni aux ennemis, ni à la musique. Il continue de passer pendant un combat dans la pièce d'à côté : on ne le voit pas, c'est tout.
- Dans les murs du niveau 1 aussi, les habitants regardaient tous à droite après le premier écran. C'était un vrai bug, il est réparé dans les deux niveaux.
- L'affiche garde la Terre, le couple et la sangle. La station vient plus près, sinon l'équipage ferait trois pixels de haut derrière ses hublots.
- Kévin n'a toujours pas de visage : de dos dans le couloir, coupé au cou sur le trône.
- Les deux boutons de l'aspiration : un petit vert avec un rouleau dessus, un gros rouge avec rien dessus. La note « Kévin, lâche ce bouton. » est celle du conduit.
- Après la réincarnation, l'ouverture commence au plan 2, et la valse avec elle. Si tu passes la réincarnation, le nom du niveau n'a pas été vu : l'ouverture commence au plan 1.

**Partie 6 : les finitions**

- Les fins des niveaux 1 et 2 gardent leurs plans et leurs durées. Les rats regardent depuis la berge, l'équipage à travers le hublot de la porte du sas et ceux de la station.
- L'étoile filante commence maintenant dans la vraie salle d'ODILE, repeinte, avec l'équipage derrière sa vitre. Avant, elle montrait l'ancienne pièce.
- « Au couchant » le liseré est brun, comme au bord de la rivière dans le jeu. Un liseré doré sur un ciel orange ne se verrait pas.
- Le champ de tournesols n'a pas d'eau : pas de reflet, mais des herbes, des abeilles et deux promeneurs.
- Les bruits des murs s'entendent quand Kaka s'approche, puis se taisent quelques secondes : personne ne radote. Ils passent avec la musique, donc le bouton « Son » les coupe.
- Les rats rient après la chasse d'en haut, et quand Kaka réussit quelque chose. Quand il se cogne, ils ont peur : se moquer serait trop.
- Les trois portes remplacent les deux anciens bruits d'entrée. Rien d'autre ne change dans le couloir.
- « Prennent les couleurs de leur niveau » : le voile, les boutons, les titres, et une frise en haut et en bas. L'or des boutons reste celui de l'écran titre et des affiches.
- Deux scènes clignotaient trop vite pour des yeux sensibles. Dans le passage vers la station, il défilait dix-huit nuages : il en reste neuf, chacun dans son couloir. Dans l'ouverture de la station, le nom peint sur la coque n'apparaît que lorsque la caméra ralentit.

## Les huit corrections d'après l'aventure complète

- Les rats ennemis des égouts ont un liseré crème, celui des mouches du festival. L'ambre reste à Kaka. Les rats du décor n'en ont pas, un rat battu non plus : il n'est plus dangereux.
- Les messages d'aide se lisent dans la bande du sol. S'il y a une fosse sur le chemin, ils descendent dans la dernière rangée de terre. Dans la colonne, il n'y a pas de sol : ils se posent sur le mur de gauche. Un message ne change pas de place pendant qu'on le lit. Un test rejoue six parties entières et vérifie qu'aucun ne cache un danger ni un texte.
- Le nom d'un boss s'affiche aussi dans la bande du sol : en haut, « RAOUL, videur » cachait l'enseigne « CHEZ RAOUL ».
- Les graffitis du festival sont relus une fois posés. Une phrase coupée, répétée à moins de deux écrans ou collée à une autre est remplacée par une phrase qui tient, sinon par un petit dessin. Ce qui était bon n'a pas bougé. Conséquence : le mur d'enceintes a beaucoup moins de phrases qu'avant, parce que les haut-parleurs ne laissent presque pas de place entre eux.
- Les mots géants presque effacés suivent la même règle : aucun n'était lisible en entier, ils sont partis.
- Chaque affiche déchirée a ses groupes, écrits au-dessus de la déchirure. « RAGE AGAINST THE LATRINE » tient sur deux lignes : sur une seule, la déchirure de droite le coupait. Quand un bloc passait devant les noms, l'affiche se décale ou n'en garde qu'un. L'affiche de l'intro est la même au pixel près.
- Un grain vaut 200 points. Les anciens records restent tels quels, donc ils sont un peu plus faciles à battre. Chaque nouveau record retient la valeur du grain qui l'a fait : un ancien record est jugé avec l'ancienne valeur, et aucun niveau gagné ne se perd.
- « É » et « À » ont la hauteur des autres majuscules, avec l'accent par-dessus. Les panneaux gardent leur taille : le texte descend d'un pixel, et rien ne bouge autour.
- Le bouton « Réglages » n'existe que sur la page d'essai : en bas à gauche à la souris, en onglet vertical à droite au doigt. La fabrication de la page à partager s'arrête s'il en reste une trace.
- Les 40 images de référence du festival sont refaites : seuls les graffitis et les affiches ont changé.

## La pause et la sauvegarde

**La pause**

- P ou Échap ouvre la pause en jeu et dans les cinématiques. Entrée, Espace et « Passer » sautent toujours une cinématique, P ne la saute plus.
- Tout s'arrête au même endroit : `fige()` dans `src/main.ts`. Le jeu, l'âge des scènes, les animations et l'horloge du son n'avancent plus. L'image peinte reste la même au pixel près.
- Elle s'ouvre seule quand l'onglet est caché, quand la fenêtre perd la main ou quand le téléphone passe en portrait.
- En jeu, la reprise compte 3, 2, 1 en 1,5 seconde. Dans une cinématique, elle repart tout de suite : il n'y a rien à rattraper.
- La touche qui valide un bouton s'arrête au menu. Kaka ne la reçoit jamais.
- Flèche haut depuis « Reprendre » mène à « Sauvegarder et quitter » : le menu fait le tour.
- « Recommencer cette vie », « Repartir de zéro » et « Tirer la chasse » sur un niveau déjà commencé demandent confirmation. Le bouton prudent est choisi d'avance, et « Oui » n'obéit qu'après 0,35 seconde : un double appui ne perd rien.
- Le bonus affiché sort de la même fonction que le score de fin (`bonusMaintenant`, `src/regles/partie.ts`).
- Dans la boucle qui suit l'aventure, « Recommencer cette vie » disparaît : il n'y a plus de vie en cours.
- La musique et les bruitages ont chacun leur bouton et leur robinet (`src/son/moteur.ts`). La pluie et la foule comptent comme des bruitages, la musique des voisins comme de la musique. Le bouton « Son » des écrans titres coupe tout, puis rend le même mélange.

**La sauvegarde**

- Une seule règle : reprendre, c'est revenir à la bouée comme après une mort, sans perdre de vie. `reprendre` (`src/regles/sauvegarde.ts`) passe par `revenir`, la fonction de la mort. Un test compare les deux, bouée par bouée.
- On ne retient pas où est Kaka. On retient la bouée, la taille à la bouée, ce qui est pris pour de bon, les vies, les cœurs, le chrono, l'âge de la partie, la graine du hasard, les boss battus et les coups portés. Les chutes du festival suivent l'âge de la partie : elles restent calées sur la musique.
- Elle s'écrit à chaque bouée, vie perdue, vie gagnée et coup porté, à l'ouverture de la pause, quand la page se cache ou se ferme, et une fois par seconde de jeu. Cette dernière écriture sert au chrono : sans elle, tuer la page rendrait des secondes.
- La vie perdue s'écrit à l'instant de la mort, pas au retour à la bouée. La dernière vie perdue efface la sauvegarde tout de suite.
- Un boss au sol après son troisième coup compte comme battu.
- Un niveau se reconnaît à sa `cle` (« egouts », « station », « festival »), un objet à sa case sur la carte, un boss à son nom. Jamais un rang dans une liste : on peut ajouter, déplacer ou supprimer sans rien mélanger. Un objet déplacé redevient à prendre.
- Le numéro de version est `VERSION`. Augmente-le quand le sens d'un champ change : les sauvegardes plus vieilles sont alors ignorées.
- Une sauvegarde abîmée est ignorée. Une bouée disparue donne un niveau neuf.
- Une case par emploi : `kaka-sauvegarde-aventure`, puis `kaka-sauvegarde-` et la clé du niveau pour les niveaux seuls. Celle de l'aventure retient aussi les vies d'avant : si elles ne correspondent plus, elle ne vaut rien.
- L'aventure, les records, les niveaux gagnés et « Son : non » gardent leurs anciennes cases et leur ancien format : la page normale et la page d'essai partagent la même mémoire. Les noms des niveaux sont écrits à côté, dans `kaka-aventure-niveaux`.
- Le record et la vie gagnée se retiennent à l'instant de la fin, plus à l'écran de score : fermer la page pendant la scène de fin ne perd rien.
- Une partie lancée depuis « Réglages » ne sauvegarde rien, et sa pause le dit.
- Si le navigateur refuse d'écrire, la pause prévient, et la partie reste en mémoire le temps de la visite.

**Les mots que j'ai ajoutés**

- « Reprendre à la vie 2 », quand aucune bouée n'est touchée : promettre une bouée serait faux.
- « Tu perdras toute l'aventure, depuis la première vie. », pour « Repartir de zéro ».
- « Sauvegardé. » tout court, quand on quitte avant la première bouée.
- « Partie d'essai : rien n'est sauvegardé. », dans la pause d'une partie lancée depuis « Réglages ».

## L'écran titre, version cuvette

**Où ça se passe**

- La vie de l'écran (scènes, clics, fesses, goutte, reflet) est calculée sans rien dessiner : `src/scenes/vie-du-couple.ts` et `src/scenes/vie-du-titre.ts`. Les tests regardent donc deux minutes de spectacle en une fraction de seconde. Le dessin est à part : `src/scenes/accueil.ts`, `src/affichage/vie-de-la-cuvette.ts` et les feuilles `logo`, `cuvette`, `couple`, `fesses-geantes` de `src/dessins/`.
- Le logo est le fichier fourni, rangé en texte dans `src/dessins/logo.ts`. Un test compare son empreinte : un seul pixel changé, et il échoue.
- L'ancien décor des trois mondes est supprimé. Les affiches des niveaux gardent l'ancien logo : la consigne était de ne pas y toucher.

**Le couple**

- 48 px de haut, contour et liseré compris.
- Les scènes se tirent comme un paquet de cartes : les six passent avant qu'une seule ne revienne, et jamais deux fois la même de suite. Les réactions et les paires de fesses suivent la même règle.
- Un clic fige la scène, joue la réaction, puis la scène reprend à la seconde près. Après les fesses aussi, sauf s'il restait moins de 1,2 seconde : on passe à la suivante.
- Cinq clics rapides : moins de 0,55 seconde entre deux. Pendant le tournis, un clic de plus ne change rien, sinon il ne tomberait jamais.
- Les zones à toucher font 50 px du jeu de large au moins, et s'arrêtent au-dessus des boutons. Si deux zones se recouvrent, le plus proche répond.

**Les fesses**

- « Toutes les 15 à 20 secondes » se compte d'une arrivée à la suivante.
- Huit paires, celles du festival, avec leurs couleurs et leurs tenues (`PEAUX`, `src/dessins/fesses.ts`). Elles sont redessinées en grand : celles du niveau 3 n'ont pas changé.
- On ne peut les pincer que si on les voit. Pincées, elles filent en 0,55 seconde au lieu de 1.

**Les boutons**

- En y 188 à la souris. Au doigt, ils montent à y 177 pour garder leur hauteur : 64 px, et 53 sur le plus petit téléphone essayé (568 sur 320).
- Avec une partie sauvegardée, il y a trois boutons et deux lignes de texte : ils commencent à y 177 partout. Le plus long lieu du jeu, « Les Champignons-Élysées », tient.
- Le tourbillon tourne autour de y 170, sous le radeau. La durée passe à 1,9 seconde : l'eau tourne d'abord une demi-seconde, puis tout part.

**Le confort**

- Aucun bruitage du couple avant un premier geste, même si le navigateur laisse déjà passer la musique.
- Moins d'animations demandées : flammes fixes, ni tremblement ni dandinement, et la descente des fesses dure 2,2 secondes au lieu de 1. Le passage entier dure donc 1,2 seconde de plus.
- La fin de la boucle, après l'aventure, s'ouvre sur ce nouvel écran : c'est le même dessin, donc elle se pose dessus sans saut. Le reste de la cinématique n'a pas bougé.

## Le lest, la crotte d'appoint

Les règles sont dans `src/regles/lest.ts`, les chiffres dans `src/reglages.ts` (`lest`), le dessin dans `src/dessins/lest.ts`. Les tests sont dans `tests/59-lest.test.ts`.

**Le geste**

- « Taille minimum 20 » se lit sur la taille affichée : à 20 tout rond, ça sort encore, et il reste 5.
- Reprendre son lest coûte 5 points au total : 15 pour le poser, 10 rendus. La taille ne dépasse jamais 100.
- Si les 10 points le font changer de gabarit là où il ne tiendrait pas, il en reprend juste assez pour rester dans le sien. Il ne change jamais de place tout seul.
- Un appui lâche une seule crotte, même si la touche reste enfoncée.
- Contre un mur ou au bord d'un trou, elle se décale de 10 px au plus, pour tenir sur quelque chose.
- Sous un plafond trop bas pour grimper, Kaka reste debout dedans. La même touche la lui rend.

**Ce qu'elle fait**

- Elle se traverse de côté et par en dessous, comme le caca sec du festival. C'est la même règle de marche (`marches`, dans `kaka.ts`).
- Sur une flaque, elle ne protège que ce qu'elle couvre : 16 px. Un pied qui dépasse se mouille.
- Les 4 secondes de fonte partent dès qu'elle touche une flaque, ou à la première goutte reçue. Le minuteur ne remonte jamais.
- Un radeau lâché au fond, ou en pleine nage, remonte Kaka avec lui. C'est le seul cas où il gagne de la hauteur sans toucher le sol.
- Un rat entraîne toute sa file : les rats d'un même sol gardent leur distance, comme avant. Ils ne quittent ni leur sol, ni leur bande. Les 3 secondes comptent à partir du moment où le premier arrive.
- Un rat occupé ne blesse plus, et s'écrase toujours.
- Une mouche met 0,6 seconde à venir, mange 3 secondes, et repart danser.
- « Il adore. » vaut pour un rat ou un aspirobot. Pas pour une mouche : c'est elle, pas il.
- Raoul, ODILE, DJ ZONZON et Colombin l'écrasent. Un test compare leur trajet avec et sans lest : il est identique. La vague du festival l'emporte, un gros caca qui tombe dessus aussi.
- Les gouttes que Raoul fait tomber du plafond ne sont pas arrêtées : c'est une attaque de boss.

**L'écran**

- Le bouton est un peu plus bas que celui du saut, pour que « Bouton du bas » soit vrai. Il y a 12 px entre les deux, et la limite des zones à toucher passe au milieu.
- La ligne des commandes, dans la pause, gagne une phrase : « Flèche bas ou S : lâcher du lest. »
- Quand il ne peut pas, Kaka ferme les yeux et fait non pendant 0,4 seconde.

**Le décor**

- Un mur qui touche le haut de la carte continue au-dessus. Sans ça, trois crottes empilées permettaient de marcher sur le toit du niveau.

## Les passages et les affaires de Kévin

Les lieux sont dans les cartes (`src/niveau/*.txt`), leur liste dans `tests/secrets.ts`. Les tests sont dans `tests/60-passages.test.ts`, `61-endroits-a-lest.test.ts` et `62-affaires.test.ts`.

**Les passages**

- Le compte du document est tenu : 4 passages de petit et 3 murs à casser aux égouts et à la station, 1 et 1 au festival. Cinq existaient déjà : aux égouts la butte aux grilles, la butte au bouchon, le placard et la remise ; à la station la longue paillasse. Le placard et la remise finissaient en cul-de-sac : ils ont gagné une seconde porte.
- Trois passages sont à sens unique, parce qu'on y monte ou qu'on y tombe : la gaine de la colonne, le mur creux du festival, et la pelouse du festival. Par l'autre bout, on entre et on ressort par où on est venu. Personne n'y reste coincé, quelle que soit sa taille : un test le vérifie case par case, avec et sans crotte posée devant.
- La longue paillasse finissait par une grille : un gros qui cassait le bouchon devait faire demi-tour. C'est maintenant un bouchon aux deux bouts.
- La gaine est dans la paroi de droite. À gauche, les messages d'aide s'affichaient dessus.
- Sous la cheminée de la serre, la route passe par un creux de deux cases, à sec. C'est ce qui met la chaussette hors de portée sans lest.
- Dans un tunnel d'une seule case, le décor du fond est assombri de moitié : l'objet et Kaka se détachent mieux.
- Au festival, 35 des 40 images de contrôle sont identiques au pixel près. Les cinq autres montrent le mur creux, le tunnel de la pelouse et la clé : elles ont été refaites après coup d'œil.
- 52 grains par niveau, comme avant : une partie a déménagé dans les secrets. Une ancienne sauvegarde se relit telle quelle. Un grain qui n'est plus à sa place est simplement oublié.
- Le robot de la station ne casse pas les murs et suit la grande route. Ses parties témoins ont été enregistrées à nouveau, parce que la carte a changé. Celles du festival se rejouent à l'identique, sans retouche.

**Les affaires**

- Un bouchon et un passage laissent voir l'objet derrière eux. Les neuf portent le même contour d'autocollant, sombre puis blanc, et brillent toutes les 4 secondes.
- La mémoire les retient par leur nom, dans une case à part (`kaka-affaires`), écrite à l'instant où Kaka les touche. Un nom inconnu y reste : il viendra d'un niveau futur.
- Deux onglets ouverts ne s'effacent rien : chacun relit la case avant d'écrire.
- Une affaire trouvée depuis un bouton de la page d'essai compte aussi. Le panneau a un bouton « Tout oublier » pour recommencer.
- Elles ne donnent ni points, ni grains.
- Dans la pause, le compteur est à côté des grains. Dans une cinématique, il n'y est pas, comme le score.
