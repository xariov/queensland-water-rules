/**
 * Renders the PNG app icons in public/ from public/icon.svg, so the app
 * installs with its own icon on phones: the 192 and 512 px icons the
 * manifest lists for Android, and the 180 px apple-touch-icon for iOS.
 * The apple-touch-icon is rendered full bleed (background corner radius
 * set to 0) because iOS fills transparent corners with black and applies
 * its own rounded mask. Re-run after changing icon.svg and commit the
 * PNGs.
 *
 * Usage: node scripts/render-icons.ts
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const PUBLIC_DIR = join(import.meta.dirname, '..', 'public');
const artwork = readFileSync(join(PUBLIC_DIR, 'icon.svg'), 'utf8');

const BACKGROUND_CORNER_RADIUS = /(<rect\b[^>]*\brx=")[^"]*(")/;
if (!BACKGROUND_CORNER_RADIUS.test(artwork)) {
  throw new Error('render-icons: icon.svg has no background rect with an rx corner radius');
}
const fullBleedArtwork = artwork.replace(BACKGROUND_CORNER_RADIUS, '$10$2');

const icons = [
  { file: 'icon-192.png', size: 192, svg: artwork },
  { file: 'icon-512.png', size: 512, svg: artwork },
  { file: 'apple-touch-icon.png', size: 180, svg: fullBleedArtwork },
];

for (const { file, size, svg } of icons) {
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: size },
    font: { loadSystemFonts: false },
  }).render().asPng();
  writeFileSync(join(PUBLIC_DIR, file), png);
  console.log(`wrote public/${file} (${size} by ${size})`);
}
