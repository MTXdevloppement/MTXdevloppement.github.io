// Générateur du site statique, sans dépendance : node scripts/build.mjs
// 1. vide dist/ ; 2. copie les ressources (CSS, JS, images, polices, bibliothèques) ;
// 3. calcule l'empreinte des CSS/JS (?v=) pour forcer la mise à jour des caches ;
// 4. génère chaque page HTML, le plan du site (sitemap.xml) et robots.txt.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const NM = join(ROOT, 'node_modules');

const hash = (file) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8);
const write = (rel, content) => {
  const out = join(DIST, rel);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, content);
};

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// Ressources
cpSync(join(SRC, 'css'), join(DIST, 'assets/css'), { recursive: true });
cpSync(join(SRC, 'js'), join(DIST, 'assets/js'), { recursive: true });
cpSync(join(SRC, 'img'), join(DIST, 'assets/img'), { recursive: true, filter: (f) => !f.endsWith('.json') });
cpSync(join(SRC, 'static'), DIST, { recursive: true, filter: (f) => !f.endsWith('og.jpg') });
if (existsSync(join(SRC, 'static/og.jpg'))) cpSync(join(SRC, 'static/og.jpg'), join(DIST, 'assets/og.jpg'));

// Bibliothèques et polices, copiées depuis node_modules (aucun CDN : rien n'est chargé chez un tiers)
const vendor = [
  ['gsap/dist/gsap.min.js', 'gsap.min.js'],
  ['gsap/dist/ScrollTrigger.min.js', 'ScrollTrigger.min.js'],
  ['gsap/dist/SplitText.min.js', 'SplitText.min.js'],
  ['lenis/dist/lenis.min.js', 'lenis.min.js'],
];
const fonts = [
  '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
  '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2',
];
if (!existsSync(NM)) {
  console.error('node_modules absent : lancez d’abord « npm install ».');
  process.exit(1);
}
mkdirSync(join(DIST, 'assets/vendor'), { recursive: true });
mkdirSync(join(DIST, 'assets/fonts'), { recursive: true });
for (const [from, to] of vendor) cpSync(join(NM, from), join(DIST, 'assets/vendor', to));
for (const f of fonts) cpSync(join(NM, f), join(DIST, 'assets/fonts', f.split('/').pop()));

// Empreintes (avant d'importer le gabarit, qui les lit)
const layout = await import('../src/layout.mjs');
layout.ASSET_VERSION.css = hash(join(DIST, 'assets/css/main.css'));
layout.ASSET_VERSION.js = hash(join(DIST, 'assets/js/main.js'));

const { site, services } = await import('../src/site.mjs');
const home = (await import('../src/pages/home.mjs')).default;
const servicePage = (await import('../src/pages/service.mjs')).default;
const o = await import('../src/pages/others.mjs');

const pages = [
  ['/', home(), 1.0],
  ['/services/', o.servicesHub(), 0.9],
  ...services.map((s) => [`/services/${s.slug}/`, servicePage(s), 0.9]),
  ['/zones-intervention/', o.zonesPage(), 0.8],
  ['/contact/', o.contactPage(), 0.8],
  ['/mentions-legales/', o.mentionsPage(), 0.2],
  ['/cgv/', o.cgvPage(), 0.2],
  ['/confidentialite/', o.privacyPage(), 0.2],
];
for (const [path, html] of pages) write(join(path, 'index.html'), html);
write('404.html', o.notFoundPage());

const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([p, , prio]) => `  <url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod><priority>${prio.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

const count = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(dir, e.name)) : 1), 0);
console.log(`✓ ${pages.length + 1} pages générées, ${count(DIST)} fichiers dans dist/ (css ${layout.ASSET_VERSION.css}, js ${layout.ASSET_VERSION.js})`);
