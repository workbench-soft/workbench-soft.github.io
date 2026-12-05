import { describe, expect, it, vi } from 'vitest';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';
import { POWER_START } from './machine-power-remix.ts';
import { V2_START } from './machine-v2-id.ts';
import { createGeneratedAdmission, GENERATED_PENDING_LIMIT } from '../../worker/machine-generated-admission.ts';

describe('W02 generated level admission', () => {
  it('verifies generated seeds, retains accepted and rejected outcomes, and skips authored levels', async () => {
    const verify = vi.fn<(id: number) => Promise<{ won: boolean; traceTruncated: boolean }>>(async (id) => ({
      won: id === FIRST_CAMPAIGN,
      traceTruncated: false,
    }));
    const check = createGeneratedAdmission(verify);
    expect(await check(-1)).toBeUndefined();
    expect(await check(0)).toBeUndefined();
    expect(await check(-2)).toBeUndefined();
    expect(verify).not.toHaveBeenCalled();
    expect(await check(FIRST_CAMPAIGN)).toBeUndefined();
    expect(await check(FIRST_CAMPAIGN)).toBeUndefined();
    expect(await check(POWER_START)).toContain('no verified');
    expect(await check(POWER_START)).toContain('no verified');
    expect(await check(V2_START)).toContain('no verified');
    expect(await check(V2_START)).toContain('no verified');
    expect(verify).toHaveBeenCalledWith(V2_START);
    expect(verify).toHaveBeenCalledTimes(3);
  });

  it('deduplicates pending checks, caps concurrent work and rejects a truncated trace', async () => {
    const gate = Promise.withResolvers<{ won: boolean; traceTruncated: boolean }>();
    const verify = vi.fn<() => Promise<{ won: boolean; traceTruncated: boolean }>>(() => gate.promise);
    const check = createGeneratedAdmission(verify);
    const checks = Array.from({ length: GENERATED_PENDING_LIMIT }, (_, i) => check(FIRST_CAMPAIGN + i));
    const duplicate = check(FIRST_CAMPAIGN);
    expect(await check(FIRST_CAMPAIGN + GENERATED_PENDING_LIMIT)).toContain('busy');
    gate.resolve({ won: true, traceTruncated: true });
    for (const result of await Promise.all([...checks, duplicate])) expect(result).toContain('no verified');
    expect(verify).toHaveBeenCalledTimes(GENERATED_PENDING_LIMIT);
  });

  it('retries exceptions instead of caching transient failures', async () => {
    const verify = vi.fn<() => Promise<{ won: boolean; traceTruncated: boolean }>>();
    verify.mockRejectedValueOnce(Error('temporary')).mockResolvedValueOnce({ won: true, traceTruncated: false });
    const check = createGeneratedAdmission(verify);
    expect(await check(FIRST_CAMPAIGN)).toContain('no verified');
    expect(await check(FIRST_CAMPAIGN)).toBeUndefined();
    expect(verify).toHaveBeenCalledTimes(2);
  });
});
