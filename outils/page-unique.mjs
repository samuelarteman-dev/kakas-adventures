// Range chaque version construite dans une seule page, à ouvrir d'un simple clic, sans installation :
//   page/index.html : le jeu normal, sans panneau (dossier « dist »)
//   page/essai.html : le même jeu avec le bouton « Réglages » (dossier « dist-essai »)
// Commande : npm run page
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const DESCRIPTION =
  "Jeu de plateforme 2D en pixel art, au clavier ou au doigt. Kaka fond dans l'eau et a 4 minutes " +
  "pour retrouver Kakette : les égouts et leur rat géant, une station spatiale presque sans gravité, puis la fosse d'un festival.";

function reunir(dossier, sortie, attendu) {
  const lire = (chemin) => readFileSync(new URL(`../${dossier}/${chemin}`, import.meta.url), 'utf8');
  let page = lire('index.html');
  const remplacer = (motif, remplacement) => {
    if (!motif.test(page)) throw new Error(`Introuvable dans ${dossier}/index.html : ${motif}`);
    page = page.replace(motif, remplacement);
  };
  const script = page.match(/<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/);
  const feuille = page.match(/<link[^>]*rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/);
  const code = lire(script[1]).replaceAll('</script', '<\\/script');
  const css = lire(feuille[1]);

  remplacer(/<script[^>]*src=[^>]*><\/script>/, '');
  remplacer(/<link[^>]*rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
  remplacer(/<\/body>/, () => `<script type="module">${code}</script>\n  </body>`);
  remplacer(/<\/title>/, () => `</title>\n    <meta name="claude:search" content="${DESCRIPTION}" />`);
  // Le jeu normal ne doit pas contenir le panneau, la page d'essai doit l'avoir.
  if (page.includes('Réglages') !== attendu) throw new Error(`${sortie} : bouton « Réglages » ${attendu ? 'absent' : 'présent'}`);

  mkdirSync(new URL('../page/', import.meta.url), { recursive: true });
  writeFileSync(new URL(`../${sortie}`, import.meta.url), page);
  console.log(`Page prête : ${sortie}`);
}

reunir('dist', 'page/index.html', false);
reunir('dist-essai', 'page/essai.html', true);
