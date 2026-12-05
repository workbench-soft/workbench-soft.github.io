import assert from 'node:assert/strict';
import { portPart, portState } from '../src/kinetic/port-authoring-test-support.ts';
import { compatiblePortTargets } from '../src/kinetic/port-authoring-targets.ts';
import { portPreview } from '../src/kinetic/port-authoring-preview.ts';
import { portAuthoringModel } from '../src/kinetic/port-authoring-model.ts';

const summarize = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  return { median: sorted[Math.floor(sorted.length / 2)], worst: sorted.at(-1) };
};

function profile(parts: number) {
  const destinationMs: number[] = [],
    previewMs: number[] = [],
    modelMs: number[] = [],
    warmMs: number[] = [];
  for (let sample = 0; sample < 20; sample++) {
    const state = portState(
      Array.from({ length: parts }, (_, i) => portPart('p' + i, 'notGate', 100 + i * 30)),
      [],
      'signal-out',
      'signal-in',
    );
    let start = performance.now();
    const targets = compatiblePortTargets(state);
    destinationMs.push(performance.now() - start);
    assert.equal(targets.length, parts - 1);
    assert.equal(compatiblePortTargets(state), targets, 'Unchanged committed scene reuses destination discovery');
    start = performance.now();
    const preview = portPreview(state);
    previewMs.push(performance.now() - start);
    start = performance.now();
    for (let i = 0; i < 1000; i++)
      assert.equal(portPreview(state), preview, 'Frame path retains cached preview geometry');
    warmMs.push((performance.now() - start) / 1000);
    start = performance.now();
    for (let i = 0; i < 50; i++) portAuthoringModel(state, '');
    modelMs.push((performance.now() - start) / 50);
    state.design = {
      ...state.design,
      parts: state.design.parts.map((part, i) => (i === 1 ? { ...part, x: part.x + 1 } : part)),
    };
    assert.notEqual(portPreview(state), preview, 'A committed peer pose invalidates geometry');
  }
  return {
    parts,
    samples: 20,
    units: 'milliseconds',
    destinationDiscovery: summarize(destinationMs),
    firstPreview: summarize(previewMs),
    cachedPreviewPerCall: summarize(warmMs),
    inspectorModelPerCall: summarize(modelMs),
  };
}

console.log(
  JSON.stringify(
    {
      check: 'kinetic-port-model-profile',
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      scope: 'Pure committed-scene discovery/model/overlay geometry; no browser or physical-device latency claim',
      scenes: [30, 100, 240].map(profile),
    },
    null,
    2,
  ),
);
