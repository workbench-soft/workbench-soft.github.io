import { partSignature } from './machine-part-settings.ts';
import type { Level } from './machine-level-types.ts';

// Object key ordering is not gameplay. Array order is significant to the
// solver, evidence routes and inventory placement, and must be retained.
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    const entries = Object.entries(item).toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return Object.fromEntries(entries);
  });
}

export async function digest(value: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(canonical(value));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
}

// Text-only changes do not invalidate an otherwise identical physical mission.
export async function hashMissionRules(level: Level): Promise<string> {
  const { title: _title, description: _description, hint: _hint, difficulty: _difficulty, ...rules } = level;
  return digest({ ...rules, parts: rules.parts.map(partSignature) });
}
