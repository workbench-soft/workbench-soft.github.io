import { spawn } from 'node:child_process';
export const repository = 'workbench-soft/workbench-soft.github.io';
export function execute(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      shell: false,
      env: command === 'gh' ? { ...process.env, GH_HOST: 'github.com' } : process.env,
      stdio: [options.input === undefined ? 'inherit' : 'pipe', options.capture ? 'pipe' : 'inherit', 'inherit'],
    });
    let output = '';
    child.stdout?.on('data', (chunk) => {
      output += chunk;
    });
    child.on('error', () => reject(new Error(`Could not run ${command}. Install it and retry.`)));
    child.on('close', (code) =>
      code === 0 ? resolve(output.trim()) : reject(new Error(`${command} exited with status ${code}.`)),
    );
    if (options.input !== undefined) {
      child.stdin.on('error', () => reject(new Error(`Could not send input to ${command}.`)));
      child.stdin.end(options.input);
    }
  });
}
export async function ghJson(args) {
  return JSON.parse(await execute('gh', args, { capture: true }));
}
export async function openBrowser(url) {
  if (process.platform === 'darwin') await execute('open', [url]);
  else if (process.platform === 'win32') await execute('rundll32.exe', ['url.dll,FileProtocolHandler', url]);
  else await execute('xdg-open', [url]);
}
