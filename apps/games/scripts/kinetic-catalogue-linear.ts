export const LINEAR_CATEGORY = {
  id: 'linear-transmissions',
  target: 14,
  families: [
    ['conveyor', ['conveyor', 'reverseBelt', 'compactConveyor']],
    ['rack-and-pinion', ['rackRail']],
    ['free-carriage', ['slideCarriage']],
    ['driven-carriage', ['linearPusher', 'liftingCarriage']],
    ['rigid-lift', ['rigidLift']],
    ['pressure-cylinder', ['pneumaticPiston', 'pneumaticLift']],
    ['cycling-actuator', ['cyclingPusher', 'cyclingLift']],
    ['cam-follower', ['camDrive', 'camFollower']],
  ],
} as const;
