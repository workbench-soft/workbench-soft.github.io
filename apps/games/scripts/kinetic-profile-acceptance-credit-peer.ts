import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { Browser } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { Workshop } from './kinetic-profile-acceptance-http.ts';

type Snapshot = { level: number; design: Blueprint; won: boolean; roomCompleted: number };
const origin = 'http://127.0.0.1:8787';
const harness = origin + '/kinetic-credit-harness';

export async function openCreditPeer(browser: Browser, workshop: Workshop) {
  const context = await browser.newContext();
  const name = 'kinetic_member_v1';
  assert.ok(workshop.credential.startsWith(name + '='));
  await context.addCookies([
    {
      name,
      value: workshop.credential.slice(name.length + 1),
      domain: '127.0.0.1',
      path: workshop.path,
      httpOnly: true,
      secure: true,
      sameSite: 'Strict',
    },
  ]);
  const page = await context.newPage();
  // A same-origin document without app startup or another workshop allocation.
  await page.route(harness, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Credit acceptance</title>' }),
  );
  await page.goto(harness);
  const handle = await page.evaluateHandle((path) => {
    const socket = new WebSocket('ws://127.0.0.1:8787' + path);
    const peer = { socket, snapshot: null as Snapshot | null, count: 0, failed: false };
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(String(event.data)) as Snapshot & { t: string; count?: number };
      if (message.t === 'state') peer.snapshot = message;
      if (message.t === 'state' || message.t === 'peers') peer.count = message.count ?? peer.count;
    });
    socket.addEventListener('error', () => (peer.failed = true));
    socket.addEventListener('close', () => (peer.failed = true));
    return peer;
  }, workshop.path);
  return {
    read: () => handle.evaluate(({ snapshot, count, failed }) => ({ snapshot, count, failed })),
    send: (command: Command) => handle.evaluate((peer, value) => peer.socket.send(JSON.stringify(value)), command),
    close: () => context.close(),
  };
}

type Peer = Awaited<ReturnType<typeof openCreditPeer>>;
export async function waitForCreditPeer(
  peer: Peer,
  check: (snapshot: Snapshot, count: number) => boolean,
  label: string,
) {
  const deadline = Date.now() + 20000;
  do {
    const { snapshot, count, failed } = await peer.read();
    assert.ok(!failed, 'Credit acceptance socket failed: ' + label);
    if (snapshot && check(snapshot, count)) return;
    await delay(100);
  } while (Date.now() < deadline);
  throw Error('Credit acceptance timed out: ' + label);
}
