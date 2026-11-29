/**
 * Build-time precache for the service worker. The Vite plugin walks the
 * main entry's chunk graph, lists every file the app shell needs, and
 * emits sw.js with that list and a cache name derived from it, so a
 * first visit caches everything the app needs to load offline.
 */

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import type { Plugin } from 'vite';

/** Prefix of every cache this app owns; the worker only ever deletes these. */
export const CACHE_PREFIX = 'qwr-';

/** The parts of a Rollup output chunk or asset the precache list reads. */
export interface BundleFile {
  type: 'chunk' | 'asset';
  fileName: string;
  name?: string;
  isEntry?: boolean;
  facadeModuleId?: string | null;
  imports?: readonly string[];
  dynamicImports?: readonly string[];
  viteMetadata?: { importedCss: ReadonlySet<string>; importedAssets: ReadonlySet<string> };
  originalFileNames?: readonly string[];
}

/**
 * The URLs, relative to the service worker, that the named entry needs
 * to load offline: its page (plus the page's directory URL for an
 * index.html, since that is the address people visit), every JS, CSS
 * and asset file reachable from the entry through static and dynamic
 * imports, and the files copied from public/. Source maps and files only
 * other entries use are never reached, so they are left out.
 */
export function precacheUrls(
  bundle: Readonly<Record<string, BundleFile>>,
  entryName: string,
  publicFiles: readonly string[],
): string[] {
  const files = Object.values(bundle);
  const entry = files.find((file) => file.type === 'chunk' && file.isEntry && file.name === entryName);
  if (!entry) throw new Error(`precache: no entry chunk named "${entryName}"`);
  const page = files.find(
    (file) => file.type === 'asset' && !!entry.facadeModuleId && !!file.originalFileNames?.includes(entry.facadeModuleId),
  );
  if (!page) throw new Error(`precache: no page found for entry "${entryName}"`);

  const reachable = new Set<string>();
  const visit = (fileName: string): void => {
    if (reachable.has(fileName)) return;
    reachable.add(fileName);
    const file = bundle[fileName];
    if (file?.type !== 'chunk') return;
    for (const next of [...(file.imports ?? []), ...(file.dynamicImports ?? [])]) visit(next);
    for (const asset of [...(file.viteMetadata?.importedCss ?? []), ...(file.viteMetadata?.importedAssets ?? [])]) {
      reachable.add(asset);
    }
  };
  visit(entry.fileName);

  const pageUrls = /(^|\/)index\.html$/.test(page.fileName)
    ? [page.fileName.replace(/index\.html$/, '') || './', page.fileName]
    : [page.fileName];
  return [...new Set([...pageUrls, ...[...reachable].sort(), ...[...publicFiles].sort()])];
}

/** A cache name that changes whenever the precache list does, so each deploy gets a fresh cache. */
export function cacheName(urls: readonly string[]): string {
  return CACHE_PREFIX + createHash('sha256').update(urls.join('\n')).digest('hex').slice(0, 12);
}

/** The emitted sw.js: the worker template with this build's constants prepended. */
export function renderServiceWorker(template: string, urls: readonly string[]): string {
  return [
    '// Generated at build time by src/offline/precache.ts from src/offline/sw.js.',
    `const CACHE_PREFIX = ${JSON.stringify(CACHE_PREFIX)};`,
    `const CACHE = ${JSON.stringify(cacheName(urls))};`,
    `const PRECACHE_URLS = ${JSON.stringify(urls, null, 2)};`,
    '',
    template,
  ].join('\n');
}

/** Every file Vite copies from the public directory, as a relative URL, skipping dotfiles and dot-directories. */
export function listPublicFiles(publicDir: string): string[] {
  if (!publicDir || !existsSync(publicDir)) return [];
  return readdirSync(publicDir, { recursive: true, encoding: 'utf8' })
    .filter((path) => statSync(join(publicDir, path)).isFile())
    .map((path) => path.split(sep).join('/'))
    .filter((path) => !path.split('/').some((part) => part.startsWith('.')));
}

/**
 * Emits sw.js with the app shell precache list for the named entry (a
 * key of build.rollupOptions.input). Build only: dev registers no worker.
 */
export function precacheServiceWorker(entryName: string): Plugin {
  let publicDir = '';
  return {
    name: 'precache-service-worker',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle: {
      // After Vite's HTML plugin has added the pages to the bundle.
      order: 'post',
      handler(_options, bundle) {
        const urls = precacheUrls(bundle, entryName, listPublicFiles(publicDir));
        const template = readFileSync(new URL('sw.js', import.meta.url), 'utf8');
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: renderServiceWorker(template, urls) });
      },
    },
  };
}
