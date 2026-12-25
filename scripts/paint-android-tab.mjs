import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const adb = process.env.PAINT_ADB ?? 'adb';
export const shell = async (...args) => (await run(adb, ['shell', ...args])).stdout.trim();
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Talks to one tab through its own DevTools socket, so the person's other tabs stay unread. */
async function connect(address) {
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error('The tab refused the DevTools connection.'));
  });
  let last = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data);
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description);
    if (!pending.has(id)) return;
    const { resolve, reject } = pending.get(id);
    pending.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      pending.set((last += 1), { resolve, reject });
      socket.send(JSON.stringify({ id: last, method, params }));
    });
  return { send, errors, close: () => socket.close() };
}

/** Opens the page in a new Chrome tab of the phone. The USB cable carries its requests to this PC. */
export async function openPhoneTab(url) {
  const { port } = new URL(url);
  await run(adb, ['reverse', `tcp:${port}`, `tcp:${port}`]);
  const { stdout } = await run(adb, ['forward', 'tcp:0', 'localabstract:chrome_devtools_remote']);
  const devtools = `127.0.0.1:${stdout.trim()}`;
  await shell('am', 'start', '-a', 'android.intent.action.VIEW', '-d', url, 'com.android.chrome');
  let target;
  for (let tries = 0; !target && tries < 60; tries += 1) {
    await wait(500);
    const tabs = await (await fetch(`http://${devtools}/json/list`)).json();
    target = tabs.find((tab) => tab.type === 'page' && tab.url === url);
  }
  assert.ok(target, 'Chrome on the phone opened the page');
  const tab = await connect(`ws://${devtools}/devtools/page/${target.id}`);
  await tab.send('Runtime.enable');
  const evaluate = async (work, ...args) => {
    const expression = `(${work})(...${JSON.stringify(args)})`;
    const options = { expression, awaitPromise: true, returnByValue: true, userGesture: true };
    const { result, exceptionDetails } = await tab.send('Runtime.evaluate', options);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const until = async (check, label, ...args) => {
    for (const end = Date.now() + 60_000; Date.now() < end; await wait(200))
      if (await evaluate(check, ...args).catch(() => false)) return;
    throw new Error(`The phone did not reach: ${label}`);
  };
  /** Sends a real touch, but stops the check once the person has opened something else. */
  const touch = async (...args) => {
    const focus = await shell('dumpsys window | grep mCurrentFocus');
    const front =
      focus.includes('com.android.chrome') && (await evaluate(() => document.visibilityState === 'visible'));
    assert.ok(front, 'The phone shows something else now. Start the check again when it is free.');
    await shell('input', ...args);
  };
  const cable = (on, through = port, to = through) =>
    run(adb, on ? ['reverse', `tcp:${through}`, `tcp:${to}`] : ['reverse', '--remove', `tcp:${through}`]);
  const close = async () => {
    await fetch(`http://${devtools}/json/close/${target.id}`).catch(() => {});
    tab.close();
    await run(adb, ['forward', '--remove', `tcp:${stdout.trim()}`]).catch(() => {});
    await cable(false).catch(() => {});
  };
  return { ...tab, evaluate, until, touch, cable, close, wait };
}
