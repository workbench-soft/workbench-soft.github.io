import assert from 'node:assert/strict';

export async function verifyAuthorizedPresence(owner, editor, observed) {
  const ownerMember = (await owner.evaluate(() => window.paintAuthorized.records()))[0].memberId;
  const editorMember = (await editor.evaluate(() => window.paintAuthorized.records()))[0].memberId;
  await editor.evaluate(
    (ownerId) =>
      window.paintAuthorized.sendPresence({
        version: 1,
        user: { name: 'Authority probe', color: '#123456' },
        tool: 'brush',
        cursor: { x: 100, y: 100 },
        selection: null,
        stroke: null,
        role: 'owner',
        memberId: ownerId,
      }),
    ownerMember,
  );
  await owner.waitForFunction(() =>
    window.paintAuthorized.participants()?.some((peer) => peer.name === 'Authority probe'),
  );
  const message = observed.find(
    (message) => message.type === 'presence' && message.presence?.user?.name === 'Authority probe',
  );
  assert.ok(message, 'The browser received the server-authenticated presence frame');
  assert.equal(message.member.id, editorMember);
  assert.equal(message.member.role, 'editor');
  assert.equal(message.presence.memberId, undefined);
  assert.equal(message.presence.role, undefined);
  assert.equal(await editor.evaluate(() => window.paintAuthorized.status().role), 'editor');
  assert.equal(await owner.evaluate(() => window.paintAuthorized.status().role), 'owner');
}
