import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const projectFile = (name: string): URL => new URL(`../${name}`, import.meta.url);
const publicFile = (name: string): URL => projectFile(`public/${name}`);

interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

const manifestIcons: ManifestIcon[] = JSON.parse(readFileSync(publicFile('manifest.webmanifest'), 'utf8')).icons;
const pngIcons = manifestIcons.filter((icon) => icon.type === 'image/png');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

interface Chunk {
  type: string;
  data: Buffer;
}

function pngChunks(png: Buffer): Chunk[] {
  const chunks: Chunk[] = [];
  for (let offset = PNG_SIGNATURE.length; offset < png.length; ) {
    const length = png.readUInt32BE(offset);
    chunks.push({
      type: png.toString('latin1', offset + 4, offset + 8),
      data: png.subarray(offset + 8, offset + 8 + length),
    });
    offset += 12 + length;
  }
  return chunks;
}

/** Width and height from the IHDR chunk, which the PNG format requires to come first. */
function pngSize(png: Buffer): { width: number; height: number } {
  const [header] = pngChunks(png);
  expect(header?.type).toBe('IHDR');
  return { width: header!.data.readUInt32BE(0), height: header!.data.readUInt32BE(4) };
}

/**
 * Alpha of the top-left pixel. Every PNG row filter predicts that pixel
 * from zeros, so its bytes follow the first row's filter type byte
 * unchanged.
 */
function topLeftAlpha(png: Buffer): number {
  const chunks = pngChunks(png);
  const header = chunks[0]!.data;
  const bitDepth = header.readUInt8(8);
  const colourType = header.readUInt8(9);
  expect(bitDepth).toBe(8);
  if (colourType === 2) return 255; // RGB, no alpha channel
  expect(colourType).toBe(6); // RGBA
  const pixels = inflateSync(Buffer.concat(chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data)));
  return pixels.readUInt8(1 + 3);
}

const appleTouchIconHref = readFileSync(projectFile('index.html'), 'utf8').match(
  /<link\s+rel="apple-touch-icon"\s+href="([^"]*)"/,
)?.[1];

describe('app icons', () => {
  it('lists the SVG plus 192 and 512 px PNGs in the manifest', () => {
    expect(manifestIcons.map((icon) => icon.src)).toContain('icon.svg');
    expect(pngIcons.map((icon) => icon.sizes).sort()).toEqual(['192x192', '512x512']);
  });

  it.each(manifestIcons.map((icon) => icon.src))('manifest icon %s exists in public/', (src) => {
    expect(existsSync(publicFile(src))).toBe(true);
  });

  it.each(pngIcons)('$src is a PNG whose size matches its manifest sizes', ({ src, sizes }) => {
    const png = readFileSync(publicFile(src));
    expect(png.subarray(0, PNG_SIGNATURE.length)).toEqual(PNG_SIGNATURE);
    const { width, height } = pngSize(png);
    expect(`${width}x${height}`).toBe(sizes);
  });

  it('links index.html to a 180 by 180 apple-touch-icon PNG by a relative path', () => {
    expect(appleTouchIconHref).toBe('apple-touch-icon.png');
    const png = readFileSync(publicFile(appleTouchIconHref!));
    expect(png.subarray(0, PNG_SIGNATURE.length)).toEqual(PNG_SIGNATURE);
    expect(pngSize(png)).toEqual({ width: 180, height: 180 });
  });

  it('renders the apple-touch-icon full bleed, with no transparent corners for iOS to fill black', () => {
    expect(topLeftAlpha(readFileSync(publicFile('apple-touch-icon.png')))).toBe(255);
  });
});
