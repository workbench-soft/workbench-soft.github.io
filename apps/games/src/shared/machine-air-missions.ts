import { mission, part, type Authored } from './machine-puzzle-builder.ts';
import { airCopy } from '../kinetic/air-copy.ts';

const en = airCopy('en');
const out = (id: string, x: number, y: number) => [{ id, kind: 'state' as const, state: 'out' as const, x, y }];

// Training 1: the falling ball lands on the bellows, and the puff blows out the candle.
const bellowsPuff = mission(
  en.bellowsPuff.title,
  en.bellowsPuff.description,
  en.bellowsPuff.hint,
  [part('challenge-ball', 'steel', 200, 100), part('challenge-candle', 'candle', 430, 380)],
  out('challenge-candle', 430, 380),
  { bellows: 1 },
  [part('solution-bellows', 'bellows', 200, 380)],
);

// Training 2: a candle under the shelf warms the balloon until it rises past the line.
const warmLift = mission(
  en.warmLift.title,
  en.warmLift.description,
  en.warmLift.hint,
  [part('challenge-shelf', 'shortBeam', 400, 300), part('challenge-balloon', 'hotAirBalloon', 400, 264)],
  [{ id: 'challenge-balloon', kind: 'launch', x: 400, y: 170 }],
  { candle: 1 },
  [part('solution-candle', 'candle', 400, 400)],
);

// Combined: the lit candle boils the kettle, steam pushes the ball off the shelf onto the
// bellows, and the puff blows out the far candle.
const steamRelay = mission(
  en.steamRelay.title,
  en.steamRelay.description,
  en.steamRelay.hint,
  [
    part('challenge-near', 'candle', 150, 400),
    part('challenge-shelf', 'shortBeam', 300, 380),
    part('challenge-ball', 'steel', 290, 355),
    part('challenge-far', 'candle', 640, 400),
  ],
  out('challenge-far', 640, 400),
  { kettle: 1, bellows: 1 },
  [part('solution-kettle', 'kettle', 150, 350), part('solution-bellows', 'bellows', 420, 400)],
);

/** G09 missions (#1637), appended after the G10 light missions. */
export const AIR_MISSIONS: Authored[] = [bellowsPuff, warmLift, steamRelay];
