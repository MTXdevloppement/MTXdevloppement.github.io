// Génère l'image de partage (Open Graph 1200×630) et l'icône Apple (180×180) avec les vraies polices du site.
// Prérequis : site construit (npm run build) et serveur lancé (npm run serve), Playwright disponible.
// Usage : node scripts/og.mjs [http://127.0.0.1:4173]
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(join(process.env.NODE_PATH || '', 'playwright')); }
const BASE = process.argv[2] || 'http://127.0.0.1:4173';
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'static');
const css = `<link rel="stylesheet" href="${BASE}/assets/css/main.css"><style>body{margin:0;background:#15362B}.grain{display:none}</style>`;
const og = `<!doctype html><html><head><meta charset="utf-8">${css}<style>
.og{position:relative;width:1200px;height:630px;display:grid;grid-template-columns:640px 560px;background:#F3EFE7;overflow:hidden}
.og__l{padding:64px 56px;display:flex;flex-direction:column;justify-content:space-between}
.og h1{font:380 100px/.9 'Funnel Display',sans-serif;letter-spacing:-.05em;color:#1A1D1B;margin:0}
.og h1 em{font-style:normal;font-weight:460;color:#15362B;background:linear-gradient(#BC955A,#BC955A) no-repeat 0 1.05em/100% 4px}.og h1 .i{padding-left:.9em;display:block}
.og p{font:500 15px/1.3 'Funnel Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#474D48;margin:0}
.og__r{position:relative}.og__r img{width:100%;height:100%;object-fit:cover}
.og__r::before{content:'';position:absolute;top:0;bottom:0;left:34%;width:2px;background:#fff;box-shadow:0 0 22px 6px rgba(255,255,255,.6);z-index:2}
.og__logo{display:flex;align-items:center;gap:14px;color:#1A1D1B}
</style></head><body><div class="og"><div class="og__l"><div class="og__logo">
<svg class="logo__mark" viewBox="0 0 48 48" style="width:54px;height:54px"><circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" stroke-width="1.1"/><text x="24" y="33.5" text-anchor="middle" style="font:400 31px 'Funnel Display';letter-spacing:-.03em" fill="currentColor">R</text><path d="M9 38.5 39 9.5" stroke="#BC955A" stroke-width="1.3" stroke-linecap="round"/></svg>
<span class="logo__word" style="font-size:30px">Rivelia<small style="font-size:11px">Propreté</small></span></div>
<h1>Le soin,<span class="i">jusqu’au</span><em>reflet.</em></h1>
<p>Nettoyage & entretien · Côte d’Azur</p></div>
<div class="og__r"><img src="${BASE}/assets/img/geste-1024.webp"></div></div></body></html>`;
const icon = `<!doctype html><html><head><meta charset="utf-8">${css}</head><body style="margin:0;width:180px;height:180px;display:grid;place-items:center;background:#15362B">
<svg viewBox="0 0 48 48" style="width:132px;height:132px"><circle cx="24" cy="24" r="22.5" fill="none" stroke="#F3EFE7" stroke-width="1"/><text x="24" y="33.5" text-anchor="middle" style="font:400 31px 'Funnel Display';letter-spacing:-.03em" fill="#F3EFE7">R</text><path d="M9 38.5 39 9.5" stroke="#BC955A" stroke-width="1.4" stroke-linecap="round"/></svg></body></html>`;
const b = await playwright.chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`${BASE}/robots.txt`); // même origine que les polices (sinon elles sont bloquées)
await p.setContent(og, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: join(OUT, 'og.jpg'), type: 'jpeg', quality: 86 });
await p.setViewportSize({ width: 180, height: 180 });
await p.setContent(icon, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: join(OUT, 'apple-touch-icon.png') });
await b.close();
console.log('✓ og.jpg et apple-touch-icon.png générés dans src/static/');
