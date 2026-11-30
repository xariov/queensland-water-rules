import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CACHE_PREFIX, cacheName, listPublicFiles, precacheUrls, renderServiceWorker, type BundleFile } from './precache.ts';

const root = '/project';
const css = (...files: string[]) => ({ importedCss: new Set(files), importedAssets: new Set<string>() });

// Shaped like the real build: an HTML entry that statically imports a
// shared chunk carrying the CSS and lazily imports the quiz chunk, plus
// a demo entry and source maps that must stay out of the list.
const bundle: Record<string, BundleFile> = {
  'index.html': { type: 'asset', fileName: 'index.html', originalFileNames: [`${root}/index.html`] },
  'demo.html': { type: 'asset', fileName: 'demo.html', originalFileNames: [`${root}/demo.html`] },
  'assets/main-a1.js': {
    type: 'chunk',
    fileName: 'assets/main-a1.js',
    name: 'main',
    isEntry: true,
    facadeModuleId: `${root}/index.html`,
    imports: ['assets/style-b2.js'],
    dynamicImports: ['assets/app-c3.js'],
    viteMetadata: css(),
  },
  'assets/style-b2.js': {
    type: 'chunk',
    fileName: 'assets/style-b2.js',
    name: 'style',
    isEntry: false,
    facadeModuleId: null,
    imports: [],
    dynamicImports: [],
    viteMetadata: css('assets/style-d4.css'),
  },
  'assets/app-c3.js': {
    type: 'chunk',
    fileName: 'assets/app-c3.js',
    name: 'app',
    isEntry: false,
    facadeModuleId: `${root}/src/quiz/app.ts`,
    imports: ['assets/style-b2.js', 'assets/validate-e5.js'],
    dynamicImports: [],
    viteMetadata: css(),
  },
  'assets/validate-e5.js': {
    type: 'chunk',
    fileName: 'assets/validate-e5.js',
    name: 'validate',
    isEntry: false,
    facadeModuleId: null,
    viteMetadata: css(),
  },
  'assets/demo-f6.js': {
    type: 'chunk',
    fileName: 'assets/demo-f6.js',
    name: 'demo',
    isEntry: true,
    facadeModuleId: `${root}/demo.html`,
    imports: ['assets/style-b2.js', 'assets/validate-e5.js'],
    viteMetadata: css(),
  },
  'assets/style-d4.css': { type: 'asset', fileName: 'assets/style-d4.css' },
  'assets/main-a1.js.map': { type: 'asset', fileName: 'assets/main-a1.js.map' },
  'assets/app-c3.js.map': { type: 'asset', fileName: 'assets/app-c3.js.map' },
};
const publicFiles = ['manifest.webmanifest', 'icon.svg'];
const urls = precacheUrls(bundle, 'main', publicFiles);

describe('precache list', () => {
  it('includes the page, the entry, the lazily loaded quiz chunk, shared chunks, the CSS and the public files', () => {
    expect(urls).toEqual([
      './',
      'index.html',
      'assets/app-c3.js',
      'assets/main-a1.js',
      'assets/style-b2.js',
      'assets/style-d4.css',
      'assets/validate-e5.js',
      'icon.svg',
      'manifest.webmanifest',
    ]);
  });

  it('excludes source maps and files only the demo gallery uses', () => {
    expect(urls.filter((url) => url.endsWith('.map'))).toEqual([]);
    expect(urls).not.toContain('demo.html');
    expect(urls).not.toContain('assets/demo-f6.js');
  });

  it('produces relative URLs only', () => {
    for (const url of urls) {
      expect(url, url).not.toMatch(/^\/|^[a-z]+:|\.\.\//);
    }
  });

  it('fails the build when the entry is missing', () => {
    expect(() => precacheUrls(bundle, 'missing', publicFiles)).toThrow(/missing/);
  });
});

describe('cache name', () => {
  it('is stable for one list and changes when the list changes', () => {
    expect(cacheName(urls)).toBe(cacheName([...urls]));
    expect(cacheName(urls)).not.toBe(cacheName(urls.map((url) => url.replace('app-c3', 'app-z9'))));
    expect(cacheName(urls).startsWith(CACHE_PREFIX)).toBe(true);
  });
});

describe('public files', () => {
  it('lists the manifest and icons from public/, and no service worker copy', () => {
    const publicDir = fileURLToPath(new URL('../../public', import.meta.url));
    expect(listPublicFiles(publicDir).sort()).toEqual([
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'icon.svg',
      'manifest.webmanifest',
    ]);
  });
});

describe('emitted service worker', () => {
  type Listener = (event: { waitUntil: (work: Promise<unknown>) => void }) => void;

  // Runs the real worker template against fake worker globals and
  // returns a trigger for its lifecycle events.
  function loadWorker(existingCaches: string[]) {
    const listeners = new Map<string, Listener>();
    const precached = new Map<string, { url: string; cache: string }[]>();
    const deleted: string[] = [];
    const fakeSelf = {
      addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    };
    const fakeCaches = {
      open: async (name: string) => ({
        addAll: async (requests: { url: string; cache: string }[]) => void precached.set(name, requests),
      }),
      keys: async () => existingCaches,
      delete: async (name: string) => void deleted.push(name),
    };
    class FakeRequest {
      cache: string;
      constructor(
        readonly url: string,
        init: { cache: string },
      ) {
        this.cache = init.cache;
      }
    }
    const template = readFileSync(new URL('sw.js', import.meta.url), 'utf8');
    new Function('self', 'caches', 'Request', renderServiceWorker(template, urls))(fakeSelf, fakeCaches, FakeRequest);
    const fire = async (type: string) => {
      let work: Promise<unknown> = Promise.resolve();
      listeners.get(type)!({ waitUntil: (promise) => (work = promise) });
      await work;
    };
    return { fire, precached, deleted };
  }

  it('precaches every URL into this build cache on install, bypassing the HTTP cache', async () => {
    const worker = loadWorker([]);
    await worker.fire('install');
    expect([...worker.precached.keys()]).toEqual([cacheName(urls)]);
    expect(worker.precached.get(cacheName(urls))).toEqual(urls.map((url) => ({ url, cache: 'reload' })));
  });

  it('deletes older caches of this app on activate, keeping the current one and other apps on the origin', async () => {
    const worker = loadWorker(['qwr-v1', 'qwr-0123456789ab', cacheName(urls), 'qrr-v1']);
    await worker.fire('activate');
    expect(worker.deleted).toEqual(['qwr-v1', 'qwr-0123456789ab']);
  });
});
