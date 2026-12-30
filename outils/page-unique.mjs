// Réunit le jeu construit (dossier « dist ») en une seule page, panneau de réglages compris.
// Sert à essayer le jeu d'un simple clic, sans installation. Commande : npm run page
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const DESCRIPTION =
  "Page d'essai d'un jeu de plateforme 2D, décor gris et formes simples. En 3 minutes, un rectangle qui rétrécit " +
  "dans l'eau traverse six zones d'égout, rats, javel et un rat géant, au clavier ou au doigt. Curseurs de réglage compris.";

const lire = (chemin) => readFileSync(new URL(`../dist/${chemin}`, import.meta.url), 'utf8');
let page = lire('index.html');
const remplacer = (motif, remplacement) => {
  if (!motif.test(page)) throw new Error(`Introuvable dans dist/index.html : ${motif}`);
  page = page.replace(motif, remplacement);
};

const script = page.match(/<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/);
const feuille = page.match(/<link[^>]*rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/);
const code = lire(script[1]).replaceAll('</script', '<\\/script');
const css = lire(feuille[1]);

remplacer(/<script[^>]*src=[^>]*><\/script>/, '');
remplacer(/<link[^>]*rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
remplacer(/<\/body>/, () => `<script type="module">${code}</script>\n  </body>`);
remplacer(/<html lang="fr">/, '<html lang="fr" data-reglages="1">');
remplacer(/<\/title>/, () => `</title>\n    <meta name="claude:search" content="${DESCRIPTION}" />`);

mkdirSync(new URL('../page/', import.meta.url), { recursive: true });
writeFileSync(new URL('../page/index.html', import.meta.url), page);
console.log('Page prête : page/index.html');
