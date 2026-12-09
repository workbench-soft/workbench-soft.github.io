export function replacementDraftFixture(retryable, discardable, rejected) {
  return {
    id: 'replacement-draft',
    projectName: 'Saved replacement',
    pendingOperations: 0,
    generationDraft: {
      reason: 'resize',
      retryable,
      discardable,
      ...(rejected ? { rejected, requestId: 'rejected-request' } : {}),
    },
  };
}
