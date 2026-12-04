// Generated from src/paint/engine/shared-document-rollback.ts. Do not edit directly.
export function rollbackSharedDocumentEdit(current, ports, error) {
  const failures = [error];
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
