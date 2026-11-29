import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readProjectFile = (name: string): string =>
  readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');

const metaDescription = (html: string): string | undefined =>
  html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1];

const manifestDescription: string = JSON.parse(readProjectFile('public/manifest.webmanifest')).description;

describe('page description', () => {
  it.each(['index.html', 'demo.html'])('%s uses the manifest description', (page) => {
    expect(manifestDescription).toBeTruthy();
    expect(metaDescription(readProjectFile(page))).toBe(manifestDescription);
  });
});
