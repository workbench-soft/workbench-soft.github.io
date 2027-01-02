import { writeFile } from 'node:fs/promises';
import { verifyCalculatedPixels } from './paint-browser-exact-calculated.mjs';
import { verifyExactHistory } from './paint-browser-exact-history.mjs';
import { verifyExactSave } from './paint-browser-exact-save.mjs';
import { verifyExactText } from './paint-browser-exact-text.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyProductionRetouch } from './paint-browser-production-retouch.mjs';
import { launchSafari } from './paint-safari-browser.mjs';
import { verifySafariColor } from './paint-safari-color.mjs';
import { verifySafariRecovery } from './paint-safari-recovery.mjs';
import { verifySafariAccess } from './paint-safari-access.mjs';
import { pinchSimulator } from './paint-safari-pinch.mjs';
import { verifySafariTouch } from './paint-safari-touch.mjs';

// Checks a built Paint in the real Safari of a Mac, or in Safari of the iPhone simulator.
const target = process.argv[2] ?? 'mac';
const only = process.env.PAINT_SAFARI_STEPS && process.env.PAINT_SAFARI_STEPS.split(',').map((name) => name.trim());
const steps = {
  history: verifyExactHistory,
  save: verifyExactSave,
  text: verifyExactText,
  calculated: verifyCalculatedPixels,
  retouch: verifyProductionRetouch,
  color: verifySafariColor,
  recovery: verifySafariRecovery,
  ...(['iphone', 'phone'].includes(target) && { access: verifySafariAccess, touch: verifySafariTouch }),
};
for (const name of only || []) {
  if (!Object.hasOwn(steps, name)) throw new Error(`Unknown ${target} check: ${name}`);
}
const { server, url } = await startPaintServer();
const browser = await launchSafari(target).catch((error) => {
  server.close();
  throw error;
});
const failures = [];
try {
  for (const [name, verify] of Object.entries(steps)) {
    if (only && !only.includes(name) && !(name === 'access' && only.includes('touch'))) continue;
    const start = performance.now();
    try {
      await verify(browser, url, server, target);
      console.log(`${target} ${name}: passed in ${Math.round((performance.now() - start) / 1000)} s`);
    } catch (error) {
      failures.push(name);
      console.error(`${target} ${name}: FAILED`, error);
      const picture = await browser.screenshot().catch(() => '');
      await writeFile(`safari-${target}-${name}.png`, Buffer.from(picture, 'base64'));
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (target === 'iphone' && (!only || only.includes('touch'))) await pinchSimulator();
if (failures.length) throw new Error(`${target} failed: ${failures.join(', ')}`);
