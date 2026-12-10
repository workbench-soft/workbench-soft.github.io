// G09 air: a pressed puff and warm lift over a flame. The G11 kettle steams in its own family.
export const AIR_CATEGORY = {
  id: 'air-and-heat',
  target: 2,
  families: [
    ['air-puff', ['bellows']],
    ['hot-air-lift', ['hotAirBalloon']],
  ],
} as const;
