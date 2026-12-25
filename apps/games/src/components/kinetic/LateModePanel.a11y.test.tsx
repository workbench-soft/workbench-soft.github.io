// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LateModePanel } from './LateModePanel.tsx';
import { freeMode } from '../../shared/machine-mode-types.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';

const text = modeCopy('en');
const connected = new Set(['h']);
const players = [{ participantId: 'h', ready: true, joined: 0 }];
const view = { state: { ...freeMode(-1), host: 'h', players }, you: 'h', skew: 0 };
const panel = (shown?: typeof view) => (
  <LateModePanel view={shown} text={text} canPlay connected={connected} onCommand={() => {}} />
);

afterEach(() => render(null, document.body));

describe('Game mode panel that loads after joining', () => {
  it('shows nothing before the room sends its mode', () => {
    render(panel(), document.body);
    expect(document.body.innerHTML).toBe('');
  });

  it('shows the panel once its file has loaded, and hides it when the connection drops', async () => {
    render(panel(view), document.body);
    expect(document.querySelector('output')?.textContent).toBe('Loading…');
    await vi.waitFor(() => expect(document.querySelector('summary')?.textContent).toContain(text.title));
    await expect(document.body).toBeAccessible();
    render(panel(), document.body);
    expect(document.body.innerHTML).toBe('');
  });
});
