import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { CAMPAIGN_HINT_PATH } from '../src/kinetic/campaign-hint-client.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { expandInspectorTools } from './kinetic-panel-smoke-support.ts';

type SmokePages = (a: Page, b: Page, hintRequests: string[]) => Promise<void>;

// A connected desktop author and mobile peer in one fresh room, the shared start
// of every browser shard. Page errors on either page fail the shard.
export async function withSmokePages(
  browser: Browser,
  origin: string,
  run: SmokePages,
  beforePeer?: (a: Page) => Promise<void>,
) {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    const a = await desktop.newPage();
    const b = await mobile.newPage();
    const hintRequests: string[] = [];
    a.on('request', (request) => {
      if (new URL(request.url()).pathname === CAMPAIGN_HINT_PATH) hintRequests.push(request.url());
    });
    const errors: string[] = [];
    for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
    await a.goto(origin + '/games/kinetic/?resume=1');
    await a.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await dismissFirstVisitTutorial(a);
    await expandInspectorTools(a);
    await beforePeer?.(a);
    await b.goto(a.url());
    await b.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await a.waitForFunction(() => document.getElementById('people')?.textContent === '2 online');
    await expandInspectorTools(b);
    await run(a, b, hintRequests);
    assert.deepEqual(errors, []);
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
