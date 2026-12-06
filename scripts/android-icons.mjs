import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const res = path.join(root, 'android/app/src/main/res');

const emblem = `
  <circle cx="256" cy="256" r="176" fill="none" stroke="#f6f1e7" stroke-width="12"/>
  <circle cx="256" cy="256" r="150" fill="#f6f1e7"/>
  <circle cx="256" cy="210" r="40" fill="#e0a23a"/>
  <path d="M172 312 Q214 272 256 312 T340 312" fill="none" stroke="#1d3557" stroke-width="16" stroke-linecap="round"/>
  <path d="M172 350 Q214 316 256 350 T340 350" fill="none" stroke="#c4512c" stroke-width="16" stroke-linecap="round"/>
`;

function svg(inner, background) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${background ?? ''}
  ${inner}
</svg>`;
}

const full = svg(emblem, `<rect width="512" height="512" fill="#1d3557"/>`);
const foreground = svg(emblem);

async function raster(source, size) {
  return sharp(Buffer.from(source), { density: 384 }).resize(size, size).png().toBuffer();
}

async function write(file, buffer) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(buffer).png().toFile(file);
}

const legacy = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
const foregroundSizes = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };

for (const [density, size] of Object.entries(legacy)) {
  const icon = await raster(full, size);
  await write(path.join(res, `mipmap-${density}/ic_launcher.png`), icon);
  await write(path.join(res, `mipmap-${density}/ic_launcher_round.png`), icon);
}

for (const [density, size] of Object.entries(foregroundSizes)) {
  const inner = Math.round(size * 0.66);
  const mark = await raster(foreground, inner);
  const padded = await sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .png()
    .toBuffer();
  await write(path.join(res, `mipmap-${density}/ic_launcher_foreground.png`), padded);
}

const splashDirs = fs
  .readdirSync(res, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && (entry.name.startsWith('drawable') || entry.name === 'drawable'))
  .map((entry) => path.join(res, entry.name));

for (const dir of splashDirs) {
  const file = path.join(dir, 'splash.png');
  if (!fs.existsSync(file)) continue;
  const meta = await sharp(file).metadata();
  const width = meta.width ?? 480;
  const height = meta.height ?? 320;
  const mark = await raster(full, Math.round(Math.min(width, height) * 0.42));
  await sharp({
    create: { width, height, channels: 4, background: { r: 0x1d, g: 0x35, b: 0x57, alpha: 1 } },
  })
    .composite([{ input: mark, gravity: 'centre' }])
    .png()
    .toFile(file);
}

console.log('android icons and splash updated');
