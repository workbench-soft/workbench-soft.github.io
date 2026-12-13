import type { SelectionActionModel } from '../../kinetic/selection-action-model.ts';
import { selectionPanelCopy } from './selection-panel-copy.ts';

export function SelectionActionNotes({ model }: { model: SelectionActionModel }) {
  const reason = model.editReason || (model.count ? model.duplicateReason || model.deleteReason : model.copyNote);
  const t = selectionPanelCopy();
  const edit = model.editReason || t.pasteNote;
  const duplicate = model.duplicateReason || t.duplicateNote;
  const remove = model.deleteReason || t.deleteNote;
  return (
    <>
      {reason && <p class="selection-action-reason">{reason}</p>}
      <details class="selection-action-help" id="selection-action-help" lang={t.lang}>
        <summary>{t.details}</summary>
        <p id="selection-copy-note">{model.copyNote}</p>
        <p id="selection-edit-note">{edit}</p>
        <p id="selection-duplicate-note">
          <span id="group-duplicate-note">{duplicate}</span>
        </p>
        <p id="group-delete-note">{remove}</p>
      </details>
      {/* Chromium computes no description from a closed details element, so the buttons read these copies. */}
      <div hidden>
        <p id="selection-copy-description">{model.copyNote}</p>
        <p id="selection-edit-description">{edit}</p>
        <p id="selection-duplicate-description">{duplicate}</p>
        <p id="group-delete-description">{remove}</p>
      </div>
    </>
  );
}
