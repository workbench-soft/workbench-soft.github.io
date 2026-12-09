import type { SelectionActionModel } from '../../kinetic/selection-action-model.ts';

export function SelectionActionNotes({ model }: { model: SelectionActionModel }) {
  const reason = model.editReason || (model.count ? model.duplicateReason || model.deleteReason : model.copyNote);
  const edit = model.editReason || 'Paste adds the copied selection at the visible scene centre.';
  const duplicate = model.duplicateReason || 'Duplicate adds a copy up to 24 px right and down.';
  const remove = model.deleteReason || 'Delete removes the selected parts and all their connections.';
  return (
    <>
      {reason && <p class="selection-action-reason">{reason}</p>}
      <details class="selection-action-help" id="selection-action-help">
        <summary>Action details</summary>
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
