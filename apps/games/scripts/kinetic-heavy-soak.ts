import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { BrowserContext, Page } from 'playwright';
import { createSoakRoom, joinSoakMember, newSoakPage } from './kinetic-heavy-session.ts';
import { commandSoak } from './kinetic-heavy-command.ts';
import { openSoakSockets, soakEvidence, waitSoakPhase } from './kinetic-heavy-peer.ts';

export async function heavySoak(source: Page) {
  const origin = new URL(source.url());
  assert.ok(origin.protocol === 'http:' && origin.hostname === '127.0.0.1', 'Heavy soak is local-only');
  const browser = source.context().browser();
  assert.ok(browser);
  const contexts: BrowserContext[] = [];
  const pages: Page[] = [];
  const nextPage = async () => {
    const context = await browser.newContext();
    contexts.push(context);
    const page = await newSoakPage(context, origin.origin);
    pages.push(page);
    return page;
  };
  try {
    const owner = await nextPage();
    const room = await createSoakRoom(owner);
    const identities = new Set([room.owner]);
    await openSoakSockets(owner, room.path, room.owner);
    for (let i = 1; i < 6; i++) {
      const guest = await nextPage();
      const participant = await joinSoakMember(owner, guest, room.path);
      assert.ok(!identities.has(participant), 'Independent authenticated participant');
      identities.add(participant);
      await openSoakSockets(guest, room.path, participant);
    }
    await commandSoak(owner, 'play');
    await Promise.all(pages.map((page) => waitSoakPhase(page, 'running')));
    await delay(20000);
    await Promise.all(pages.map((page) => waitSoakPhase(page, 'running')));
    await commandSoak(owner, 'pause');
    await Promise.all(pages.map((page) => waitSoakPhase(page, 'paused')));
    const evidence = (await Promise.all(pages.map(soakEvidence))).flat();
    const first = evidence[0]!;
    assert.equal(identities.size, 6);
    assert.equal(evidence.length, 12);
    assert.ok(first.runId, 'Run identity');
    assert.ok(first.frames.length >= 40, 'Sustained frame delivery');
    for (const peer of evidence) {
      assert.equal(peer.failure, undefined);
      assert.equal(peer.runId, first.runId);
      assert.deepEqual(peer.frames, first.frames, 'Identical ordered frame sequence');
      assert.ok(peer.started !== undefined && peer.finished !== undefined);
      assert.ok(peer.finished - peer.started >= 19900, 'Twenty seconds of running simulation');
    }
    const elapsedMs = first.finished! - first.started!;
    const bytes = first.frames.reduce((sum, frame) => sum + Buffer.byteLength(frame), 0);
    const bytesPerSecond = Math.ceil((bytes * 1000) / elapsedMs);
    assert.ok(bytesPerSecond <= 64 * 1024, 'Mean frame payload stays within 64 KiB/s');
    console.info(
      'KINETIC_HEAVY_SOCKET_SOAK',
      JSON.stringify({
        parts: 240,
        participants: identities.size,
        sockets: evidence.length,
        elapsedMs,
        frames: first.frames.length,
        bytesPerSecond,
        identical: true,
      }),
    );
  } finally {
    // Closing all contexts closes every socket, even after failed invitation or assertion.
    await Promise.all(contexts.map((context) => context.close()));
  }
}
