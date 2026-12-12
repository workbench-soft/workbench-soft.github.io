import { groupSignature, isPartGroupEdit, SAVE_PART_GROUP } from './machine-part-groups.ts';
import { partSignature as pose } from './machine-part-settings.ts';
import { isTranslateParts, translatePartsSignature } from './machine-translate.ts';
import { isFragmentEdit, fragmentEditSignature } from './machine-fragment-command.ts';
import { isDuplicateParts, groupActionSignature } from './machine-group-command.ts';
import type { EditEnvelope } from './machine-edit-envelope.ts';
import { isArrangeParts, arrangeSignature } from './machine-arrange-command.ts';
import { sha256Hex } from './sha256-hex.ts';

export async function editFingerprint({ edit, expectedRev, allowConcurrentPlacement }: EditEnvelope): Promise<string> {
  const payload = isPartGroupEdit(edit)
    ? edit.t === SAVE_PART_GROUP
      ? groupSignature(edit.group)
      : [edit.id]
    : editPayload(edit);
  const signature = [expectedRev, edit.t, payload, ...(allowConcurrentPlacement ? [true] : [])];
  const bytes = new TextEncoder().encode(JSON.stringify(signature));
  return sha256Hex(bytes);
}

function editPayload(edit: EditEnvelope['edit']) {
  return isArrangeParts(edit)
    ? arrangeSignature(edit)
    : isDuplicateParts(edit)
      ? groupActionSignature(edit)
      : isFragmentEdit(edit)
        ? fragmentEditSignature(edit)
        : isTranslateParts(edit)
          ? translatePartsSignature(edit)
          : edit.t === 'put'
            ? [pose(edit.part!)]
            : edit.t === 'edit'
              ? [pose(edit.part!), pose(edit.base!)]
              : edit.t === 'link'
                ? edit.targetPort === undefined
                  ? [edit.from, edit.to]
                  : [edit.from, edit.to, edit.targetPort]
                : [edit.id];
}
