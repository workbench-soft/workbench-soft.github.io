// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WorkbenchNotice } from './SessionFeedback.tsx';

const disconnect = vi.fn<() => void>();
let resize: () => void;
let scrollable: (string | undefined)[] = [];
let tabIndex: number;
const output = () => document.getElementById('notice')!;

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  disconnect.mockClear();
});

describe('Workbench notice interaction', () => {
  beforeEach(async () => {
    let height = 40;
    let contentHeight = 40;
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
    await act(() => {
      render(<WorkbenchNotice notice="Gesture cancelled." />, document.body);
    });
    scrollable = [output().dataset.scrollable];
    tabIndex = output().tabIndex;
    height = 20;
    await act(() => resize());
    scrollable = [...scrollable, output().dataset.scrollable];
    contentHeight = 20;
    await act(() => {
      render(<WorkbenchNotice notice="Ready." />, document.body);
    });
    scrollable = [...scrollable, output().dataset.scrollable];
  });

  it('only captures pointer input when text needs scrolling', () => {
    expect(scrollable).toEqual(['false', 'true', 'false']);
    expect(tabIndex).toBe(0);
    expect(output().textContent).toBe('Ready.');
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Workbench notice removed', () => {
  beforeEach(async () => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect = disconnect;
      },
    );
    await act(() => {
      render(<WorkbenchNotice notice="Ready." />, document.body);
    });
    render(<p>Closed</p>, document.body);
  });

  it('stops watching its size', () => {
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
