export function textFont(metadata) {
  return (
    (metadata.italic ? 'italic ' : '') +
    (metadata.bold ? 'bold ' : '') +
    metadata.size +
    'px ' +
    metadata.font
  );
}

export function readTextFields(previous, fields) {
  return {
    ...previous,
    value: fields.value,
    font: fields.font.trim() || 'sans-serif',
    size: Number(fields.size),
    color: fields.color,
    bold: fields.bold,
    italic: fields.italic,
  };
}

export function textLayout(ctx, metadata) {
  ctx.font = textFont(metadata);
  const lines = metadata.value.split('\n');
  const lineHeight = metadata.size * 1.2;
  const width = Math.max(1, ...lines.map((line) => ctx.measureText(line).width));
  return { lines, lineHeight, width, height: Math.max(1, lines.length * lineHeight) };
}

export function fitTextToBounds(ctx, metadata, bounds) {
  const { width, height } = textLayout(ctx, metadata);
  return { ...metadata, x: bounds.x, y: bounds.y, sx: bounds.w / width, sy: bounds.h / height };
}
