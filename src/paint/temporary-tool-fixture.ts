import { vi } from 'vitest';
import type { TemporaryToolPorts, TemporaryToolState } from './engine/temporary-tool';

export function temporaryToolFixture(overrides: Partial<TemporaryToolState> = {}) {
  const state: TemporaryToolState = {
    tool: 'brush',
    lastNonMoveTool: 'brush',
    returnTool: null,
    altHeld: false,
    gesture: false,
    touches: false,
    ...overrides,
  };
  const access = { allowed: true };
  const events: string[] = [];
  const ports: TemporaryToolPorts = {
    read: () => ({ ...state }),
    choose: vi.fn((tool: string) => {
      events.push('choose:' + tool);
      if (!access.allowed) return false;
      state.tool = tool;
      return true;
    }),
    setReturnTool: vi.fn((tool: string | null) => {
      events.push('return:' + tool);
      state.returnTool = tool;
    }),
  };
  return { state, access, events, ports };
}
