export async function measureProjectRasterAdmission(page) {
  return page.evaluate(async () => {
    const { validateProjectRaster } = window.paintRasterModules.admission;
    const fixtures = window.paintRasterFixtures;
    const results = [];
    const rounds = 9;
    let active = true;
    let previousFrame = 0;
    let frameGap = 0;
    const nextFrame = () => new Promise(requestAnimationFrame);
    const heartbeat = (time) => {
      if (previousFrame) frameGap = Math.max(frameGap, time - previousFrame);
      previousFrame = time;
      if (active) requestAnimationFrame(heartbeat);
    };
    requestAnimationFrame(heartbeat);
    const run = async (name, image, kind, repeats, expectedError) => {
      const samples = [];
      const frameGaps = [];
      const png = image[kind];
      const action = async () => {
        let error;
        try {
          await validateProjectRaster(png, image.width, image.height);
        } catch (caught) {
          error = caught.message;
        }
        if (expectedError ? !error?.includes(expectedError) : error) throw Error(error || 'Expected rejection');
      };
      await action();
      for (let round = 0; round < rounds; round++) {
        await nextFrame();
        frameGap = 0;
        const start = performance.now();
        for (let i = 0; i < repeats; i++) await action();
        samples.push((performance.now() - start) / repeats);
        await nextFrame();
        frameGaps.push(frameGap);
      }
      const sorted = [...samples].sort((a, b) => a - b);
      results.push({
        name,
        repeatsPerSample: repeats,
        samplesMs: samples,
        medianMs: sorted[4],
        maxMs: sorted.at(-1),
        frameGapsMs: frameGaps,
      });
    };
    for (const [name, image] of Object.entries(fixtures)) {
      await run(name + '-blob', image, 'blob', 10);
      await run(name + '-data-url', image, 'url', name === 'large' ? 1 : 20);
    }
    await run('large-dimension-rejection-blob', { ...fixtures.large, width: 3999 }, 'blob', 10, 'dimensions');
    await run('large-dimension-rejection-data-url', { ...fixtures.large, width: 3999 }, 'url', 1, 'dimensions');
    const oversized = new Blob([new Uint8Array(64 * 1024 * 1024 + 1)], { type: 'image/png' });
    await run('oversize-rejection-blob', { ...fixtures.typical, blob: oversized }, 'blob', 100, '64 MiB');
    const url = 'data:image/png;base64,' + 'A'.repeat(Math.ceil((64 * 1024 * 1024) / 3) * 4 + 4);
    await run('oversize-rejection-data-url', { ...fixtures.typical, url }, 'url', 100, '64 MiB');
    active = false;
    return results;
  });
}
