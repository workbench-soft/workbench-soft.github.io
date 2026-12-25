import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browserDiagnostics } from './paint-browser-diagnostics.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { versionedHarness } from './paint-browser-versioned-harness.mjs';
import { verifyV3StrokeUnderWay } from './paint-browser-v3-offline-gesture.mjs';
import { verifyV3LostStroke } from './paint-browser-v3-offline-lost.mjs';
import { verifyV3OfflineQueue } from './paint-browser-v3-offline-queue.mjs';
import { verifyV3ServiceBackup } from './paint-browser-v3-service-backup.mjs';
import { verifyV3ServiceDisjoint } from './paint-browser-v3-service-disjoint.mjs';
import { verifyV3ServiceLayers } from './paint-browser-v3-service-layers.mjs';
import { verifyV3ServiceLifecycle } from './paint-browser-v3-service-lifecycle.mjs';
import { verifyV3ServicePreview } from './paint-browser-v3-service-preview.mjs';
import { verifyV3ServiceSmart } from './paint-browser-v3-service-smart.mjs';
import { verifyV3ServiceText } from './paint-browser-v3-service-text.mjs';
import { verifyV3ServiceTransform } from './paint-browser-v3-service-transform.mjs';

const steps = {
  backup: verifyV3ServiceBackup,
  preview: verifyV3ServicePreview,
  smart: verifyV3ServiceSmart,
  layers: verifyV3ServiceLayers,
  lifecycle: verifyV3ServiceLifecycle,
  disjoint: verifyV3ServiceDisjoint,
  offline: verifyV3OfflineQueue,
  lost: verifyV3LostStroke,
  gesture: verifyV3StrokeUnderWay,
  text: verifyV3ServiceText,
  transform: verifyV3ServiceTransform,
};

/** Editor actions in V3 rooms, each against a room of its own on the local Worker. */
export async function verifyV3ServiceEditing(browser, url, only = Object.keys(steps)) {
  for (const name of only) {
    const harness = await versionedHarness(browser, url, true);
    try {
      await steps[name](harness, url);
      assert.deepEqual(harness.errors, [], 'V3 editing has no uncaught browser errors');
    } catch (error) {
      const diagnostics = await browserDiagnostics(harness.contexts);
      throw new Error(`V3 editing failed during ${name}: ${JSON.stringify(diagnostics)}`, { cause: error });
    } finally {
      await harness.dispose();
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
  const { server, url } = await startPaintServer();
  const browser = await chromium.launch({ headless: true });
  try {
    await verifyV3ServiceEditing(browser, url, process.argv.length > 2 ? process.argv.slice(2) : undefined);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
