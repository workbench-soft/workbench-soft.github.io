import { FIRST_CAMPAIGN } from '../src/shared/machine-campaign.ts';
import { isPowerLevel } from '../src/shared/machine-power-remix.ts';
import { verifyGeneratedReference } from '../src/shared/machine-generated-reference.ts';
import { isV2Level } from '../src/shared/machine-v2-id.ts';

export const GENERATED_CACHE_LIMIT = 128;
export const GENERATED_PENDING_LIMIT = 4;
const unavailable = 'Generated level has no verified reference solution. Choose another level.';
const busy = 'Generated level verification is busy. Try again.';
type Verify = (id: number) => Promise<{ won: boolean; traceTruncated: boolean }>;

// Cache is isolate-local and implicitly scoped to this deployed generator/solver version.
// A cold start revalidates; errors are not cached as permanent failures.
export function createGeneratedAdmission(verify: Verify = verifyGeneratedReference) {
  const cached = new Map<number, boolean>();
  const pending = new Map<number, Promise<string | undefined>>();
  async function check(id: number): Promise<string | undefined> {
    if (id < FIRST_CAMPAIGN && !isPowerLevel(id) && !isV2Level(id)) return;
    const previous = cached.get(id);
    if (previous !== undefined) return previous ? undefined : unavailable;
    const active = pending.get(id);
    if (active) return active;
    if (pending.size >= GENERATED_PENDING_LIMIT) return busy;
    const run = Promise.resolve().then(async () => {
      try {
        const result = await verify(id);
        const accepted = result.won && !result.traceTruncated;
        if (cached.size >= GENERATED_CACHE_LIMIT) {
          const oldest = cached.keys().next().value;
          if (oldest !== undefined) cached.delete(oldest);
        }
        cached.set(id, accepted);
        return accepted ? undefined : unavailable;
      } catch {
        return unavailable;
      } finally {
        pending.delete(id);
      }
    });
    pending.set(id, run);
    return run;
  }
  return check;
}

export const generatedAdmissionIssue = createGeneratedAdmission();
