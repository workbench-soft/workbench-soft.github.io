import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function memberSmoke(page: Page) {
  const room = new URL(page.url()).searchParams.get('room');
  const roomPath = '/games/ws/machine/' + room;
  const initialCookies = await page.context().cookies(new URL(roomPath, page.url()).href);
  const enrolled = initialCookies.some((entry) => entry.name === 'kinetic_member_v1');
  assert.ok(enrolled, 'Editor automatically enrolls');
  const enrollment = await page.evaluate(async (path) => {
    const first = await fetch(path + '/membership', { method: 'POST' });
    const second = await fetch(path + '/membership', { method: 'POST' });
    return { first: first.status, second: second.status, member: await first.json(), resumed: await second.json() };
  }, roomPath);
  assert.equal(enrollment.first, 200);
  assert.equal(enrollment.second, 200);
  assert.equal(enrollment.member.role, 'editor');
  assert.deepEqual(enrollment.resumed, enrollment.member);
  assert.deepEqual(Object.keys(enrollment.member).toSorted(), ['participantId', 'role']);
  const cookies = await page.context().cookies(new URL(roomPath, page.url()).href);
  const cookie = cookies.find((entry) => entry.name === 'kinetic_member_v1');
  assert.ok(cookie?.httpOnly && cookie.secure && cookie.sameSite === 'Strict');
  assert.equal(cookie.path, roomPath);
  const welcome = () =>
    page.evaluate((path) => {
      return new Promise<{ id: string; member: { participantId: string; role: string } }>((resolve, reject) => {
        const url = new URL(path, location.href);
        url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
        const socket = new WebSocket(url);
        const timeout = setTimeout(() => {
          socket.close();
          reject(new Error('Membership welcome timed out'));
        }, 5000);
        socket.addEventListener('error', () => {
          clearTimeout(timeout);
          reject(new Error('Membership socket failed'));
        });
        socket.addEventListener('message', (event) => {
          const message = JSON.parse(String(event.data));
          if (message.t !== 'welcome') return;
          clearTimeout(timeout);
          socket.close();
          resolve(message);
        });
      });
    }, roomPath);
  const first = await welcome();
  const second = await welcome();
  assert.deepEqual(first.member, enrollment.member);
  assert.deepEqual(second.member, enrollment.member);
  assert.notEqual(first.id, second.id);
  await page.reload();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  const afterReload = await welcome();
  assert.deepEqual(afterReload.member, enrollment.member);
  assert.notEqual(afterReload.id, first.id);
}
