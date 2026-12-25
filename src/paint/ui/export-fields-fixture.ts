import { expect } from 'vitest';

export function expectFormatPicker(markup: string, mime: string) {
  expect(markup).toContain('data-variant="native-select"');
  expect(markup).toContain('<label for="exportFormat" class="wbs-field-label">Format</label>');
  const select = markup.match(/<select id="exportFormat"[^>]*>[\s\S]*?<\/select>/)?.[0];
  expect(select).toContain('class="wbs-select-input"');
  expect(select).toContain('<option value="" disabled="">Choose format</option>');
  for (const option of ['image/png', 'image/jpeg', 'image/webp']) {
    expect(select).toContain('<option value="' + option + '"' + (option === mime ? ' selected=""' : '') + '>');
  }
  expect(select).not.toContain('aria-invalid');
}

export function expectRatioLock(markup: string, lock: boolean) {
  const input = markup.match(/<label class="wbs-checkbox" data-variant="binary"><input[^>]*id="exportLock"[^>]*>/)?.[0];
  expect(input).toBeDefined();
  expect(input).toContain('aria-labelledby="exportLock-label"');
  expect(input).not.toContain('disabled=');
  expect(input?.includes('checked=""')).toBe(lock);
  expect(markup).toContain('id="exportLock-label" class="wbs-checkbox-label">Preserve aspect ratio</span>');
}
