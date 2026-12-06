import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const base = process.env.VELANU_URL ?? 'http://127.0.0.1:4173';
const outDir = process.env.VELANU_SHOTS ?? '/opt/cursor/artifacts';
fs.mkdirSync(outDir, { recursive: true });

const sw = fs.readFileSync(path.resolve('dist/sw.js'), 'utf8');
const mp3 = new Set([...sw.matchAll(/audio\/[^"'\\ ]+\.mp3/g)].map((match) => match[0]));
if (mp3.size !== 572) {
  throw new Error(`Service worker precache lists ${mp3.size} mp3 files, expected 572`);
}
if (!sw.includes('fetch') && !fs.readFileSync(path.resolve('dist/workbox-9c191d2f.js'), 'utf8').includes('.fetch')) {
  const workbox = fs.readdirSync('dist').find((name) => name.startsWith('workbox-'));
  const body = fs.readFileSync(path.resolve('dist', workbox), 'utf8');
  if (!body.includes('fetch')) throw new Error('Workbox bundle has no fetch handler');
}

const manifest = JSON.parse(fs.readFileSync('dist/manifest.webmanifest', 'utf8'));
const html = fs.readFileSync('dist/index.html', 'utf8');
if (!html.includes('manifest.webmanifest')) throw new Error('index.html does not link the manifest');
if (manifest.name !== 'Velanu' || manifest.display !== 'standalone') {
  throw new Error('Manifest is missing the install name or standalone display');
}
const sizes = new Set(manifest.icons.map((icon) => icon.sizes));
if (!sizes.has('192x192') || !sizes.has('512x512')) {
  throw new Error('Manifest icons must include 192 and 512');
}

const errors = [];
const browser = await chromium.launch({
  executablePath: '/usr/local/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  isMobile: true,
});
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(error.message));
await page.addInitScript(() => {
  window.__installPrompt = false;
  window.addEventListener('beforeinstallprompt', (event) => {
    window.__installPrompt = true;
    event.preventDefault();
  });
});

async function shot(name) {
  const file = path.join(outDir, name);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

await page.goto(base, { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: 'Learn Velanu' }).waitFor();
await page.waitForFunction(async () => {
  const registration = await navigator.serviceWorker?.ready;
  return Boolean(registration?.active);
});
if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
  await page.reload({ waitUntil: 'networkidle' });
}
await page.waitForFunction(async () => {
  const names = await caches.keys();
  let count = 0;
  for (const name of names) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    count += keys.filter((request) => request.url.includes('.mp3')).length;
  }
  return count >= 572;
}, null, { timeout: 60000 });

const shots = [];
shots.push(await shot('velanu-home.png'));

await page.locator('.tabbar').getByRole('link', { name: 'Words' }).click();
await page.getByPlaceholder('Search lumo, water, MEE…').fill('water');
await page.getByRole('button', { name: 'lumo water' }).click();
await page.getByText('LOO-moh').waitFor();
await page.getByRole('button', { name: 'Play lumo', exact: true }).click();
await page.waitForTimeout(600);
shots.push(await shot('velanu-dictionary.png'));

await page.locator('.tabbar').getByRole('link', { name: 'Phrases' }).click();
await page.getByRole('heading', { name: 'Phrases' }).waitFor();
shots.push(await shot('velanu-phrases.png'));
await page.getByRole('tab', { name: 'Story' }).click();
await page.getByRole('button', { name: 'Play the whole story' }).click();
await page.locator('.phrase.on').waitFor();
shots.push(await shot('velanu-story.png'));
await page.getByRole('button', { name: 'Stop the story' }).click();

await page.locator('.top-link').click();
await page.getByRole('heading', { name: 'Vowels' }).waitFor();
await page.locator('#sounds').scrollIntoViewIfNeeded();
shots.push(await shot('velanu-grammar.png'));
const session = await context.newCDPSession(page);
let installability = null;
try {
  installability = await session.send('Page.getInstallabilityErrors');
} catch (error) {
  installability = { unavailable: error instanceof Error ? error.message : String(error) };
}

await page.locator('.tabbar').getByRole('link', { name: 'Cards' }).click();
await page.getByRole('button', { name: /Tap to reveal/ }).click();
await page.getByRole('button', { name: 'I know this' }).waitFor();
shots.push(await shot('velanu-flashcards.png'));
await page.getByRole('button', { name: 'I know this' }).click();

await page.locator('.tabbar').getByRole('link', { name: 'Quiz' }).click();
await page.getByRole('button', { name: /Listen Hear a word/ }).click();
await page.getByRole('button', { name: 'Start' }).click();
await page.getByText('What did you hear?').waitFor();
shots.push(await shot('velanu-quiz.png'));
await page.locator('.choice').first().click();
await page.getByRole('button', { name: 'Next' }).waitFor();

await context.setOffline(true);
await page.goto(`${base}/#/`, { waitUntil: 'domcontentloaded' });
await page.getByRole('heading', { name: 'Learn Velanu' }).waitFor({ timeout: 10000 });
shots.push(await shot('velanu-offline-home.png'));

const offlineAudio = await page.evaluate(async () => {
  const files = ['/audio/words/mi.mp3', '/audio/words/lumo.mp3', '/audio/phrases/story_58.mp3'];
  const results = [];
  for (const file of files) {
    const response = await fetch(file);
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer.slice(0, 3));
    const header = String.fromCharCode(...bytes);
    results.push({
      file,
      ok: response.ok,
      size: buffer.byteLength,
      header,
      fromCache: response.headers.get('x-from') ?? '',
    });
  }
  const names = await caches.keys();
  let cachedMp3 = 0;
  for (const name of names) {
    const cache = await caches.open(name);
    const keys = await cache.keys();
    cachedMp3 += keys.filter((request) => request.url.includes('.mp3')).length;
  }
  return {
    results,
    cachedMp3,
    controlled: Boolean(navigator.serviceWorker.controller),
    installPrompt: Boolean(window.__installPrompt),
  };
});

await page.goto(`${base}/#/dictionary`, { waitUntil: 'domcontentloaded' });
await page.getByPlaceholder('Search lumo, water, MEE…').fill('naki');
await page.getByRole('button', { name: 'naki friend', exact: true }).waitFor();
const known = await page.evaluate(() => localStorage.getItem('velanu.cards.v1'));

await browser.close();

const badAudio = offlineAudio.results.filter(
  (item) => !item.ok || item.size < 500 || !(item.header === 'ID3' || item.header.charCodeAt(0) === 0xff),
);
if (badAudio.length || offlineAudio.cachedMp3 < 572 || !offlineAudio.controlled) {
  console.log(JSON.stringify(offlineAudio, null, 2));
  throw new Error('Offline audio check failed');
}
if (!known || !known.includes('known')) throw new Error('Flashcard progress was not saved');
if (errors.length) throw new Error(`Page errors: ${errors.join(' | ')}`);

const report = {
  precachedMp3InServiceWorker: mp3.size,
  cachedMp3InBrowser: offlineAudio.cachedMp3,
  controlledByServiceWorker: offlineAudio.controlled,
  beforeInstallPromptFired: offlineAudio.installPrompt,
  installability,
  offlineAudio: offlineAudio.results,
  screenshots: shots,
  pageErrors: errors,
};
fs.writeFileSync(path.join(outDir, 'pwa-verification.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
