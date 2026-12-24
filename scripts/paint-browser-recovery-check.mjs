import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyProjectEncodeFailure } from './paint-browser-project-encode-failure.mjs';
import { verifyProjectVersions } from './paint-browser-project-versions.mjs';
import { verifyInterruptedWrite } from './paint-browser-recovery-crash.mjs';
import { verifyRetouchRecovery } from './paint-browser-recovery-retouch.mjs';
import { verifyRecoveryTwoTabs } from './paint-browser-recovery-two-tabs.mjs';

const checks = {
  encode: verifyProjectEncodeFailure,
  tabs: verifyRecoveryTwoTabs,
  retouch: verifyRetouchRecovery,
  interrupted: verifyInterruptedWrite,
  versions: verifyProjectVersions,
};

/** W04 checks of the compiled editor. They run once per engine, beside the cold restart. */
export async function verifyLocalRecovery(engine, names = Object.keys(checks)) {
  const { server, url } = await startPaintServer();
  const browser = await engine.launch({ headless: true });
  try {
    for (const name of names) await checks[name](browser, url);
  } finally {
    await browser.close();
    server.close();
  }
}

if (import.meta.main) {
  const [engine = 'chromium', ...names] = process.argv.slice(2);
  assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Choose chromium, firefox or webkit.');
  for (const name of names) assert.ok(Object.hasOwn(checks, name), 'Unknown check: ' + name);
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  await verifyLocalRecovery(require('playwright')[engine], names.length ? names : undefined);
}
