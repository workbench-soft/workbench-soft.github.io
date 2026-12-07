import { describe, expect, it } from 'vitest';
import { portUnavailable, type ConnectionState } from './port-authoring-availability.ts';
import { portPart, portState } from './port-authoring-test-support.ts';

const state = (): ConnectionState => ({
  ...portState([portPart('a', 'manualSwitch'), portPart('b', 'setResetLatch')]),
  connected: true,
  running: false,
  phase: 'edit',
});

describe('port persistence readiness', () => {
  it('keeps authenticated edits behind the existing protocol and outbox readiness', () => {
    const s = state();
    s.member = { role: 'editor' } as ConnectionState['member'];
    expect(portUnavailable(s, 'saved')).toMatch(/protocol is unavailable/);
    s.revision = { rev: 4, editProtocol: 1 };
    expect(portUnavailable(s)).toMatch(/Opening local edit storage/);
    expect(portUnavailable(s, 'error')).toMatch(/storage is unavailable/);
    expect(portUnavailable(s, 'waiting')).toMatch(/pending edit/);
    expect(portUnavailable(s, 'saved')).toBe('');
    s.revision.editProtocol = 2;
    expect(portUnavailable(s, 'saved')).toMatch(/protocol is unavailable/);
  });

  it('allows local changes only after the committed project is saved', () => {
    const s = state();
    s.localSend = () => true;
    expect(portUnavailable(s, 'local-saving')).toMatch(/finish saving/);
    expect(portUnavailable(s, 'local-conflict')).toMatch(/Recover or reopen/);
    expect(portUnavailable(s, 'local-saved')).toBe('');
    s.phase = 'paused';
    expect(portUnavailable(s, 'local-saved')).toMatch(/Reset the simulation/);
  });
});
