import { CLIPBOARD_FRAGMENT_BYTES, parseFragment } from '../shared/machine-fragment.ts';
import { selectionActionContext, selectionUnchanged } from './selection-action-context.ts';
import { allowSelectionAction } from './selection-action-guard.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import { changeClipboard, readClipboard } from './clipboard-state.ts';
import { readSelectionClipboard } from './system-clipboard.ts';
import { visibleSceneCentre } from './visible-scene-centre.ts';
import { fragmentOffset, insertSelection } from './fragment-placement.ts';
import { revealPanel } from './panel-ui.ts';
import type { EditorState } from './state.ts';

function pasteAt(s: EditorState, text: string, centre: { x: number; y: number }) {
  if (text.length > CLIPBOARD_FRAGMENT_BYTES || new TextEncoder().encode(text).length > CLIPBOARD_FRAGMENT_BYTES) {
    selectionFeedback(s, 'Selection text is too large. Keep it within 128 KiB of UTF-8 text.');
    return false;
  }
  const fragment = parseFragment(text);
  if (!fragment) {
    selectionFeedback(s, 'Paste could not be read as a supported Kinetic selection.');
    return false;
  }
  const { dx, dy } = fragmentOffset(fragment, centre);
  return insertSelection(s, fragment, dx, dy, 'paste');
}

export function pasteSelectionText(s: EditorState, text: string, expected?: string) {
  if (!allowSelectionAction(s, 'paste', expected)) return false;
  if (readClipboard(s).text !== text) {
    selectionFeedback(s, 'Selection text changed. Review it before pasting.');
    return false;
  }
  return pasteAt(s, text, visibleSceneCentre(s));
}

export async function pasteSelection(s: EditorState, expected?: string) {
  if (!allowSelectionAction(s, 'paste', expected)) return false;
  const context = selectionActionContext(s, true);
  const centre = visibleSceneCentre(s);
  selectionFeedback(s, 'Reading selection from clipboard…', { busy: true });
  try {
    const text = await readSelectionClipboard();
    const current = visibleSceneCentre(s);
    if (!selectionUnchanged(s, context, true) || centre.x !== current.x || centre.y !== current.y) {
      selectionFeedback(s, 'Paste cancelled because the selection, workshop or view changed. Try again.');
      return false;
    }
    changeClipboard(s, { busy: false });
    if (!allowSelectionAction(s, 'paste', expected)) return false;
    return pasteAt(s, text, centre);
  } catch {
    selectionFeedback(s, 'Clipboard access is unavailable. Paste selection text below, then choose Paste text.', {
      open: true,
    });
    revealPanel('inspector');
    return false;
  } finally {
    changeClipboard(s, { busy: false });
  }
}
