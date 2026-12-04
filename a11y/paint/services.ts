import type { Route } from 'playwright';

export const modelDirectory = '/fixtures/paint/models';

const responses = new Map<string, object>([
  ['/paint/models/status', { version: 1, directory: modelDirectory, sizes: { photo: 0, video: 0, general: 0 } }],
  [
    '/paint/seedvr2/status',
    { available: false, reason: 'Start ComfyUI with SeedVR2 installed, then reopen AI upscale.' },
  ],
]);

export async function localService(route: Route, errors: string[]) {
  const request = route.request();
  const url = new URL(request.url());
  const response = responses.get(url.pathname);
  if (!response) return false;
  if (
    request.method() !== 'GET' ||
    url.search ||
    request.postData() !== null ||
    request.headers()['x-paint-model-cache'] !== '1'
  ) {
    errors.push('Unexpected local model operation: ' + request.method() + ' ' + request.url());
    await route.abort('blockedbyclient');
    return true;
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(response) });
  return true;
}
