import type { HeldSharedDocumentEdit, SharedDocumentEditPorts } from './shared-document-edit-types';
import type { SharedSourceState } from './shared-source-capture';

export function rollbackSharedDocumentEdit<S extends SharedSourceState>(
  current: HeldSharedDocumentEdit<S>,
  ports: Pick<SharedDocumentEditPorts<S>, 'restore' | 'changed' | 'failed'>,
  error: unknown,
) {
  const failures = [error];
  // Restore first: cancellation may synchronously project a newer canonical snapshot.
  for (const action of [
    () => ports.restore(current.before),
    () => current.commands.cancel(current.ticket),
    ports.changed,
  ])
    try {
      action();
    } catch (failure) {
      failures.push(failure);
    }
  ports.failed(
    failures.length === 1 ? error : new AggregateError(failures, 'The shared result could not be captured.'),
  );
}
