// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { LinkLimit } from './LinkLimit.tsx';

afterEach(() => render(null, document.body));

describe('Visible link limit', () => {
  it('shows used and maximum links in the person language', async () => {
    render(<LinkLimit used={12} limit={240} locale="ko" />, document.body);
    expect(document.querySelector('.field')?.getAttribute('lang')).toBe('ko');
    expect(document.body.textContent).toBe('연결 12 / 240');
    await expect(document.body).toBeAccessible();
  });
});
