import assert from 'node:assert/strict';

export async function verifyLiquifyEditorPort(page) {
  const result = await page.evaluate(async () => {
    const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
    const open = getPaintPort(document, 'liquify-session');
    if (typeof open !== 'function') throw new Error('The Paint entry point did not register the Liquify opener.');

    const runtimeRequests = () =>
      performance
        .getEntriesByType('resource')
        .map(({ name }) => new URL(name).pathname)
        .filter((path) => /\/liquify-(?:raster-session|layer-transaction|preview-session)\.js$/.test(path))
        .sort();
    const before = runtimeRequests();
    const { session, reason } = await open();
    if (!session) throw new Error('The editor rejected a local Liquify session: ' + reason);

    const { preview } = session;
    const image = document.getElementById('image');
    const detached = !preview.isConnected && preview !== image;
    const matchesDocument = preview.width === image.width && preview.height === image.height;
    const changed = await session.apply();
    return {
      before,
      after: runtimeRequests(),
      detached,
      matchesDocument,
      changed,
      released: session.phase === 'closed' && preview.width === 0 && preview.height === 0,
    };
  });
  assert.deepEqual(result, {
    before: [],
    after: [
      '/paint/modules/liquify-layer-transaction.js',
      '/paint/modules/liquify-preview-session.js',
      '/paint/modules/liquify-raster-session.js',
    ],
    detached: true,
    matchesDocument: true,
    changed: false,
    released: true,
  });
}
