# Kaka's Adventures : prompt pour Claude Code

## 0. À lire avant tout

Tu construis un jeu de plateforme 2D jouable dans le navigateur, sur ordinateur et sur téléphone. Un seul niveau, environ 2 minutes.

Je ne suis pas développeur. Règles de travail :

1. Le jeu se construit en **3 étapes** (section 12). Tu fais **seulement l'étape en cours**, puis tu t'arrêtes et tu attends mon feu vert. Commence par l'étape 1.
2. Tu lis quand même tout le document dès maintenant : les choix techniques de l'étape 1 doivent tenir jusqu'à l'étape 3.
3. Tu ne me poses pas de question de détail. Tu tranches, et tu notes ton choix dans `DECISIONS.md`, une ligne par choix.
4. Si deux règles de ce document se contredisent, tu t'arrêtes et tu me le dis.
5. À la fin de chaque étape, tu m'expliques en français simple et en étapes numérotées comment lancer le jeu, quoi tester, et comment te rapporter ce qui ne va pas.
6. Tu ne dis jamais « c'est fini » sans les preuves de la section 14.

## 1. L'histoire

Kaka et Kakette s'aiment. Ils tombent d'une fesse, main dans la main, dans une cuvette de toilettes. La chasse d'eau les sépare : elle est aspirée vers les égouts, puis la rivière. Kaka plonge pour la retrouver.

Le comique vient du sérieux. L'histoire d'amour est jouée au premier degré, comme une grande tragédie romantique. Personne dans le jeu ne sait qu'il est ridicule.

## 2. Kaka et Kakette

**Règle absolue : Kaka et Kakette ont exactement le même dessin. La seule différence physique est le nœud rouge sur la tête de Kakette.** Même taille, mêmes yeux, même bouche, mêmes couleurs. Pas de cils, pas de rouge à lèvres, pas de couleur plus claire.

Dans le code : une seule fonction de dessin, avec une option `noeud: true` pour Kakette. Kakette apparaît toujours en taille Gros.

Voici les dessins, un caractère par pixel. Tu les recopies tels quels.

Palette :

| Lettre | Couleur | Rôle |
|---|---|---|
| `.` | transparent | fond |
| `K` | `#3B1F0E` | contour |
| `B` | `#8A4B20` | corps |
| `L` | `#B86C34` | lumière |
| `D` | `#6B3716` | ombre |
| `W` | `#FFFFFF` | yeux |
| `P` | `#141414` | pupilles |
| `R` | `#DE202E` | nœud |
| `r` | `#96101E` | centre du nœud |

Gros (24 × 24) :

```gros
........................
........................
..............KK........
.............KLBK.......
............KLBBK.......
..........KKLBBDK.......
.........KLLBBBDK.......
........KLLBBBBBDK......
........KBBBBBBBDK......
.......KKDDDDDDDDKK.....
......KLLBBBBBBBBBBK....
.....KLLWWWBBBWWWBBBK...
.....KLBWWWBBBWWWBBDK...
.....KBBWPPBBBWPPBBDK...
.....KBBWPPBBBWPPBBDK...
....KKDDDDDDDDDDDDDDKK..
...KLLBBBKBBBBBKBBBBBBK.
..KLLBBBBBKKKKKBBBBBBBDK
..KLBBBBBBBBBBBBBBBBBBDK
..KBBBBBBBBBBBBBBBBBBDDK
...KDDDDDDDDDDDDDDDDDDK.
....KKKKKKKKKKKKKKKKKK..
......KDDK......KDDK....
......KKKK......KKKK....
```

Moyen (18 × 18) :

```moyen
..................
.........KK.......
........KLBK......
.......KLBDK......
......KLBBBDK.....
......KDDDDDK.....
.....KLBBBBBBK....
....KLWWBBWWBDK...
....KBWPBBWPBDK...
....KBWPBBWPBDK...
...KKDDDDDDDDDKK..
..KLBBBKBBKBBBBBK.
..KLBBBBKKBBBBBDK.
..KBBBBBBBBBBBDDK.
...KDDDDDDDDDDDK..
....KKKKKKKKKKK...
.....KDK...KDK....
.....KKK...KKK....
```

Petit (12 × 12) :

```petit
............
......KK....
.....KLBK...
....KLBDK...
....KDDDK...
...KWPBWPK..
...KWPBWPK..
..KKDDDDDKK.
..KLBKKBBDK.
..KDDDDDDDK.
...KKKKKKK..
...KK...KK..
```

Nœud de Kakette, posé sur le dessin Gros, coin supérieur gauche à la colonne 7 et à la ligne 3 (on compte à partir de 0) :

```noeud
RR.....RR
RRR.r.RRR
RRRrrrRRR
RRR.r.RRR
RR.....RR
```

Dans les scènes où ils se tiennent la main ou tendent les bras, tu ajoutes à l'un comme à l'autre deux bras fins de 2 px d'épaisseur, couleur `K`. Pas de bras pendant le jeu.

Animations à créer à partir de ces dessins : marche (deux positions de pieds), saut (corps étiré d'un pixel), atterrissage (corps écrasé d'un pixel), clignement des yeux.

## 3. La mécanique centrale : l'eau dissout Kaka

Kaka a une **taille** de 100 à 0. C'est sa barre de vie. Elle ne remonte jamais, sauf au retour à un point de passage (section 8). Plus il avance vers Kakette, moins il reste de lui.

| | Gros | Moyen | Petit |
|---|---|---|---|
| Taille | 67 à 100 | 34 à 66 | 1 à 33 |
| Zone de collision | 20 × 20 px | 14 × 14 px | 10 × 10 px |
| Vitesse au sol | 100 px/s | 115 px/s | 130 px/s |
| Vitesse de départ du saut | 276 px/s | 325 px/s | 367 px/s |
| Hauteur de saut obtenue | 40 px | 56 px | 72 px |
| Longueur de saut à plat | 56 px | 76 px | 99 px |
| Atout | casse les bouchons de papier | passe dans les tuyaux d'une tuile | passe aussi à travers les grilles |
| Faiblesse | saute bas | aucune | meurt au moindre choc |

Gravité : 900 px/s² à la montée, 1 200 px/s² à la descente, chute limitée à 300 px/s. Ces valeurs ont été simulées ensemble à 60 images par seconde. Si tu en changes une, tu recalcules le tableau.

Ce qui réduit la taille :

- Pieds dans l'eau : 5 points par seconde.
- Corps sous l'eau : 12 points par seconde.
- Choc avec un ennemi ou une goutte de javel : 15 points d'un coup, puis 1,5 seconde d'invincibilité (Kaka clignote).
- Choc avec le rat géant : 25 points.
- En taille Petit, un seul choc le tue.
- À 0, il est dissous.

Le changement de taille doit se voir et s'entendre : petit nuage brun, son de bulle, et Kaka regarde ses pieds une demi-seconde sans que le joueur perde le contrôle.

**Confort du saut, obligatoire :**

- Le joueur peut encore sauter 0,1 seconde après avoir quitté un bord.
- Un appui 0,12 seconde trop tôt est retenu et déclenche le saut à l'atterrissage.
- Relâcher le bouton pendant la montée raccourcit le saut (vitesse de montée × 0,45).
- La vitesse maximale au sol est atteinte en 0,1 seconde, l'arrêt aussi.

## 4. Commandes

| Action | Clavier | Téléphone |
|---|---|---|
| Aller à gauche, à droite | flèches, ou Q et D | deux gros boutons, pouce gauche |
| Sauter | espace, flèche du haut, ou Z | un gros bouton, pouce droit |
| Ouvrir la feuille de papier (zone 2) | maintenir le saut | maintenir le saut |
| Pause | Échap ou P | bouton en haut à droite |

Sur téléphone : boutons de 64 px de côté au minimum, appuis simultanés gérés, aucun zoom ni défilement de page, marges respectées autour de l'encoche. En mode portrait, le jeu se met en pause et affiche le message prévu en section 9.

## 5. Le niveau

Une tuile fait 16 × 16 px. La zone visible fait 384 × 216 px.

**Chrono : 3 minutes, à rebours.** Un parcours réussi dure environ 2 minutes, le reste absorbe les erreurs. L'explication dans l'histoire : lors d'un gros orage, le trop-plein des égouts part directement à la rivière. Quand la pluie s'arrête, la vanne se referme et tout file à la station d'épuration. L'orage sert donc de chrono visible : on entend et on voit la pluie faiblir au fil du temps.

**Scène d'ouverture (12 secondes au maximum, on peut la passer) :**

1. Un arrondi rose en haut de l'écran, cadré de très près, façon dessin animé. Rien de plus.
2. Kaka et Kakette en tombent, main dans la main, au ralenti, sur une musique romantique.
3. Plouf. Un cœur. La chasse d'eau se déclenche.
4. Le courant les sépare. Leurs mains glissent. Kakette est aspirée. Kaka s'accroche au bord de la cuvette.
5. Il regarde le trou. Il lâche prise de lui-même. Le jeu commence.

**Les zones :**

| Zone | Taille | Ce qu'on y apprend ou affronte |
|---|---|---|
| 1. Le siphon | 50 tuiles de long | marcher, sauter, comprendre que l'eau ronge |
| 2. La colonne d'immeuble | 60 tuiles de haut | chute, dérive à gauche et à droite, feuille de papier en parachute |
| 3. Le grand égout | 130 tuiles de long | petits rats à écraser, courants d'eau, lingettes. Point de passage 1 à l'entrée |
| 4. Le vieux réseau | 120 tuiles de long | gouttes de javel, grilles, bouchons de papier. Point de passage 2 à l'entrée |
| 5. L'antre de Raoul | 24 tuiles, un seul écran | le boss (section 7). Point de passage 3 à l'entrée |
| 6. La rivière | 10 tuiles, sans danger | les retrouvailles (section 8) |

**Règles de construction, sans exception :**

- Tout obstacle obligatoire doit être franchissable en taille Gros, qui saute le moins haut : **marche de 2 tuiles au maximum, trou de 2 tuiles au maximum**.
- Aucune impasse. Quelle que soit la taille de Kaka, il existe toujours un chemin vers la sortie.
- Les bouchons de papier (Gros seulement), les tuyaux d'une tuile (Moyen et Petit) et les grilles (Petit seulement) ouvrent des **raccourcis ou des bonus**, jamais le seul passage.
- Sur le chemin principal, l'eau impossible à éviter coûte 20 points de taille au maximum sur tout le niveau.
- Chaque danger est montré une première fois dans un endroit sans risque.
- Écraser un petit rat est obligatoire au moins une fois en zone 3 : c'est l'entraînement pour le boss.
- Dans la zone 2, la chute libre se fait à 200 px/s et la feuille de papier la ralentit à 80 px/s.

**Les grains de maïs.** Kakette les a semés pour guider Kaka. Il y en a 40. La plupart montrent le bon chemin, une dizaine récompense les détours. Kaka les ramasse au passage.

## 6. Ennemis et obstacles

| Élément | Comportement | Effet |
|---|---|---|
| Petit rat | 16 × 12 px, marche à 40 px/s, fait demi-tour au bord | choc. Un saut sur la tête l'élimine et fait rebondir Kaka |
| Lingette | flotte dans l'eau, étiquette « biodégradable » bien visible | s'accroche et divise la vitesse par 2. Part après 3 appuis rapides sur le saut, ou 2 secondes |
| Goutte de javel | tombe toutes les 1,5 seconde, une ombre l'annonce 0,7 seconde avant | choc |
| Courant d'eau | pousse Kaka à 40 px/s dans le sens du flux | ronge selon la section 3 |
| Bouchon de papier | bloc de papier mouillé | se casse au contact de Kaka en taille Gros |
| Grille | barreaux verticaux | seul Kaka en taille Petit passe |

## 7. Le boss : Raoul

Raoul est un **rat d'égout mutant géant** qui barre la sortie vers la rivière. **Il faut lui sauter trois fois sur la tête pour en venir à bout.** Pas deux, pas quatre.

Dessin : 96 × 64 px debout, pelage gris-vert, un œil plus gros que l'autre, une queue épaisse, trois énormes dents de devant. Chaque saut réussi fait tomber une dent : c'est sa barre de vie, il n'en faut pas d'autre à l'écran.

**L'arène, 384 px de large.** Au centre, un vieux tuyau forme trois plateformes. On les traverse par en dessous, on tient dessus.

| Plateforme | Position horizontale | Hauteur |
|---|---|---|
| Marche gauche | 128 à 160 px | 32 px |
| Sommet | 160 à 224 px | 64 px |
| Marche droite | 224 à 256 px | 32 px |

**Déroulement d'une attaque :**

1. **Il prévient.** Il gratte le sol, ses yeux rougissent.
2. **Il charge** d'un mur à l'autre, corps baissé à 48 px de haut. Le sommet est hors d'atteinte : c'est le refuge. Les deux marches basculent à son passage et reviennent en place 1 seconde après.
3. **Il percute le mur**, rebondit, fait demi-tour et s'affale. Sa tête repose alors **côté centre de l'arène**, à 28 px du sol, sur 40 px de large (de 288 à 328 px s'il a percuté le mur droit, symétrique à gauche).
4. **Il est sonné.** Son corps ne blesse plus et se traverse. C'est le moment de sauter sur sa tête.
5. **Touché**, il perd une dent et hurle. Kaka rebondit vers le centre. Raoul est invincible 1,5 seconde, se relève, et recommence dans l'autre sens.
6. **Raté**, il se relève et recommence sans perdre de dent.

| | 1re dent | 2e dent | 3e dent |
|---|---|---|---|
| Avertissement | 0,8 s | 0,7 s | 0,6 s |
| Vitesse de charge | 170 px/s | 200 px/s | 230 px/s |
| Charges avant d'être sonné | 1 | 1 | 2 à la suite |
| Temps sonné | 2,8 s | 2,5 s | 2,2 s |
| Gouttes de javel sur le sommet par charge | 0 | 2 | 3 |

Les gouttes sont annoncées par une ombre 0,7 seconde avant. Il reste toujours au moins 28 px libres d'affilée sur le sommet.

Ces valeurs ont été simulées : depuis le sommet, Kaka atteint la tête en 0,8 à 1,7 seconde selon sa taille et sa position. Depuis le sol, il rejoint le sommet en 0,9 à 1,7 seconde. Le combat est donc gagnable aux trois tailles.

**La victoire.** Au troisième saut, le chrono s'arrête. Raoul vacille, tombe en arrière sur la grille de sortie et la défonce. La lumière du dehors entre.

Si Kaka meurt pendant le combat, il revient au point de passage 3 et les dents déjà perdues le restent.

## 8. Mort, fins et score

**Mort.** Pas de vies à compter. Kaka revient au dernier point de passage avec la taille qu'il avait à son premier passage, 40 au minimum. Le chrono continue de tourner : mourir coûte du temps, et le temps coûte Kakette.

**Trois fins :**

| Fin | Condition | Scène |
|---|---|---|
| Entier | arrivée avec une taille de 34 ou plus | Kakette attend sur un nénuphar, coucher de soleil. Ils se prennent la main, se laissent glisser dans l'eau et se dissolvent ensemble, lentement. Un cœur de bulles remonte |
| Grain | arrivée avec une taille de 33 ou moins | Kaka tend les bras et se dissout à un mètre d'elle. Un grain de maïs flotte jusqu'à Kakette. Elle le serre contre elle |
| Épuration | chrono à zéro | La pluie s'arrête, la vanne claque. Station d'épuration, puis un champ de tournesols. L'un d'eux a les yeux de Kaka |

**Score** = grains × 100 + secondes restantes × 50 + taille à l'arrivée × 20. Le meilleur score reste dans le navigateur (`localStorage`, protégé contre les erreurs).

## 9. Textes du jeu

Tu utilises ces textes mot pour mot. Tu n'en ajoutes pas. S'il en manque un, tu me le signales.

| Endroit | Texte |
|---|---|
| Titre | KAKA'S ADVENTURES |
| Sous-titre | L'amour, ça coule de source. |
| Bouton de départ | Tirer la chasse |
| Meilleur score | Record : {score} |
| Passer la scène | Passer |
| Aide, déplacement | Avance. Elle t'attend. |
| Aide, saut | Saute. |
| Aide, eau | L'eau te ronge. Ne traîne pas. |
| Aide, parachute | Garde le saut appuyé : ouvre la feuille. |
| Aide, petit rat | Vise la tête. |
| Aide, lingette | Secoue-toi ! Saute, saute, saute. |
| Passage en taille Moyen | Tu as fondu. Tu sautes plus haut. |
| Passage en taille Petit | Il ne reste presque rien de toi. Plus un choc. |
| Point de passage | Sauvé des eaux. |
| Mort par l'eau | Dissous. |
| Mort par choc | En miettes. |
| Chrono à 30 secondes | La pluie faiblit ! |
| Arrivée du boss | RAOUL, videur |
| Réplique du boss | « T'es pas sur la liste. » |
| Victoire sur le boss | Raoul a perdu ses dents. Et son poste. |
| Fin « Entier », titre | Enfin réunis |
| Fin « Entier », texte | Ils se sont dissous l'un dans l'autre. Les poissons en parlent encore. |
| Fin « Grain », titre | Un grain, c'est tout |
| Fin « Grain », texte | Kakette l'a gardé contre elle. Le maïs, lui, reste toujours. |
| Fin « Épuration », titre | Station d'épuration |
| Fin « Épuration », texte | La pluie s'est arrêtée. Kaka a fini en engrais. Au moins, il aura servi à quelque chose. |
| Écran de score | Score : {score} |
| Nouveau record | Nouveau record ! |
| Bouton rejouer | Tirer encore la chasse |
| Pause | Pause |
| Bouton reprendre | Reprendre |
| Bouton son | Son : oui / Son : non |
| Téléphone en portrait | Tourne ton téléphone. Kaka a besoin de place. |

## 10. Image et son

- Pixel art de l'époque 16 bits, **dessiné en code**. Aucune image téléchargée.
- Agrandissement net, sans flou. L'image garde ses proportions, bandes noires si besoin.
- Trois plans de décor qui défilent à des vitesses différentes.
- Une couleur dominante par zone, pour que le brun de Kaka reste toujours lisible :

| Zone | Dominante |
|---|---|
| Siphon | blanc porcelaine et bleu pâle |
| Colonne | gris-bleu |
| Grand égout | vert canard |
| Vieux réseau | violet sombre, javel jaune vif |
| Antre de Raoul | rouge sombre |
| Rivière | orange et rose |

- Dégoûtant pour rire, jamais réaliste : pas de texture réaliste, pas de mouches en gros plan.
- Musique et bruitages créés en code (Web Audio). Mélodies originales : une ballade romantique pour l'ouverture et les fins, un thème rythmé pour les égouts, un thème lourd pour Raoul.
- Le son démarre au premier appui sur « Tirer la chasse », contrainte des navigateurs de téléphone.

## 11. Technique

- Vite, TypeScript strict, Canvas 2D. Pas de React, pas de moteur de jeu, aucune dépendance dans le jeu livré.
- Calculs du jeu à pas fixe de 1/60 seconde, séparés de l'affichage. Le jeu tourne à la même vitesse sur un écran à 60 ou à 120 Hz.
- Toutes les valeurs réglables dans un seul fichier, `src/reglages.ts`, avec un commentaire en français par valeur.
- Le niveau dans des fichiers texte lisibles (un caractère par tuile) dans `src/niveau/`, légende en tête de fichier.
- Règles du jeu, affichage, son et commandes dans des fichiers séparés. Les règles doivent tourner sans navigateur, pour les tests.
- Publication sur Netlify : fichier `netlify.toml` prêt, commande `npm run build`, dossier `dist`.
- Aucun serveur, aucun compte, aucune clé, aucune donnée collectée.

## 12. Les 3 étapes

### Étape 1 : le saut, tout nu

Un seul décor d'essai gris, 60 tuiles de long. Kaka est un rectangle aux dimensions exactes de sa zone de collision, d'une couleur différente par taille.

À livrer :

1. Les trois tailles et leur physique (section 3), avec tout le confort du saut.
2. Un décor d'essai avec : marches de 1, 2, 3 et 4 tuiles, trous de 2, 3 et 5 tuiles, un tuyau d'une tuile, une grille, un bouchon de papier, une flaque et un bassin profond.
3. Clavier et boutons tactiles.
4. Un **panneau de réglages**, visible quand l'adresse se termine par `?reglages=1` : un curseur en français simple pour chaque valeur (vitesse, hauteur de saut, gravité, vitesse de dissolution), trois boutons pour forcer la taille, et un bouton « Copier mes réglages » pour que je te les colle dans la conversation.

Pas de dessin, pas de musique, pas d'ennemi. Puis tu t'arrêtes.

### Étape 2 : le niveau complet, encore gris

Les 6 zones, les ennemis, les grains, les points de passage, le chrono, Raoul et ses trois dents, les trois fins en simples écrans de texte. Toujours en formes simples. Puis tu t'arrêtes.

### Étape 3 : l'habillage

Dessins, animations, décors, scène d'ouverture, trois scènes de fin, musique, bruitages, écran titre, record, mise en ligne.

## 13. Interdits

- Aucun dessin, son, musique, nom ou décor tiré d'un autre jeu.
- Aucune vraie marque, y compris sur les produits ménagers et les lingettes.
- Aucune différence entre Kaka et Kakette hormis le nœud rouge.
- Aucun ajout de contenu hors de ce document : pas de deuxième niveau, pas de boutique, pas de classement en ligne.
- Dans les textes : pas de tiret cadratin, guillemets français, tutoiement.
- Ne déclare pas réussi un test que tu n'as pas lancé.

## 14. Preuves à fournir avant de dire « c'est fini »

À chaque étape, tu colles le résultat réel des commandes `npm run build` et `npm test`, sans erreur.

**Étape 1**

1. Test automatique : la hauteur et la longueur de saut des trois tailles correspondent au tableau de la section 3, à 2 px près.
2. Test automatique : Gros passe la marche de 2 tuiles et pas celle de 3. Moyen passe celle de 3 et pas celle de 4. Petit passe celle de 4.
3. Test automatique : le tuyau, la grille et le bouchon laissent passer les bonnes tailles.

**Étape 2**

4. Test automatique : un joueur robot termine le niveau dans le temps avec un départ en Gros, puis en Moyen, puis en Petit.
5. Test automatique : Raoul est vaincu au troisième saut sur la tête, jamais avant. Un saut pendant qu'il est invincible ne compte pas.
6. Test automatique : l'eau obligatoire coûte 20 points de taille au maximum.
7. Test automatique : chaque fin se déclenche dans sa condition, limites 33 et 34 comprises.

**Étape 3**

8. Test automatique : comparés pixel par pixel, Kaka en Gros et Kakette ne diffèrent que dans la zone du nœud.
9. Captures d'écran : écran titre, chaque zone, Raoul debout, Raoul sonné, les trois fins, en format ordinateur et en format téléphone paysage. Tu les regardes toi-même avant de me les montrer et tu corriges ce qui cloche.
10. Si un outil de capture ne marche pas chez toi, tu me le dis et tu me donnes la liste de ce que je dois vérifier à l'œil.

Commence par l'étape 1.
