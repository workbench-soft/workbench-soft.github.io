import { describe, expect, it } from 'vitest';
import { exportOptions, initialExportValues, scaledSize, updateExportValue } from './export-values';

describe('Paint export form values', () => {
  it('maintains the source aspect ratio until explicitly unlocked', () => {
    const source = { width: 960, height: 600 };
    const initial = { ...initialExportValues, ...scaledSize(source, 0.5) };
    const resized = updateExportValue(initial, 'width', '320', source);
    expect(resized.height).toBe('200');
    const unlocked = updateExportValue(resized, 'lock', false, source);
    const changed = updateExportValue(unlocked, 'height', '500', source);
    expect(changed.width).toBe('320');
    const locked = updateExportValue(changed, 'lock', true, source);
    expect(exportOptions(locked)).toMatchObject({ w: 320, h: 200, quality: 0.92 });
    expect(initial.width).toBe('480');
  });
});
