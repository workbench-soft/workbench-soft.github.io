// @vitest-environment jsdom
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkbenchNotice } from './SessionFeedback.tsx';

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Workbench notice interaction', () => {
  it('only captures pointer input when text needs scrolling', () => {
    let height = 40;
    let contentHeight = 40;
    let resize: () => void = vi.fn<() => void>();
    const disconnect = vi.fn<() => void>();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => height);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => contentHeight);
    act(() => render(h(WorkbenchNotice, { notice: 'Gesture cancelled.' }), document.body));
    const output = document.getElementById('notice')!;
    expect(output.dataset.scrollable).toBe('false');
    expect(output.tabIndex).toBe(0);
    height = 20;
    act(() => resize());
    expect(output.dataset.scrollable).toBe('true');
    contentHeight = 20;
    act(() => render(h(WorkbenchNotice, { notice: 'Ready.' }), document.body));
    expect(output.dataset.scrollable).toBe('false');
    expect(output.textContent).toBe('Ready.');
    expect(disconnect).toHaveBeenCalled();
    act(() => render(null, document.body));
    expect(disconnect).toHaveBeenCalledTimes(2);
  });
});
