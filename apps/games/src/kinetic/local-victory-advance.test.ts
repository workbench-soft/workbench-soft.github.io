import { afterEach, describe, expect, it, vi } from 'vitest';
import { chooseLevel } from './actions.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { localEditorSender } from './local-editor-send.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
afterEach(() => vi.unstubAllGlobals());

function victory(room = 'local-project') {
  const state = selectionActionState();
  Object.assign(state, { room, connected: true, level: 0, won: true, phase: 'victory' });
  const controller = { blocked: false, submit: vi.fn<(value: object) => boolean>(() => true) };
  const simulation = { blocked: false, dispatch: vi.fn<(value: object) => boolean>(() => false) };
  if (room.startsWith('local-')) state.send = localEditorSender(state, controller, simulation, () => true);
  const confirm = vi.fn<() => boolean>(() => false);
  vi.stubGlobal('confirm', confirm);
  return { state, controller, confirm };
}

describe('Next after a local mission win', () => {
  it('sends the next mission directly to the local save controller', () => {
    const { state, controller, confirm } = victory();
    expect(chooseLevel(state, 1, 'victory')).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(controller.submit).toHaveBeenCalledExactlyOnceWith({ t: 'level', level: 1 });
  });

  it('keeps the confirmation for manual changes and shared rooms', () => {
    const local = victory();
    expect(chooseLevel(local.state, 1)).toBe(false);
    expect(local.confirm).toHaveBeenCalledOnce();
    expect(local.controller.submit).not.toHaveBeenCalled();
    const online = victory('shared-room');
    expect(chooseLevel(online.state, 1, 'victory')).toBe(false);
    expect(online.confirm).toHaveBeenCalledOnce();
    expect(online.state.send).not.toHaveBeenCalled();
  });

  it('rejects other changes at victory and waits for the current save', () => {
    const { state, controller } = victory();
    expect(state.send({ t: 'level', level: 2 })).toBe(false);
    controller.blocked = true;
    expect(chooseLevel(state, 1, 'victory')).toBe(false);
    expect(controller.submit).not.toHaveBeenCalled();
  });
});
