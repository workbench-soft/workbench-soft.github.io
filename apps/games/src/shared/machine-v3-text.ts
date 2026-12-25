import type { V3Variant } from './machine-v3-shape.ts';

type VariantText = { title: string; description: string; hint: string };

/** English of the wall boards. `templates.ts` hands it to the translation tables. */
export const V3_TITLE = 'Walls {n} / {title}';
export const V3_PLACE = 'Place the ramp near ({x}, {y}), turned {angle}°.';
export const V3_TEXT: Record<V3Variant, VariantText> = {
  bridge: {
    title: 'Bridge the pit',
    description:
      'Send the ball through the doorway in the wall and into the cup. A pit in the floor has a niche for a platform.',
    hint: 'The ramp gives the ball its speed, and the platform in the niche closes the pit.',
  },
  pair: {
    title: 'Two pits',
    description:
      'Send the ball through the doorway in the wall and into the cup. Two pits lie on the way, and each niche takes only its own platform.',
    hint: 'The long platform fits the wide pit and the short one fits the narrow pit.',
  },
  choice: {
    title: 'Pick a niche',
    description:
      'Send the ball through the doorway in the wall and into the cup. The ramp fits two niches, but only one of them leads to the doorway.',
    hint: 'Look at which way each ramp niche tilts, then close the pit with the platform.',
  },
};
