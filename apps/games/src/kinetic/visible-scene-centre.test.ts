import { describe, expect, it } from 'vitest';
import { clearSceneRegion } from './visible-scene-centre.ts';

describe('Visible placement region', () => {
  const board = { left: 0, top: 0, right: 400, bottom: 700 };
  it('keeps paste above an open bottom sheet and below the toolbar', () => {
    const area = clearSceneRegion(board, [
      { left: 0, top: 350, right: 400, bottom: 620 },
      { left: 0, top: 0, right: 400, bottom: 60 },
      { left: 80, top: 630, right: 320, bottom: 690 },
    ]);
    expect(area).toEqual({ left: 0, top: 60, right: 400, bottom: 350 });
  });
  it('preserves native DOMRect coordinates inherited from browser accessors', () => {
    const native = Object.create(board) as typeof board;
    expect(Object.keys(native)).toEqual([]);
    expect(clearSceneRegion(native, [{ left: 40, top: 0, right: 400, bottom: 60 }])).toEqual({
      left: 0,
      top: 60,
      right: 400,
      bottom: 700,
    });
  });
  it('uses the unobscured left canvas in a short landscape layout', () => {
    expect(
      clearSceneRegion({ ...board, right: 844, bottom: 340 }, [{ left: 490, top: 0, right: 844, bottom: 340 }]),
    ).toEqual({ left: 0, top: 0, right: 490, bottom: 340 });
  });
  it('fits the first mission between the landscape objective, playback and reset controls', () => {
    const landscape = { left: 0, right: 844, top: 101, bottom: 390 };
    const mission = { left: 188, top: 110, right: 445, bottom: 311 };
    const area = clearSceneRegion(
      landscape,
      [
        { left: 12, right: 832, top: 113, bottom: 167 },
        { left: 12, right: 312, top: 175, bottom: 229 },
        { left: 367, right: 477, top: 334, bottom: 378 },
        { left: 587, right: 832, top: 295, bottom: 376 },
      ],
      mission,
    );
    expect(area).toEqual({ left: 312, right: 587, top: 167, bottom: 334 });
  });
  it('ignores hidden, empty and outside elements and never moves a centre beyond the board', () => {
    expect(
      clearSceneRegion(board, [
        { left: 500, top: 0, right: 600, bottom: 700 },
        { left: 0, top: 0, right: 0, bottom: 0 },
      ]),
    ).toEqual(board);
    expect(clearSceneRegion(board, [{ left: -10, top: -10, right: 500, bottom: 900 }])).toEqual(board);
  });
});
