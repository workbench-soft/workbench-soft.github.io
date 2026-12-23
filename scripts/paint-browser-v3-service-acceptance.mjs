import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { joinRoom, roomInvite, shareRoom, waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { browserDiagnostics } from './paint-browser-diagnostics.mjs';
import { verifyV2DefaultInV3Harness, versionedHarness } from './paint-browser-versioned-harness.mjs';
import { verifyLostV3Correction } from './paint-browser-v3-lost-correction.mjs';
import { verifyV3AutomaticStartup } from './paint-browser-v3-auto-startup.mjs';
import { verifyV3OfflineRaster } from './paint-browser-v3-offline-raster.mjs';
import { verifyV3OpenedProject } from './paint-browser-v3-opened-project.mjs';
import { verifyV3Resize } from './paint-browser-v3-resize.mjs';
import { verifyV3ServiceLiquify } from './paint-browser-v3-service-liquify.mjs';
import { verifyV3ServiceSmudge } from './paint-browser-v3-service-smudge.mjs';
import { verifyV3RetouchTools } from './paint-browser-v3-retouch-tools.mjs';
import { verifyRejectedV3Resize } from './paint-browser-v3-rejected-resize.mjs';
import { editExposure, replaceV3Generation, waitV3Generation } from './paint-browser-v3-service-actions.mjs';
import { verifyRestoredV3Viewer } from './paint-browser-v3-restored-viewer.mjs';

export async function verifyV3ServiceBrowser(browser, url) {
  const harness = await versionedHarness(browser, url, true);
  const { client, contexts, errors, serviceOrigin, content, dispose } = harness;
  let phase = 'V3 startup recovery';
  try {
    await verifyV3AutomaticStartup(client, serviceOrigin, content);
    phase = 'V3-compatible editor creates V2 by default';
    await verifyV2DefaultInV3Harness(client);
    phase = 'a room made from an opened project accepts strokes';
    await verifyV3OpenedProject(harness);
    phase = 'Liquify converges and reconnects through a real local v3 room';
    await verifyV3ServiceLiquify({ client, url, content, serviceOrigin, errors });
    phase = 'Smudge converges and reconnects through a real local v3 room';
    await verifyV3ServiceSmudge(harness, url);
    phase = 'retouch tools converge and reconnect through a real local v3 room';
    await verifyV3RetouchTools(harness, url);
    let owner = await client();
    phase = 'share and join with correction protocol';
    await shareRoom(owner);
    const editorInvitation = await roomInvite(owner, 'editor');
    const viewerInvitation = await roomInvite(owner, 'viewer');
    let peer = await client({ joinOnly: true, testUpscale: true });
    await joinRoom(peer, editorInvitation, 'Independent editor');
    await waitV3Generation(peer, 1);
    phase = 'offline raster journal replay after saved project reopen';
    peer = await verifyV3OfflineRaster({ editor: peer, peer: owner, url, content, serviceOrigin, errors });
    phase = 'real raster and editable correction commits';
    await draw(owner, '#795c80', { x: 110, y: 70 }, { x: 210, y: 90 });
    await waitRoomSaved(owner);
    const raw = await digest(owner);
    await waitRoomPixels(peer, raw);
    phase = 'correction reply loss and saved project recovery';
    owner = await verifyLostV3Correction({ owner, peer, url, content, serviceOrigin, errors });
    const corrected = await digest(owner);
    assert.notEqual(corrected, raw);
    await waitRoomPixels(peer, corrected);
    const before = await waitV3Generation(owner, 1);
    assert.ok(before.operations > 0, 'A real raster operation awaits compaction');
    assert.equal(before.entries.length, 1);
    assert.equal(before.entries[0][1].author, before.memberId);
    assert.equal(before.entries[0][1].stack.records[0].recipe.values.exposure, 0.5);
    assert.equal(await peer.locator('#undo').isDisabled(), true, 'Peer cannot undo the owner’s correction');
    phase = 'owner checkpoint and peer reopen';
    await replaceV3Generation(owner, 'Save a checkpoint', 'Save checkpoint and reset undo history');
    const checkpoint = await waitV3Generation(owner, 2);
    assert.equal(checkpoint.operations, 0);
    assert.deepEqual(checkpoint.layers, before.layers);
    assert.deepEqual(checkpoint.entries, before.entries, 'Checkpoint preserves correction identities and parameters');
    await waitRoomPixels(owner, corrected);
    assert.equal(await owner.locator('#undo').isDisabled(), true);
    await peer.getByRole('button', { name: 'Reconnect', exact: true }).click();
    await waitV3Generation(peer, 2);
    await waitRoomPixels(peer, corrected);
    phase = 'editor restores retained correction';
    await editExposure(owner, 0.9);
    const changed = await digest(owner);
    assert.notEqual(changed, corrected);
    await waitRoomPixels(peer, changed);
    await replaceV3Generation(peer, 'Restore this version', 'Replace shared artwork');
    const restored = await waitV3Generation(peer, 3);
    assert.deepEqual(restored.entries, before.entries, 'Restore preserves the retained editable correction');
    assert.deepEqual(restored.layers, before.layers);
    await waitRoomPixels(peer, corrected);

    phase = 'editor resizes and owner restores the editable original';
    await verifyV3Resize(peer, owner, corrected);
    phase = 'rejected resize after interrupted submission and competing peer edit';
    const canonical = await verifyRejectedV3Resize({ editor: peer, owner, url, content, serviceOrigin, errors });
    phase = 'fresh touch viewer after full service restart';
    await verifyRestoredV3Viewer(harness, viewerInvitation, before.entries, canonical);
    assert.deepEqual(errors, [], 'V3 collaboration has no uncaught browser errors');
    console.log(
      'V3 Paint: offline replay, correction history, checkpoint, resize, restore, rejected resize recovery and fresh viewer passed',
    );
  } catch (error) {
    const diagnostics = await browserDiagnostics(contexts);
    throw new Error(`V3 Paint failed during ${phase}: ${JSON.stringify(diagnostics)}; ${errors.join('; ')}`, {
      cause: error,
    });
  } finally {
    await dispose();
  }
}
