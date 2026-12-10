// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { applyDocumentLang, kineticLang } from './lang.ts';

afterEach(() => vi.unstubAllGlobals());

it('resolves the language without a browser document, location or storage', () => {
  vi.stubGlobal('document', undefined);
  vi.stubGlobal('location', undefined);
  vi.stubGlobal('localStorage', undefined);
  vi.stubGlobal('navigator', undefined);
  expect(kineticLang()).toBe('en');
  expect(kineticLang('de-AT')).toBe('de');
  expect(applyDocumentLang('nb')).toBe('nb');
});
