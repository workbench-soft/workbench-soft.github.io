import assert from 'node:assert/strict';

export async function observeStartupNetwork(context, page) {
  const session = await context.newCDPSession(page);
  const requests = new Map();
  session.on('Network.requestWillBeSent', ({ requestId, request }) => {
    if (new URL(request.url).pathname.endsWith('.js')) requests.set(requestId, { url: request.url });
  });
  session.on('Network.responseReceived', ({ requestId, response }) => {
    const request = requests.get(requestId);
    if (request)
      Object.assign(request, {
        status: response.status,
        protocol: response.protocol,
        cached: Boolean(response.fromDiskCache || response.fromServiceWorker || response.fromPrefetchCache),
      });
  });
  session.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    const request = requests.get(requestId);
    if (request) request.transferredBytes = encodedDataLength;
  });
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  return (resources, assets, engine) => {
    assert.equal(new Set(resources.map((resource) => resource.url)).size, resources.length);
    return resources.map((resource) => {
      const matches = [...requests.values()].filter((request) => request.url === resource.url);
      assert.equal(matches.length, 1, `One network request: ${resource.path}`);
      const request = matches[0];
      assert.equal(request.status, 200);
      assert.equal(request.protocol, 'http/1.1');
      assert.equal(request.cached, false);
      const expected = resource.path === '/paint/editor-engine.js' ? engine : assets.get(resource.path);
      assert.equal(resource.encodedBodyBytes, expected.gzipBytes, `Gzip bytes: ${resource.path}`);
      assert.equal(resource.decodedBodyBytes, expected.rawBytes, `Decoded bytes: ${resource.path}`);
      assert.ok(request.transferredBytes >= resource.encodedBodyBytes, `Actual transfer: ${resource.path}`);
      return { ...resource, transferredBytes: request.transferredBytes, sha256: expected.sha256 };
    });
  };
}
