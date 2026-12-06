export const protocolVersion = 1;
export const serviceOrigin = 'https://paint-sync.workbench-soft.com';
export const socketProtocol = 'paint.v1';
export const limits = Object.freeze({
  pixels: 8_000_000,
  layerPixels: 32_000_000,
  layers: 32,
  members: 64,
  peers: 32,
  invites: 64,
  assets: 128,
  assetBytes: 32_000_000,
  roomAssetBytes: 128_000_000,
  updateBytes: 4_194_304,
  documentBytes: 8_388_608,
  rasterBytes: 6_291_456,
  operations: 8_192,
  receipts: 16_384,
  presenceBytes: 8_192,
});
