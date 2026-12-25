import { spawn, spawnSync } from 'node:child_process';
import { join } from 'node:path';

const origin = 'http://127.0.0.1:47825';
const marker = () =>
  fetch(`${origin}/__paint_local`, { signal: AbortSignal.timeout(1000) }).then(
    (reply) => (reply.ok ? reply.text() : null),
    () => null,
  );

/** Starts the Paint shortcut of the workspace and waits until it serves the editor. */
export async function startLauncher(workspace, offline) {
  if (await marker()) throw new Error('Close the open Paint server window, then start this script again.');
  const args = ['x', '--', 'node', join(workspace, 'scripts', 'paint-local.ts'), ...(offline ? ['--offline'] : [])];
  // The checks also remove saved models, so they get a folder of their own.
  const models = join(process.env.PAINT_WINDOWS_EVIDENCE, 'models');
  let output = '';
  const child = spawn('mise', args, {
    cwd: workspace,
    env: { ...process.env, PAINT_LOCAL_OPEN: '0', WBS_UPSCALE_MODELS_DIR: models },
    windowsHide: true,
  });
  child.stdout.on('data', (data) => (output += data));
  child.stderr.on('data', (data) => (output += data));
  const stop = async () => {
    // Mise starts Node as a child, so the whole tree of this process has to end.
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    while (await marker()) await new Promise((resolve) => setTimeout(resolve, 250));
  };
  // The first online start installs packages and builds the editor.
  const end = Date.now() + (offline ? 60_000 : 900_000);
  while (Date.now() < end && child.exitCode === null) {
    const running = await marker();
    if (running) return { url: `${origin}/paint/`, origin, marker: running, output: () => output, stop };
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  await stop();
  throw new Error('The Paint launcher did not start.\n' + output.slice(-2000));
}
