// Vérifications du site construit (dist/), sans dépendance : node scripts/check.mjs
// - liens internes et ancres existants ; ressources (images, CSS, JS, polices) présentes
// - un seul <h1> par page, hiérarchie des titres sans saut descendant (h2 → h4)
// - <title> et meta description présents, uniques, de longueur raisonnable ; canonical cohérent
// - images avec attribut alt et dimensions ; JSON-LD valide ; sitemap = pages indexables
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SITE = 'https://riveliaproprete.fr';
const errors = [];
const warns = [];
const err = (f, m) => errors.push(`✗ ${f} : ${m}`);
const warn = (f, m) => warns.push(`! ${f} : ${m}`);

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
const urlOf = (f) => '/' + relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');
const resolve = (path) => {
  const clean = decodeURIComponent(path.split('#')[0].split('?')[0]);
  const f = join(DIST, clean);
  if (existsSync(f) && statSync(f).isFile()) return f;
  if (existsSync(join(f, 'index.html'))) return join(f, 'index.html');
  return null;
};
const ids = new Map(htmlFiles.map((f) => [f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const titles = new Map();
const descs = new Map();

for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  const name = urlOf(f);
  const is404 = name === '/404.html';
  // Titre et description
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) err(name, 'pas de <title>');
  else {
    if (titles.has(title)) err(name, `titre identique à ${titles.get(title)}`);
    titles.set(title, name);
    if (title.length > 75) warn(name, `titre long (${title.length} car.)`);
  }
  if (!desc) err(name, 'pas de meta description');
  else {
    if (descs.has(desc)) err(name, `description identique à ${descs.get(desc)}`);
    descs.set(desc, name);
    if (desc.length < 70 || desc.length > 170) warn(name, `description de ${desc.length} car.`);
  }
  if (!is404) {
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canon !== SITE + name) err(name, `canonical inattendu : ${canon}`);
  }
  // Titres
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(name, `${h1} balises h1`);
  let prev = 1;
  for (const m of html.matchAll(/<h([1-6])[\s>]/g)) {
    const lvl = Number(m[1]);
    if (lvl > prev + 1) warn(name, `saut de niveau de titre h${prev} → h${lvl}`);
    prev = lvl;
  }
  // Images
  for (const m of html.matchAll(/<img\s[^>]*>/g)) {
    if (!/\salt="/.test(m[0])) err(name, `image sans alt : ${m[0].slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) warn(name, `image sans dimensions : ${m[0].slice(0, 80)}`);
  }
  // Liens et ressources
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(u)) continue;
    if (u.startsWith('#')) {
      if (u.length > 1 && !ids.get(f).has(u.slice(1))) err(name, `ancre introuvable ${u}`);
      continue;
    }
    const target = resolve(u);
    if (!target) { err(name, `lien cassé ${u}`); continue; }
    const hash = u.split('#')[1];
    if (hash && target.endsWith('.html') && !ids.get(target)?.has(hash)) err(name, `ancre introuvable ${u}`);
  }
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (!resolve(u)) err(name, `image absente ${u}`);
    }
  }
  // Données structurées
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(name, `JSON-LD invalide : ${e.message}`); }
  }
}

// Polices référencées dans la CSS
const css = readFileSync(join(DIST, 'assets/css/main.css'), 'utf8');
for (const m of css.matchAll(/url\('(\/assets\/[^']+)'\)/g)) if (!resolve(m[1])) err('main.css', `fichier absent ${m[1]}`);

// Plan du site
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
for (const l of locs) if (!resolve(l)) err('sitemap.xml', `URL sans page ${l}`);
for (const f of htmlFiles) { const u = urlOf(f); if (u !== '/404.html' && !locs.includes(u)) warn('sitemap.xml', `page absente du plan : ${u}`); }

console.log(`${htmlFiles.length} pages vérifiées, ${locs.length} URL dans le plan du site.`);
warns.forEach((w) => console.log(w));
errors.forEach((e) => console.log(e));
console.log(errors.length ? `\n${errors.length} erreur(s).` : '\n✓ Aucune erreur.');
process.exit(errors.length ? 1 : 0);
