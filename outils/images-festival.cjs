// 40 images du festival, au pixel près : même graine, mêmes appuis, mêmes instants. Sert à prouver qu'un chantier n'y a pas touché.
// Il faut Playwright, et le jeu lancé avec `npx vite --port 5199`.
//   node outils/images-festival.cjs figer      les enregistre dans tests/references/festival
//   node outils/images-festival.cjs comparer   les refait et compte les pixels différents
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright');

const DOSSIER = join(__dirname, '../tests/references/festival');
const TEMOIN = JSON.parse(readFileSync(join(__dirname, '../tests/temoins/niveau-3-100.json'), 'utf8'));
/** Les scènes : étape, instants en s, fin et taille. */
const SCENES = [
  ['affiche', [1.3, 5.3]],
  ['reincarnation', [1.5, 4, 6.5]],
  ['ouverture', [1.9, 4.8, 6.95, 9.6, 11.4, 13.8, 15.5, 17.6]],
  ['fin', [2, 5.5, 8.5], 'entier', 'gros'],
  ['fin', [2, 6.4, 9], 'grain', 'petit'],
  ['fin', [2, 5, 8.8], 'engrais', 'gros'],
];
/** La partie témoin, en s de jeu : toutes les zones, et les deux combats. */
const JEU = [3, 8.1, 12, 24.2, 33, 41, 47, 53, 60, 68, 76, 90, 104, 112, 118, 124, 128, 132];

(async () => {
  const action = process.argv[2];
  if (action !== 'figer' && action !== 'comparer') throw new Error('figer, ou comparer ?');
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage();
  page.on('pageerror', (e) => console.log('ERREUR', e.message));
  await page.goto(process.argv[3] ?? 'http://localhost:5199/');
  const images = await page.evaluate(async ({ SCENES, JEU, TEMOIN }) => {
    const m = (chemin) => import(`/src/${chemin}.ts`);
    const [{ NIVEAUX }, { Decor }, { reglerFinesse }, { dessinerTitre }, rendu, { Effets }, { AnimationKaka }, { Camera }, { Messages }, { avancerPartie, copierPartie, creerPartie }, places] =
      await Promise.all(['niveau/niveaux', 'affichage/decor', 'affichage/images', 'scenes/titre', 'affichage/rendu', 'affichage/effets', 'affichage/animation', 'affichage/camera', 'affichage/messages', 'regles/partie', 'affichage/place-message'].map(m));
    const fiche = NIVEAUX[2];
    const { reglages } = fiche;
    const PAS = 1 / 60;
    const [L, H, FINESSE] = [384, 216, 2];
    const toile = Object.assign(document.createElement('canvas'), { width: L * FINESSE, height: H * FINESSE });
    const ctx = toile.getContext('2d', { alpha: false, willReadFrequently: true });
    const sorties = [];
    const prendre = (nom, dessin) => {
      reglerFinesse(FINESSE);
      ctx.setTransform(FINESSE, 0, 0, FINESSE, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 1;
      dessin();
      sorties.push([nom, toile.toDataURL('image/png').split(',')[1]]);
    };
    // Un hasard qui se répète : les particules volent toujours pareil.
    let graine = 1;
    Math.random = () => ((graine = (graine * 16807) % 2147483647) - 1) / 2147483646;
    const decor = new Decor(fiche.monde);
    const deux = (t) => t.toFixed(2).padStart(6, '0');
    for (const [etape, instants, type, categorie] of SCENES) for (const t of instants) {
      prendre(`${etape}${type ? `-${type}` : ''}-${deux(t)}`, () => {
        if (etape === 'affiche') dessinerTitre(ctx, t, fiche.affiche);
        else if (etape === 'fin') fiche.fins[type].dessiner(ctx, t, categorie, decor, false);
        else fiche[etape].dessiner(ctx, t, decor);
      });
    }
    const partie = creerPartie(fiche.monde, reglages, TEMOIN.taille, TEMOIN.graine);
    const [effets, animation, camera, messages] = [new Effets(), new AnimationKaka(), new Camera(), new Messages(fiche.messages)];
    effets.habits = fiche.habits;
    let pas = 0;
    for (const morceau of TEMOIN.commandes.split(' ')) {
      const [code, nombre] = morceau.split('x').map(Number);
      for (let i = 0; i < nombre; i++) {
        const avant = copierPartie(partie);
        const evenements = avancerPartie(partie, { gauche: (code & 1) > 0, droite: (code & 2) > 0, saut: (code & 4) > 0 }, reglages);
        evenements.forEach((e) => messages.annoncer(e));
        effets.reagir(evenements, avant, partie, reglages);
        animation.avancer(partie, evenements, PAS);
        messages.avancer(PAS, reglages);
        effets.avancer(partie, PAS);
        const place = camera.avancer(partie, PAS);
        pas++;
        const t = JEU.find((v) => Math.round(v * 60) === pas);
        if (t === undefined) continue;
        prendre(`jeu-${deux(t)}`, () => {
          rendu.dessinerJeu(ctx, { partie, camera: place, reglages, decor, effets, animation, fiche, horloge: pas * PAS });
          rendu.dessinerCompteurs(ctx, partie, reglages, pas * PAS, effets, fiche.chrono);
          if (messages.actuel !== undefined) rendu.dessinerMessage(ctx, messages.actuel, fiche.boss, places.placeDuMessage(partie));
        });
      }
    }
    return sorties;
  }, { SCENES, JEU, TEMOIN });

  if (action === 'figer') {
    mkdirSync(DOSSIER, { recursive: true });
    for (const [nom, base64] of images) writeFileSync(join(DOSSIER, `${nom}.png`), Buffer.from(base64, 'base64'));
    console.log(`${images.length} images enregistrées.`);
  } else {
    let total = 0;
    for (const [nom, base64] of images) {
      const reference = readFileSync(join(DOSSIER, `${nom}.png`)).toString('base64');
      const differents = await page.evaluate(async ([a, b]) => {
        const lire = async (x) => {
          const i = new Image();
          i.src = `data:image/png;base64,${x}`;
          await i.decode();
          const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d');
          c.drawImage(i, 0, 0);
          return new Uint32Array(c.getImageData(0, 0, i.width, i.height).data.buffer);
        };
        const [u, v] = [await lire(a), await lire(b)];
        return u.reduce((n, p, i) => n + (p === v[i] ? 0 : 1), 0);
      }, [base64, reference]);
      total += differents;
      if (differents) console.log(`${nom} : ${differents} pixels différents`);
    }
    console.log(`${images.length} images comparées, ${total} pixel${total > 1 ? 's' : ''} de différence.`);
    process.exitCode = total ? 1 : 0;
  }
  await navigateur.close();
})();
