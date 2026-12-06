import { saveLabels, type SaveStatus as Status } from '../../kinetic/save-status.ts';

export function SaveStatus({ status }: { status: Status }) {
  return (
    <output id="save-status" data-status={status}>
      {saveLabels[status]}
    </output>
  );
}
