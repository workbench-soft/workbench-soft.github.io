// Generated from src/paint/engine/text-metadata.ts. Do not edit directly.
export function validText(t) {
  return (
    t &&
    typeof t.value === 'string' &&
    t.value.length <= 4000 &&
    typeof t.font === 'string' &&
    t.font.length <= 200 &&
    typeof t.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(t.color) &&
    ['x', 'y', 'sx', 'sy', 'size'].every((k) => Number.isFinite(t[k])) &&
    t.size > 0 &&
    t.size <= 2048 &&
    t.sx > 0 &&
    t.sy > 0 &&
    (t.matrix === undefined || (Array.isArray(t.matrix) && t.matrix.length === 4 && t.matrix.every(Number.isFinite)))
  );
}
