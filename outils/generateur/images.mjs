// Images de partage (Open Graph, 1200 × 630) et icône pour l’écran d’accueil (apple-touch-icon, 180 × 180).
// Elles sont tirées des pages elles-mêmes : la scène dessinée du haut de chaque page est recopiée à côté du titre,
// avec la feuille de style du site. Si une page ou la marque change, relancer ce script.
// Prérequis : Playwright avec Chromium (npx playwright install chromium) et un serveur local sur le port 8765
// (npm run dev). Usage, depuis la racine du dépôt : node outils/generateur/images.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
// require() suit aussi NODE_PATH : Playwright peut être installé globalement plutôt que dans le dépôt.
const { chromium } = createRequire(import.meta.url)('playwright');

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const URL_LOCALE = 'http://127.0.0.1:8765/';
const IMG = path.join(RACINE, 'assets/img');

// largeur : largeur de la scène avant réduction (plus étroite = composition plus serrée) ; echelle et decal (x, y)
// la placent à droite du titre ; taille : corps du titre en pixels.
const IMAGES = [
  { page: '', fichier: 'og-accueil.png', k: 'Studio indépendant · Menton', titre: ['Un site.', 'Une carte.', 'Une app.'], accent: 1,
    pied: 'Sites internet · Fidélité · Apps iPhone et Mac', largeur: 780, echelle: 0.82, decal: [-44, 78], taille: 80 },
  { page: 'sites-internet/', fichier: 'og-sites-internet.png', k: 'Sites internet', titre: ['Des sites', 'qui font venir', 'vos clients.'], accent: 2,
    pied: 'Création et refonte · sur devis gratuit', largeur: 820, echelle: 0.78, decal: [-28, 110], taille: 70 },
  { page: 'fidelite/', fichier: 'og-fidelite.png', k: 'Systèmes de fidélité', titre: ['La carte de', 'fidélité qui ne', 'se perd plus.'], accent: 2,
    pied: 'Apple Wallet · Google Wallet · tampons ou points', largeur: 1040, echelle: 0.6, decal: [-24, 150], taille: 70 },
  { page: 'applications/', fichier: 'og-applications.png', k: 'Applications Apple', titre: ['Des apps iPhone', 'et Mac, jusqu’à', 'l’App Store.'], accent: 3,
    pied: 'Swift et SwiftUI · iPhone, iPad, Mac, Apple Watch', largeur: 800, echelle: 0.76, decal: [24, 104], taille: 62 },
];

const CSS_OG = `
  html, body { margin: 0 !important; overflow: hidden !important; background: var(--paper) !important; }
  body > *:not(.og) { display: none !important; }
  .og, .og * { animation: none !important; transition: none !important; }
  .og { position: fixed; inset: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--paper); color: var(--ink); z-index: 99; }
  .og-l { position: absolute; left: 64px; top: 56px; bottom: 52px; width: 560px; display: flex; flex-direction: column; z-index: 2; }
  .og-k { margin-top: 44px; font-family: var(--font-mono); font-size: 15px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); display: flex; align-items: center; gap: 12px; }
  .og-k::before { content: ""; width: 28px; height: 1px; background: currentColor; }
  .og-t { margin: 18px 0 0; font-family: var(--font-display); font-weight: 800; line-height: .92; letter-spacing: -.045em; font-variation-settings: "opsz" 96; }
  .og-t span { display: block; }
  .og-t .ac { color: var(--stamp); }
  .og-f { margin-top: auto; font-family: var(--font-mono); font-size: 15px; color: var(--muted); display: flex; flex-direction: column; gap: 6px; }
  .og-f b { color: var(--ink); font-weight: 500; font-size: 17px; }
  .og .logo { font-size: 26px; gap: 14px; }
  .og .logo svg { width: 48px; height: 48px; }
  .og .logo small { font-size: 18px; }
  .og-r { position: absolute; transform-origin: top left; z-index: 1; }
  .og-r .stage { margin: 0 !important; }
  .og-fade { position: absolute; left: 0; top: 0; bottom: 0; width: 640px; background: linear-gradient(90deg, var(--paper) 78%, transparent); z-index: 1; }
`;

const navigateur = await chromium.launch();
const ctx = await navigateur.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' });
const p = await ctx.newPage();

for (const im of IMAGES) {
  await p.goto(URL_LOCALE + im.page, { waitUntil: 'networkidle' });
  await p.evaluate(async ({ im, css }) => {
    await document.fonts.ready;
    const style = document.createElement('style'); style.textContent = css; document.head.append(style);
    const logo = document.querySelector('.hd .logo').cloneNode(true);
    const stage = document.querySelector('.stage').cloneNode(true);
    stage.querySelectorAll('[style]').forEach(e => e.style.removeProperty('--py'));
    const og = document.createElement('div'); og.className = 'og';
    const titre = im.titre.map((l, i) => `<span${i + 1 === im.accent ? ' class="ac"' : ''}>${l}</span>`).join('');
    og.innerHTML = `<div class="og-l"><div class="og-logo"></div><div class="og-k">${im.k}</div><p class="og-t">${titre}</p>
      <div class="og-f"><b>mtx-developpement.fr</b><span>${im.pied}</span></div></div><div class="og-fade"></div><div class="og-r"></div>`;
    og.querySelector('.og-logo').append(logo);
    const r = og.querySelector('.og-r');
    r.style.left = (600 + im.decal[0]) + 'px'; r.style.top = im.decal[1] + 'px'; r.style.width = im.largeur + 'px'; r.style.transform = `scale(${im.echelle})`;
    og.querySelector('.og-t').style.fontSize = im.taille + 'px';
    r.append(stage);
    document.body.append(og);
  }, { im, css: CSS_OG });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(IMG, im.fichier), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log('assets/img/' + im.fichier);
}

// Icône d’écran d’accueil : la marque du site, sans arrondi (iOS applique le sien).
const icone = await navigateur.newPage({ viewport: { width: 180, height: 180 } });
await icone.setContent(`<html><body style="margin:0;background:#0E1116">
  <svg viewBox="0 -0.5 42 42" width="180" height="180" style="display:block"><rect x="-1" y="-1" width="44" height="44" fill="#0E1116"/>
  <path d="M9 28V12l6 9 6-9v16" fill="none" stroke="#F1F2F4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="29" cy="25" r="4" fill="#4A58FF"/></svg></body></html>`);
await icone.screenshot({ path: path.join(IMG, 'apple-touch-icon.png') });
console.log('assets/img/apple-touch-icon.png');

await navigateur.close();
