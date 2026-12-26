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
  const wait = (duration: number) => send('delay', { duration });
  const down = (x: number, y: number) =>
    inject(EV.ABS, AXIS.slot, 0, EV.ABS, AXIS.id, ++touch, EV.ABS, AXIS.x, x, EV.ABS, AXIS.y, y, EV.KEY, BTN_TOUCH, 1);
  const up = () => inject(EV.ABS, AXIS.id, -1, EV.KEY, BTN_TOUCH, 0);
  /** A real finger is never still, and Chrome looks for the control under it when it moves. */
  async function rest(x: number, y: number) {
    down(x, y);
    for (let move = 0; move < 10; move++) {
      wait(60);
      inject(EV.ABS, AXIS.x, x + (move % 2 ? 6 : -6));
    }
    up();
    await delay(1700);
  }
  return {
    rest,
    /** A resting finger moves the TalkBack focus to what is under it. Two quick taps activate it. */
    async activate(x: number, y: number, focused: () => Promise<void>) {
      await rest(x, y);
      await focused();
      // The phone times the taps itself, because the cable adds a delay that varies.
      for (let tap = 0; tap < 2; tap++) {
        down(x, y);
        wait(40);
        up();
        wait(80);
      }
      await delay(1200);
    },
    close: () => void child.stdin.end(),
  };
}
