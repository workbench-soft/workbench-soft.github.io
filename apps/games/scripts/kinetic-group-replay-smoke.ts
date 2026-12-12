import { joinFreeWorkshop, workshopSocket } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { parseResumeRequest, parseResumeReceipts } from '../src/shared/machine-resume.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { groupShot, selectGroup } from './kinetic-group-support.ts';
import { assertGroupStates, latest, recordGroup, type GroupWatch } from './kinetic-group-observer.ts';

export async function groupReplaySmoke(source: Page, peers: GroupWatch[], ids: string[]) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const guest = await context.newPage();
  const watch: GroupWatch = { states: [], edits: [], rejected: [], acknowledgements: [] };
  const errors: string[] = [];
  guest.on('pageerror', (error) => errors.push(error.message));
  let commandId = '';
  let dropped = false;
  let queried = false;
  let receivedRev: number | undefined;
  try {
    console.log('Group recovery: forward authoritative states but withhold this group command acknowledgement');
    await guest.routeWebSocket(workshopSocket, (socket) => {
      const server = socket.connectToServer();
      socket.onMessage((message) => {
        recordGroup(watch, 'sent', message);
        const value = JSON.parse(String(message));
        if (value.t === 'edit-command' && value.edit?.t === 'translate-parts') commandId ||= value.commandId;
        if (parseResumeRequest(value)?.pending.includes(commandId)) queried = true;
        server.send(message);
      });
      server.onMessage((message) => {
        const value = JSON.parse(String(message));
        if (value.t === 'edit-ack' && value.commandId === commandId && !dropped) {
          dropped = true;
          return;
        }
        for (const receipt of parseResumeReceipts(value)?.receipts ?? [])
          if (receipt.commandId === commandId && receipt.status === 'committed') receivedRev = receipt.rev;
        recordGroup(watch, 'received', message);
        socket.send(message);
      });
    });
    await joinFreeWorkshop(source, guest);
    await connected(guest);
    await selectGroup(guest, ids);
    const before = latest(watch);
    assert.ok(before.editCapabilities?.includes('translate-parts'));
    const watches = [watch, ...peers];
    const starts = watches.map((item) => item.states.length);
    const peerEdits = peers.map((item) => item.edits.length);
    await guest.locator('#move-up').click();
    await until(
      () => dropped && watches.every((item) => latest(item).rev === before.rev + 1),
      'Group applies once while its receipt is lost',
    );
    await guest.locator('#save-status[data-status="saving"]').waitFor();
    assert.equal(watch.edits.length, 1);
    const original = watch.edits[0];
    assert.equal(original.t, 'edit-command');
    assert.equal(original.v, 1);
    assert.equal(original.expectedRev, before.rev);
    assert.equal(original.edit?.t, 'translate-parts');
    assert.equal(original.edit?.dx, 0);
    assert.equal(original.edit?.dy, -10);
    assert.deepEqual(original.edit?.bases?.map((part) => part.id).toSorted(), ids.toSorted());
    const expected = {
      ...before.design,
      parts: before.design.parts.map((part) => (ids.includes(part.id) ? { ...part, y: part.y - 10 } : part)),
    };
    assertGroupStates(before, expected, watches, starts);
    console.log('Group recovery: reload queries the original command ID and settles its committed receipt');
    await guest.reload();
    await connected(guest);
    await openPanel(guest, 'inspector');
    await guest.locator('#save-status[data-status="saved"]').waitFor();
    assert.ok(queried, 'Reconnect requests the original command ID');
    assert.equal(receivedRev, before.rev + 1, 'The original revision is confirmed by the room');
    assert.deepEqual(watch.edits, [original], 'The committed group envelope is never sent twice');
    assertGroupStates(before, expected, watches, starts);
    assert.deepEqual(
      peers.map((item) => item.edits.length),
      peerEdits,
      'Other peers never echo the recovered group',
    );
    assert.deepEqual(watch.rejected, []);
    assert.deepEqual(errors, []);
    await groupShot(guest, 'lost-ack-reload');
    console.log('Group recovery: receipt settled without replay; poses, links and revision stayed unchanged.');
  } finally {
    await context.close();
  }
}
