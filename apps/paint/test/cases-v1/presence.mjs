import { assert } from '../helpers.mjs';

export async function run(t, context) {
  await t.test('validates presence, uses authoritative identity and always delivers terminal clearing', async () => {
    const presence = {
      version: 1,
      user: { name: 'Editor', color: '#aabbcc' },
      tool: 'brush',
      cursor: { x: 4, y: 5 },
      selection: null,
      stroke: { id: 1, tool: 'brush', width: 3, color: '#aabbcc', opacity: 1, points: [{ x: 4, y: 5 }] },
    };
    context.editorSocket.send({ v: 1, type: 'presence', presence });
    const remote = await context.ownerSocket.wait(
      (message) => message.type === 'presence' && message.member.id === context.editor.member.id,
    );
    assert.equal(remote.member.role, 'editor');
    assert.deepEqual(remote.presence, presence);
    const longest = {
      ...presence,
      stroke: { ...presence.stroke, points: Array.from({ length: 128 }, (_, i) => ({ x: i / 16, y: i / 32 })) },
    };
    context.editorSocket.send({ v: 1, type: 'presence', presence: longest });
    assert.equal(
      (
        await context.ownerSocket.wait(
          (message) => message.type === 'presence' && message.presence?.stroke?.points.length === 128,
        )
      ).presence.stroke.points.length,
      128,
    );
    context.editorSocket.send({ v: 1, type: 'presence', presence: { ...presence, cursor: { x: 100, y: 0 } } });
    assert.equal(
      (await context.editorSocket.wait((message) => message.type === 'reject' && message.reason === 'invalid-presence'))
        .reason,
      'invalid-presence',
    );
    for (let i = 0; i < 35; i++) context.editorSocket.send({ v: 1, type: 'presence', presence });
    context.editorSocket.send({ v: 1, type: 'presence', presence: { ...presence, stroke: null } });
    await context.ownerSocket.wait(
      (message) =>
        message.type === 'presence' &&
        message.member.id === context.editor.member.id &&
        message.presence?.stroke === null &&
        message.presence?.cursor !== null,
    );
    context.editorSocket.send({ v: 1, type: 'presence', presence: null });
    await context.ownerSocket.wait(
      (message) =>
        message.type === 'presence' && message.member.id === context.editor.member.id && message.presence === null,
    );
  });
}
