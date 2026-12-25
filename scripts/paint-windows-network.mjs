import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const reachable = () =>
  Promise.any(
    ['https://workbench-soft.com/', 'https://github.com/'].map((url) =>
      fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) }),
    ),
  ).then(
    () => true,
    () => false,
  );

/** Asks the elevated helper to switch the network adapters, then checks the real connection. */
export async function switchNetwork(directory, on) {
  if (process.env.PAINT_WINDOWS_KEEP_NETWORK === '1') return { disconnected: false };
  await writeFile(join(directory, on ? 'switch-on' : 'switch-off'), '');
  const end = Date.now() + 90_000;
  while (Date.now() < end) {
    if (existsSync(join(directory, on ? 'is-on' : 'is-off')) && (await reachable()) === on)
      return { disconnected: !on };
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(on ? 'The network did not come back.' : 'The network is still connected.');
}
