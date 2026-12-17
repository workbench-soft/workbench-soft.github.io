import { createLiquifySessionCommands, type LiquifySessionCommands } from './liquify-session-commands.js';

export function sessionCommandFixture() {
  let phase: LiquifySessionCommands['phase'] = 'editing';
  let complete: (value: boolean) => void = () => {};
  let reject: (error: Error) => void = () => {};
  const calls: string[] = [];
  const fixture = { failFinish: false, changes: 0 };
  const session: LiquifySessionCommands = {
    get phase() {
      return phase;
    },
    setBefore: (show) => calls.push(`before:${show}`),
    apply() {
      phase = 'applying';
      calls.push('apply');
      return new Promise<boolean>((resolve, fail) => {
        complete = (value) => {
          phase = 'closed';
          resolve(value);
        };
        reject = (error) => {
          phase = 'prepared';
          fail(error);
        };
      });
    },
    cancel() {
      calls.push('cancel');
      phase = 'closed';
      return true;
    },
  };
  const commands = createLiquifySessionCommands(
    session,
    {
      finish() {
        calls.push('finish');
        if (fixture.failFinish) commands.report();
      },
      reset: () => calls.push('reset'),
      dispose: () => calls.push('detach'),
    },
    () => fixture.changes++,
  );
  return {
    commands,
    fixture,
    calls,
    complete: (value: boolean) => complete(value),
    fail: () => reject(new Error('Commit failed')),
  };
}
