export function upscaleAttempts(model, gpu) {
  const tile = model.tile;
  const reduced = Math.max(model.pad + 1, Math.floor(tile / 2));
  return [
    ...(gpu
      ? [{ provider: 'webgpu', tile }, ...(reduced < tile ? [{ provider: 'webgpu', tile: reduced }] : [])]
      : []),
    { provider: 'wasm', tile: reduced },
  ];
}
