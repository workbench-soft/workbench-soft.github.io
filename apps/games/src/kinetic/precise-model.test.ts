import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { parsePose, poseFieldError, poseSnapshot } from './precise-model.ts';

const part: Part = { id: 'a', kind: 'ball', x: 1, y: 2, a: Math.PI / 2 };

describe('Precise pose model', () => {
  it('formats positions and angles and distinguishes remote changes', () => {
    expect(poseSnapshot(part).values).toEqual(['1', '2', '90']);
    expect(poseSnapshot().values).toEqual(['', '', '']);
    expect(poseSnapshot({ ...part, x: 1.0001 }).key).not.toBe(poseSnapshot(part).key);
    expect(poseSnapshot({ ...part, id: 'b' }).key).not.toBe(poseSnapshot(part).key);
  });

  it('accepts finite decimal coordinates and rejects empty or invalid values', () => {
    expect(parsePose(part, ['4.25', '-2.5', '180'])).toEqual({ ...part, x: 4.25, y: -2.5, a: Math.PI });
    expect(parsePose(part, ['', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['Infinity', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['9000', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['1', '2', 'NaN'])).toBeUndefined();
  });
  it('accepts signed local decimals and finite scientific notation', () => {
    expect(parsePose(part, ['4,25', '-,5', ' 22,5 '])).toEqual({ ...part, x: 4.25, y: -0.5, a: Math.PI / 8 });
    expect(parsePose(part, ['1e2', '+2.5', '90'])).toEqual({ ...part, x: 100, y: 2.5 });
  });

  it.each(['', ' ', '1,2.3', '1 234', '0x10', '1e309', 'NaN', 'Infinity', '4px'])(
    'rejects ambiguous or non-finite input %s',
    (value) => {
      expect(parsePose(part, [value, '2', '90'])).toBeUndefined();
      expect(poseFieldError(value, 0)).toContain('finite number');
    },
  );

  it('reports field range errors and preserves unchanged exact limit values', () => {
    expect(poseFieldError('8192,1', 0)).toContain('coordinate');
    expect(poseFieldError('900000', 2)).toContain('Rotation');
    const exact = { ...part, a: 10000 };
    const values = poseSnapshot(exact).values;
    expect(parsePose(exact, ['4,5', values[1], values[2]], [true, false, false])).toEqual({ ...exact, x: 4.5 });
  });

  it('localizes validation without changing numeric admission', () => {
    expect(poseFieldError('1,2.3', 0, 'ru-RU')).toContain('конечное число');
    expect(poseFieldError('8192,1', 0, 'ru-RU')).toContain('координату');
    expect(poseFieldError('900000', 2, 'ru-RU')).toContain('Угол');
    expect(poseFieldError('1,2.3', 0, 'de-DE')).toContain('endliche Zahl');
    expect(poseFieldError('1,2.3', 0, 'pt-BR')).toContain('finite number');
    expect(poseFieldError('4,25', 0, 'ru-RU')).toBe('');
    expect(parsePose(part, ['4,25', '2', '90'])).toEqual({ ...part, x: 4.25 });
  });

  it('preserves untouched subpixel coordinates and radians despite rounded display values', () => {
    const exact = { ...part, x: 1.0000001, y: 2.0000002, a: 0.3 };
    const values = poseSnapshot(exact).values;
    expect(parsePose(exact, ['220', '220', values[2]], [true, true, false])).toEqual({ ...exact, x: 220, y: 220 });
    expect(parsePose(exact, [values[0], values[1], '90'], [false, false, true])).toEqual({ ...exact, a: Math.PI / 2 });
    expect(parsePose(exact, values, [false, false, false])).toEqual(exact);
    expect(parsePose(exact, values, [false, false, true])?.a).not.toBe(exact.a);
  });
});
