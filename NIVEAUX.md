# La recette d'un niveau

À la fin d'un niveau, Kaka et Kakette disparaissent ensemble. Ils s'aiment trop pour s'arrêter là : ils renaissent ailleurs, à une autre époque. Chaque niveau est une nouvelle vie. Nouvelle fesse, nouveau décor, même tragédie.

## Les cinq ingrédients

1. **Une ouverture animée** : ils naissent, ils s'aiment, on les sépare. 12 secondes au maximum.
2. **Un parcours avec une seule grande règle nouvelle.** Tout le reste se joue comme avant.
3. **Un boss**, à toucher trois fois.
4. **Des retrouvailles**, avec une variante si Kaka arrive minuscule.
5. **Une fin ratée**, propre au lieu.

## Ce qui ne change jamais

- 4 minutes, 3 vies, une taille de 100 au départ.
- 52 grains, 2 trognons, 2 graines de vie, 5 points de passage.
- Aucune impasse, quelle que soit la taille de Kaka.
- Chaque danger se montre une première fois sans risque.
- Le robot termine en Gros, en Moyen et en Petit. Parti en Gros, il met environ deux minutes.
- Aucune différence entre Kaka et Kakette, hormis le nœud rouge.

## La fiche

Un niveau tient dans une fiche, au format décrit par `src/niveau/fiche.ts`. Le reste du code lit la fiche et ne connaît aucun numéro de zone : le test `tests/28-sans-numero.test.ts` relit tous les fichiers pour le vérifier.

| La fiche contient | Où ça s'écrit |
|---|---|
| Nom, boss, messages | `src/textes.ts`, puis la fiche |
| Zones, avec leur rôle et leur décor | un fichier texte par zone dans `src/niveau/`, assemblés par `assembler` |
| Physique et valeurs réglables | `src/reglages.ts` |
| Habits des ennemis | `habits` dans la fiche, dessins dans `src/dessins/` |
| Ouverture et fins | `src/scenes/` |
| Musiques | `src/son/morceaux.ts` |
| Case du record | `caseRecord`, jamais renommée ensuite |

Les rôles de zone : `course` (on court et on saute), `chute` (on tombe), `antre` (le combat, un seul écran), `arrivee` (les retrouvailles). La caméra et les règles ne regardent que le rôle. L'antre est toujours l'avant-dernière zone, l'arrivée la dernière.

## Ajouter un niveau, pas à pas

1. **Écris les zones** dans `src/niveau/`, un caractère par tuile. Le sens de chaque caractère est en haut de `src/regles/monde.ts`.
2. **Assemble-les** avec `assembler` : pour chacune, un numéro, un nom, un rôle, un décor et une place. Ajoute le boss et les fins ratées.
3. **Donne un nom à chaque décor** dans `NomDecor`. TypeScript réclame alors ses couleurs (`THEMES`) et ses fonds (`peindreFonds`) : il ne laisse rien oublier.
4. **Pose la grande règle nouvelle** dans `src/regles/`, avec ses valeurs dans `src/reglages.ts`. Elle doit rester inactive dans les autres niveaux.
5. **Écris la fiche**, puis ajoute-la à la fin de `NIVEAUX` dans `src/niveau/niveaux.ts`. Le choix du niveau, « Vie suivante », le record et le panneau de la page d'essai suivent tout seuls.
6. **Prouve que rien d'autre n'a bougé** : `npm test` rejoue les parties témoins du niveau 1 (`tests/26-temoins.test.ts`).
7. **Prouve que le niveau se termine** : un robot en Gros, en Moyen, en Petit, comme dans `tests/robot.ts`.

L'ordre de la liste est l'ordre d'ouverture : gagner un niveau (« Entier » ou « Grain ») ouvre le suivant.
