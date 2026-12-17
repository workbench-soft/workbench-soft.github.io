import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { verifyPaintShell } from './paint-browser-shell.mjs';
import { verifyRecentClipboard } from './paint-browser-recent-clipboard.mjs';
import { verifyPhotoDropZone } from './paint-browser-drop-zone.mjs';
import { verifyFileDrop } from './paint-browser-file-drop.mjs';
import { verifyLargePhoto } from './paint-browser-large-photo.mjs';
import { verifyLargePortraitPhoto } from './paint-browser-large-photo-portrait.mjs';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { verifyPaintFunctionalChecks } from './paint-browser-functional-checks.mjs';
import { verifyPaintInteractionChecks } from './paint-browser-interaction-checks.mjs';
import { verifyViewportMotion } from './paint-browser-viewport.mjs';
import { verifyOfflineColdRestart } from './paint-browser-offline-cold-restart.mjs';
import { verifyLiquifyRasterHistory } from './paint-browser-liquify.mjs';
import { verifyLiquifyPreparedPatch } from './paint-browser-liquify-prepared-patch.mjs';
import { verifyLiquifyPreviewDom } from './paint-browser-liquify-dom.mjs';
import { verifyLiquifyMountedPreview } from './paint-browser-liquify-mount.mjs';
import { verifyLiquifyMountedSession } from './paint-browser-liquify-session.mjs';
import { verifyLiquifyEditorPort } from './paint-browser-liquify-port.mjs';
import { verifyLiquifyPanel } from './paint-browser-liquify-panel.mjs';
import { verifyLiquifyApplyGuards } from './paint-browser-liquify-apply-guards.mjs';
import { verifyLiquifyEditorHistory } from './paint-browser-liquify-editor-history.mjs';
import { verifyRetouchPalette } from './paint-browser-retouch-palette.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const { server, url } = await startPaintServer();
let browser;
let offline;
try {
  if (process.env.PAINT_BROWSER_OFFLINE === '1') offline = await startOfflineProxy(url);
  browser = await chromium.launch({ headless: true, proxy: offline?.proxy });
  await offline?.verify(browser);
  const { page, errors } = await bootstrapPaintPage(browser, url);
  await verifyPaintShell(page);
  await verifyLiquifyEditorPort(page);
  await verifyLiquifyEditorHistory(browser, url);
  await verifyLiquifyRasterHistory(page);
  await verifyLiquifyPreparedPatch(page);
  await verifyLiquifyPreviewDom(browser);
  await verifyLiquifyMountedPreview(browser);
  await verifyLiquifyMountedSession(browser);
  if (process.env.PAINT_BROWSER_DIST === '1') {
    await verifyLiquifyPanel(browser, url, axe);
    await verifyRetouchPalette(browser, url, axe);
    await verifyLiquifyApplyGuards(browser, url);
  }
  await verifyRecentClipboard(browser, url);
  await verifyFileDrop(browser, url);
  await verifyLargePhoto(browser, url);
  await verifyLargePortraitPhoto(browser, url);
  await verifyPhotoDropZone(browser, url);
  const audit = await createPaintAudit(page, axe);
  await verifyPaintFunctionalChecks({ browser, url, page, axe, audit });
  await verifyPaintInteractionChecks(page, audit);
  await verifyViewportMotion(browser, url);
  assert.deepEqual(errors, [], 'No uncaught browser errors');
} finally {
  await browser?.close();
  offline?.close();
  server.close();
}
if (offline) await verifyOfflineColdRestart(chromium);
console.log('Paint browser checks passed');
