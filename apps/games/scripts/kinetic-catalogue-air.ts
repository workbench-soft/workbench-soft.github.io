// G09 air: a pressed puff, warm lift over a flame, and steam from a kettle.
export const AIR_CATEGORY = {
  id: 'air-and-heat',
  target: 3,
  families: [
    ['air-puff', ['bellows']],
    ['hot-air-lift', ['hotAirBalloon']],
    ['steam-jet', ['kettle']],
  ],
} as const;
