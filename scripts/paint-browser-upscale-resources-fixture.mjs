import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { upscaleResourceCatalogue } from './paint-browser-upscale-resources-catalogue.mjs';

export async function waitResourceCondition(check, label) {
  const deadline = Date.now() + 15_000;
  while (!check() && Date.now() < deadline) await setTimeout(20);
  assert.ok(check(), label);
}

export async function installUpscaleResourceFixture(context, url) {
  const { model, assets, catalogue, code } = await upscaleResourceCatalogue();
  const origin = new URL(url).origin;
  const events = [];
  const gates = [];
  let config = { mode: 'success', holdRelease: false };
  const serve =
    (body, contentType = 'text/javascript') =>
    (route) =>
      route.fulfill({ contentType, body });
  await context.route(origin + '/paint/editor-engine.js', serve(code));
  await context.route(origin + '/paint/modules/model-config.js', serve(catalogue));
  await context.route('https://huggingface.co/skillsafe-ai/**', (route) =>
    route.fulfill({ body: model, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  await context.route('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/**', (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1);
    assert.ok(assets[name], 'Only explicitly pinned fixture runtime files may load.');
    return route.fulfill({ body: assets[name], headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await context.route(origin + '/paint/upscale-resources-fixture/**', async (route) => {
    const kind = new URL(route.request().url()).pathname.split('/').at(-1);
    if (kind === 'config') return route.fulfill({ json: config });
    if (kind === 'event') {
      events.push(route.request().postDataJSON());
      return route.fulfill({ json: {} });
    }
    assert.ok(kind === 'hold' || kind === 'release', 'Known inference fixture barrier');
    await new Promise((resolve) => gates.push({ kind, route, resolve }));
  });
  return {
    events,
    configure(mode, holdRelease = false) {
      config = { mode, holdRelease };
    },
    waitGate: (kind) => waitResourceCondition(() => gates.some((gate) => gate.kind === kind), kind + ' reached'),
    async release(kind) {
      const released = gates.filter((gate) => !kind || gate.kind === kind);
      for (const gate of released) {
        gates.splice(gates.indexOf(gate), 1);
        try {
          await gate.route.fulfill({ json: {} });
        } catch {
          // Worker termination deliberately cancels a held inference request.
        } finally {
          gate.resolve();
        }
      }
    },
  };
}
