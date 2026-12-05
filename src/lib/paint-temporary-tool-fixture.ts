import { vi } from 'vitest';

const state = vi.hoisted(() => {
  const input: {
    tool: string;
    lastNonMoveTool: string;
    altHeld: boolean;
    altReturnTool: string | null;
    gesture: object | null;
    touches: Set<number>;
  } = { tool: '', lastNonMoveTool: '', altHeld: false, altReturnTool: null, gesture: null, touches: new Set() };
  return input;
});
vi.mock('../paint/editor/state-input.js', () => ({ input: state }));
vi.mock('../paint/editor/tool-palette.js', () => ({
  choose: (tool: string) => {
    state.tool = tool;
    return true;
  },
  sampleSharedPresence: () => {},
}));
vi.mock('../paint/editor/pointer-modifiers.js', () => ({ refreshModifierHints: () => {}, syncModifiers: () => {} }));
vi.mock('../paint/editor/pointer-indicators.js', () => ({ refreshCloneIndicators: () => {} }));
vi.mock('../paint/editor/viewport-navigation.js', () => ({ point: () => ({ x: 0, y: 0 }) }));
import { setAltHeld, syncTemporaryTool } from '../paint/editor/temporary-tools';

export function temporaryTool(initial: string, last = 'brush') {
  Object.assign(state, {
    tool: initial,
    lastNonMoveTool: last,
    altHeld: false,
    altReturnTool: null,
    gesture: null,
    touches: new Set(),
  });
  return {
    setAltHeld,
    syncTemporaryTool,
    tool: () => state.tool,
    setGesture: (gesture: object | null) => {
      state.gesture = gesture;
    },
  };
}
