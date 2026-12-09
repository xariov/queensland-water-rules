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
  interface WorkerRequest {
    url: string;
    method: string;
  }
  type LifecycleEvent = { waitUntil: (work: Promise<unknown>) => void };
  type FetchEvent = { request: WorkerRequest; respondWith: (response: Promise<Response | undefined>) => void };
  type Listener = (event: LifecycleEvent | FetchEvent) => void;

  const origin = 'https://example.test';
  const page = `${origin}/queensland-water-rules/`;
  const asset = `${origin}/queensland-water-rules/assets/main-a1.js`;
  const get = (url: string): WorkerRequest => ({ url, method: 'GET' });

  // Runs the real worker template against fake worker globals and
  // returns triggers for its lifecycle and fetch events. `cached` seeds
  // this build's cache by URL; `network` answers the worker's fetch calls.
  function loadWorker(
    existingCaches: string[] = [],
    {
      cached = {},
      network = async () => new Response('network'),
    }: { cached?: Record<string, Response>; network?: (request: WorkerRequest) => Promise<Response> } = {},
  ) {
    const listeners = new Map<string, Listener>();
    const precached = new Map<string, { url: string; cache: string }[]>();
    const deleted: string[] = [];
    const stored = new Map([[cacheName(urls), new Map(Object.entries(cached))]]);
    const puts: { cache: string; url: string }[] = [];
    const fetched: string[] = [];
    const responded: string[] = [];
    const fakeSelf = {
      location: { origin },
      addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
      skipWaiting: async () => {},
      clients: { claim: async () => {} },
    };
    const fakeCaches = {
      open: async (name: string) => {
        const entries = stored.get(name) ?? new Map<string, Response>();
        stored.set(name, entries);
        return {
          addAll: async (requests: { url: string; cache: string }[]) => void precached.set(name, requests),
          match: async (request: WorkerRequest) => entries.get(request.url),
          put: async (request: WorkerRequest, response: Response) => {
            puts.push({ cache: name, url: request.url });
            entries.set(request.url, response);
          },
        };
      },
      match: async (request: WorkerRequest) => [...stored.values()].map((entries) => entries.get(request.url)).find(Boolean),
      keys: async () => existingCaches,
      delete: async (name: string) => void deleted.push(name),
    };
    const fakeFetch = (request: WorkerRequest) => {
      fetched.push(request.url);
      return network(request);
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
    new Function('self', 'caches', 'Request', 'fetch', renderServiceWorker(template, urls))(
      fakeSelf,
      fakeCaches,
      FakeRequest,
      fakeFetch,
    );
    const fire = async (type: string) => {
      let work: Promise<unknown> = Promise.resolve();
      listeners.get(type)!({ waitUntil: (promise) => (work = promise) });
      await work;
    };
    // Dispatches a fetch event and resolves to the worker's response. The
    // page branch stores its copy without awaiting it, so this also lets
    // pending promises settle before returning.
    const request = async (workerRequest: WorkerRequest) => {
      let response: Promise<Response | undefined> = Promise.resolve(undefined);
      listeners.get('fetch')!({
        request: workerRequest,
        respondWith: (promise) => {
          responded.push(workerRequest.url);
          response = promise;
        },
      });
      const result = await response;
      await new Promise((resolve) => setTimeout(resolve, 0));
      return result;
    };
    const cachedCopy = (url: string) => stored.get(cacheName(urls))!.get(url);
    return { fire, request, precached, deleted, puts, fetched, responded, cachedCopy };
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

  it('serves a page from the network and stores a successful response in this build cache', async () => {
    const fresh = new Response('new page');
    const worker = loadWorker([], { cached: { [page]: new Response('old page') }, network: async () => fresh });
    const response = await worker.request(get(page));
    expect(response).toBe(fresh);
    expect(worker.puts).toEqual([{ cache: cacheName(urls), url: page }]);
    expect(await worker.cachedCopy(page)!.text()).toBe('new page');
    expect(await response!.text()).toBe('new page');
  });

  it.each([404, 503])('passes a %i page response through without replacing the cached copy', async (status) => {
    const failed = new Response('error page', { status });
    const offlineCopy = new Response('old page');
    const worker = loadWorker([], { cached: { [page]: offlineCopy }, network: async () => failed });
    expect(await worker.request(get(page))).toBe(failed);
    expect(worker.puts).toEqual([]);
    expect(worker.cachedCopy(page)).toBe(offlineCopy);
  });

  it('serves the cached page when offline', async () => {
    const offlineCopy = new Response('old page');
    const worker = loadWorker([], {
      cached: { [page]: offlineCopy },
      network: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    expect(await worker.request(get(page))).toBe(offlineCopy);
    expect(worker.puts).toEqual([]);
  });

  it('serves a cached asset without going to the network', async () => {
    const hit = new Response('cached asset');
    const worker = loadWorker([], { cached: { [asset]: hit } });
    expect(await worker.request(get(asset))).toBe(hit);
    expect(worker.fetched).toEqual([]);
  });

  it('fetches an uncached asset and stores it when the response is ok', async () => {
    const fresh = new Response('asset');
    const worker = loadWorker([], { network: async () => fresh });
    expect(await worker.request(get(asset))).toBe(fresh);
    expect(worker.fetched).toEqual([asset]);
    expect(worker.puts).toEqual([{ cache: cacheName(urls), url: asset }]);
    expect(await worker.cachedCopy(asset)!.text()).toBe('asset');
  });

  it('fetches an uncached asset and does not store a failed response', async () => {
    const failed = new Response('not found', { status: 404 });
    const worker = loadWorker([], { network: async () => failed });
    expect(await worker.request(get(asset))).toBe(failed);
    expect(worker.puts).toEqual([]);
    expect(worker.cachedCopy(asset)).toBeUndefined();
  });

  it('leaves non-GET and cross-origin requests to the browser', async () => {
    const worker = loadWorker();
    await worker.request({ url: page, method: 'POST' });
    await worker.request(get('https://fonts.example.net/font.woff2'));
    expect(worker.responded).toEqual([]);
    expect(worker.fetched).toEqual([]);
    expect(worker.puts).toEqual([]);
  });
});
