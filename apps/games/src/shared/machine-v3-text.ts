import type { V3Variant } from './machine-v3-shape.ts';

type VariantText = { title: string; description: string; hint: string };

/** English of the wall boards. The generator fills it in; `source.ts` hands it to the translation tables. */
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
      'Send the ball through the doorway in the wall and into the cup. Two pits lie on the way, and each niche takes only its own part.',
    hint: 'The platform fits the wide pit and the short beam fits the narrow one.',
  },
  choice: {
    title: 'Pick a niche',
    description:
      'Send the ball through the doorway in the wall and into the cup. The ramp fits two niches, but only one of them leads to the doorway.',
    hint: 'Look at which way each ramp niche tilts, then close the pit with the platform.',
  },
};

/** The same strings by translation key. */
export function v3TemplateText(): Record<string, string> {
  const text: Record<string, string> = { 'template.v3.title': V3_TITLE, 'v3.place': V3_PLACE };
  for (const [variant, fields] of Object.entries(V3_TEXT))
    for (const [field, value] of Object.entries(fields)) text[`v3.${variant}.${field}`] = value;
  return text;
}
