import assert from 'node:assert/strict';
import { chromium, type Browser, type BrowserContext } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { watchRun } from './kinetic-run-observer.ts';
import { pauseMemberRun, verifyMemberRecovery } from './kinetic-n05-member-recovery.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

async function member(browser: Browser, url: string, contexts: BrowserContext[]) {
  const context = await browser.newContext();
  contexts.push(context);
  const page = await context.newPage();
  const watch = watchRun(page);
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.endsWith('/membership')) requests.push(request.url());
  });
  assert.equal((await page.goto(url))?.status(), 200);
  await connected(page);
  const membership = requests[0];
  assert.ok(membership, 'The editor must request a room membership');
  return { context, page, watch, membership };
}

export async function verifyN05Browser(origin: string) {
  requireLiveRunner(origin);
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const contexts: BrowserContext[] = [];
  try {
    const first = await member(browser, origin + '/games/kinetic/?new=1', contexts);
    const roomUrl = first.page.url();
    const participants = [first, await member(browser, roomUrl, contexts)];
    const paused = await pauseMemberRun(first);
    const recoveryPeerCounts = [2, 4, 12];
    for (const count of recoveryPeerCounts) {
      while (participants.length < count) participants.push(await member(browser, roomUrl, contexts));
      await verifyMemberRecovery(first, participants[count - 1], count, paused);
    }
    const actors = new Set(participants.map(({ watch }) => watch.actors.at(-1)));
    assert.equal(actors.size, 12, 'All admitted browsers have independent member identities');
    assert.ok(!actors.has(undefined));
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
    return {
      check: 'kinetic-n05-production',
      participants: 12,
      memberSocketLimit: 2,
      recoveryPeerCounts,
      sameMember: true,
      pausedRunPreserved: true,
    };
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await browser.close();
  }
}
