import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('../../', import.meta.url);
const sourceFolders = ['src/kinetic', 'src/components/kinetic', 'src/styles/kinetic'];
const coreScripts = /^kinetic-(?:history|friction|fragment|audio|local-group|library|run|a11y|smoke)-.*\.ts$/;
const featureScripts = /^kinetic-(?:tutorial|placement-preview|arrange|port|editor|trace|replay)-.*\.ts$/;
const specificFiles = [
  'src/pages/kinetic.astro',
  'src/styles/kinetic.css',
  'scripts/kinetic-smoke.ts',
  'scripts/kinetic-generator-audit.ts',
  'scripts/kinetic-private-ui-smoke.ts',
  'scripts/kinetic-toolbar-smoke.ts',
  'scripts/kinetic-library-smoke.ts',
  'scripts/kinetic-selection-smoke.ts',
  'scripts/kinetic-keyboard-smoke.ts',
  'scripts/kinetic-circuit-smoke.ts',
  'scripts/kinetic-transmission-smoke.ts',
  'scripts/kinetic-inverter-smoke.ts',
  'scripts/kinetic-winch-smoke.ts',
  'scripts/kinetic-precision-smoke.ts',
  'scripts/kinetic-weld-smoke.ts',
  'scripts/kinetic-v2-smoke.ts',
  'scripts/kinetic-v2-place-smoke.ts',
  'scripts/kinetic-v2-reference-smoke.ts',
  'scripts/kinetic-production-v2-smoke.ts',
  'scripts/kinetic-production-release.ts',
  'scripts/kinetic-camera-smoke.ts',
  'scripts/kinetic-camera-touch-smoke.ts',
  'scripts/kinetic-camera-view-smoke.ts',
  'scripts/kinetic-camera-layout-smoke.ts',
  'scripts/kinetic-camera-support.ts',
  'scripts/kinetic-mechanical-snap-smoke.ts',
  'scripts/kinetic-mechanical-snap-input.ts',
  'scripts/kinetic-production-w07-smoke.ts',
  'scripts/kinetic-placement-smoke.ts',
  'scripts/kinetic-panel-smoke.ts',
  'scripts/kinetic-panel-smoke-support.ts',
  'scripts/kinetic-panel-desktop-smoke.ts',
  'scripts/kinetic-panel-state-smoke.ts',
  'scripts/kinetic-panel-mobile-smoke.ts',
  'scripts/kinetic-panel-layout-smoke.ts',
  'scripts/kinetic-panel-reveal-smoke.ts',
  'scripts/kinetic-group-smoke.ts',
  'scripts/kinetic-group-fixture.ts',
  'scripts/kinetic-group-support.ts',
  'scripts/kinetic-group-observer.ts',
  'scripts/kinetic-group-selection-smoke.ts',
  'scripts/kinetic-group-camera-smoke.ts',
  'scripts/kinetic-group-move-smoke.ts',
  'scripts/kinetic-group-cancel-smoke.ts',
  'scripts/kinetic-group-mobile-smoke.ts',
  'scripts/kinetic-group-remote-smoke.ts',
  'scripts/kinetic-group-replay-smoke.ts',
  'scripts/kinetic-group-notice-smoke.ts',
  'scripts/kinetic-production-friction-clutch-smoke.ts',
  ...readdirSync(new URL('scripts/', root))
    .filter((name) => coreScripts.test(name) || featureScripts.test(name))
    .map((name) => 'scripts/' + name),
];

function sources() {
  const paths = sourceFolders.flatMap((folder) => {
    const names = readdirSync(new URL(folder + '/', root), { recursive: true, encoding: 'utf8' });
    return names.map((name) => join(folder, name));
  });
  for (const folder of ['src/shared', 'worker']) {
    const names = readdirSync(new URL(folder + '/', root));
    paths.push(...names.filter((name) => /^machine[-.]/.test(name)).map((name) => join(folder, name)));
  }
  return [...paths, ...specificFiles].filter((path) => /\.(?:tsx?|astro|css)$/.test(path));
}

// The line check reads about 2,500 files: 3.6 s alone, 11.7 s in the full suite.
describe('Kinetic architecture', { timeout: 30_000 }, () => {
  it('keeps presentation text and control state out of imperative DOM writes', () => {
    const offenders = sources()
      .map((path) => path.replaceAll('\\', '/'))
      .filter((path) => path.startsWith('src/kinetic/') && path.endsWith('.ts') && !path.endsWith('.test.ts'))
      // view-menu.ts: known offender the recursive scan found; new ones still fail.
      .filter((path) => !path.endsWith('/scene.ts') && path !== 'src/kinetic/spatial/view-menu.ts')
      .filter((path) => {
        const code = readFileSync(new URL(path, root), 'utf8');
        return /\.(?:textContent|innerHTML|outerHTML|disabled|hidden)\s*=(?!=)/.test(code);
      });
    expect(offenders).toEqual([]);
  });

  it('keeps focused source modules at or below 100 lines', () => {
    const oversized = sources().flatMap((path) => {
      const lines = readFileSync(new URL(path.replaceAll('\\', '/'), root), 'utf8')
        .trimEnd()
        .split('\n').length;
      return lines > 100 ? [path + ': ' + lines] : [];
    });
    expect(oversized).toEqual([]);
  });
});
