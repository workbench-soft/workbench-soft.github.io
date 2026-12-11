import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { readPrivateBody } from './machine-private-body.ts';
import { readForkBody } from './machine-fork-body.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';

// Stream setup dominates here, so even the nightly run stays at a few hundred cases.
const numRuns = Math.min(
  400,
  Math.max(
    50,
    (Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.KINETIC_FUZZ_RUNS) ||
      300) / 3,
  ),
);

// Arbitrary bytes in arbitrary chunks, including split UTF-8 sequences and invalid encodings.
const chunks = fc.oneof(
  fc.array(fc.uint8Array({ maxLength: 2048 }), { maxLength: 6 }),
  fc.array(
    fc.oneof(fc.json(), fc.string({ unit: 'binary' })).map((text) => new TextEncoder().encode(text)),
    { maxLength: 4 },
  ),
);

function request(parts: Uint8Array[]) {
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const next = parts.shift();
      if (next) controller.enqueue(next);
      else controller.close();
    },
  });
  return new Request('https://games.workbench-soft.com/x', { method: 'POST', body, duplex: 'half' } as RequestInit);
}

async function settles(run: () => Promise<unknown>) {
  // A refused body must surface as an ordinary error the route turns into a 4xx.
  const outcome = await run().then(
    // Any parsed JSON value is fine here; the route validates its shape next.
    () => true,
    (error: unknown) => error instanceof Error,
  );
  expect(outcome).toBe(true);
}

describe('Request body reader fuzz', () => {
  it('private room bodies return an object for any bytes', async () => {
    expect.hasAssertions();
    await fc.assert(
      fc.asyncProperty(chunks, async (parts) => {
        const body = await readPrivateBody(request([...parts]));
        expect(typeof body).toBe('object');
        expect(Array.isArray(body)).toBe(false);
      }),
      { numRuns },
    );
  });

  it('fork and custom mission bodies settle for any bytes', async () => {
    expect.hasAssertions();
    await fc.assert(
      fc.asyncProperty(chunks, async (parts) => {
        await settles(() => readForkBody(request([...parts])));
        await settles(() => readCustomOwnerBody(request([...parts])));
      }),
      { numRuns },
    );
  });

  it('refuses a private body over its byte limit without reading it all', async () => {
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled++;
        controller.enqueue(new Uint8Array(512).fill(32));
      },
    });
    const req = new Request('https://games.workbench-soft.com/x', {
      method: 'POST',
      body,
      duplex: 'half',
    } as RequestInit);
    expect(await readPrivateBody(req)).toEqual({});
    expect(pulled).toBeLessThan(10);
  });
});
