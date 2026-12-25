import { vi } from 'vitest';
import type { EditorState } from './state.ts';

export const controls = { canControl: true, reset: vi.fn<() => void>(), play: vi.fn<() => void>() };

/** The places of the editor page that a run result draws into, with the board that Fix focuses. */
export const outcomePage =
  '<main><div id="run-outcome-panel"></div><div id="mission-attempt-mount"></div>' +
  '<canvas tabindex="0" aria-label="Machine board" role="img"></canvas></main>';

export const outcomeEditor = (phase: EditorState['phase'], level = -1, more: Partial<EditorState> = {}) =>
  ({
    connected: true,
    phase,
    level,
    goalProgress: [],
    board: document.querySelector('canvas'),
    ...more,
  }) as unknown as EditorState;

export const outcomeStatus = () => document.querySelector('.run-outcome-status');
