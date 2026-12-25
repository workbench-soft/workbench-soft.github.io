import { writeFile } from 'node:fs/promises';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyPhoneAccess } from './paint-android-access.mjs';
import { watchHands } from './paint-android-hands.mjs';
import { verifyPhoneRecovery } from './paint-android-recovery.mjs';
import { measurePhoneStrokes, measurePhoneUpscale } from './paint-android-speed.mjs';
import { phoneInput } from './paint-android-input.mjs';
import { verifyPhoneStrokes } from './paint-android-strokes.mjs';
import { openPhoneTab, shell } from './paint-android-tab.mjs';

// Checks a built Paint on the Android phone on USB, in one tab of its Chrome. Leave the phone alone meanwhile.
const { server, url } = await startPaintServer();
const evidence = { phone: await shell('getprop', 'ro.product.model') };
evidence.android = await shell('getprop', 'ro.build.version.release');
const hands = await watchHands();
let tab;
try {
  tab = await openPhoneTab(url);
  await tab.until(() => !!document.querySelector('#layerList .layer-row'), 'the editor');
  await tab.wait(1000);
  evidence.browser = (await tab.evaluate(() => navigator.userAgent)).match(/Chrome\/\S+/)[0];
  const input = await phoneInput(tab);
  const only = process.env.PAINT_ANDROID_STEPS?.split(',');
  const steps = { strokes: verifyPhoneStrokes, recovery: verifyPhoneRecovery, access: verifyPhoneAccess };
  for (const [name, step] of Object.entries({ ...steps, speed: measurePhoneStrokes, upscale: measurePhoneUpscale })) {
    if (only && !only.includes(name)) continue;
    evidence[name] = (await step(tab, input)) ?? 'passed';
    console.log(`${name}: ${JSON.stringify(evidence[name])}`);
  }
  if (tab.errors.length) throw new Error('Errors on the page: ' + tab.errors.join('; '));
  evidence.passed = true;
} catch (error) {
  if (!hands.count()) throw error;
  throw new Error(`Someone touched the phone ${hands.count()} times. Run the check again.`, { cause: error });
} finally {
  hands.stop();
  await tab?.close();
  server.close();
  if (process.env.PAINT_ANDROID_EVIDENCE)
    await writeFile(process.env.PAINT_ANDROID_EVIDENCE, JSON.stringify(evidence, null, 2) + '\n');
}
