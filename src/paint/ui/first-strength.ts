import type { ToolSettingsPort } from './tool-settings-types';

const middle = '50';
// Dodge and Burn build up along a stroke. On skin, 50% leaves a gray bruise and 12 to 15% looks natural.
const gentle = '15';

/** Offers each kind of retouch tool its own first Strength until the person moves the control. */
export function firstStrength(port: ToolSettingsPort) {
  let chosen = ![middle, gentle].includes(String(port.getState().strength));
  let offering = false;
  const stop = port.subscribe((id) => {
    if (id === 'strength' && !offering) chosen = true;
  });
  return {
    offer(exposure: boolean) {
      if (chosen) return;
      offering = true;
      port.apply('strength', exposure ? gentle : middle);
      offering = false;
    },
    stop,
  };
}
