import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { startPaintServer } from './paint-browser-server.mjs';
import { observePinch } from './paint-safari-pinch-page.mjs';

/** SafariDriver exposes only one active finger on iOS. Use the simulator's native two-finger gesture. */
export async function pinchSimulator() {
  const { server, url } = await startPaintServer({ observePage: observePinch });
  try {
    await runPinch(url);
  } finally {
    server.close();
  }
}

async function runPinch(url) {
  const directory = mkdtempSync(join(tmpdir(), 'paint-pinch-'));
  const { devices } = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'booted', '-j']));
  const phones = Object.values(devices)
    .flat()
    .filter((device) => device.name.startsWith('iPhone'));
  if (phones.length !== 1) throw new Error('Expected one booted iPhone');
  execFileSync('xcrun', ['simctl', 'openurl', phones[0].udid, url]);
  execFileSync('ruby', ['scripts/paint-safari-pinch.rb', directory], { stdio: 'inherit' });
  const test = spawn(
    'xcodebuild',
    [
      'test',
      '-project',
      join(directory, 'Paint.xcodeproj'),
      '-scheme',
      'PaintPinch',
      '-destination',
      'platform=iOS Simulator,id=' + phones[0].udid,
      '-parallel-testing-enabled',
      'NO',
      '-derivedDataPath',
      join(directory, 'build'),
    ],
    { stdio: 'inherit', timeout: 720_000 },
  );
  const [code, signal] = await once(test, 'close');
  if (code !== 0) throw new Error(`Native pinch failed: ${signal ?? code}`);
}
