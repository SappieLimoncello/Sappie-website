// Draait als postbuild-stap (zie package.json) na `vite build`. De site is
// een pure client-side React-app; zonder dit script bevat elke pagina in
// dist/ alleen een lege <div id="root"> totdat JavaScript is uitgevoerd, en
// crawlers die geen JS draaien zien dus niets van de inhoud. Dit script
// serveert de build lokaal, opent elke publieke pagina in een headless
// browser en schrijft de resulterende HTML terug naar dist/, zodat er
// meteen gevulde content staat.
//
// PRERENDER_ROUTES is de enige plek die bepaalt welke pagina's platte HTML
// krijgen. Bewust géén automatisch volgen van links: alleen routes die hier
// (of in EXCLUDED_ROUTES) met naam genoemd staan, worden meegenomen. Nieuwe
// routes in src/App.jsx die in geen van beide lijsten voorkomen, laten de
// build falen (zie checkRoutesAccountedFor) — zo kan een pagina nooit per
// ongeluk stilzwijgend wel of niet geprerenderd worden.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;
const NAV_TIMEOUT_MS = 20_000;

const PRERENDER_ROUTES = [
  '/',
  '/productie',
  '/winkels-en-restaurants',
  '/reviews',
  '/contact',
  '/bestellen',
  '/welkom-bij-sappie',
  '/siroop-bestellen',
  '/algemene-voorwaarden',
  '/privacy-statement',
  '/around-the-world',
  '/iwsc-2026',
  '/cocktails',
  '/selectie',
  '/cocktail-insturen',
  '/relatiegeschenken',
];

// Cocktailpagina's: één route per cocktail die klaar is (src/data/cocktails.json).
// Concepten (klaar: false) staan niet live en krijgen dus ook geen pagina.
const COCKTAILS = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'cocktails.json'), 'utf8'))
  .filter((c) => c.klaar);
for (const c of COCKTAILS) PRERENDER_ROUTES.push(`/cocktails/${c.slug}`);

// Het cocktailoverzicht en elke klare cocktail komen in dist/sitemap.xml.
// /selectie/ en /cocktail-insturen/ niet.
function vulSitemapAan() {
  if (!COCKTAILS.length) return;
  const SITE = 'https://www.sappie-limoncello.nl';
  const extra = ['/cocktails/', ...COCKTAILS.map((c) => `/cocktails/${c.slug}/`)];
  const pad = join(DIST, 'sitemap.xml');
  const xml = readFileSync(pad, 'utf8');
  const regels = extra.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n');
  writeFileSync(pad, xml.replace('</urlset>', `${regels}\n</urlset>`));
  console.log(`  ✓ sitemap: ${extra.length} pagina('s) toegevoegd`);
}

// Route -> reden waarom die bewust geen platte HTML krijgt.
const EXCLUDED_ROUTES = {
  '/welkom': 'redirect naar /welkom-bij-sappie, geen eigen inhoud',
  '/sirooptestomgeving': 'tijdelijke testomgeving om te delen, bewust niet vindbaar voor crawlers',
  '/cocktails/:slug': 'elke klare cocktail staat los in PRERENDER_ROUTES (uit src/data/cocktails.json)',
  '*': 'vangnet voor onbekende adressen; wordt apart als dist/404.html geprerenderd',
};

// Een adres dat gegarandeerd niet bestaat: de app toont daar de 404-pagina,
// die we als dist/404.html wegschrijven. public/_redirects serveert dat
// bestand met status 404 voor elk adres zonder eigen pagina.
const NOT_FOUND_PROBE = '/__pagina-bestaat-niet__';

function checkRoutesAccountedFor() {
  const appSource = readFileSync(join(ROOT, 'src', 'App.jsx'), 'utf8');
  const found = [...appSource.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]);
  const known = new Set([...PRERENDER_ROUTES, ...Object.keys(EXCLUDED_ROUTES)]);
  const missing = found.filter((path) => !known.has(path));
  if (missing.length > 0) {
    throw new Error(
      `Nieuwe route(s) in src/App.jsx staan nog niet in scripts/prerender.mjs: ${missing.join(', ')}. ` +
        'Voeg toe aan PRERENDER_ROUTES (wel platte HTML) of EXCLUDED_ROUTES (bewust niet, met reden erbij).',
    );
  }
}

async function waitForServer(url, attemptsLeft = 40) {
  try {
    await fetch(url);
  } catch {
    if (attemptsLeft <= 0) throw new Error('vite preview-server kwam niet op tijd online');
    await new Promise((r) => setTimeout(r, 250));
    await waitForServer(url, attemptsLeft - 1);
  }
}

async function prerenderRoute(browser, route, outFile) {
  const page = await browser.newPage();
  try {
    page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);
    // Vaste desktopbreedte en vaste 'willekeur': de HTML moet gelijk zijn aan
    // de eerste weergave van React in de browser, anders mislukt de hydratie
    // en bouwt React de hele pagina opnieuw op.
    await page.setViewport({ width: 1280, height: 800 });
    await page.evaluateOnNewDocument(() => { Math.random = () => 0; });
    // Google-tag niet laten draaien tijdens de prerender: geen nepbezoeken in
    // de statistieken en geen door Google toegevoegde scripts in de HTML.
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (/googletagmanager\.com|google-analytics\.com|doubleclick\.net/.test(req.url())) req.abort();
      else req.continue();
    });
    // Met slash aan het eind, zoals Netlify de pagina serveert (anders staat
    // de actieve menulink niet aan in de HTML).
    await page.goto(`${BASE_URL}${route.replace(/\/*$/, '/')}`, { waitUntil: 'networkidle2' });
    // React maakt van bv. {label} gevolgd door een spatie twee tekstnodes; de
    // browser voegt die bij het opslaan samen. renderToString zet er <!-- -->
    // tussen, en dat verwacht hydrateRoot. Dat doen we hier ook.
    await page.evaluate(() => {
      // Mapbox bouwt de kaart (canvas, markers, knoppen) in een div die React
      // leeg rendert. Die inhoud hoort niet in de HTML: React verwacht een lege
      // div, en Mapbox bouwt de kaart in de browser toch opnieuw op.
      document.querySelectorAll('.mapbox-container').forEach((el) => {
        el.replaceChildren();
        el.className = 'mapbox-container';
        el.removeAttribute('style');
      });
      const root = document.getElementById('root');
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
      for (const t of nodes) if (t.nextSibling && t.nextSibling.nodeType === 3) t.after(document.createComment(' '));
    });
    const html = await page.content();
    const outDir = route === '/' ? DIST : join(DIST, route.replace(/^\//, ''));
    const target = outFile || join(outDir, 'index.html');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html);
    console.log(`  ✓ ${route}${outFile ? ` -> ${outFile.replace(DIST, 'dist')}` : ''}`);
  } finally {
    await page.close();
  }
}

async function main() {
  checkRoutesAccountedFor();
  vulSitemapAan();

  // Eén stringcommando i.p.v. een args-array: Node waarschuwt (DEP0190) dat
  // argumenten bij shell:true niet escaped worden — hier ongevaarlijk omdat
  // alles hardcoded is, maar zo voorkomen we de waarschuwing toch.
  // detached zodat we op Linux/macOS de hele procesgroep kunnen doden i.p.v.
  // alleen de shell-wrapper (`npx` start zelf weer een kindproces voor vite,
  // dat anders na preview.kill() kan blijven hangen en de poort bezet houdt).
  const preview = spawn(`npx vite preview --port ${PORT} --strictPort`, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: true,
    detached: process.platform !== 'win32',
  });

  try {
    await waitForServer(BASE_URL);
    // --no-sandbox is nodig in de meeste CI-buildomgevingen (zo ook Netlify's
    // buildcontainer), waar Chromium's eigen OS-sandbox niet mag opstarten.
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    try {
      console.log(`Prerendering ${PRERENDER_ROUTES.length} pagina's...`);
      for (const route of PRERENDER_ROUTES) {
        try {
          await prerenderRoute(browser, route);
        } catch (err) {
          // Eén trage/flaky pagina (bv. de kaart die live Mapbox-tiles laadt)
          // mag de hele build niet laten falen: die pagina blijft dan gewoon
          // de normale client-side-gerenderde SPA-pagina, zoals voorheen.
          console.warn(`  ! ${route} kon niet worden geprerenderd, sla over: ${err.message}`);
        }
      }
      // Zonder 404.html geeft Netlify zijn eigen kale foutpagina; dat is
      // lelijk maar niet fataal, dus ook hier niet de build laten falen.
      try {
        await prerenderRoute(browser, NOT_FOUND_PROBE, join(DIST, '404.html'));
      } catch (err) {
        console.warn(`  ! 404-pagina kon niet worden geprerenderd: ${err.message}`);
      }
    } finally {
      await browser.close();
    }
  } finally {
    stopServer(preview);
  }
}

function stopServer(child) {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f']);
  } else {
    try {
      process.kill(-child.pid);
    } catch {
      child.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
