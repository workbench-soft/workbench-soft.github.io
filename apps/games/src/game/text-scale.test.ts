import { beforeEach, describe, expect, it, vi } from 'vitest';
import { followTextScale } from './text-scale.ts';

const root = new Map<string, string>();
const append = vi.fn<(probe: unknown) => void>();
let fontSize = '100px';
let measure = () => {};

beforeEach(() => {
  root.clear();
  append.mockClear();
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
  vi.stubGlobal('getComputedStyle', () => ({ fontSize }));
  vi.stubGlobal('document', {
    createElement: () => ({ style: {}, setAttribute: () => {} }),
    body: { append },
    documentElement: { style: { setProperty: (name: string, value: string) => root.set(name, value) } },
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(report: () => void) {
        measure = report;
      }
      observe = () => measure();
    },
  );
});

describe('text size of the phone', () => {
  it('gives the styles the factor, and follows a change', () => {
    fontSize = '200px';
    followTextScale();
    expect(root.get('--text-scale')).toBe('2');
    fontSize = '130px';
    measure();
    expect(root.get('--text-scale')).toBe('1.3');
  });

  it('adds no probe on the website', () => {
    vi.stubGlobal('Capacitor', undefined);
    followTextScale();
    expect(append).not.toHaveBeenCalled();
  });
});
