import { afterEach, expect, it, vi } from 'vitest';
import { bindHeldTools } from './held-tools.ts';
import type { EditorState } from './state.ts';

vi.mock('./pointer-edit.ts', () => ({ cancelPointers: vi.fn<() => void>() }));

const keyEvent = (type: string, key: string, modifiers: KeyboardEventInit = {}) =>
  Object.assign(new Event(type, { cancelable: true }), { key, ...modifiers }) as unknown as KeyboardEvent;

function fixture() {
  const view = new EventTarget();
  const dataset: DOMStringMap = {};
  const board = Object.assign(new EventTarget(), {
    dataset,
    parentElement: null,
    ownerDocument: { defaultView: view },
  });
  const s = {
    board,
    tool: 'select',
    heldTool: null,
    activePointer: null,
    touch: { points: new Map() },
  } as unknown as EditorState;
  const run = vi.fn<() => void>();
  const keydown = bindHeldTools(s, run);
  const down = (key: string, modifiers: KeyboardEventInit = {}) => keydown(keyEvent('keydown', key, modifiers));
  const up = (key: string) => view.dispatchEvent(keyEvent('keyup', key));
  return { s, board, run, down, up };
}

afterEach(() => {
  vi.restoreAllMocks();
});

it('uses a short Space tap for Run/Pause and a hold for temporary Pan or Select', () => {
  const { s, board, run, down, up } = fixture();
  const clock = vi.spyOn(performance, 'now').mockReturnValue(10);
  down(' ');
  expect(board.dataset.tool).toBe('pan');
  up(' ');
  expect(run).toHaveBeenCalledOnce();
  expect(board.dataset.tool).toBe('select');

  s.tool = 'pan';
  down(' ');
  expect(board.dataset.tool).toBe('select');
  clock.mockReturnValue(400);
  up(' ');
  expect(board.dataset.tool).toBe('pan');
  expect(run).toHaveBeenCalledOnce();
});

it('does not start the simulation when a short Space hold is used with the pointer', () => {
  const { board, run, down, up } = fixture();
  down(' ');
  board.dispatchEvent(new Event('pointerdown'));
  up(' ');
  expect(run).not.toHaveBeenCalled();
});

it('accepts the Alt key reported by Option on Mac without taking Ctrl, Command or Shift shortcuts', () => {
  const { board, down, up } = fixture();
  expect(down('Alt', { altKey: true })).toBe(true);
  expect(board.dataset.tool).toBe('orbit');
  up('Alt');
  expect(board.dataset.tool).toBe('select');
  expect(down('Alt', { ctrlKey: true, altKey: true })).toBe(false);
  expect(down(' ', { metaKey: true })).toBe(false);
  expect(down(' ', { shiftKey: true })).toBe(false);
  expect(board.dataset.tool).toBe('select');
});
