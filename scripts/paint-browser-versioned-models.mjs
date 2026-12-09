import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { buildPaintEngine } from './build-paint-engine.mjs';

let fixture;
export function versionedModelFixture() {
  return (fixture ??= buildFixture());
}

async function buildFixture() {
  const model = Buffer.from('Paint versioned browser fixture model');
  const hash = createHash('sha256').update(model).digest('hex');
  const catalogue = (await readFile(new URL('../public/paint/modules/model-config.js', import.meta.url), 'utf8'))
    .replace(/hash: '[a-f0-9]{64}'/g, `hash: '${hash}'`)
    .replace(/bytes:\s*\d+/g, `bytes: ${model.byteLength}`);
  let substitutions = 0;
  const { code } = await buildPaintEngine({
    plugins: [
      {
        name: 'deterministic-browser-model-catalogue',
        setup(build) {
          build.onLoad({ filter: /[\\/]public[\\/]paint[\\/]modules[\\/]model-config\.js$/ }, () => {
            substitutions++;
            return { contents: catalogue, loader: 'js' };
          });
        },
      },
    ],
  });
  assert.equal(substitutions, 1, 'Replace only the model catalogue in the canonical editor build.');
  assert.ok(code.includes(hash), 'The bundled engine must verify the deterministic model fixture.');
  return { model, catalogue, code };
}
