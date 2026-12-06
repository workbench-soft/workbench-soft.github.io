import { expect, it } from 'vitest';
import { assertAudioWorkerPrivacy } from './kinetic-audio-privacy-assets.ts';

const html = '<html><script src="/games/_astro/editor.js"></script></html>';
const worker = 'const FILES = ["/games/kinetic/","/games/_astro/editor.js","/games/_astro/font.woff2"];';

it('records the built page and scans each executable asset allowed under the worker', () => {
  const paths: string[] = [];
  const result = assertAudioWorkerPrivacy(html, worker, (path) => {
    paths.push(path);
    return 'editor()';
  });
  expect(result).toMatchObject({ manifestAssets: 3, scannedTextAssets: 1 });
  expect(paths).toEqual(['/games/_astro/editor.js']);
  expect(result.htmlSHA256).toMatch(/^[a-f0-9]{64}$/);
});

it.each(['https://static.cloudflareinsights.com/beacon.min.js', '/cdn-cgi/rum', 'navigator.sendBeacon("/metrics")'])(
  'fails if controlled HTML or its cached assets acquire telemetry: %s',
  (source) => {
    expect(() => assertAudioWorkerPrivacy(html + source, worker, () => '')).toThrow('HTML');
    expect(() => assertAudioWorkerPrivacy(html, worker, () => source)).toThrow('Controlled asset');
    expect(() => assertAudioWorkerPrivacy(html, worker + source, () => '')).toThrow('worker');
  },
);

it.each([
  ['https://remote.example/asset.js', 'generated local asset directory'],
  ['/games/_astro/../../private.js', 'generated local asset directory'],
  ['/cdn-cgi/rum', 'must not introduce telemetry'],
])('rejects an asset outside the current worker boundary: %s', (path, message) => {
  const changed = 'const FILES = ' + JSON.stringify(['/games/kinetic/', path]) + ';';
  expect(() => assertAudioWorkerPrivacy(html, changed, () => '')).toThrow(message);
});

it.each([
  '<script src="https://metrics.example/client.js"></script>',
  '<link rel="preload" href="//metrics.example/client.js" as="script">',
])('requires review before an external resource can enter a controlled page', (source) => {
  expect(() => assertAudioWorkerPrivacy(html + source, worker, () => '')).toThrow('preload external');
});
