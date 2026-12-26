import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const EV = { SYN: 0, KEY: 1, ABS: 3 };
const AXIS = { slot: 47, x: 53, y: 54, id: 57 };
const BTN_TOUCH = 330;

const axis = (code: number, maximum: number) => ({
  code,
  info: { value: 0, minimum: 0, maximum, fuzz: 0, flat: 0, resolution: 0 },
});

/** A second touch screen. `adb input` skips TalkBack, but touches from a device go through it like a finger does. */
export async function talkbackFinger(serial: string, program: string, width: number, height: number) {
  const child = spawn(program, ['-s', serial, 'shell', 'uinput', '-'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const send = (command: string, body: object) => child.stdin.write(JSON.stringify({ id: 1, command, ...body }) + '\n');
  send('register', {
    name: 'Kinetic test finger',
    vid: 0x18d1,
    pid: 0x4ee1,
    bus: 'usb',
    configuration: [
      { type: 100, data: [EV.KEY, EV.ABS] },
      { type: 101, data: [BTN_TOUCH] },
      { type: 103, data: Object.values(AXIS) },
      { type: 110, data: [1] },
    ],
    abs_info: [axis(AXIS.slot, 9), axis(AXIS.x, width - 1), axis(AXIS.y, height - 1), axis(AXIS.id, 65535)],
  });
  await delay(2500);
  let touch = 0;
  const inject = (...events: number[]) => send('inject', { events: [...events, EV.SYN, 0, 0] });
  async function tap(x: number, y: number, holdMs = 50) {
    const start = [EV.ABS, AXIS.slot, 0, EV.ABS, AXIS.id, ++touch, EV.ABS, AXIS.x, x, EV.ABS, AXIS.y, y];
    inject(...start, EV.KEY, BTN_TOUCH, 1);
    // A real finger is never still, and Chrome looks for the control under it when it moves.
    for (let moved = 0; moved < holdMs - 100; moved += 60) {
      inject(EV.ABS, AXIS.x, x + ((moved / 60) % 2 ? 6 : -6));
      await delay(60);
    }
    await delay(50);
    inject(EV.ABS, AXIS.id, -1, EV.KEY, BTN_TOUCH, 0);
  }
  return {
    rest: (x: number, y: number) => tap(x, y, 700),
    /** A resting finger moves the TalkBack focus to what is under it. Two quick taps activate it. */
    async activate(x: number, y: number, focused?: () => Promise<void>) {
      await tap(x, y, 700);
      await delay(1000);
      await focused?.();
      await tap(x, y);
      await delay(90);
      await tap(x, y);
      await delay(900);
    },
    close: () => void child.stdin.end(),
  };
}
