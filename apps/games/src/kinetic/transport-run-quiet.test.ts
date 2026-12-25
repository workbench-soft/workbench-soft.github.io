// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import { setTool } from './inspector.ts';
import { placementState } from './placement-test-support.ts';
import { simulationAction } from './transport-ui.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<() => void>(), inspector: vi.fn<() => void>() }));
vi.mock('./run-control-model.ts', () => ({ runControlModel: () => ({ reason: '' }) }));

beforeEach(() => vi.clearAllMocks());

it('starts the machine without a tip about the tool', () => {
  const s = Object.assign(placementState(), { send: vi.fn<() => boolean>(() => true) });
  simulationAction(s, 'play');
  expect(setTool).toHaveBeenCalledExactlyOnceWith(s, 'select', null, { quiet: true });
  expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'play' });
});
