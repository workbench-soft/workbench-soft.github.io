import { describe, expect, it } from 'vitest';
import { policyCommand, policyRoom, transportCommand } from './machine-room-policy-fixture.ts';
import { historyEnvelope } from './machine-history-fixture.ts';
import { restartRun } from './machine-run-control-fixture.ts';
import { POLICY_KEY } from './machine-room-policy-store.ts';
import { LEGACY_ROUND } from '../src/shared/machine-room-policy.ts';
import { registerModeRules } from '../src/shared/machine-mode-rules.ts';

const put = (id: string) => ({ t: 'put', part: { id, kind: 'ball', x: 120, y: 80, a: 0 } }) as const;

describe('Kinetic room policy gate (N04/N05)', () => {
  it('lets editors run and reset by default without writing a policy row', async () => {
    const { session, storage, editor, send, last } = await policyRoom();
    await send(editor, transportCommand(session, { t: 'reset' }));
    expect(last(editor)).toMatchObject({ t: 'run-ack' });
    expect(storage.values.has(POLICY_KEY)).toBe(false);
    expect(session.policy.view()).toMatchObject({ mode: 'free', roundId: LEGACY_ROUND, rev: 0 });
  });

  it('stores an owner-only policy in one row and rejects an editor raw run command', async () => {
    const { session, storage, owner, editor, send, last, states } = await policyRoom();
    const command = policyCommand(session, { run: 'owner', mission: 'owner' });
    await send(owner, command);
    expect(last(owner)).toEqual({ t: 'policy-ack', commandId: command.commandId, policyRev: 1 });
    expect(states.count).toBe(1);
    const rev = session.record.rev;
    await send(editor, transportCommand(session, { t: 'play', restart: false }));
    expect(last(editor)).toMatchObject({ t: 'run-reject', reason: 'invalid', detail: 'forbidden' });
    await send(editor, transportCommand(session, { t: 'level', level: 0 }));
    expect(last(editor)).toMatchObject({ detail: 'forbidden' });
    await send(editor, { t: 'play' });
    expect(last(editor)).toEqual({ t: 'policy-denied', detail: 'forbidden' });
    expect(session.record.rev).toBe(rev);
    await send(editor, transportCommand(session, { t: 'reset' }));
    expect(last(editor)).toMatchObject({ t: 'run-ack' });
    const recovered = await restartRun(storage);
    expect(recovered.policy.view()).toMatchObject({ run: 'owner', mission: 'owner', reset: 'editors', rev: 1 });
    expect(recovered.policy.view()).not.toHaveProperty('lastCommandId');
  });

  it('replays a duplicate policy command and rejects non-owners and stale revisions', async () => {
    const { session, owner, editor, send, last } = await policyRoom();
    const command = policyCommand(session, { reset: 'owner' });
    await send(owner, command);
    await send(owner, command);
    expect(last(owner)).toEqual({ t: 'policy-ack', commandId: command.commandId, policyRev: 1 });
    await send(owner, { ...policyCommand(session, { run: 'owner' }), expectedPolicyRev: 0 });
    expect(last(owner)).toMatchObject({ t: 'policy-reject', reason: 'conflict', policyRev: 1 });
    await send(editor, policyCommand(session, { reset: 'editors' }));
    expect(last(editor)).toMatchObject({ t: 'policy-reject', reason: 'forbidden' });
    expect(session.policy.current.reset).toBe('owner');
  });

  it('denies every mutation from a viewer and edits for another round', async () => {
    const { session, editor, viewer, send, last } = await policyRoom();
    await send(viewer, historyEnvelope(session, put('viewer-part')));
    expect(last(viewer)).toMatchObject({ t: 'edit-reject', reason: 'invalid', detail: 'forbidden' });
    const stale = { ...historyEnvelope(session, put('old-round')), roundId: crypto.randomUUID() };
    await send(editor, stale);
    expect(last(editor)).toMatchObject({ t: 'edit-reject', detail: 'round' });
    await send(editor, { ...historyEnvelope(session, put('this-round')), roundId: LEGACY_ROUND });
    expect(last(editor)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design.parts.map(({ id }) => id)).toEqual(['ball', 'this-round']);
  });

  it('runs registered mode rules after the shared checks and fails closed for unknown modes', async () => {
    const { session, storage, editor, send, last } = await policyRoom();
    registerModeRules('test-turns', {
      authorize: (_ctx, action) => (action.kind === 'edit' ? 'forbidden' : undefined),
    });
    await session.policy.replace(storage, { ...session.policy.current, rev: 1, mode: 'test-turns' });
    await send(editor, historyEnvelope(session, put('blocked')));
    expect(last(editor)).toMatchObject({ detail: 'forbidden' });
    await session.policy.replace(storage, { ...session.policy.current, rev: 2, mode: 'unknown-mode' });
    await send(editor, transportCommand(session, { t: 'reset' }));
    expect(last(editor)).toMatchObject({ detail: 'forbidden' });
    await expect(session.policy.replace(storage, { ...session.policy.current })).rejects.toThrow(
      'kinetic-room-policy-stale',
    );
  });

  it('keeps public anonymous sockets as editors', async () => {
    const { session, socket, send, last } = await policyRoom();
    const anonymous = socket();
    await send(anonymous, historyEnvelope(session, put('public-part')));
    expect(last(anonymous)).toMatchObject({ t: 'edit-ack' });
  });
});
