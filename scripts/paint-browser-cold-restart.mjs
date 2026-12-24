import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { verifyOfflineColdRestart } from './paint-browser-offline-cold-restart.mjs';
import { verifyLocalRecovery } from './paint-browser-recovery-check.mjs';

const engine = process.argv[2] ?? 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Choose chromium, firefox or webkit.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
await verifyOfflineColdRestart(require('playwright')[engine]);
await verifyLocalRecovery(require('playwright')[engine]);
