// G10 light: sources, optics that bend beams, and receivers that read them.
export const LIGHT_CATEGORY = {
  id: 'light-and-optics',
  target: 4,
  families: [
    ['light-source', ['laser', 'flashlight', 'sunWindow']],
    ['beam-reflection', ['mirror']],
    ['beam-refraction', ['prism', 'magnifier']],
    ['light-receiver', ['lightSensor', 'solarPanel']],
  ],
} as const;
