# Kaka's Adventures

Jeu de plateforme 2D dans le navigateur. Étape 1 sur 3 : la physique du saut, dans un décor d'essai gris.

## Lancer le jeu sur ton ordinateur

1. Installe Node.js, version 22 ou plus récente, depuis https://nodejs.org.
2. Ouvre un terminal dans le dossier du projet.
3. La première fois, tape `npm install`.
4. Tape `npm run dev`.
5. Ouvre http://localhost:5173/?reglages=1 pour avoir le panneau de réglages, ou http://localhost:5173/ pour le jeu seul.

## Vérifier

- `npm run build` fabrique le jeu dans le dossier `dist`.
- `npm test` lance les tests automatiques.

## Se repérer

- `src/reglages.ts` : toutes les valeurs réglables.
- `src/niveau/` : les décors, un caractère par tuile.
- `src/regles/` : les règles du jeu, sans aucun lien avec le navigateur.
- `DECISIONS.md` : les choix faits en route.
