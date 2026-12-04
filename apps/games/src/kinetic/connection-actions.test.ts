import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectPart } from './connection-actions.ts';
import { updateFeedback } from './feedback-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./connection-ui.ts', () => ({ updateConnectionControls: vi.fn<() => void>() }));

function connection(sent: boolean) {
  return {
    connected: true,
    running: false,
    level: -1,
    selectedIds: new Set<string>(),
    firstLink: 'driver',
    design: {
      parts: [
        { id: 'driver', kind: 'gearDrive', x: 100, y: 100, a: 0 },
        { id: 'gear', kind: 'gearSmall', x: 156, y: 100, a: 0 },
      ],
      links: [],
    },
    invalidate: vi.fn<() => void>(),
    send: vi.fn<EditorState['send']>(() => {
      if (!sent) updateFeedback('notice', 'Waiting for the previous edit.');
      return sent;
    }),
  } as unknown as EditorState;
}

afterEach(() => vi.clearAllMocks());
describe('connection submission feedback', () => {
  it('does not submit a stale connection action after multiple parts are selected', () => {
    const s = connection(true);
    s.selected = 'driver';
    s.selectedIds.add('driver');
    s.selectedIds.add('gear');
    connectPart(s, 'gear');
    expect(s.send).not.toHaveBeenCalled();
    expect(s.firstLink).toBe('driver');
  });
  it('retains the first endpoint and the actual error when enqueue refuses a link', () => {
    const s = connection(false);
    connectPart(s, 'gear');
    expect(s.send).toHaveBeenCalledOnce();
    expect(s.firstLink).toBe('driver');
    expect(updateFeedback).toHaveBeenCalledExactlyOnceWith('notice', 'Waiting for the previous edit.');
  });
  it('clears the endpoint only after a valid link is accepted for sending', () => {
    const s = connection(true);
    connectPart(s, 'gear');
    expect(s.firstLink).toBe('');
    expect(updateFeedback).toHaveBeenCalledExactlyOnceWith('notice', 'Gears meshed.');
  });
});
