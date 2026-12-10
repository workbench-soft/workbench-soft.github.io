export default {
  runnerWheel: 'Squirrel runner wheel',
  bumpRunner: 'Bump-start mouse motor',
  drumTreadmill: 'Running drum',
  windmill: 'Windmill',
  handCrank: 'Hand crank',
  beltGenerator: 'Belt generator',
  beltFan: 'Belt-driven fan',
  detail: {
    runnerWheel: 'Tina the squirrel runs without stopping and turns the belt. The belt slips above 12 N m.',
    bumpRunner: 'A push wakes the mouse. It turns the belt for 4 seconds, then rests until the next push.',
    drumTreadmill: 'A toy or an animal running on top turns the drum by friction. Its belt turns the next pulley.',
    windmill: 'Air from a running fan or bellows turns the blades. The belt carries the turn on.',
    handCrank: 'Flip the crank lever to turn the belt. Flip it back to stop. The lever also sends HIGH.',
    beltGenerator: 'Sends HIGH while its belt turns it faster than 1.2 rad/s. The coil brakes the shaft a little.',
    beltFan: 'Blows along its arrow. The faster the belt turns it, the stronger the air, up to 3 rad/s.',
  },
  wheel: {
    title: 'Squirrel power',
    description: 'Blow the cork ball off its shelf and into the corner. Tina already runs in her wheel.',
    hint: 'Put the belt-driven fan between the wheel and the ball, arrow to the right, and belt it to the wheel.',
  },
  wind: {
    title: 'Wind relay',
    description: 'The blower is too far from the cork ball. Pass its wind along a belt.',
    hint: 'Stand the windmill in the blower stream and belt it to the fan beside the ball.',
  },
  bump: {
    title: 'Mouse alarm',
    description: 'The falling ball must start the conveyor that carries the cork ball to the corner.',
    hint: 'Put the mouse motor under the falling ball, belt it to the generator, and wire the generator to the conveyor.',
  },
  drum: {
    title: 'Toy on the drum',
    description: 'The toy car only runs in place. Turn its running into wind for the cork ball.',
    hint: 'Put the running drum under the toy car and belt the drum to the fan beside the ball.',
  },
  crank: {
    title: 'Crank it',
    description: 'Blow the cork ball into the corner by hand.',
    hint: 'Place the hand crank, belt it to the fan, and switch its lever on.',
  },
};
