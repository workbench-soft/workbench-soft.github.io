import { cableCatalogueSmoke } from './kinetic-cable-catalogue-smoke.ts';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { frictionClutchSmoke } from './kinetic-friction-clutch-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA, 'Production smoke runs the deployed source');
await verifyProductionRelease(sourceSha);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  assert.equal((await a.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
  await connected(a);
  assert.equal((await b.goto(a.url()))?.status(), 200);
  await connected(b);
  await frictionClutchSmoke(a, b);
  await cableCatalogueSmoke(a, b);
  assert.deepEqual(errors, []);
  await verifyProductionRelease(sourceSha);
  console.log(
    JSON.stringify(
      {
        check: 'kinetic-w03-mechanical-catalogue-production',
        sourceSha,
        origin,
        passed: [
          'real placement and keyboard connections',
          'shared torque setting',
          'touch engagement and physical slip',
          'release and coasting',
          'paused reconnect and reset',
          '2D and accelerated 3D',
          'both clutch victories and the W03 mechanical lesson victories',
          'connection and victory persistence on reconnect',
          'mobile mechanical editor axe scan',
          'live release before and after',
        ],
        devices: ['desktop browser', 'mobile browser emulation'],
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
