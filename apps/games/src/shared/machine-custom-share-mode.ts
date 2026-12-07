export type CustomShareMode = 'player' | 'viewer';

export function isCustomShareMode(value: unknown): value is CustomShareMode {
  return value === 'player' || value === 'viewer';
}
