// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorState } from '../state.ts';
import { bindBoard, board, page, pointer, start } from './pointer-group-fixture.ts';
import { spatialSession } from './session.ts';

vi.mock('./pointer-begin.ts', () => ({ beginPress: vi.fn<() => void>() }));

const sends = () => vi.mocked(s.send).mock.calls.length;
const owner = () => spatialSession(s).drag?.pointer;
let s: EditorState;
let steps: (number | undefined)[];

afterEach(() => document.body.replaceChildren());

describe('Spatial group drag after a second touch', () => {
  let focused: Element | null;

  beforeEach(() => {
    document.body.innerHTML = page;
    s = bindBoard();
    start(s, 1);
    focused = document.activeElement;
    pointer('pointerdown', 2);
    steps = [owner()];
    pointer('pointerup', 1);
    pointer('pointerup', 2);
  });

  it('is cancelled and sends no edit', () => {
    // Escape, undo and the other shortcuts work only while the board has the focus.
    expect(focused).toBe(board());
    expect(steps).toEqual([undefined]);
    expect(s.send).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial group drag once fingers lift', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    s = bindBoard();
    start(s, 3);
    pointer('pointerup', 4);
    steps = [owner(), sends()];
    pointer('pointerup', 3);
    steps.push(owner(), sends());
  });

  it('commits only for the finger that owns it', () => {
    expect(steps).toEqual([3, 0, undefined, 1]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Spatial group drag after the browser takes the pointer', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    s = bindBoard();
    start(s, 5);
    pointer('lostpointercapture', 5);
    pointer('pointerup', 5);
    steps = [owner(), sends()];
  });

  it('is cancelled and sends no edit', () => {
    expect(steps).toEqual([undefined, 0]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
