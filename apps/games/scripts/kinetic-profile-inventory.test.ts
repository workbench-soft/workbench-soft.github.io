import { describe, expect, it, vi } from 'vitest';
import { auditProfileInventory, type InventoryApi } from './kinetic-profile-inventory.ts';

const NS = 'a'.repeat(32);
const SETTINGS = {
  success: true,
  result: { bindings: [{ name: 'PROFILE_API_ENABLED', type: 'plain_text', text: '0' }] },
};
const NAMESPACE = { success: true, result: [{ class: 'MachineProfile', script: 'workbench-games', id: NS }] };
const OBJECT = { id: 'b'.repeat(64), hasStoredData: false };
const EMPTY = { success: true, result: [] };

function fixture(...pages: Record<string, unknown>[]) {
  const api = vi.fn<InventoryApi>();
  api.mockResolvedValueOnce(SETTINGS).mockResolvedValueOnce(NAMESPACE);
  for (const page of pages) api.mockResolvedValueOnce(page);
  return api;
}

describe('Production profile inventory', () => {
  it('accepts an empty namespace without exposing identifiers', async () => {
    const api = fixture(EMPTY);
    expect(await auditProfileInventory(api)).toEqual({
      profileApiDisabled: true,
      profileObjects: 0,
      storedProfileObjects: 0,
    });
    expect(api).toHaveBeenCalledTimes(3);
  });

  it('follows cursor pages and counts stored objects conservatively', async () => {
    const api = fixture(
      { success: true, result: [OBJECT], result_info: { cursor: 'a+b' } },
      { success: true, result: [{ ...OBJECT, id: 'c'.repeat(64), hasStoredData: true }] },
    );
    expect(await auditProfileInventory(api)).toEqual({
      profileApiDisabled: true,
      profileObjects: 2,
      storedProfileObjects: 1,
    });
    expect(api.mock.calls.at(-1)?.[0]).toContain('&cursor=a%2Bb');
  });

  it('fails closed for enabled profiles, missing namespaces and malformed storage metadata', async () => {
    const enabled = vi.fn<InventoryApi>().mockResolvedValueOnce({
      success: true,
      result: { bindings: [{ name: 'PROFILE_API_ENABLED', type: 'plain_text', text: '1' }] },
    });
    await expect(auditProfileInventory(enabled)).rejects.toThrow('must be disabled');
    const missing = vi.fn<InventoryApi>().mockResolvedValueOnce(SETTINGS).mockResolvedValueOnce(EMPTY);
    await expect(auditProfileInventory(missing)).rejects.toThrow('exactly one');
    await expect(auditProfileInventory(fixture({ success: true, result: [{ id: OBJECT.id }] }))).rejects.toThrow(
      'Invalid profile inventory entry',
    );
  });

  it('rejects repeated cursor pages and inconsistent totals', async () => {
    const api = fixture(
      { success: true, result: [OBJECT], result_info: { cursor: 'repeat' } },
      { success: true, result: [], result_info: { cursor: 'repeat' } },
    );
    await expect(auditProfileInventory(api)).rejects.toThrow('Invalid inventory continuation');
    await expect(
      auditProfileInventory(fixture({ success: true, result: [], result_info: { total_count: 1 } })),
    ).rejects.toThrow('count mismatch');
  });
});
