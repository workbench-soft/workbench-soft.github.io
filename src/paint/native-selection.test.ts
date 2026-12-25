import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { initializeNativeSelection } from './editor/native-selection';

class FakeElement {
  constructor(private editable: boolean) {}
  closest = () => (this.editable ? this : null);
}
let start: (event: unknown) => void;

beforeEach(() => {
  vi.stubGlobal('Element', FakeElement);
  initializeNativeSelection({
    addEventListener: (_type: string, run: typeof start) => (start = run),
  } as unknown as HTMLElement);
});
afterEach(() => vi.unstubAllGlobals());

it('cancels a text selection that a canvas drag starts', () => {
  const preventDefault = vi.fn();
  start({ target: new FakeElement(false), preventDefault });
  start({ target: null, preventDefault });
  expect(preventDefault).toHaveBeenCalledTimes(2);
});

it('leaves the selection alone in a text field over the canvas', () => {
  const preventDefault = vi.fn();
  start({ target: new FakeElement(true), preventDefault });
  expect(preventDefault).not.toHaveBeenCalled();
});
