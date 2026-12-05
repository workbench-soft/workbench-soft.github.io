import type { PaintRoom } from './room';
import type { V2Schema } from './schema-v2';
import { fail } from './errors';
import { generationRenderer } from './generation-render';

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, canonical(item)]),
    );
  return value;
}
export async function verifyCheckpoint(room: PaintRoom, previous: V2Schema, next: V2Schema) {
  const before = previous.layers.filter((layer) => !layer.deleted).sort((a, b) => a.id.localeCompare(b.id));
  const after = [...next.layers].sort((a, b) => a.id.localeCompare(b.id));
  const metadata = (schema: V2Schema, layers: typeof before) =>
    layers.map(({ id, name, visible, locked, opacity, blend, order }) => ({
      id,
      name,
      visible,
      locked,
      opacity,
      blend,
      order,
      object: schema.objects.get(id),
    }));
  if (
    JSON.stringify(previous.header) !== JSON.stringify(next.header) ||
    JSON.stringify(canonical(metadata(previous, before))) !== JSON.stringify(canonical(metadata(next, after)))
  )
    fail(409, 'checkpoint-content-changed');
  const renderer = generationRenderer(room);
  for (const layer of after) {
    const rendered = await renderer.render(previous, layer.id);
    const target = layer.asset ? await renderer.bytes(layer.asset) : null;
    for (let i = 0; i < rendered.length; i++)
      if (rendered[i] !== (target?.[i] ?? 0)) fail(409, 'checkpoint-content-changed');
  }
}
