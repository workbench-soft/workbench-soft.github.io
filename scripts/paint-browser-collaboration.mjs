import assert from 'node:assert/strict';
import { verifySharedAccess } from './paint-browser-collaboration-access.mjs';
import { verifySharedEditing } from './paint-browser-collaboration-editing.mjs';
import { verifySharedLifecycle } from './paint-browser-collaboration-lifecycle.mjs';
import { verifySharedInteractions } from './paint-browser-collaboration-interactions.mjs';
import { verifySharedStatus } from './paint-browser-collaboration-status.mjs';
import { verifyLocalRecoveryBeforeSharing } from './paint-browser-collaboration-recovery.mjs';
import { verifySharedLayers } from './paint-browser-collaboration-layers.mjs';
import { verifySharedPresence } from './paint-browser-collaboration-presence.mjs';
import { verifyLiquifyUnavailableInRoom } from './paint-browser-liquify-shared.mjs';
import {
  collaborationBundle,
  collaborationPage,
  digest,
  draw,
  exportEncoded,
} from './paint-browser-collaboration-utils.mjs';

export async function verifyCollaboration(browser, url) {
  const content = await collaborationBundle();
  const contexts = [];
  const errors = [];
  const newContext = async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: true });
    contexts.push(context);
    return context;
  };
  try {
    const first = await collaborationPage(await newContext(), url, content, errors);
    const second = await collaborationPage(await newContext(), url, content, errors);
    await first.evaluate(() => localStorage.setItem('paint-browser-context', 'first'));
    assert.equal(await second.evaluate(() => localStorage.getItem('paint-browser-context')), null);
    const blankPixels = await digest(first);
    await draw(first, '#663399', { x: 120, y: 80 }, { x: 220, y: 80 });
    const localPixels = await digest(first);
    assert.notEqual(localPixels, blankPixels);
    assert.equal(await first.evaluate(() => window.paintCollaboration.initialize()), true);
    assert.equal(
      await second.evaluate((seed) => window.paintCollaboration.initialize(seed), await exportEncoded(first)),
      true,
    );
    assert.equal(await digest(first), blankPixels, 'Shared attachment renders the supplied immutable base');

    if (process.env.PAINT_BROWSER_DIST === '1') {
      await verifySharedStatus(first);
      await verifyLiquifyUnavailableInRoom(first, () => first.evaluate(() => window.paintCollaboration.rasterCount()));
    }
    await verifySharedEditing(first, second);
    await verifySharedInteractions(first, second);
    await verifySharedAccess(second);
    const restored = await verifySharedLifecycle(first, second, localPixels, blankPixels);
    await Promise.all(contexts.map((context) => context.close()));
    contexts.length = 0;

    const fresh = await collaborationPage(await newContext(), url, content, errors);
    assert.equal(await fresh.evaluate((seed) => window.paintCollaboration.initialize(seed), restored.encoded), true);
    assert.equal(
      await digest(fresh),
      restored.sharedPixels,
      'Fresh isolated browser restores serialized shared pixels',
    );
    assert.equal(await fresh.locator('#undo').isDisabled(), true);
    assert.deepEqual(errors, [], 'No uncaught browser collaboration errors');
    await verifyLocalRecoveryBeforeSharing(browser, url, content);
    await verifySharedLayers(browser, url, content);
    await verifySharedPresence(browser, url, content);
    console.log(
      'Two isolated Paint engines: raster convergence, local-only undo, queued projection, reconnect, viewer gates and local restoration passed (test relay; no production service claim)',
    );
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
}
