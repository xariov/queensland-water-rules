import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const readme = readFileSync(join(import.meta.dirname, '..', 'README.md'), 'utf8');

/** The README's "Scripts" section, up to the next second-level heading. */
const scriptsSection = /^## Scripts\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(readme)?.[1] ?? '';

/** Every script in scripts/, leaving out the tests. */
const scripts = readdirSync(import.meta.dirname)
  .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
  .sort();

describe('README Scripts list', () => {
  it('has a Scripts section and finds scripts to check', () => {
    expect(scriptsSection).not.toBe('');
    expect(scripts.length).toBeGreaterThan(0);
  });

  it('names every script in scripts/', () => {
    const missing = scripts.filter((name) => !scriptsSection.includes(`scripts/${name}`));
    expect(missing, 'scripts missing from the README Scripts section').toEqual([]);
  });
});
