import { existsSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { createModuleWorker, moduleWorkers } from './module-worker';

afterEach(() => vi.unstubAllGlobals());

it.each(moduleWorkers)('starts %s from its own shipped file beside the page', (name) => {
  const Worker = vi.fn();
  vi.stubGlobal('Worker', Worker);
  vi.stubGlobal('location', { href: 'https://example.test/paint/?room=1#share' });
  createModuleWorker(name);
  const [url, options] = Worker.mock.lastCall!;
  expect(url.href).toBe('https://example.test/paint/' + name + '.js');
  expect(options).toEqual({ type: 'module' });
  expect(existsSync(new URL('../../../public/paint/' + name + '.js', import.meta.url))).toBe(true);
});
