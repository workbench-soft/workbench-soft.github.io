import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { auditPaintAccessibility } from '../../scripts/paint-browser-quality-audit.mjs';

describe('Paint browser accessibility scan', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('rejects a scan that never settles and identifies the editor state', async () => {
    const target = { evaluate: () => new Promise(() => {}) };
    const result = auditPaintAccessibility(target, 'Recent files dialog');
    const rejection = expect(result).rejects.toThrow('Recent files dialog accessibility scan timed out after 15000 ms');

    await vi.advanceTimersByTimeAsync(15_000);
    await rejection;
    expect(vi.getTimerCount()).toBe(0);
  });

  it('accepts an empty violation report and clears the deadline', async () => {
    const target = { evaluate: async () => [] };

    await expect(auditPaintAccessibility(target, 'Editor')).resolves.toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects violations with their targets and clears the deadline', async () => {
    const violations = [{ id: 'button-name', targets: [['#export']] }];
    const target = { evaluate: async () => violations };

    await expect(auditPaintAccessibility(target, 'Export dialog')).rejects.toMatchObject({
      actual: violations,
      message: expect.stringContaining('Export dialog accessibility violations'),
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
