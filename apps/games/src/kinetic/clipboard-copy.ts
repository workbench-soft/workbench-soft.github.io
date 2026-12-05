import { extractFragment, serializeFragment } from '../shared/machine-fragment.ts';
import { selectionIds } from './selection-state.ts';
import { selectionActionContext, selectionUnchanged } from './selection-action-context.ts';
import { allowSelectionAction } from './selection-action-guard.ts';
import { partCount, connectionCount } from './selection-action-model.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import { changeClipboard } from './clipboard-state.ts';
import { writeSelectionClipboard } from './system-clipboard.ts';
import { revealPanel } from './panel-ui.ts';
import type { EditorState } from './state.ts';

export async function copySelection(s: EditorState, expected?: string) {
  if (!allowSelectionAction(s, 'copy', expected)) return false;
  const source = extractFragment(s.design, selectionIds(s));
  const text = source && serializeFragment(source.fragment);
  if (!source) {
    selectionFeedback(s, 'This selection cannot be copied as supported Kinetic selection text.');
    return false;
  }
  if (!text) {
    selectionFeedback(s, 'This selection exceeds the 128 KiB clipboard limit. Copy fewer parts.');
    return false;
  }
  const context = selectionActionContext(s);
  selectionFeedback(s, 'Copying selection…', { busy: true, text });
  try {
    await writeSelectionClipboard(text);
    const message = selectionUnchanged(s, context)
      ? `Copied ${partCount(source.fragment.design.parts.length)} and ${connectionCount(source.fragment.design.links.length)}. ` +
        (source.externalLinks
          ? `${connectionCount(source.externalLinks)} to other parts omitted.`
          : 'Internal connections kept.')
      : 'Copied the earlier selection. The workshop changed while copying; copy again for the latest selection.';
    selectionFeedback(s, message);
    return true;
  } catch {
    selectionFeedback(s, 'Clipboard access is unavailable. Use the selection text below to copy manually.', {
      open: true,
    });
    revealPanel('inspector');
    return false;
  } finally {
    changeClipboard(s, { busy: false });
  }
}
