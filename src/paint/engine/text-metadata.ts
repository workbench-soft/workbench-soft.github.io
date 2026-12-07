type TextCandidate = Partial<Record<'value' | 'font' | 'color' | 'x' | 'y' | 'sx' | 'sy' | 'size' | 'matrix', unknown>>;

// Preserve the legacy nullable result while providing a boolean contract for editor text.
export function validText(t: TextCandidate): boolean;
export function validText(t: TextCandidate | null | undefined): boolean | null | undefined;
export function validText(t: TextCandidate | null | undefined) {
  return (
    t &&
    typeof t.value === 'string' &&
    t.value.length <= 4000 &&
    typeof t.font === 'string' &&
    t.font.length <= 200 &&
    typeof t.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(t.color) &&
    ['x', 'y', 'sx', 'sy', 'size'].every((k) => Number.isFinite(t[k as keyof TextCandidate])) &&
    // The preceding finite-number checks narrow these values at runtime.
    (t.size as number) > 0 &&
    (t.size as number) <= 2048 &&
    (t.sx as number) > 0 &&
    (t.sy as number) > 0 &&
    (t.matrix === undefined || (Array.isArray(t.matrix) && t.matrix.length === 4 && t.matrix.every(Number.isFinite)))
  );
}
