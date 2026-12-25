export const PASSIVE_CATEGORIES = [
  {
    id: 'payloads',
    target: 20,
    families: [
      [
        'rolling-cargo',
        [
          'ball',
          'marble',
          'steel',
          'rubber',
          'bowling',
          'cork',
          'woodBall',
          'smallBrassBall',
          'largeWoodBall',
          'brassCylinder',
          'rubberCylinder',
        ],
      ],
      ['hollow-rolling-cargo', ['steelRing', 'woodRing']],
      ['eccentric-cargo', ['offsetWeightLeft', 'offsetWeightRight']],
      ['special-ball', ['superBall', 'billiardBall', 'ironBall', 'beachBall', 'cannonball', 'pellet']],
      ['sliding-cargo', ['crate', 'weight', 'brick', 'block', 'hardwoodCube', 'toastSlice']],
    ],
  },
  {
    id: 'guides',
    target: 24,
    families: [
      ['nail-pivot', ['nail', 'plank', 'looseWheel']],
      ['rigid-guide', ['beam', 'ramp', 'rail', 'shortBeam', 'longBeam', 'wall', 'extendedRail', 'thinGuide']],
      ['curved-guide', ['shallowChute', 'deepChute', 'wideChute', 'longChute']],
      ['funnel-guide', ['marbleFunnel', 'ballFunnel', 'crateFunnel', 'wideFunnel']],
      ['tunnel-guide', ['marbleTunnel', 'ballTunnel', 'crateTunnel', 'longTunnel']],
      ['corner-guide', ['lowCorner', 'tallCorner', 'wideCorner']],
      ['one-way-guide', ['oneWayShelf']],
      ['drawn-guide', ['drawnChute']],
      ['pipe-guide', ['pipeStraight', 'pipeElbow', 'pipeBend', 'pipeTee']],
      ['air-pipe', ['rushPipe']],
    ],
  },
  {
    id: 'materials-and-elasticity',
    target: 16,
    families: [
      [
        'surface-friction',
        ['timber', 'grip', 'ice', 'rubberBrake', 'metalPlate', 'coatedTrack', 'steelBrake', 'longBrake'],
      ],
      ['elastic-rebound', ['bumper', 'post', 'trampoline']],
      ['scatter-rebound', ['scatterBumper']],
      ['inelastic-landing', ['cushion', 'feltBrake', 'softStop']],
      ['compliant-impact', ['springBumper', 'dampedBumper']],
    ],
  },
] as const;
