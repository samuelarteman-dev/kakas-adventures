# La recette d'un niveau

À la fin d'un niveau, Kaka et Kakette disparaissent ensemble. Ils s'aiment trop pour s'arrêter là : ils renaissent ailleurs, à une autre époque. Chaque niveau est une nouvelle vie. Nouvelle fesse, nouveau décor, même tragédie.

## Les cinq ingrédients

1. **Une ouverture animée** : ils naissent, ils s'aiment, on les sépare. 18 secondes au maximum. Avant elle, à partir du niveau 2, la réincarnation : 8 secondes au maximum.
2. **Un parcours avec une seule grande règle nouvelle.** Tout le reste se joue comme avant.
3. **Au moins un boss**, à toucher trois fois. Le festival en a deux.
4. **Des retrouvailles**, avec une variante si Kaka arrive minuscule.
5. **Une fin ratée**, propre au lieu.

## Ce qui ne change jamais

- 4 minutes, 3 vies, une taille de 100 au départ.
- 52 grains, 2 trognons, 2 graines de vie.
- Trois affaires de Kévin : la première dans un passage de petit, la deuxième derrière un mur à casser, la troisième là où seul le lest mène.
- Le niveau se finit sans jamais lâcher de lest, dans les trois tailles. Le lest ouvre des secrets, jamais la route.
- Un passage rejoint la route plus loin. Ni cul-de-sac, ni piège sans sortie.
- Aucune impasse, quelle que soit la taille de Kaka.
- Chaque danger se montre une première fois sans risque.
- Le robot termine en Gros, en Moyen et en Petit. Parti en Gros, il met environ deux minutes, un peu plus au festival.
- Aucune différence entre Kaka et Kakette, hormis le nœud rouge.

## Ce qui peut changer d'un niveau à l'autre

| | Les égouts | La station | Le festival |
|---|---|---|---|
| Boss | 1 | 1 | 2 |
| Points de passage | 5 | 5 | 3 |

Un point de passage attend toujours Kaka devant chaque boss.

## La fiche

Un niveau tient dans une fiche, au format décrit par `src/niveau/fiche.ts`. Le reste du code lit la fiche et ne connaît aucun numéro de zone : le test `tests/28-sans-numero.test.ts` relit tous les fichiers pour le vérifier.

| La fiche contient | Où ça s'écrit |
|---|---|
| Nom, boss, messages | `src/textes.ts`, puis la fiche |
| Clé | `cle` dans la fiche : un mot sans accent, unique, qui ne change plus jamais. Les sauvegardes reconnaissent le niveau à ce mot |
| Zones, avec leur rôle et leur décor | un fichier texte par zone dans `src/niveau/`, assemblés par `assembler` |
| Physique et valeurs réglables | `src/reglages.ts` |
| Habits des ennemis | `habits` dans la fiche, dessins dans `src/dessins/` |
| Affiche du niveau | `affiche` dans la fiche, dessin dans `src/scenes/titre.ts` |
| Réincarnation, ouverture et fins | `src/scenes/`, minutage dans `src/scenes/deroule.ts` |
| Musiques | partitions dans `src/son/concerts-*.ts`, une par quartier dans `musiques.quartiers` |
| Bruits propres au lieu | `src/son/bruitages.ts`, puis `bruits` dans la fiche. Ceux des murs : `src/son/bruitages-murs.ts` |
| Affaires de Kévin | `affaires` dans la fiche : trois noms, dans l'ordre des objets `1`, `2` et `3` de la carte. Leur texte dans `TEXTES.affaires`, leur dessin dans `src/dessins/affaires.ts`. La mémoire retient ces noms : on ne les change plus jamais |
| Case du record | `caseRecord`, jamais renommée ensuite |

Les rôles de zone : `course` (on court et on saute), `chute` (on tombe), `conduit` (sans gravité, on avance par poussées), `montee` (on grimpe, et un liquide monte derrière), `antre` (le combat, un seul écran), `arrivee` (les retrouvailles). La caméra et les règles ne regardent que le rôle. Il y a un antre par boss, dans l'ordre de la liste `boss` donnée à `assembler`. Le dernier antre est l'avant-dernière zone, l'arrivée la dernière.

## Ce qu'une zone peut déjà contenir

Un niveau futur peut reprendre ces éléments sans écrire une ligne de règle : l'eau et ses feuilles, les rats, les gouttes, les lingettes, et depuis la station les bulles d'eau, les souffles (vers le haut, la droite, la gauche) et les jets de côté. Leurs habits changent, leurs règles non.

Depuis le festival : les paires de fesses et leurs six tempéraments, leurs quatre projectiles, la chasse d'eau et sa vague, la ruée, les mouches et leur nuage, la montée et son liquide. La carte dit seulement où elles viennent : `fesses` (une seule), `cohue` (deux) et `calme` (personne) valent jusqu'au repère suivant. Avec eux viennent deux outils : un hasard à graine (`hasard: true` dans `assembler`), qui rend une partie rejouable au pixel près, et un battement commun, calé sur l'horloge du jeu et jamais sur le son.

## Habiller un niveau : la méthode

Les règles d'abord, le décor ensuite. Un niveau se joue déjà en blocs gris avant qu'on peigne quoi que ce soit. Puis, dans cet ordre :

1. **Une paroi d'un seul tenant.** Le mur derrière Kaka est peint sur toute la longueur de la zone, à sa vitesse. Aucun motif d'un écran répété en boucle. Le mur du niveau 3 a prouvé la recette, `src/dessins/paroi.ts` en fait un outil : on pose les détails un par un (`poser`, `pres`, `habiter`), l'outil refuse ce qui se cache, ce qui se chevauche et ce qui se répète. `remplir` bouche les trous.
2. **Des quartiers.** Une zone longue se coupe en deux ou trois quartiers de 70 à 90 tuiles, dans `src/niveau/quartiers.ts`. Chacun a sa matière, sa couleur, ses gens, ses blocs et son liseré. Un gros pilier cache la couture. Un quartier est du décor : les règles n'en savent rien. La page d'essai lui fait son bouton toute seule.
3. **Des textes.** Ils sont écrits d'avance dans `src/textes-murs.ts`, par quartier. Chaque texte a son support : enseigne, pochoir, écran, note collante. Le boss s'annonce de loin, puis de plus en plus souvent.
4. **De la vie.** Au moins deux habitants par écran (`src/affichage/habitants.ts`). Ils respirent, ils regardent Kaka, ils réagissent quand il se cogne ou quand il réussit. Des gens inventés, tous adultes. Leurs bruits sont dans `src/son/bruitages-murs.ts`, et `src/affichage/oreilles.ts` décide quand on les entend.
5. **Des objets perdus.** Le sol n'est jamais une boîte vide : dix objets différents au moins dorment dans la matière. Les blocs où l'on marche sont eux-mêmes des objets du quartier (`src/dessins/objets-perdus.ts`).
6. **Un grand moment.** À 8 secondes de jeu, puis toutes les 16 secondes, quelque chose traverse l'écran et tout le monde réagit : la chasse d'en haut, le lever de soleil, le drop. C'est une image. Le chrono, les dangers et le hasard n'y touchent jamais.
7. **Un morceau par quartier.** L'orchestre (`src/son/orchestre.ts`) joue des partitions écrites dans `src/son/`. Dans un même niveau, jamais deux fois le même tempo, jamais deux fois les mêmes instruments. La musique s'efface pour laisser entrer la suivante.
8. **Les écrans autour.** Une affiche où l'on vit, une ouverture en sept ou huit plans, des fins avec leur liseré, des reflets, un premier plan et des témoins (`src/scenes/temoins.ts`). La pause et le score portent la robe du niveau (`src/dessins/frises.ts`).

### Ce que les tests exigent

| | Le compte |
|---|---|
| Détails par écran | 6 au moins, dont 2 à lire. 4 dans un endroit étroit |
| Même détail | jamais dans deux écrans qui se suivent |
| Habitants par écran | 2 au moins |
| Liseré de Kaka contre le mur | 3 pour 1 au moins |
| Couleurs interdites aux murs | le bleu de l'eau qui dissout, l'or des grains, le vert de la javel |
| Objets différents dans le sol | 10 au moins |
| Clignotements sur une grande surface | 3 par seconde au plus |

Et le seul test qui ne se programme pas : mets une image de ton quartier à côté d'une image du festival. Si l'une des deux a l'air plus pauvre, tu n'as pas fini.

## Ajouter un niveau, pas à pas

1. **Écris les zones** dans `src/niveau/`, un caractère par tuile. Le sens de chaque caractère est en haut de `src/regles/monde.ts`.
2. **Assemble-les** avec `assembler` : pour chacune, un numéro, un nom, un rôle, un décor et une place. Ajoute le boss et les fins ratées.
3. **Donne un nom à chaque décor** dans `NomDecor`. TypeScript réclame alors ses couleurs (`THEMES`) et ses fonds (`peindreFonds`) : il ne laisse rien oublier.
4. **Pose la grande règle nouvelle** dans `src/regles/`, avec ses valeurs dans `src/reglages.ts`. Elle doit rester inactive dans les autres niveaux.
5. **Écris la fiche**, puis ajoute-la à la fin de `NIVEAUX` dans `src/niveau/niveaux.ts`. « Vie suivante » et le record suivent tout seuls. Il reste à dessiner sa porte dans `src/dessins/portes.ts` et `src/scenes/portes.ts`, et sa robe dans `src/dessins/frises.ts`. Pour la page d'essai, ajoute ses curseurs dans `src/panneau/valeurs.ts` et une ligne dans `propres`, à la fin de `src/main.ts`. Cette ligne accepte aussi des boutons (`essais`), pour déclencher tout de suite ce qu'on veut essayer. Les boutons qui mènent devant chaque secret viennent de `src/panneau/secrets.ts`, et la liste que les tests parcourent est dans `tests/secrets.ts`.
6. **Prouve que rien d'autre n'a bougé** : `npm test` rejoue les parties témoins de tous les niveaux finis. Ajoute celles du dernier **avant** de toucher au code. `node outils/images-festival.cjs comparer` revérifie aussi 40 images du festival, au pixel près.
7. **Prouve que le niveau se termine** : un robot en Gros, en Moyen, en Petit, comme dans `tests/robot.ts`.

L'ordre de la liste est l'ordre de l'aventure. Tous les niveaux sont ouverts à tout le monde, derrière leur porte.
