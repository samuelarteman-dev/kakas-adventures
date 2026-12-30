# Kaka's Adventures

Jeu de plateforme 2D dans le navigateur, sur ordinateur et sur téléphone. Étape 3 sur 3 : le jeu habillé, avec musique, scènes et record.

## Lancer le jeu sur ton ordinateur

1. Installe Node.js, version 22 ou plus récente, depuis https://nodejs.org.
2. Ouvre un terminal dans le dossier du projet.
3. La première fois, tape `npm install`.
4. Tape `npm run dev`.
5. Ouvre http://localhost:5173/ pour le jeu, ou http://localhost:5173/?reglages=1 pour avoir aussi le bouton « Réglages ».

## Mettre le jeu en ligne avec Netlify

1. Crée un compte sur https://app.netlify.com avec ton compte GitHub.
2. Choisis « Add new project », puis « Import an existing project », puis « GitHub ».
3. Autorise Netlify à lire ce dépôt, et choisis-le.
4. Choisis la branche à publier. Ne touche à rien d'autre : `netlify.toml` contient déjà la commande et le dossier.
5. Lance la publication. Netlify te donne une adresse.

Ensuite, chaque changement envoyé sur cette branche met le jeu à jour tout seul.

## Vérifier

- `npm run build` fabrique le jeu dans le dossier `dist`.
- `npm test` lance les tests automatiques, joueur robot compris (une quinzaine de secondes).

## Se repérer

- `src/reglages.ts` : toutes les valeurs réglables.
- `src/textes.ts` : tous les textes.
- `src/niveau/` : les six zones, un caractère par tuile, légende en tête de chaque fichier.
- `src/regles/` : les règles du jeu, sans aucun lien avec le navigateur.
- `src/dessins/` : les personnages, les décors et l'alphabet, pixel par pixel. `details.ts` habille les six zones.
- `src/affichage/vie.ts` : ce qui bouge dans les fonds.
- `src/scenes/` : l'écran titre, l'ouverture et les trois fins.
- `src/son/` : les musiques, note par note, et les bruitages.
- `DECISIONS.md` : les choix faits en route.
