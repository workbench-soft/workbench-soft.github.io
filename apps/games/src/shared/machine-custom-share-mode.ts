export type CustomShareMode = 'player' | 'viewer' | 'editor';

export function isCustomShareMode(value: unknown): value is CustomShareMode {
  return value === 'player' || value === 'viewer' || value === 'editor';
}
