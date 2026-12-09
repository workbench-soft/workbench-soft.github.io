import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chromium, type Browser, type BrowserContext } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { verifyProductionRelease } from './kinetic-production-release.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = 'https://games.workbench-soft.com';
const sourceSha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

async function member(browser: Browser, url: string, contexts: BrowserContext[]) {
  const context = await browser.newContext();
  contexts.push(context);
  const page = await context.newPage();
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.endsWith('/membership')) requests.push(request.url());
  });
  assert.equal((await page.goto(url))?.status(), 200);
  await connected(page);
  const membership = requests[0];
  assert.ok(membership, 'The editor must request a room membership');
  return { context, page, membership };
}

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const contexts: BrowserContext[] = [];
try {
  await verifyProductionRelease(sourceSha);
  const first = await member(browser, origin + '/games/kinetic/?new=1', contexts);
  const roomUrl = first.page.url();
  for (let count = 1; count < 12; count++) await member(browser, roomUrl, contexts);
  const thirteenth = await browser.newContext();
  contexts.push(thirteenth);
  const full = await thirteenth.request.post(first.membership, { headers: { Origin: origin } });
  assert.equal(full.status(), 429, 'The thirteenth distinct participant is rejected');
  assert.equal(full.headers()['cache-control'], 'no-store');
  assert.equal(full.headers()['retry-after'], '5');

  const secondRoom = await member(browser, origin + '/games/kinetic/?new=1', contexts);
  const secondTab = await secondRoom.context.newPage();
  assert.equal((await secondTab.goto(secondRoom.page.url()))?.status(), 200);
  await connected(secondTab);
  const thirdTab = await secondRoom.context.request.post(secondRoom.membership, {
    headers: { Origin: origin },
  });
  assert.equal(thirdTab.status(), 429, 'A third socket for one participant is rejected');
  assert.equal(thirdTab.headers()['cache-control'], 'no-store');
  assert.equal(thirdTab.headers()['retry-after'], '5');
  await verifyProductionRelease(sourceSha);
  console.log(
    JSON.stringify(
      {
        check: 'kinetic-n05-production',
        sourceSha,
        passed: [
          '12 distinct participants connected',
          '13th participant received bounded 429',
          'two tabs for one member connected',
          'third member socket received bounded 429',
        ],
        participants: 12,
        memberSocketLimit: 2,
      },
      null,
      2,
    ),
  );
} finally {
  await Promise.all(contexts.map((context) => context.close()));
  await browser.close();
}
