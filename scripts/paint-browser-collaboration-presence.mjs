import assert from 'node:assert/strict';
import { collaborationPage, exportEncoded } from './paint-browser-collaboration-utils.mjs';
import { relayPresence } from './paint-browser-collaboration-presence-utils.mjs';
import { verifyPresenceMotion } from './paint-browser-collaboration-presence-motion.mjs';
import { verifyPresenceLifecycle } from './paint-browser-collaboration-presence-lifecycle.mjs';
import { verifyPresenceSelection } from './paint-browser-collaboration-presence-selection.mjs';

export async function verifySharedPresence(browser, url, content) {
  const contexts = await Promise.all([0, 1].map(() => browser.newContext({ viewport: { width: 1280, height: 900 } })));
  const errors = [];
  const name = 'Artist <img src=x onerror=window.presenceInjected=1>';
  try {
    const [first, second] = await Promise.all(
      contexts.map((context) => collaborationPage(context, url, content, errors)),
    );
    assert.equal(await first.evaluate(() => window.paintCollaboration.initializePresence()), true);
    const initial = await exportEncoded(first);
    assert.equal(await second.evaluate((seed) => window.paintCollaboration.initializePresence(seed), initial), true);
    await first.evaluate((name) => window.paintCollaboration.presence.attach(101, { name, color: '#d12475' }), name);
    await second.evaluate(() =>
      window.paintCollaboration.presence.attach(202, { name: 'Second artist', color: '#2266aa' }),
    );
    await relayPresence(first, second);
    await relayPresence(second, first);
    await verifyPresenceSelection(first, second);
    await verifyPresenceMotion(first, second, name);
    await verifyPresenceLifecycle(first, second);
    for (const page of [first, second]) {
      assert.deepEqual(
        await exportEncoded(page),
        initial,
        'Presence samples and canceled previews leave the Y.Doc unchanged',
      );
      assert.equal(await page.locator('#undo').isDisabled(), true, 'Presence creates no local artwork history');
      assert.equal(await page.locator('.shared-participants').count(), 0, 'Detach removes participant UI');
    }
    assert.deepEqual(errors, [], 'No uncaught presence browser errors');
    console.log(
      'Presence committed/keyboard selections, cursor/tool/live preview, pan/zoom, safe stable participants, viewer and lifecycle checks passed (test channel)',
    );
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
}
