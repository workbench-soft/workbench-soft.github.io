import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** SafariDriver exposes only one active finger on iOS. Use the simulator's native two-finger gesture. */
export function pinchSimulator() {
  const directory = mkdtempSync(join(tmpdir(), 'paint-pinch-'));
  const { devices } = JSON.parse(execFileSync('xcrun', ['simctl', 'list', 'devices', 'booted', '-j']));
  const phones = Object.values(devices)
    .flat()
    .filter((device) => device.name.startsWith('iPhone'));
  if (phones.length !== 1) throw new Error('Expected one booted iPhone');
  execFileSync('ruby', ['scripts/paint-safari-pinch.rb', directory], { stdio: 'inherit' });
  execFileSync(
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
    { stdio: 'inherit', timeout: 240_000 },
  );
}
