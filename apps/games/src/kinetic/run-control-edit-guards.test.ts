import { describe, expect, it } from 'vitest';
import { selectionActionState } from './selection-action-test-support.ts';
import { selectionActionModel } from './selection-action-model.ts';
import { partActionModel } from './part-action-model.ts';
import { historyModel } from './history-model.ts';
import { runClient } from './run-control-state.ts';
import { selectOnly } from './selection-state.ts';

describe('shared design and simulation action guards', () => {
  it('blocks group actions, movement and history while a Step is waiting for its committed pose', () => {
    const state = selectionActionState();
    state.revision!.editCapabilities = [...state.revision!.editCapabilities!, 'translate-parts'];
    runClient(state).status = 'pending';
    expect(selectionActionModel(state, 'saved')).toMatchObject({
      copy: true,
      paste: false,
      duplicate: false,
      delete: false,
    });
    expect(selectionActionModel(state, 'saved').deleteReason).toContain('simulation action');
    expect(partActionModel(state, 'saved')).toMatchObject({ canMove: false, canDelete: false, canDuplicate: false });
    expect(historyModel(state, 'saved').status).toContain('simulation action');
    runClient(state).status = 'idle';
    expect(selectionActionModel(state, 'saved')).toMatchObject({ paste: true, duplicate: true, delete: true });
    expect(partActionModel(state, 'saved').canMove).toBe(true);
  });
  it('requires Reset before changing a single paused part', () => {
    const state = selectionActionState();
    selectOnly(state, 'a');
    state.phase = 'paused';
    state.running = false;
    expect(partActionModel(state, 'saved')).toMatchObject({ canChange: false, canMove: false, canDelete: false });
    state.phase = 'edit';
    expect(partActionModel(state, 'saved').canChange).toBe(true);
  });
  it('explains disconnection before a saved simulation outbox wait', () => {
    const state = selectionActionState();
    state.connected = false;
    runClient(state).status = 'offline';
    expect(historyModel(state, 'offline').status).toContain('Reconnect');
    expect(selectionActionModel(state, 'offline').deleteReason).toContain('Reconnect');
  });
});
