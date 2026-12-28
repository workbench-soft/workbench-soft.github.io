import { expect, it, vi } from 'vitest';
import { awaitingRoom, beginHandoff, finishHandoff, onCurrentSocket } from './room-handoff.ts';
import type { EditorState } from './state.ts';

it('drops delayed events from the old Worker after migration', () => {
  const previous = {} as WebSocket;
  const next = {} as WebSocket;
  const s = { socket: previous } as EditorState;
  const apply = vi.fn<() => void>();
  const delayed = () => onCurrentSocket(s, previous, apply);
  beginHandoff(s);
  s.socket = undefined;
  delayed();
  s.socket = next;
  delayed();
  expect(apply).not.toHaveBeenCalled();
  expect(awaitingRoom(s)).toBe(true);
  onCurrentSocket(s, next, apply);
  expect(apply).toHaveBeenCalledOnce();
  finishHandoff(s);
  expect(awaitingRoom(s)).toBe(false);
});

it('keeps independent rooms separate and rejects events after access is withdrawn', () => {
  const socket = {} as WebSocket;
  const s = { socket, membershipDenied: true } as EditorState;
  const apply = vi.fn<() => void>();
  beginHandoff(s);
  expect(awaitingRoom({} as EditorState)).toBe(false);
  onCurrentSocket(s, socket, apply);
  expect(apply).not.toHaveBeenCalled();
});
