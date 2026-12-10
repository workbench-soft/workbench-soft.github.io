// G11 toys and surprise mechanisms: cutting, popping, belt-wound boxes, a wind-up toy and a kettle.
export const SURPRISE_CATEGORY = {
  id: 'toys-and-surprises',
  target: 6,
  families: [
    ['rope-cutter', ['scissors']],
    ['balloon-popper', ['needle']],
    ['belt-surprise', ['jackBox', 'delayBox']],
    ['clockwork', ['windupToy']],
    ['heat-whistle', ['kettle']],
  ],
} as const;
