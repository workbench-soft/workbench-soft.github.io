export default {
  wallSocket: 'Wall socket',
  powerStrip: 'Power strip',
  deskLamp: 'Desk lamp',
  toaster: 'Toaster',
  toastSlice: 'Slice of toast',
  vacuumCleaner: 'Vacuum cleaner',
  kitchenMixer: 'Kitchen mixer',
  electricMotor: 'Electric motor',
  detail: {
    wallSocket: 'Sends power while its rocker is on. A moving object that hits the socket flips the rocker.',
    powerStrip: 'Passes power from any input wire to every appliance wired to it.',
    deskLamp:
      'Shines from its shade while it has power and its switch is on. A rope jerked taut on its cord flips the switch. Light sensors see the beam.',
    toaster:
      'Pops whatever sits on top straight up after 1 second of power. With nothing on top, it pops its own slice of toast once.',
    toastSlice: 'A light slice. A toaster pops one of its own.',
    vacuumCleaner: 'Pulls light loose objects toward its nozzle while it has power.',
    kitchenMixer: 'Spins its shaft fast but weakly while it has power. Belt it to a pulley.',
    electricMotor: 'Turns its belt slowly with a strong pull while it has power.',
  },
  toast: {
    title: 'Toast pop',
    description: 'Get the brick onto the high shelf. The steel ball will hit the socket on its way down.',
    hint: 'Set the toaster under the brick and wire the socket to it.',
  },
  slices: {
    title: 'Toast for two',
    description: 'Get both slices of toast into the basket.',
    hint: 'An empty toaster pops its own slice. Tilt it toward the basket and wire the socket to both toasters.',
  },
  sweep: {
    title: 'Clean sweep',
    description: 'One socket must run both the vacuum cleaner and the mixer fan. Bring the cork ball to the vacuum.',
    hint: 'Place the power strip, wire the socket to it, then wire it to the vacuum and the mixer.',
  },
  plant: {
    title: 'Squirrel power plant',
    description: 'Tina turns the generator. Use its power to blow the cork ball off the shelf into the corner.',
    hint: 'Place the electric motor, belt it to the fan and wire it to the power strip.',
  },
  cord: {
    title: 'Pull the cord',
    description: 'The desk lamp is switched off. Turn it on so its light reaches the light sensor.',
    hint: 'Wire the socket to the lamp, then hang the steel ball from the lamp on a rope. Its fall jerks the cord.',
  },
};
