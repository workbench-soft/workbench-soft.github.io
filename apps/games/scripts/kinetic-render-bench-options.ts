import { execFileSync } from 'node:child_process';
import { isIPv4 } from 'node:net';

const flag = (name: string) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
};

export function privateDeviceHost(host: string) {
  if (!isIPv4(host)) return false;
  const [a, b] = host.split('.').map(Number);
  return a === 10 || (a === 172 && b! >= 16 && b! <= 31) || (a === 192 && b === 168);
}

export function checkoutRevision(path: string) {
  const git = (...args: string[]) => execFileSync('git', ['-C', path, ...args], { encoding: 'utf8' }).trim();
  return { sha: git('rev-parse', 'HEAD'), dirty: git('status', '--porcelain').length !== 0 };
}

export function benchOptions() {
  const baseline = flag('--baseline');
  const out = flag('--out');
  const count = Number(flag('--parts') ?? 200);
  const frames = Number(flag('--frames') ?? 120);
  const repeats = Number(flag('--repeats') ?? 1);
  const references = flag('--references');
  const deviceHost = flag('--device-host');
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 240 ||
    !Number.isInteger(frames) ||
    frames < 20 ||
    frames > 120 ||
    !Number.isInteger(repeats) ||
    repeats < 1 ||
    repeats > 10
  )
    throw new Error('Invalid part, frame or repeat count');
  if (process.argv.includes('--device-host') && (!deviceHost || !privateDeviceHost(deviceHost)))
    throw new Error('Device host must be an explicit private IPv4 address on a trusted LAN');
  if (deviceHost && (baseline || references || out))
    throw new Error('Device mode serves only the current checkout; save the report in the device browser');
  return { baseline, out, count, frames, repeats, references, deviceHost };
}
