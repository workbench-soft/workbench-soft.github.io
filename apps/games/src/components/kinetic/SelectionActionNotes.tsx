import type { SelectionActionModel } from '../../kinetic/selection-action-model.ts';

export function SelectionActionNotes({ model }: { model: SelectionActionModel }) {
  const reason = model.editReason || (model.count ? model.duplicateReason || model.deleteReason : model.copyNote);
  return (
    <>
      {reason && <p class="selection-action-reason">{reason}</p>}
      <details class="selection-action-help" id="selection-action-help">
        <summary>Action details</summary>
        <p id="selection-copy-note">{model.copyNote}</p>
        <p id="selection-edit-note">
          {model.editReason || 'Paste adds the copied selection at the visible scene centre.'}
        </p>
        <p id="selection-duplicate-note">
          <span id="group-duplicate-note">
            {model.duplicateReason || 'Duplicate adds a copy up to 24 px right and down.'}
          </span>
        </p>
        <p id="group-delete-note">
          {model.deleteReason || 'Delete removes the selected parts and all their connections.'}
        </p>
      </details>
    </>
  );
}
