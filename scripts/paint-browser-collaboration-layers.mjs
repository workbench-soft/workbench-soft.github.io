import assert from 'node:assert/strict';
import { collaborationPage, exportEncoded } from './paint-browser-collaboration-utils.mjs';
import { verifySharedLayerProperties } from './paint-browser-collaboration-layer-properties.mjs';
import { verifySharedLayerHistory } from './paint-browser-collaboration-layer-history.mjs';
import { verifySharedLayerGestures } from './paint-browser-collaboration-layer-gestures.mjs';
import { verifySharedLayerAccess } from './paint-browser-collaboration-layer-access.mjs';

export async function verifySharedLayers(browser, url, content) {
  for (const verify of [
    verifySharedLayerProperties,
    verifySharedLayerHistory,
    verifySharedLayerGestures,
    verifySharedLayerAccess,
  ]) {
    const contexts = await Promise.all(
      [0, 1].map(() => browser.newContext({ viewport: { width: 1280, height: 900 } })),
    );
    const errors = [];
    try {
      const [first, second] = await Promise.all(
        contexts.map((context) => collaborationPage(context, url, content, errors)),
      );
      assert.equal(await first.evaluate(() => window.paintCollaboration.initialize(undefined, 'editor', 3)), true);
      assert.equal(
        await second.evaluate((seed) => window.paintCollaboration.initialize(seed), await exportEncoded(first)),
        true,
      );
      await verify(first, second);
      assert.deepEqual(errors, [], verify.name + ': no uncaught browser errors');
      for (const page of [first, second])
        assert.deepEqual(
          await page.evaluate(() => window.paintCollaboration.errors()),
          [],
          verify.name + ': no controller errors',
        );
    } finally {
      await Promise.all(contexts.map((context) => context.close()));
    }
  }
  console.log(
    'Shared existing-layer sidebar properties, ordering, mixed local history, remote cancellation and viewer gates passed',
  );
}
