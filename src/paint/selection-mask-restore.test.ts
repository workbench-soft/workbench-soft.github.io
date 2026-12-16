import { expect, it, vi } from 'vitest';
import { compositeSelection } from './engine/selection-mask';

it('restores canvas state after drawing or feathering fails', () => {
  const mock = {
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    globalCompositeOperation: 'source-over',
  };
  const context = mock as unknown as CanvasRenderingContext2D;
  const mask = { width: 10, height: 10 } as HTMLCanvasElement;
  const operand = {
    width: 0,
    height: 0,
    getContext: () => ({}) as CanvasRenderingContext2D,
  } as unknown as HTMLCanvasElement;
  const draw = vi.fn(() => {
    throw new Error('Draw failed');
  });
  expect(() =>
    compositeSelection(
      mask,
      context,
      draw,
      'replace',
      0,
      () => operand,
      () => operand,
    ),
  ).toThrow('Draw failed');
  expect(mock.restore).toHaveBeenCalledTimes(1);
  expect(() =>
    compositeSelection(
      mask,
      context,
      () => {},
      'subtract',
      4,
      () => operand,
      () => {
        throw new Error('Feather failed');
      },
    ),
  ).toThrow('Feather failed');
  expect(mock.restore).toHaveBeenCalledTimes(2);
});
