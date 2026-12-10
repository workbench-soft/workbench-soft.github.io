import type { PartSpec } from './machine-materials.ts';
import { launcherProfileError } from './machine-launcher-profile.ts';

// Catalogue checks of the G02 launchers and G03 strikers.
export function launcherSpecError(spec: PartSpec): string | undefined {
  if (spec.launcher) {
    const error = launcherProfileError(spec.launcher);
    if (error) return error;
    if (spec.launcher.trigger === 'rope' && spec.ropeSlack === undefined) return 'launcher rope';
    if (spec.launcher.trigger === 'fire' && spec.signal !== 'actuator') return 'launcher input';
  }
  if (spec.strike && !spec.slide && !spec.releaseLatch) return 'striker motion';
  if (spec.strike && spec.signal !== 'actuator') return 'striker input';
  return undefined;
}
