# Kaka's Adventures

Jeu de plateforme 2D dans le navigateur, sur ordinateur et sur téléphone. Trois niveaux, trois vies, 4 minutes au chrono, plusieurs fins, musique et records.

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
- `npm test` lance les tests automatiques, joueur robot compris (deux à trois minutes).
- `npm run page` fabrique deux pages à ouvrir d'un clic : `page/index.html`, le jeu normal, et `page/essai.html`, le même jeu avec le bouton « Réglages ».

## Se repérer

- `src/reglages.ts` : toutes les valeurs réglables.
- `src/textes.ts` : tous les textes.
- `src/niveau/` : une fiche par niveau et ses zones, un caractère par tuile. Pour en ajouter un : `NIVEAUX.md`.
- `src/regles/` : les règles du jeu, sans aucun lien avec le navigateur.
- `src/dessins/` : les personnages, les décors et l'alphabet, pixel par pixel. `details.ts` habille les zones des égouts. Pour le festival : `fesses.ts`, `foule.ts` et `graffitis.ts`.
- `src/affichage/vie.ts` : ce qui bouge dans les fonds. `vie-station.ts` et `rendu-station.ts` : la même chose pour la station, ODILE comprise. `rendu-festival.ts` : les fesses, les projectiles, la vague et les deux boss du festival.
- `src/scenes/` : l'écran titre, les trois portes, les affiches, les passages, les ouvertures, les fins et la boucle. Leur minutage est dans `deroule.ts`.
- `src/son/` : les musiques, note par note, et les bruitages.
- `DECISIONS.md` : les choix faits en route.
