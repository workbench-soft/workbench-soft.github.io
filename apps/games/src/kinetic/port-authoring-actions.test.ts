import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from './state.ts';
import { connectPart } from './connection-actions.ts';
import { connectionModel } from './connection-model.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { portPart, portState } from './port-authoring-test-support.ts';
import { updateFeedback } from './feedback-ui.ts';
import { beginPortConnection, choosePort } from './port-authoring-state.ts';
import { runClient } from './run-control-state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./connection-ui.ts', () => ({ updateConnectionControls: vi.fn<() => void>() }));

function state() {
  return {
    ...portState([portPart('input', 'notGate'), portPart('output', 'notGate', 200)]),
    connected: true,
    running: false,
    phase: 'edit',
    invalidate: vi.fn<() => void>(),
    send: vi.fn<EditorState['send']>(() => true),
  } as unknown as EditorState;
}

afterEach(() => vi.clearAllMocks());
describe('port action context and transport', () => {
  it('submits the resolved input-first direction as one guarded existing link command', () => {
    const s = state();
    s.selected = 'input';
    choosePort(s, 'signal-in');
    beginPortConnection(s, 'input');
    s.selected = 'output';
    choosePort(s, 'signal-out');
    connectPart(s, s.selected);
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'link', from: 'output', to: 'input', targetPort: undefined });
    expect(s.firstLink).toBe('');
  });

  it.each(['running', 'paused', 'victory', 'timeout'] as const)(
    'keeps ports inspectable and rejects edits in %s phase',
    (phase) => {
      const s = state();
      s.phase = phase;
      expect(connectionModel(s)).toMatchObject({ canConnect: false, ports: { enabled: true } });
      expect(connectionModel(s).ports.reason).toMatch(/Reset the simulation/);
      connectPart(s, s.selected);
      expect(s.send).not.toHaveBeenCalled();
    },
  );

  it('rechecks pending, offline, role and group state at the command boundary', () => {
    for (const mode of ['pending', 'offline', 'viewer', 'group', 'run-pending', 'run-error']) {
      const s = state();
      if (mode === 'pending') rememberSaveStatus(s, 'waiting');
      if (mode === 'offline') s.connected = false;
      if (mode === 'viewer') s.member = { role: 'viewer' } as EditorState['member'];
      if (mode === 'group') Object.assign(s, { selectedIds: new Set(['input', 'output']) });
      if (mode === 'run-pending') runClient(s).status = 'pending';
      if (mode === 'run-error') runClient(s).status = 'error';
      connectPart(s, s.selected);
      expect(s.send).not.toHaveBeenCalled();
      expect(s.firstLink).toBe('input');
    }
  });

  it('retains the source and reports a concrete latest-state conflict instead of sending', () => {
    const s = state();
    s.design = { ...s.design, links: [{ id: 'peer-link', from: 'input', to: 'output', type: 'wire', length: 0 }] };
    connectPart(s, s.selected);
    expect(s.send).not.toHaveBeenCalled();
    expect(s.firstLink).toBe('input');
    expect(updateFeedback).toHaveBeenCalledWith('notice', expect.stringMatching(/already have a connection/));
  });
});
