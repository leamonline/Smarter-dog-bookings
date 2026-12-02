import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { assertNoSourceMaps, findSourceMaps } from './assert-no-source-maps.mjs';

const dirs = [];

function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), 'website-maps-'));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  while (dirs.length > 0) rmSync(dirs.pop(), { recursive: true, force: true });
});

describe('assertNoSourceMaps', () => {
  it('rejects a .map file anywhere under the build output', () => {
    const dir = tempDir();
    mkdirSync(join(dir, 'assets'), { recursive: true });
    writeFileSync(join(dir, 'assets', 'index-abc.js'), 'x');
    writeFileSync(join(dir, 'assets', 'index-abc.js.map'), '{}');
    writeFileSync(join(dir, 'assets', 'index-abc.js.map.gz'), '{}');

    expect(findSourceMaps(dir)).toEqual(['assets/index-abc.js.map']);
    expect(() => assertNoSourceMaps(dir)).toThrow(/published source maps/);
  });

  it('allows a build that contains no source maps', () => {
    const dir = tempDir();
    writeFileSync(join(dir, 'index.html'), '<html></html>');
    writeFileSync(join(dir, 'app.js'), 'x');

    expect(findSourceMaps(dir)).toEqual([]);
    expect(() => assertNoSourceMaps(dir)).not.toThrow();
  });
});
