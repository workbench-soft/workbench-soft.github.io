import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pasteSelection, pasteSelectionText } from './clipboard-paste.ts';
import { readSelectionClipboard } from './system-clipboard.ts';
import { selectionActionState } from './selection-action-test-support.ts';
import { changeClipboard, readClipboard } from './clipboard-state.ts';
import { selectionIds, replaceSelection } from './selection-state.ts';
import { extractFragment, serializeFragment, CLIPBOARD_FRAGMENT_BYTES } from '../shared/machine-fragment.ts';
import { sceneBounds } from './viewport-fit.ts';
import type { InsertFragment } from '../shared/machine-fragment-command.ts';
import type { EditorState } from './state.ts';

vi.mock('./system-clipboard.ts', () => ({ readSelectionClipboard: vi.fn<typeof readSelectionClipboard>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./inspector.ts', () => ({ inspector: vi.fn<() => void>(), setTool: vi.fn<() => void>() }));
vi.mock('./panel-ui.ts', () => ({ revealPanel: vi.fn<() => void>() }));
vi.mock('./visible-scene-centre.ts', () => ({
  visibleSceneCentre: (s: EditorState) => ({ x: 480 + s.ox, y: 310 + s.oy }),
}));
const text = () => serializeFragment(extractFragment(selectionActionState().design, ['a', 'b'])!.fragment)!;
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(readSelectionClipboard).mockResolvedValue(text());
});

describe('Selection Paste', () => {
  it('places one intact group at the visible centre and preserves the old selection until confirmation', async () => {
    const s = selectionActionState();
    expect(await pasteSelection(s)).toBe(true);
    const edit = vi.mocked(s.send).mock.calls[0][0] as InsertFragment;
    const bounds = sceneBounds(edit.fragment.parts);
    expect((bounds.left + bounds.right) / 2).toBeCloseTo(480);
    expect((bounds.top + bounds.bottom) / 2).toBeCloseTo(310);
    expect(edit.fragment.parts[1].x - edit.fragment.parts[0].x).toBe(56);
    expect(selectionIds(s)).toEqual(['a', 'b']);
  });
  it('cancels deferred clipboard reads when selection, phase, revision, socket or camera changes', async () => {
    for (const change of [
      (s: EditorState) => {
        replaceSelection(s, ['c']);
        replaceSelection(s, ['a', 'b']);
      },
      (s: EditorState) => {
        s.phase = 'paused';
      },
      (s: EditorState) => {
        s.revision!.rev++;
      },
      (s: EditorState) => {
        s.socket = {} as WebSocket;
      },
      (s: EditorState) => {
        s.ox += 10;
      },
    ]) {
      const s = selectionActionState();
      s.socket = {} as WebSocket;
      let finish!: (value: string) => void;
      vi.mocked(readSelectionClipboard).mockReturnValue(
        new Promise((resolve) => {
          finish = resolve;
        }),
      );
      const pasting = pasteSelection(s);
      change(s);
      finish(text());
      expect(await pasting).toBe(false);
      expect(s.send).not.toHaveBeenCalled();
      expect(readClipboard(s).message).toContain('Paste cancelled');
    }
  });
  it('opens the fallback on denied access and accepts an explicit text paste', async () => {
    const s = selectionActionState();
    vi.mocked(readSelectionClipboard).mockRejectedValue(new Error('denied'));
    expect(await pasteSelection(s)).toBe(false);
    expect(readClipboard(s)).toMatchObject({ open: true, busy: false });
    changeClipboard(s, { text: text() });
    expect(pasteSelectionText(s, readClipboard(s).text)).toBe(true);
    expect(s.send).toHaveBeenCalledOnce();
  });
  it('distinguishes UTF-8 size errors from malformed or unsupported selection text', () => {
    const s = selectionActionState();
    for (const value of ['x'.repeat(CLIPBOARD_FRAGMENT_BYTES + 1), 'é'.repeat(CLIPBOARD_FRAGMENT_BYTES / 2 + 1)]) {
      changeClipboard(s, { text: value });
      expect(pasteSelectionText(s, value)).toBe(false);
      expect(readClipboard(s).message).toContain('128 KiB');
    }
    changeClipboard(s, { text: '{"format":"unknown"}' });
    expect(pasteSelectionText(s, readClipboard(s).text)).toBe(false);
    expect(readClipboard(s).message).toContain('supported Kinetic selection');
    expect(s.send).not.toHaveBeenCalled();
  });
});
