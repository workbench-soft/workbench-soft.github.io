export async function verifyLiquifyPreparedPatch(page) {
  await page.evaluate(async () => {
    const { createSharedLiquifyPreviewSession } = await import('/paint/modules/liquify-shared-preview.js');
    const { applyRasterPatch } = await import('/paint/modules/collaboration-raster.js');
    const makeCanvas = () => document.createElement('canvas');
    const width = 193;
    const height = 97;
    const canvas = Object.assign(makeCanvas(), { width, height });
    const source = canvas.getContext('2d', { willReadFrequently: true });
    for (let x = 0; x < width; x++) {
      source.fillStyle = x % 2 ? '#d64135' : '#3467c2';
      source.fillRect(x, 0, 1, height);
    }
    const read = (context) => context.getImageData(0, 0, width, height).data;
    const original = read(source);
    const confirmed = original.slice();
    const attempts = [];
    let checks = 0;
    const check = (condition, message) => {
      if (!condition) throw new Error(message);
    };
    const same = (a, b) => a.every((byte, index) => byte === b[index]);
    const open = (maxBytes = 1_048_576) =>
      createSharedLiquifyPreviewSession(source, undefined, {
        makeCanvas,
        maxBytes,
        assertCurrent() {
          checks++;
        },
        async commit(patch, guard) {
          guard();
          attempts.push(patch);
          if (attempts.length === 1) throw new Error('Simulated temporary publication failure');
          applyRasterPatch(confirmed, patch);
        },
      });
    const dab = (session) => {
      session.dab({
        mode: 'push',
        center: { x: 63, y: 35 },
        delta: { x: 3, y: 0 },
        size: 40,
        strength: 1,
        feather: 0.6,
      });
      session.dab({
        mode: 'push',
        center: { x: 159, y: 70 },
        delta: { x: -3, y: 0 },
        size: 40,
        strength: 1,
        feather: 0.6,
      });
    };
    const reject = async (session, pattern) => {
      const failure = await session.apply().then(
        () => null,
        (error) => error,
      );
      check(failure && pattern.test(failure.message), 'Expected Apply to reject');
    };

    const blank = open();
    check((await blank.apply()) === false && blank.preview.width === 0, 'No-op releases its preview');
    const cancelled = open();
    dab(cancelled);
    check(cancelled.cancel() && cancelled.preview.width === 0, 'Cancel releases its preview');
    const oversized = open(1);
    dab(oversized);
    await reject(oversized, /budget/);
    check(oversized.preview.width === 0 && attempts.length === 0, 'No-op, Cancel and oversize never publish');

    const edit = open();
    dab(edit);
    const warped = read(edit.preview.getContext('2d'));
    check(!same(warped, original), 'The two dabs must change pixels');
    await reject(edit, /temporary/);
    check(edit.phase === 'prepared' && edit.preview.width === width, 'A failed Apply keeps the prepared result');
    check(same(confirmed, original), 'A rejected send does not change the receiver');
    const priorChecks = checks;
    check(await edit.apply(), 'Retry commits successfully');
    check(checks > priorChecks, 'Retry rechecks the guard');
    check(attempts.length === 2 && attempts[0] === attempts[1], 'Retry reuses one already prepared patch');
    check(
      same(confirmed, warped) && same(read(source), original),
      'Receiver pixels match preview; source stays intact',
    );
    check(edit.phase === 'closed' && edit.preview.width === 0, 'Publication releases the detached preview');
  });
}
