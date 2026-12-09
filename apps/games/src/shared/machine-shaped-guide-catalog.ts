import { structure } from './machine-materials.ts';
import { chute, corner, funnel, tunnel } from './machine-shaped-guide-profiles.ts';

export const CURVED_GUIDES = {
  shallowChute: chute('Shallow curved chute', 88, 38),
  deepChute: chute('Deep curved chute', 82, 90),
  wideChute: chute('Wide curved chute', 134, 68),
  longChute: chute('Long curved chute', 175, 84),
};

export const FUNNEL_GUIDES = {
  marbleFunnel: funnel('Marble funnel', 110, 43, 70),
  ballFunnel: funnel('Ball funnel', 145, 61, 90),
  crateFunnel: funnel('Crate funnel', 190, 88, 115),
  wideFunnel: funnel('Wide-mouth funnel', 245, 68, 150),
};

export const TUNNEL_GUIDES = {
  marbleTunnel: tunnel('Marble tunnel', 120, 46),
  ballTunnel: tunnel('Ball tunnel', 166, 65),
  crateTunnel: tunnel('Crate tunnel', 218, 76),
  longTunnel: tunnel('Long tunnel', 290, 65),
};

export const CORNER_GUIDES = {
  lowCorner: corner('Low guide corner', 90, 42),
  tallCorner: corner('Tall guide corner', 108, 96),
  wideCorner: corner('Wide guide corner', 180, 60),
};

export const ONE_WAY_GUIDE = {
  ...structure('One-way shelf', 150, 12, '#84bad0', 0.45, 0.04),
  oneWay: true,
  detail: 'Cargo passes through the unmarked side. Turn the shelf to aim the marked supporting face.',
};

export const SHAPED_GUIDES = {
  ...CURVED_GUIDES,
  ...FUNNEL_GUIDES,
  ...TUNNEL_GUIDES,
  ...CORNER_GUIDES,
  oneWayShelf: ONE_WAY_GUIDE,
};
