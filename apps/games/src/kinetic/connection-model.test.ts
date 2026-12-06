import { describe, expect, it } from 'vitest';
import { connectionModel } from './connection-model.ts';
import type { EditorState } from './state.ts';

const state: Parameters<typeof connectionModel>[0] = {
  design: {
    parts: [
      { id: 'a', kind: 'ball', x: 0, y: 0, a: 0 },
      { id: 'b', kind: 'ball', x: 50, y: 0, a: 0 },
    ],
    links: [],
  },
  selected: 'a',
  firstLink: '',
  connected: true,
  running: false,
  member: undefined,
  level: -1,
};

describe('Connection controls', () => {
  it('offers compatible connection, cancellation and disconnect actions', () => {
    expect(connectionModel(state)).toMatchObject({ canConnect: true, canDisconnect: false });
    expect(connectionModel({ ...state, firstLink: 'a' })).toMatchObject({
      canConnect: true,
      label: 'Cancel connection',
    });
    expect(connectionModel({ ...state, firstLink: 'b' })).toMatchObject({
      canConnect: true,
      label: 'Connect to first part',
    });
    const design = { ...state.design, links: [{ id: 'link', from: 'a', to: 'b', length: 50 }] };
    expect(connectionModel({ ...state, design, firstLink: 'b' })).toMatchObject({
      canConnect: false,
      canDisconnect: true,
    });
  });

  it('rejects view-only, disconnected and running actions', () => {
    const viewer = { role: 'viewer' } as EditorState['member'];
    expect(connectionModel({ ...state, member: viewer }).canConnect).toBe(false);
    expect(connectionModel({ ...state, connected: false }).canConnect).toBe(false);
    expect(connectionModel({ ...state, running: true }).canConnect).toBe(false);
    expect(connectionModel({ ...state, selected: '' }).canConnect).toBe(false);
  });

  it('disables connect and disconnect while inspecting a group', () => {
    const design = { ...state.design, links: [{ id: 'link', from: 'a', to: 'b', length: 50 }] };
    expect(connectionModel({ ...state, design, selectedIds: new Set(['a', 'b']) })).toMatchObject({
      canConnect: false,
      canDisconnect: false,
      namedPorts: [],
    });
  });
});
