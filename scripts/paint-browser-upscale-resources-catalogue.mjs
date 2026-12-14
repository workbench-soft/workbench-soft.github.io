import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { buildPaintEngine } from './build-paint-engine.mjs';
import { runtimeIntegrity, upscaleModels } from '../public/paint/modules/model-config.js';

let fixture;
export function upscaleResourceCatalogue() {
  return (fixture ??= buildFixture());
}

async function buildFixture() {
  const model = Buffer.from('Paint neural resource lifecycle fixture model');
  const assets = {
    'ort.webgpu.min.mjs': await readFile(new URL('./paint-browser-upscale-resources-runtime.mjs', import.meta.url)),
    'ort-wasm-simd-threaded.jsep.mjs': Buffer.from('export {};'),
    'ort-wasm-simd-threaded.jsep.wasm': Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]),
  };
  const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const publicSource = await readFile(new URL('../public/paint/modules/model-config.js', import.meta.url), 'utf8');
  const canonicalSource = await readFile(new URL('../src/paint/engine/model-config.ts', import.meta.url), 'utf8');
  const substitute = (source) => {
    let catalogue = source;
    for (const { hash: original } of Object.values(upscaleModels)) {
      assert.ok(catalogue.includes(original));
      catalogue = catalogue.replace(original, hash(model));
    }
    for (const [name, original] of Object.entries(runtimeIntegrity)) {
      assert.ok(catalogue.includes(original.hash));
      assert.ok(catalogue.includes('bytes: ' + original.bytes));
      catalogue = catalogue.replace(original.hash, hash(assets[name]));
      catalogue = catalogue.replace('bytes: ' + original.bytes, 'bytes: ' + assets[name].byteLength);
    }
    return catalogue;
  };
  const catalogue = substitute(publicSource);
  const sourceCatalogue = substitute(canonicalSource);
  let substitutions = 0;
  const { code } = await buildPaintEngine({
    plugins: [
      {
        name: 'upscale-resource-fixture-catalogue',
        setup(build) {
          build.onLoad({ filter: /[\\/]src[\\/]paint[\\/]engine[\\/]model-config\\.ts$/ }, () => {
            substitutions++;
            return { contents: sourceCatalogue, loader: 'ts' };
          });
        },
      },
    ],
  });
  assert.equal(substitutions, 1, 'Only the canonical TypeScript asset catalogue is substituted.');
  return { model, assets, catalogue, code };
}
