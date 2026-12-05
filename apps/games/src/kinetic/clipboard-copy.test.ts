import { beforeEach, describe, expect, it, vi } from 'vitest';
import { copySelection } from './clipboard-copy.ts';
import { writeSelectionClipboard } from './system-clipboard.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { readClipboard } from './clipboard-state.ts';
import { replaceSelection } from './selection-state.ts';
import { parseFragment } from '../shared/machine-fragment.ts';
import { revealPanel } from './panel-ui.ts';

vi.mock('./system-clipboard.ts', () => ({ writeSelectionClipboard: vi.fn<typeof writeSelectionClipboard>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./panel-ui.ts', () => ({ revealPanel: vi.fn<typeof revealPanel>() }));
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(writeSelectionClipboard).mockResolvedValue();
});

describe('Selection Copy and its text fallback', () => {
  it('writes versioned selected parts and internal links, explaining omitted external connections', async () => {
    const s = selectionActionState();
    s.design.links.push({ id: 'outside', from: 'b', to: 'c', length: 100 });
    expect(await copySelection(s)).toBe(true);
    const text = vi.mocked(writeSelectionClipboard).mock.calls[0][0];
    expect(parseFragment(text)?.design).toEqual({
      parts: s.design.parts.slice(0, 2),
      links: s.design.links.slice(0, 1),
    });
    expect(readClipboard(s).text).toBe(text);
    expect(readClipboard(s).message).toContain('Copied 2 parts');
    expect(readClipboard(s).message).toContain('1 connection to other parts omitted');
    expect(s.send).not.toHaveBeenCalled();
  });
  it('shows usable selection text and an explicit fallback when clipboard access fails', async () => {
    const s = selectionActionState();
    vi.mocked(writeSelectionClipboard).mockRejectedValue(new Error('denied'));
    expect(await copySelection(s)).toBe(false);
    expect(readClipboard(s)).toMatchObject({ open: true, busy: false });
    expect(parseFragment(readClipboard(s).text)?.design.parts).toHaveLength(2);
    expect(readClipboard(s).message).toContain('Clipboard access is unavailable');
    expect(revealPanel).toHaveBeenCalledWith('inspector');
  });
  it('identifies the earlier copied snapshot after selection changes during a permission prompt', async () => {
    const s = selectionActionState();
    let finish!: () => void;
    vi.mocked(writeSelectionClipboard).mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const copying = copySelection(s);
    expect(readClipboard(s).busy).toBe(true);
    expect(await copySelection(s)).toBe(false);
    replaceSelection(s, ['c']);
    finish();
    expect(await copying).toBe(true);
    expect(readClipboard(s).message).toContain('Copied the earlier selection');
    expect(readClipboard(s).busy).toBe(false);
    expect(s.selected).toBe('c');
    expect(s.send).not.toHaveBeenCalled();
  });
});
