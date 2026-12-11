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
import { workshopActionsCopy } from './workshop-actions-copy.ts';

function pasteAt(s: EditorState, text: string, centre: { x: number; y: number }) {
  if (text.length > CLIPBOARD_FRAGMENT_BYTES || new TextEncoder().encode(text).length > CLIPBOARD_FRAGMENT_BYTES) {
    selectionFeedback(s, workshopActionsCopy().pasteTooLarge);
    return false;
  }
  const fragment = parseFragment(text);
  if (!fragment) {
    selectionFeedback(s, workshopActionsCopy().pasteUnreadable);
    return false;
  }
  const { dx, dy } = fragmentOffset(fragment, centre);
  return insertSelection(s, fragment, dx, dy, 'paste');
}

export function pasteSelectionText(s: EditorState, text: string, expected?: string) {
  if (!allowSelectionAction(s, 'paste', expected)) return false;
  if (readClipboard(s).text !== text) {
    selectionFeedback(s, workshopActionsCopy().pasteChanged);
    return false;
  }
  return pasteAt(s, text, visibleSceneCentre(s));
}

export async function pasteSelection(s: EditorState, expected?: string) {
  if (!allowSelectionAction(s, 'paste', expected)) return false;
  const context = selectionActionContext(s, true);
  const centre = visibleSceneCentre(s);
  selectionFeedback(s, workshopActionsCopy().pasteReading, { busy: true });
  try {
    const text = await readSelectionClipboard();
    const current = visibleSceneCentre(s);
    if (!selectionUnchanged(s, context, true) || centre.x !== current.x || centre.y !== current.y) {
      selectionFeedback(s, workshopActionsCopy().pasteCancelled);
      return false;
    }
    changeClipboard(s, { busy: false });
    if (!allowSelectionAction(s, 'paste', expected)) return false;
    return pasteAt(s, text, centre);
  } catch {
    selectionFeedback(s, workshopActionsCopy().pasteUnavailable, {
      open: true,
    });
    revealPanel('inspector');
    return false;
  } finally {
    changeClipboard(s, { busy: false });
  }
}
