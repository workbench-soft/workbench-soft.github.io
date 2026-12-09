import { credential } from './room-v3-fixture';

export function authorizedRestoreFixture(init?: RequestInit) {
  const headers = new Headers(init?.headers);
  return (
    headers.get('X-Paint-Document-Version') === '3' &&
    headers.get('Authorization') === 'Bearer ' + credential.token
  );
}

export function generationRejectionFixture() {
  let mode: 'proven' | 'unknown' | undefined;
  let advanced = false;
  return {
    set: (value: typeof mode) => {
      mode = value;
    },
    reject(advance: () => number) {
      if (!mode) return null;
      if (!advanced) advance();
      advanced = true;
      return new Response(null, { status: 409 });
    },
    outcome(body: { id: string; expectedEpoch: number; expectedRevision: number }, epoch: number, revision: number) {
      return mode === 'proven'
        ? Response.json({
            v: 1,
            type: 'generation-rejected',
            id: body.id,
            expectedEpoch: body.expectedEpoch,
            expectedRevision: body.expectedRevision,
            epoch,
            revision,
          })
        : new Response(null, { status: 409 });
    },
  };
}
