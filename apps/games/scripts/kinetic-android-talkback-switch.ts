import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const TALKBACK = 'com.google.android.marvin.talkback/com.google.android.marvin.talkback.TalkBackService';
const SETTINGS = ['enabled_accessibility_services', 'accessibility_enabled', 'touch_exploration_enabled'];
const TIMER = '/data/local/tmp/kinetic-talkback-timer';
const run = promisify(execFile);

/** Turns TalkBack on beside the person's own services, and puts their settings back. */
export async function talkbackSwitch(serial: string, program: string) {
  const shell = async (command: string) => (await run(program, ['-s', serial, 'shell', command])).stdout.trim();
  const before = await Promise.all(SETTINGS.map((name) => shell('settings get secure ' + name)));
  const own = before.map((value) => (value === 'null' ? '' : value));
  const back = SETTINGS.map((name, index) =>
    own[index] ? `settings put secure ${name} '${own[index]}'` : `settings delete secure ${name}`,
  ).join('; ');
  const size = (await shell('wm size')).match(/(\d+)x(\d+)\s*$/)!;
  let pictures = 0;
  /** The whole screen: the page's own picture does not show the TalkBack focus. */
  async function glass(path: string) {
    const options = { encoding: 'buffer', maxBuffer: 2 ** 26 } as const;
    await writeFile(path, (await run(program, ['-s', serial, 'exec-out', 'screencap', '-p'], options)).stdout);
  }
  return {
    width: Number(size[1]),
    height: Number(size[2]),
    async on() {
      // The phone switches TalkBack off by itself, even if this computer stops in the middle.
      await shell(`nohup sh -c "sleep 200; ${back}" >/dev/null 2>&1 & echo $! > ${TIMER}`);
      const services = [own[0], TALKBACK].filter(Boolean).join(':');
      await shell(`settings put secure ${SETTINGS[0]} '${services}'; settings put secure ${SETTINGS[1]} 1`);
    },
    /** The timer goes too, or it would switch TalkBack off in the middle of the next run. */
    off: () => shell(`${back}; kill -9 $(cat ${TIMER}); rm -f ${TIMER}`),
    /** Without TalkBack the same touches press the buttons, so every step makes sure that it is still on. */
    async focused(shots: string) {
      await glass(`${shots}/talkback-focus-${++pictures}.png`);
      assert.equal(await shell('settings get secure ' + SETTINGS[2]), '1', 'TalkBack is still on');
    },
    glass,
  };
}
