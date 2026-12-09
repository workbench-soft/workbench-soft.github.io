import { payload, type PartSpec } from './machine-materials.ts';

function domino(name: string, w: number, h: number, color: string, density: number, friction: number): PartSpec {
  return {
    ...payload(name, w, h, color, false, density, 0.08),
    friction,
    detail:
      'A loose tile for transferring an impact. Its height changes reach and its footprint changes how easily it tips.',
  };
}

function rocker(name: string, width: number, density: number, threshold: number): PartSpec {
  return {
    ...payload(name, width, 16, '#dfb28a', false, density, 0.07),
    category: 'Power',
    pivot: true,
    pivotOffset: -12,
    massOffsetX: -24,
    pivotTravel: { min: 0, max: 0.7 },
    signal: 'sensor',
    sensorMode: 'limit',
    rockAngle: threshold,
    detail: 'An impact on the long arm rocks the panel and sends HIGH. The output clears when the panel tips back.',
  };
}

export const DOMINO_VARIANTS = {
  miniDomino: domino('Mini domino', 12, 44, '#e5c88e', 0.66, 0.4),
  narrowDomino: domino('Narrow domino', 10, 68, '#c9b5a0', 0.92, 0.6),
  broadDomino: domino('Wide-base domino', 32, 66, '#a5bbb8', 1.2, 0.77),
  lowDomino: domino('Low domino', 26, 39, '#d1a583', 1.35, 0.6),
  gripDomino: domino('High-grip domino', 18, 70, '#c4a5c5', 1.1, 1.1),
  leadDomino: domino('Weighted domino', 20, 80, '#abacd3', 2.6, 0.52),
};

export const ROCKER_SWITCHES = {
  impactPanel: rocker('Impact panel', 102, 0.78, 0.16),
  rockerSwitch: rocker('Weighted rocker switch', 144, 1.45, 0.32),
};

export const IMPACT_TRIGGERS = { ...DOMINO_VARIANTS, ...ROCKER_SWITCHES };
