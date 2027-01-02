import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stripTypeScriptTypes } from 'node:module';

const base = fileURLToPath(new URL('../', import.meta.url));
const baseline = '6e3cf7cd3f6e40ea9664c9fee1d0461bc22f081f';
const engines = [
  'sound-engine',
  'sound-engine-actions',
  'sound-engine-context',
  'sound-engine-loops',
  'sound-engine-output',
  'sound-engine-scene',
  'sound-engine-state',
  'sound-fade',
  'sound-voice',
  'sound-voices',
  'sound-score',
  'sound-synthesis',
];
const helpers = [
  'metrics',
  'metrics-nodes',
  'measure-scheduling',
  'measure-timers',
  'render',
  'render-budget',
  'render-cases',
  'render-channels',
  'render-clock',
  'render-context',
  'render-fades',
  'render-mode',
  'render-suite',
];
const runtime = new Set(engines.map((name) => 'src/kinetic/' + name + '.ts'));
const harness = new Set(helpers.map((name) => 'scripts/kinetic-audio-' + name + '.ts'));
const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: base, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

export function measurementSources(release = process.env.KINETIC_RELEASE_SHA) {
  const head = git('rev-parse', 'HEAD').trim();
  if (release) {
    assert.match(release, /^[a-f0-9]{40}$/);
    assert.equal(head, release, 'Production measurements require the exact deployed checkout');
  }
  const sources = new Map<string, string>();
  const hashes: Record<string, string> = {};
  for (const version of ['baseline', 'current']) {
    const hash = createHash('sha256');
    for (const path of [...runtime, ...harness]) {
      let source: string;
      try {
        source =
          runtime.has(path) && (version === 'baseline' || release)
            ? git('show', (version === 'baseline' ? baseline : release) + ':apps/games/' + path)
            : readFileSync(new URL('../' + path, import.meta.url), 'utf8');
      } catch (error) {
        if (version === 'baseline' && runtime.has(path) && !git('ls-tree', baseline, 'apps/games/' + path)) continue;
        throw error;
      }
      if (runtime.has(path)) hash.update(path + '\n' + source + '\n');
      // Node 24 supports transform; newer @types/node declares only stripping.
      const javascript: unknown = Reflect.apply(stripTypeScriptTypes, undefined, [source, { mode: 'transform' }]);
      assert.ok(typeof javascript === 'string', 'Node TypeScript transform must produce JavaScript source');
      sources.set(version + '/' + path, javascript);
    }
    hashes[version] = hash.digest('hex');
  }
  return { sources, source: { baseline, candidate: release ?? 'working-tree', checkout: head, runtimeSHA256: hashes } };
}
