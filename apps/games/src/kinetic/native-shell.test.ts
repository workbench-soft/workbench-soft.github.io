// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handleBack } from './native-shell.ts';

describe('native Back button', () => {
  beforeEach(() => {
    document.body.innerHTML = '<dialog id="a"></dialog><dialog id="b"></dialog>';
  });

  it('closes the top open dialog before leaving the page', () => {
    const [a, b] = [...document.querySelectorAll('dialog')];
    a!.setAttribute('open', '');
    b!.setAttribute('open', '');
    const close = vi.fn<() => void>(() => b!.removeAttribute('open'));
    Object.assign(b!, { close, requestClose: undefined });
    expect(handleBack(true)).toBe('dialog');
    expect(close).toHaveBeenCalledOnce();
  });

  it('goes back in history when it can', () => {
    const back = vi.spyOn(history, 'back').mockImplementation(() => undefined);
    expect(handleBack(true)).toBe('back');
    expect(back).toHaveBeenCalledOnce();
  });
});
