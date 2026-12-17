import { describe, expect, it } from 'vitest';
import { contextToolModel } from './context-tool-model.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import { selectOnly } from './selection-state.ts';
import { dismissContextTools, restoreContextTools } from './context-tool-state.ts';

function state() {
  const s = selectionActionState();
  s.tool = 'select';
  s.placement = null;
  s.activePointer = null;
  selectOnly(s, 'a');
  return s;
}

describe('KUX07 permission and gesture state', () => {
  it('supports a single saved editable part; guards viewer, pending and groups', () => {
    const s = state();
    expect(contextToolModel(s)).toMatchObject({ showRotate: true, rotate: true, delete: true });
    rememberSaveStatus(s, 'saving');
    expect(contextToolModel(s)).toMatchObject({ rotate: false, delete: false });
    rememberSaveStatus(s, 'saved');
    s.member = { ...s.member!, role: 'viewer' };
    expect(contextToolModel(s)).toMatchObject({ rotate: false, delete: false });
    const group = selectionActionState();
    group.tool = 'select';
    group.placement = null;
    group.activePointer = null;
    expect(contextToolModel(group)).toMatchObject({ count: 2, showRotate: false });
  });

  it('suppresses input during gestures, placement, run and dismissal', () => {
    const s = state();
    s.activePointer = 1;
    expect(contextToolModel(s)).toBeNull();
    s.activePointer = null;
    s.running = true;
    expect(contextToolModel(s)).toBeNull();
    s.running = false;
    s.placement = 'ball';
    expect(contextToolModel(s)).toBeNull();
    s.placement = null;
    s.tool = 'link';
    expect(contextToolModel(s)).toBeNull();
    s.tool = 'pan';
    expect(contextToolModel(s)).toBeNull();
    s.tool = 'select';
    dismissContextTools(s);
    expect(contextToolModel(s)).toBeNull();
    restoreContextTools(s);
    expect(contextToolModel(s)?.rotate).toBe(true);
    selectOnly(s, '');
    expect(contextToolModel(s)).toBeNull();
  });
});
