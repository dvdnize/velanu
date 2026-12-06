import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const iconDir = path.join(root, 'public/icons');
const assetDir = path.join(root, 'assets');
fs.mkdirSync(iconDir, { recursive: true });
fs.mkdirSync(assetDir, { recursive: true });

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
const splash = svg(
  emblem,
  `<rect width="512" height="512" fill="#1d3557"/>`,
);

async function png(source, size, file) {
  await sharp(Buffer.from(source), { density: 384 })
    .resize(size, size)
    .png()
    .toFile(file);
}

await png(full, 192, path.join(iconDir, 'icon-192.png'));
await png(full, 512, path.join(iconDir, 'icon-512.png'));
await png(full, 512, path.join(iconDir, 'icon-maskable-512.png'));
await png(full, 1024, path.join(assetDir, 'icon-only.png'));
await png(foreground, 1024, path.join(assetDir, 'icon-foreground.png'));
await png(
  svg(`<rect width="512" height="512" fill="#1d3557"/>`),
  1024,
  path.join(assetDir, 'icon-background.png'),
);
await png(splash, 1024, path.join(assetDir, 'splash.png'));

const favicon = svg(emblem, `<rect width="512" height="512" rx="96" fill="#1d3557"/>`);
fs.writeFileSync(path.join(root, 'public/favicon.svg'), favicon);
console.log('icons written');
