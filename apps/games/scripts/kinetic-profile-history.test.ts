import { describe, expect, it, vi } from 'vitest';
import { auditProfileHistory } from './kinetic-profile-history.ts';
import type { InventoryApi } from './kinetic-profile-inventory.ts';

const OLD = 'a'.repeat(8) + '-aaaa-aaaa-aaaa-' + 'a'.repeat(12);
const NEW = OLD.replaceAll('a', 'b');
const ROLLBACK = OLD.replaceAll('a', 'c');
const BEFORE = '2026-12-06T23:00:00Z';
const AFTER = '2026-12-07T08:00:00Z';
const versions = [
  { id: NEW, number: 4, metadata: { created_on: AFTER } },
  { id: OLD, number: 3, metadata: { created_on: BEFORE } },
];
const deployments = [
  { id: NEW, created_on: AFTER, versions: [{ version_id: NEW, percentage: 100 }] },
  { id: OLD, created_on: BEFORE, versions: [{ version_id: ROLLBACK, percentage: 100 }] },
];

function fixture(flag = '0', history = versions) {
  return vi.fn<InventoryApi>(async (path) => {
    if (path.includes('/versions?')) return { success: true, result: { items: history } };
    if (path.includes('/deployments?')) return { success: true, result: { deployments } };
    const id = path.split('/').at(-1);
    return {
      success: true,
      result: {
        id,
        resources: {
          bindings: id === NEW ? [{ name: 'PROFILE_API_ENABLED', type: 'plain_text', text: flag }] : [],
        },
      },
    };
  });
}

describe('Historical production profile gates', () => {
  it('checks all relevant versions and deployed rollback versions', async () => {
    const api = fixture();
    expect(await auditProfileHistory(api)).toEqual({
      since: '2026-12-07T00:00:00.000Z',
      versionsChecked: 3,
      deploymentsChecked: 2,
    });
    expect(api.mock.calls.some(([path]) => path.endsWith('/versions/' + ROLLBACK))).toBe(true);
  });

  it('fails closed for enabled historical profiles and version sequence gaps', async () => {
    await expect(auditProfileHistory(fixture('1'))).rejects.toThrow('not demonstrably disabled');
    await expect(auditProfileHistory(fixture('0', [versions[0], { ...versions[1], number: 1 }]))).rejects.toThrow(
      'history gap',
    );
    await expect(auditProfileHistory(fixture('0', []))).rejects.toThrow('baseline unavailable');
  });
});
