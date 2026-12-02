/**
 * Fails the website build if any source map would be published.
 *
 * Vite's `hidden` sourcemap still writes `.map` files into dist. This site
 * has no Sentry upload to remove them, so the build keeps `sourcemap: false`
 * and this check refuses a regression that puts a map back into the output.
 */
import { readdirSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function findSourceMaps(dir) {
  const found = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.map')) found.push(relative(dir, full));
    }
  };
  walk(dir);
  return found.sort();
}

export function assertNoSourceMaps(dir) {
  const maps = findSourceMaps(dir);
  if (maps.length > 0) {
    throw new Error(
      `website build published source maps:\n${maps.map((file) => `  ${file}`).join('\n')}`,
    );
  }
}

function invokedDirectly() {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  const dist = fileURLToPath(new URL('../dist', import.meta.url));
  try {
    assertNoSourceMaps(dist);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
