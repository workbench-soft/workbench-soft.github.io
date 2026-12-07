import WebSocket from 'ws';
import { assert } from './fixture-bytes.mjs';
import { successful } from './room-fixture.mjs';
export async function socket(service, f, token, protocol = 'paint.v1') {
  const ticket = await successful(await service.request(f.path + '/tickets', { method: 'POST', token }));
  const address = new URL('/v1' + f.path + '/socket', await service.runtime.ready);
  address.protocol = 'ws:';
  const ws = new WebSocket(address, [protocol, 'ticket.' + ticket.ticket], {
    origin: service.origin,
    closeTimeout: 200,
  });
  const messages = [];
  const waiters = new Set();
  let closed = null;
  ws.addEventListener('message', (event) => {
    messages.push(JSON.parse(String(event.data)));
    for (const notify of waiters) notify();
  });
  ws.addEventListener('close', (event) => {
    closed = event.code;
    for (const notify of waiters) notify();
  });
  await new Promise((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  assert.equal(ws.protocol, protocol);
  const wait = (predicate, timeout = 5000) =>
    new Promise((resolve, reject) => {
      let timer;
      const check = () => {
        const index = messages.findIndex(predicate);
        if (index >= 0) {
          clearTimeout(timer);
          waiters.delete(check);
          resolve(messages.splice(index, 1)[0]);
        }
      };
      timer = setTimeout(() => {
        waiters.delete(check);
        reject(
          new Error('Timed out waiting for socket message; closed=' + closed + ', queued=' + JSON.stringify(messages)),
        );
      }, timeout);
      waiters.add(check);
      check();
    });
  const waitClosed = () =>
    closed === null
      ? new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Socket did not close')), 5000);
          ws.once('close', (code) => {
            clearTimeout(timer);
            resolve(code);
          });
        })
      : Promise.resolve(closed);
  return {
    ws,
    ticket,
    wait,
    waitClosed,
    messages,
    send: (body) => ws.send(JSON.stringify(body)),
    get closed() {
      return closed;
    },
    close: () => ws.close(1000, 'test finished'),
  };
}
