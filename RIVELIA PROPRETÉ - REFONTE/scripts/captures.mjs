// Captures d'écran des sections clés (bureau, tablette, mobile) et vidéo de démonstration du motion design.
// Prérequis : site construit (npm run build), serveur lancé (npm run serve), Playwright disponible,
// ffmpeg facultatif (conversion de la vidéo .webm en .mp4).
// Usage : node scripts/captures.mjs [http://127.0.0.1:4173] [--sans-video]
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, rm, readdir, rename } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(join(process.env.NODE_PATH || '', 'playwright')); }
const { chromium, devices } = playwright;

const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith('http')) || 'http://127.0.0.1:4173';
const WITH_VIDEO = !args.includes('--sans-video');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'captures');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Fait défiler jusqu'à un élément (via Lenis s'il est actif) puis laisse les animations se terminer. */
async function scrollTo(page, selector, { offset = 0, settle = 1700 } = {}) {
  await page.evaluate(({ selector, offset }) => {
    const el = document.querySelector(selector);
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
  }, { selector, offset });
  await wait(settle);
}

/** Parcourt toute la page une fois, pour déclencher le chargement différé et les animations d'entrée. */
async function warm(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((y) => window.scrollTo(0, y), y); await wait(70); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(600);
}

async function shoot(page, name) {
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 84 });
  console.log('  ·', name);
}

async function desktop(browser) {
  console.log('Bureau 1440 × 900');
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await wait(2600);
  await shoot(p, 'bureau-01-accueil-hero');
  await warm(p);
  await scrollTo(p, '#approche', { offset: -40 });
  await scrollTo(p, '#approche', { offset: 260, settle: 1400 });
  await shoot(p, 'bureau-02-manifeste');
  await scrollTo(p, '#services', { offset: -10 });
  await p.mouse.move(700, 520); await wait(900);
  await shoot(p, 'bureau-03-services');
  await scrollTo(p, '.glass', { settle: 400 });
  await wait(4200); // balayage automatique de la buée
  await p.mouse.move(400, 380);
  for (let i = 0; i <= 30; i++) { await p.mouse.move(380 + i * 22, 420 + Math.sin(i / 3) * 90); await wait(16); }
  await wait(500);
  await shoot(p, 'bureau-04-vitre-embuee');
  const m = await p.evaluate(() => { const e = document.querySelector('#methode'); return e.getBoundingClientRect().top + window.scrollY; });
  await p.evaluate((y) => window.scrollTo(0, y + innerHeight * 1.2), m); await wait(1400);
  await shoot(p, 'bureau-05-methode-epinglee');
  await scrollTo(p, '.clarity', { offset: -60 });
  await shoot(p, 'bureau-06-engagements-ecrits');
  await scrollTo(p, '#zones', { offset: -20, settle: 3800 });
  await shoot(p, 'bureau-07-zones-carte');
  await scrollTo(p, '#contact', { offset: -10 });
  await shoot(p, 'bureau-08-contact');
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await wait(2000);
  await shoot(p, 'bureau-09-pied-de-page');
  await p.evaluate(() => window.scrollTo(0, 0)); await wait(800);
  await p.hover('[data-mega-toggle]'); await wait(700);
  await p.hover('.mega__link[data-preview="location"]'); await wait(900);
  await shoot(p, 'bureau-10-mega-menu');

  for (const [url, name] of [
    ['/services/nettoyage-bureaux/', 'bureau-11-service-bureaux'],
    ['/services/menage-location-saisonniere-airbnb/', 'bureau-12-service-locations'],
    ['/services/', 'bureau-13-page-services'],
    ['/zones-intervention/', 'bureau-14-page-zones'],
    ['/contact/', 'bureau-15-page-contact'],
  ]) {
    await p.goto(BASE + url, { waitUntil: 'networkidle' }); await wait(2400);
    await shoot(p, name);
  }
  await p.goto(BASE + '/services/nettoyage-bureaux/', { waitUntil: 'networkidle' });
  await warm(p);
  await scrollTo(p, '.scope', { offset: -40 });
  await shoot(p, 'bureau-16-service-prestations');
  await scrollTo(p, '.cta', { offset: -120 });
  await shoot(p, 'bureau-17-appel-a-l-action');
  await ctx.close();
}

async function tablet(browser) {
  console.log('Tablette (iPad Mini)');
  const ctx = await browser.newContext({ ...devices['iPad Mini'] });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await wait(2600);
  await shoot(p, 'tablette-01-accueil-hero');
  await warm(p);
  await scrollTo(p, '#services', { offset: -10 });
  await shoot(p, 'tablette-02-services');
  await scrollTo(p, '#zones', { offset: -20, settle: 3800 });
  await shoot(p, 'tablette-03-zones');
  await ctx.close();
}

async function mobile(browser) {
  console.log('Mobile (iPhone 13)');
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await wait(2600);
  await shoot(p, 'mobile-01-accueil-hero');
  await warm(p);
  await scrollTo(p, '.hero__media', { offset: -80 });
  await shoot(p, 'mobile-02-accueil-visuel');
  await scrollTo(p, '#services', { offset: -10 });
  await shoot(p, 'mobile-03-services');
  await scrollTo(p, '.glass', { settle: 4600 });
  await shoot(p, 'mobile-04-vitre');
  await scrollTo(p, '#methode', { offset: -10 });
  await shoot(p, 'mobile-05-methode');
  await scrollTo(p, '.zones__map', { offset: -160, settle: 3800 });
  await shoot(p, 'mobile-06-zones-carte');
  await scrollTo(p, '#contact', { offset: -10 });
  await shoot(p, 'mobile-07-contact');
  await p.evaluate(() => window.scrollTo(0, 0)); await wait(600);
  await p.tap('[data-menu-toggle]'); await wait(1400);
  await shoot(p, 'mobile-08-menu');
  await p.goto(BASE + '/services/nettoyage-copropriete/', { waitUntil: 'networkidle' }); await wait(2400);
  await shoot(p, 'mobile-09-service-copropriete');
  await p.goto(BASE + '/contact/', { waitUntil: 'networkidle' }); await wait(2400);
  await shoot(p, 'mobile-10-page-contact');
  await ctx.close();
}

/** Vidéo : un parcours réel au rythme d'un visiteur (défilement à la molette, survols, essuyage de la vitre). */
async function video(browser) {
  console.log('Vidéo de démonstration');
  const dir = join(OUT, '.video-tmp');
  await rm(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir, size: { width: 1440, height: 900 } } });
  const p = await ctx.newPage();
  const wheel = async (total, step = 90, pause = 34) => { for (let d = 0; Math.abs(d) < Math.abs(total); d += step) { await p.mouse.wheel(0, Math.sign(total) * step); await wait(pause); } };
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await wait(3600);
  await p.mouse.move(980, 420); await wait(400);
  await p.hover('[data-mega-toggle]'); await wait(900);
  for (const k of ['copro', 'location', 'vitres']) { await p.hover(`.mega__link[data-preview="${k}"]`); await wait(750); }
  await p.mouse.move(700, 700); await wait(800);
  await wheel(1800); await wait(900);
  await wheel(1400); await wait(500);
  for (let i = 0; i < 5; i++) { await p.mouse.move(400 + i * 140, 360 + (i % 2) * 220, { steps: 12 }); await wait(250); }
  await wheel(1500); await wait(4200);
  for (let i = 0; i <= 40; i++) { await p.mouse.move(300 + i * 22, 300 + Math.sin(i / 4) * 160); await wait(18); }
  await wait(700);
  await wheel(3600, 80, 40); await wait(700);
  await wheel(2200); await wait(2600);
  await wheel(2400); await wait(1200);
  await wheel(3000); await wait(2600);
  await p.click('.ftr a[href="/services/nettoyage-bureaux/"]').catch(() => p.goto(BASE + '/services/nettoyage-bureaux/'));
  await wait(3400);
  await wheel(2000); await wait(1400);
  await ctx.close();
  const files = (await readdir(dir)).filter((f) => f.endsWith('.webm'));
  if (!files.length) return;
  const webm = join(OUT, 'demo-motion-design.webm');
  await rename(join(dir, files[0]), webm);
  await rm(dir, { recursive: true, force: true });
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, 'demo-motion-design.mp4')]);
    await rm(webm);
    console.log('  · demo-motion-design.mp4');
  } catch {
    console.log('  · demo-motion-design.webm (ffmpeg absent : pas de conversion mp4)');
  }
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
try {
  await desktop(browser);
  await tablet(browser);
  await mobile(browser);
  if (WITH_VIDEO) await video(browser);
} finally {
  await browser.close();
}
console.log('✓ Captures enregistrées dans captures/');
