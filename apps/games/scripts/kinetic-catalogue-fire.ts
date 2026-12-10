// G01 fire and blasts: flames, sparks, charges, thrust and walls that break by material.
export const FIRE_CATEGORY = {
  id: 'fire-and-blasts',
  target: 11,
  families: [
    ['open-flame', ['candle', 'match']],
    ['burning-fuse', ['fuse']],
    ['impact-spark', ['flint']],
    ['timed-charge', ['dynamite', 'powderKeg']],
    ['shock-charge', ['nitro']],
    ['fire-thrust', ['rocket']],
    ['blast-trigger', ['detonator']],
    ['breakable-wall', ['brickPanel', 'plankWall']],
  ],
} as const;
