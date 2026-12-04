import { describe, expect, it } from 'vitest';
import { readRunControl, liveSwitchSetting, runSwitchCommand } from './run-switch-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { EditorState } from './state.ts';

const control = { runId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', switchRevision: 2 };

function state(): Pick<EditorState, 'runControl' | 'phase' | 'current' | 'connected' | 'member' | 'selected'> {
  return {
    runControl: control,
    phase: 'running',
    current: new Map([['switch', part('switch', 'manualSwitch', 100, 100)]]),
    connected: true,
    selected: 'switch',
  };
}

describe('Live manual switch controls', () => {
  it('validates server run identity and bounded revisions', () => {
    expect(readRunControl(control)).toEqual(control);
    expect(readRunControl({ ...control, switchRevision: -1 })).toBeUndefined();
    expect(readRunControl({ ...control, switchRevision: 257 })).toBeUndefined();
    expect(readRunControl({ ...control, runId: 'bad' })).toBeUndefined();
  });

  it('sends the confirmed run revision and refuses stale or unchanged requests', () => {
    const s = state();
    expect(liveSwitchSetting(s, 'switch')).toEqual({ on: false, control, enabled: true });
    expect(runSwitchCommand(s, 'switch', control, 1)).toEqual({
      t: 'run-switch',
      id: 'switch',
      on: true,
      ...control,
    });
    expect(runSwitchCommand(s, 'switch', control, 0)).toBeUndefined();
    s.runControl = { ...control, switchRevision: 3 };
    expect(runSwitchCommand(s, 'switch', control, 1)).toBeUndefined();
    s.connected = false;
    expect(liveSwitchSetting(s, 'switch')?.enabled).toBe(false);
    s.phase = 'edit';
    expect(liveSwitchSetting(s, 'switch')).toBeUndefined();
  });

  it('keeps primary switch state readable but rejects live control for a group', () => {
    const s = { ...state(), selectedIds: new Set(['switch', 'other']) };
    expect(liveSwitchSetting(s, 'switch')).toEqual({ on: false, control, enabled: false });
    expect(runSwitchCommand(s, 'switch', control, 1)).toBeUndefined();
  });
});
