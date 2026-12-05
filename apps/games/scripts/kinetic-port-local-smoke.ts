import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { PARTS } from '../src/shared/machine.ts';
import { localReady, localSaved, newLocalProject } from './kinetic-local-project-support.ts';
import { localGroupSnapshot, placeLocalGear } from './kinetic-local-group-support.ts';
import { portActivate, portDestination, portShot, portStart } from './kinetic-port-support.ts';

export async function portLocalSmoke(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, acceptDownloads: true });
  try {
    const page = await context.newPage(),
      sockets: string[] = [],
      errors: string[] = [];
    page.on('websocket', (socket) => sockets.push(socket.url()));
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(new URL('/games/kinetic/?draft=invalid', source.url()).href);
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project unavailable');
    await newLocalProject(page, 'Port authoring acceptance');
    const sourceId = await placeLocalGear(page, 'manualSwitch', PARTS.manualSwitch.name, 400);
    const latch = await placeLocalGear(page, 'setResetLatch', PARTS.setResetLatch.name, 600);
    const before = await localGroupSnapshot(page);
    await portStart(page, latch, 'reset', 'touch');
    await portDestination(page, sourceId, 'signal-out', 'touch');
    await portActivate(page, '#connect-selected', 'touch');
    await localSaved(page);
    const after = await localGroupSnapshot(page);
    assert.equal(after.rev, before.rev + 1, 'One local port connection is exactly one saved project revision');
    assert.deepEqual(after.design.parts, before.design.parts);
    assert.equal(after.design.links.length, 1);
    assert.deepEqual(after.design.links[0], {
      id: after.design.links[0].id,
      from: sourceId,
      to: latch,
      type: 'wire',
      length: 0,
      targetPort: 'reset',
    });
    const address = page.url();
    await page.reload();
    await localReady(page);
    await localSaved(page);
    assert.equal(page.url(), address);
    assert.deepEqual(
      await localGroupSnapshot(page),
      after,
      'Reload restores the exact named port and link ID without another revision',
    );
    await portShot(page, 'local-named-port-recovered');
    assert.deepEqual(sockets, [], 'Local port authoring and persistence never use room sockets');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
