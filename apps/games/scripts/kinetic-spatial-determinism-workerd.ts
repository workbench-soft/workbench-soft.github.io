// Runs the determinism Worker under `wrangler dev` and returns its report, or undefined after 120 s.
// The shell starts pnpm, wrangler and workerd, so the whole tree goes at the end. Killing only the
// shell left workerd running on Linux, and the gate hung until the CI job timeout.
import { execFileSync, spawn } from 'node:child_process';

type Report = Record<string, string[]>;

export async function workerdReport(wrangler: string[], cwd: string): Promise<Report | undefined> {
  const port = 8790 + Math.floor(Math.random() * 100);
  const windows = process.platform === 'win32';
  const dev = spawn('pnpm', [...wrangler, 'dev', '--port', String(port)], {
    cwd,
    shell: true,
    // Its own process group on POSIX, so one signal reaches every process under the shell.
    detached: !windows,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  try {
    for (let attempt = 0; attempt < 120; attempt++) {
      const report = await fetch(`http://127.0.0.1:${port}/`).then(
        (r) => (r.ok ? (r.json() as Promise<Report>) : undefined),
        () => undefined,
      );
      if (report) return report;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    return undefined;
  } finally {
    if (windows) execFileSync('taskkill', ['/pid', String(dev.pid), '/t', '/f']);
    else process.kill(-dev.pid!, 'SIGKILL');
  }
}
