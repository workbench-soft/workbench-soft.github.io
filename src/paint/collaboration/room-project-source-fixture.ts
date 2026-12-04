import type { ShareSource } from './share-source-types';

export function roomProjectSourceFixture(): ShareSource {
  return {
    width: 2,
    height: 2,
    layers: [
      {
        name: 'Ink',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        pixels: new Uint8ClampedArray([10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255, 100, 110, 120, 255]),
      },
    ],
  };
}
