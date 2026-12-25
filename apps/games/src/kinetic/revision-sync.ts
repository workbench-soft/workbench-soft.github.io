import { EDIT_PROTOCOL, isCommandId, type EditAck, type EditReject } from '../shared/machine-edit-envelope.ts';
import { HISTORY_CAPABILITY } from '../shared/machine-history-command.ts';
import { FRAGMENT_CAPABILITY } from '../shared/machine-fragment-command.ts';
import { GROUP_ACTIONS_CAPABILITY } from '../shared/machine-group-actions.ts';
import { ARRANGE_CAPABILITY } from '../shared/machine-arrange-command.ts';
import { isModeNoticeCode } from '../shared/machine-mode-notice.ts';
import { isPlacementCode } from './terrain-reason.ts';

export type SnapshotRevision = { rev: number; editProtocol: number; editCapabilities?: readonly string[] };
type SnapshotMetadata = { rev?: unknown; editProtocol?: unknown; editCapabilities?: unknown };
type RevisionResult =
  | { kind: 'accept'; revision?: SnapshotRevision }
  | { kind: 'ignore'; reason: 'invalid' | 'stale' | 'downgrade' };

const safeRevision = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

export function acceptRevision(previous: SnapshotRevision | undefined, value: SnapshotMetadata): RevisionResult {
  const { rev, editProtocol } = value;
  if (rev === undefined && editProtocol === undefined) {
    return previous ? { kind: 'ignore', reason: 'downgrade' } : { kind: 'accept' };
  }
  if (!safeRevision(rev) || !safeRevision(editProtocol) || editProtocol === 0) {
    return { kind: 'ignore', reason: 'invalid' };
  }
  if (previous && rev < previous.rev) return { kind: 'ignore', reason: 'stale' };
  const capabilities = value.editCapabilities;
  if (capabilities !== undefined && (!Array.isArray(capabilities) || !capabilities.every((c) => typeof c === 'string')))
    return { kind: 'ignore', reason: 'invalid' };
  return {
    kind: 'accept',
    revision: { rev, editProtocol, ...(capabilities === undefined ? {} : { editCapabilities: [...capabilities] }) },
  };
}

export function supportsVersionedEdits(revision?: SnapshotRevision): boolean {
  return revision?.editProtocol === EDIT_PROTOCOL;
}

export function supportsGroupEdits(revision?: SnapshotRevision): boolean {
  return supportsVersionedEdits(revision) && !!revision?.editCapabilities?.includes('translate-parts');
}

export function supportsArrangement(revision?: SnapshotRevision): boolean {
  return supportsVersionedEdits(revision) && !!revision?.editCapabilities?.includes(ARRANGE_CAPABILITY);
}

export function supportsHistoryEdits(revision?: SnapshotRevision): boolean {
  return supportsVersionedEdits(revision) && !!revision?.editCapabilities?.includes(HISTORY_CAPABILITY);
}

export function supportsFragmentEdits(revision?: SnapshotRevision): boolean {
  return supportsVersionedEdits(revision) && !!revision?.editCapabilities?.includes(FRAGMENT_CAPABILITY);
}
export function supportsGroupActions(revision?: SnapshotRevision): boolean {
  return supportsVersionedEdits(revision) && !!revision?.editCapabilities?.includes(GROUP_ACTIONS_CAPABILITY);
}

export function parseEditResult(value: unknown): EditAck | EditReject | undefined {
  if (!value || typeof value !== 'object') return;
  const result = value as Partial<EditAck | EditReject>;
  const { commandId, rev } = result;
  if (!isCommandId(commandId) || !safeRevision(rev)) return;
  if (result.t === 'edit-ack') return { t: result.t, commandId, rev };
  if (result.t === 'edit-reject') {
    const { reason } = result;
    if (reason === 'conflict' || reason === 'invalid' || reason === 'id-reused') {
      const code = isPlacementCode(result.code) || isModeNoticeCode(result.code) ? { code: result.code } : {};
      return { t: result.t, commandId, rev, reason, ...code };
    }
  }
}
