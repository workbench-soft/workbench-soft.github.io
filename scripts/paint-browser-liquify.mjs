export async function verifyLiquifyRasterHistory(page) {
  return page.evaluate(async () => {
    const { createLiquifyRasterSession } = await import('/paint/modules/liquify-raster-session.js');
    const { createLiquifyLayerTransaction } = await import('/paint/modules/liquify-layer-transaction.js');
    const { createHistory } = await import('/paint/modules/history.js');
    const { createRasterSurface, copyRasterSurface } = await import('/paint/modules/raster-surface.js');
    const make = () => document.createElement('canvas');
    const width = 193;
    const height = 97;
    const source = createRasterSurface(make, width, height, true);
    const image = source.context.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        image.data.set(
          [(x * 11 + y) % 256, (y * 13 + x) % 256, (x * 3 + y * 7) % 256, x % 3 ? 255 : 128],
          (y * width + x) * 4,
        );
      }
    }
    source.context.putImageData(image, 0, 0);
    const read = (surface) => surface.context.getImageData(0, 0, width, height).data;
    const baseline = read(source);
    const equals = (a, b) => a.every((value, index) => value === b[index]);
    const check = (condition, message) => {
      if (!condition) throw new Error(message);
    };
    const mask = createRasterSurface(make, width, height, true);
    mask.context.fillRect(0, 0, 129, height);
    let state = { activeId: 'layer', surface: source };
    const history = createHistory();
    const open = () => {
      const before = state;
      const preview = copyRasterSurface(make, before.surface.canvas, width, height, true);
      const session = createLiquifyRasterSession(before.surface.context, preview.context, mask.context);
      const assertCurrent = () => check(state === before, 'Stale Liquify target');
      const transaction = createLiquifyLayerTransaction(session, {
        assertCurrent,
        async commit(guard) {
          guard();
          history.remember(before, () => {});
          state = { ...before, surface: preview };
        },
      });
      return { preview, transaction };
    };
    const brush = { mode: 'push', size: 56, strength: 0.8, feather: 0.6 };
    const { preview, transaction } = open();
    check(equals(read(preview), baseline), 'Initial preview must match source bytes');
    transaction.stroke.begin({ x: 47, y: 35 }, brush);
    transaction.stroke.move({ x: 91, y: 55 });
    transaction.stroke.finish();
    const finished = read(preview);
    check(!equals(finished, baseline), 'Finished stroke must change pixels');
    transaction.stroke.begin({ x: 103, y: 70 }, { ...brush, mode: 'bloat' });
    transaction.stroke.move({ x: 126, y: 92 });
    check(!equals(read(preview), finished), 'Active stroke must change preview');
    transaction.stroke.discard();
    check(equals(read(preview), finished), 'Discard must restore the finished preview');
    transaction.setBefore(true);
    check(equals(read(preview), baseline), 'Before must show source pixels');
    transaction.setBefore(false);
    check(equals(read(preview), finished), 'After must show finished pixels');
    for (let y = 0; y < height; y++) {
      const index = (y * width + 129) * 4;
      check(
        equals(finished.subarray(index, index + 64 * 4), baseline.subarray(index, index + 64 * 4)),
        'Unselected pixels changed',
      );
    }
    check(equals(read(source), baseline), 'Source changed during preview');
    check(await transaction.apply(), 'Apply must commit');
    check(history.past.length === 1 && equals(read(state.surface), finished), 'Apply must remember one exact state');
    state = history.undo(() => state).state;
    check(equals(read(state.surface), baseline), 'Undo must restore source pixels');
    state = history.redo(() => state).state;
    check(equals(read(state.surface), finished), 'Redo must restore finished pixels');
    const canceled = open();
    canceled.transaction.stroke.begin({ x: 50, y: 40 }, { ...brush, mode: 'pucker' });
    check(canceled.transaction.cancel(), 'Cancel must close transaction');
    check(equals(read(canceled.preview), finished), 'Cancel must restore preview');
    check(history.past.length === 1 && equals(read(state.surface), finished), 'Cancel must not create history');
    return { width, height, historyEntries: history.past.length };
  });
}
