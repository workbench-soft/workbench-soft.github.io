// Generated from src/paint/engine/text-placement.ts. Do not edit directly.
export function placeEditableText(point, settings, ports) {
  if (ports.blocked()) return;
  const message = settings.message();
  if (!message.trim()) {
    ports.focusText();
    ports.say('Type text in the properties panel first.');
    return;
  }
  const metadata = {
    value: message,
    font: settings.font().trim() || 'sans-serif',
    color: settings.color(),
    x: point.x,
    y: point.y,
    sx: 1,
    sy: 1,
    size: settings.size(),
    bold: settings.bold(),
    italic: settings.italic(),
  };
  if (!ports.validText(metadata)) {
    ports.say('Invalid text or font size.');
    return;
  }
  if (!ports.layerRoom()) return;
  if (ports.commit(metadata, message.trim().slice(0, 40), settings.opacity)) {
    ports.say('Editable text layer created.');
  }
}
