import { describe, expect, it } from 'vitest';
import { liveButtonSetting, runButtonCommand } from './run-switch-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';

const control = { runId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', switchRevision: 2 };
function state(): Pick<
  EditorState,
  'runControl' | 'phase' | 'current' | 'connected' | 'member' | 'selected' | 'signals'
> {
  return {
    runControl: control,
    phase: 'paused',
    current: new Map([['button', part('button', 'manualButton', 100, 100)]]),
    connected: true,
    selected: 'button',
    signals: new Set(),
  };
}

describe('Pulse button controls', () => {
  it('sends a revision-bound press and uses confirmed signals without an optimistic pulse', () => {
    const s = state();
    expect(liveButtonSetting(s, 'button')).toEqual({ active: false, enabled: true, control });
    expect(runButtonCommand(s, 'button', control)).toEqual({ t: 'run-switch', id: 'button', on: true, ...control });
    expect(liveButtonSetting(s, 'button')?.active).toBe(false);
    s.signals.add('button');
    expect(runButtonCommand(s, 'button', control)).toBeDefined();
    s.runControl = { ...control, switchRevision: 3 };
    expect(runButtonCommand(s, 'button', control)).toBeUndefined();
  });

  it('disables presses for viewers, disconnection, exhausted journals and inactive runs', () => {
    const s = state();
    s.member = { role: 'viewer' } as EditorState['member'];
    expect(liveButtonSetting(s, 'button')?.enabled).toBe(false);
    expect(runButtonCommand(s, 'button', control)).toBeUndefined();
    s.member = undefined;
    s.connected = false;
    expect(runButtonCommand(s, 'button', control)).toBeUndefined();
    s.connected = true;
    s.runControl = { ...control, switchRevision: 256 };
    expect(liveButtonSetting(s, 'button')?.enabled).toBe(false);
    s.phase = 'edit';
    expect(liveButtonSetting(s, 'button')).toBeUndefined();
  });

  it('refuses a pulse after selection changes from the primary button to a group', () => {
    const s = { ...state(), selectedIds: new Set(['button']) };
    expect(runButtonCommand(s, 'button', control)).toBeDefined();
    s.selectedIds.add('other');
    expect(liveButtonSetting(s, 'button')?.enabled).toBe(false);
    expect(runButtonCommand(s, 'button', control)).toBeUndefined();
  });
});
