import assert from 'node:assert/strict';
import { editorSmoke } from './kinetic-editor-smoke.ts';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { runControlSmoke } from './kinetic-run-smoke.ts';
import { traceReplaySmoke } from './kinetic-trace-smoke.ts';
import { placementPreviewSmoke } from './kinetic-placement-preview-smoke.ts';
import { arrangeSmoke } from './kinetic-arrange-smoke.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { inspectorExperienceSmoke } from './kinetic-inspector-experience-smoke.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

// Only fresh browser contexts and disposable rooms, never a user's workshop.
const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.match(sourceSha, /^[a-f0-9]{40}$/);
if (process.env.KINETIC_RELEASE_SHA) assert.equal(sourceSha, process.env.KINETIC_RELEASE_SHA);
await verifyProductionRelease(sourceSha);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  await inspectorExperienceSmoke(browser, origin);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  assert.equal((await a.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
  await connected(a);
  assert.equal((await b.goto(a.url()))?.status(), 200);
  await connected(b);
  await traceReplaySmoke(a);
  await runControlSmoke(a);
  await placementPreviewSmoke(a);
  await editorSmoke(a, b);
  await arrangeSmoke(a);
  await verifyProductionRelease(sourceSha);
  console.log(
    JSON.stringify(
      {
        check: 'kinetic-w07-production',
        sourceSha,
        origin,
        passed: [
          'atomic Run/Pause/Step/rate controls, pending guards and exact durable recovery',
          'camera and touch',
          'mechanical placement and drag',
          'peer coordinates',
          'local preferences',
          'desktop panel resize, collapse and persistence',
          'mobile sheets, native touch cancellation and public reveals',
          'mounted DOM, draft state, focus, six viewports and narrow reflow',
          'native multi-selection, atomic group translation and peer cancellation',
          'group fit, 3D selection, touch, locked fixtures and paused guards',
          'lost group acknowledgement, reload and exact durable replay without a second revision',
          'author-safe Undo/Redo, atomic linked restoration, unrelated peers and ABA conflict protection',
          'persistent history, lost Undo ACK and capability return, explicit revision-conflict review',
          'native history keyboard/touch controls, text isolation, phase guards and responsive accessibility',
          'atomic Delete/Duplicate/Copy/Paste with exact internal links/settings and author-safe history',
          'deployed group copy/delete recovery, keyboard/touch and responsive viewports',
          'native clipboard/fallback, async-context guards, lost insertion ACK and exact replay',
          '30-part keyboard/touch construction, 100-part export/restore/copy/undo and local fragment persistence',
          'catalogue material/purpose search, unavailable discovery, accessible details and measured DOM costs',
          'angle and size preview, visible-centre placement, native drag/touch, durable confirmation and stale-intent guards',
          'atomic alignment, evenly spaced centres and rigid rotation with exact internal/external links and history',
          'native 2D/3D rotation handles, peer/phase/touch cancellation, locale numeric input and exact durable replay',
          'arrangement responsive WCAG 2.2 AA automated checks and local saved revision recovery',
          'private opt-in inspection, isolated replay capture/import/export/seek and bounded local library',
          'read-only viewer and offline replay, cancellation/errors, keyboard/touch and measured canvas/readout costs',
          'live build identity before and after',
          'typed port authoring, authoritative snap, named inputs, peer occupancy, durable replay and local persistence',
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
