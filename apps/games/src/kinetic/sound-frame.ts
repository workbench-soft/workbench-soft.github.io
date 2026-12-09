import type { MachineSoundFrame, MachineSoundImpact, MachineSoundLoop } from '../shared/machine-sound-types.ts';

const materials = new Set(['wood', 'metal', 'rubber', 'glass', 'soft', 'bell', 'gong', 'squeak']);
const loops = new Set(['motor', 'fan', 'hamster', 'belt', 'wheel']);
const identity = (id: unknown): id is string => typeof id === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(id);
const unit = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1;

export function readSoundFrame(value: unknown): MachineSoundFrame | undefined {
  if (!value || typeof value !== 'object') return;
  const frame = value as Partial<MachineSoundFrame>;
  if (!Array.isArray(frame.impacts) || !Array.isArray(frame.loops)) return;
  const impacts = frame.impacts
    .slice(0, 3)
    .filter(
      (event): event is MachineSoundImpact =>
        !!event && identity(event.id) && materials.has(event.material) && unit(event.level),
    );
  const active = frame.loops
    .slice(0, 4)
    .filter(
      (loop): loop is MachineSoundLoop => !!loop && identity(loop.id) && loops.has(loop.kind) && unit(loop.speed),
    );
  return { impacts, loops: active };
}
