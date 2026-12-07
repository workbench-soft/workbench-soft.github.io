import { describe, expect, it } from 'vitest';
import { runControlModel } from './run-control-model.ts';
import { controlView, runActor } from './run-outbox-test-support.ts';
import type { EditorState } from './state.ts';
import type { RunClientState } from './run-control-state.ts';

const editor = { connected: true, phase: 'edit', member: { role: 'editor', participantId: runActor } } as EditorState;
const run: RunClientState = {
  view: controlView({ phase: 'edit', runId: undefined, tick: 0 }),
  capabilities: ['step', 'speed'],
  status: 'idle',
};

describe('simulation control availability', () => {
  it('allows Step only in editable or paused simulation and retains speed while running', () => {
    expect(runControlModel(editor, run, 'saved')).toMatchObject({ step: true, speed: true, value: 1 });
    expect(runControlModel({ ...editor, phase: 'running' }, run, 'saved')).toMatchObject({ step: false, speed: true });
    for (const phase of ['timeout', 'victory'] as const)
      expect(runControlModel({ ...editor, phase }, run, 'saved')).toMatchObject({ step: false, speed: false });
  });
  it('guards both controls while a design or simulation action is still durable pending', () => {
    expect(runControlModel(editor, run, 'saving')).toMatchObject({ step: false, speed: false });
    for (const status of ['loading', 'saving', 'pending', 'offline', 'error'] as const)
      expect(runControlModel(editor, { ...run, status }, 'saved')).toMatchObject({ step: false, speed: false });
  });
  it('gives independent explanations for unsupported rooms, viewers and invalid Step designs', () => {
    expect(runControlModel(editor, { ...run, capabilities: [] }, 'saved').stepReason).toContain('unavailable');
    expect(
      runControlModel({ ...editor, member: { ...editor.member!, role: 'viewer' } }, run, 'saved').reason,
    ).toContain('editor role');
    expect(runControlModel(editor, run, 'saved', 'Repair the rope.')).toMatchObject({
      step: false,
      speed: true,
      stepReason: 'Repair the rope.',
    });
  });
  it.each(['loading', 'saving', 'pending'] as const)('never masks viewer or disconnected phases as %s', (status) => {
    const viewer = { ...editor, phase: 'paused' as const, member: { ...editor.member!, role: 'viewer' as const } };
    const pending = { ...run, status };
    expect(runControlModel(viewer, pending, 'viewer')).toMatchObject({
      pending: false,
      step: false,
      speed: false,
      reason: 'An editor role is required to control the simulation.',
    });
    expect(runControlModel({ ...editor, connected: false }, pending, 'saved').pending).toBe(false);
    expect(runControlModel(editor, pending, 'saved').pending).toBe(true);
    expect(runControlModel({ ...editor, member: undefined }, pending, 'legacy').pending).toBe(false);
    expect(runControlModel({ ...editor, member: undefined, localSend: () => true }, pending, 'local-saved').pending).toBe(
      true,
    );
  });

  it('enables local practice with committed storage without requiring a room identity', () => {
    expect(runControlModel({ ...editor, member: undefined, localSend: () => true }, run, 'local-saved')).toMatchObject({
      step: true,
      speed: true,
    });
    expect(runControlModel({ ...editor, connected: false }, run, 'saved').reason).toContain('Reconnect');
  });
  it('keeps legacy Play available after capability loss regardless of the previous result message', () => {
    const downgraded = { ...run, status: 'unsupported' as const, capabilities: [], message: 'Advanced one step.' };
    expect(runControlModel(editor, downgraded, 'saved')).toMatchObject({ reason: '', step: false, speed: false });
    expect(runControlModel(editor, { ...downgraded, restriction: 'Reopen this local project.' }, 'saved').reason).toBe(
      'Reopen this local project.',
    );
  });
});
