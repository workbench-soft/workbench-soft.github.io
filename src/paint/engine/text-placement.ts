import type { TextMetadata } from './text-lifecycle.js';

type Point = { x: number; y: number };
type Settings = {
  message(): string;
  font(): string;
  color(): string;
  size(): number;
  bold(): boolean;
  italic(): boolean;
  opacity(): number;
};
type Ports = {
  blocked(): boolean;
  focusText(): void;
  validText(metadata: TextMetadata): boolean;
  layerRoom(): boolean;
  commit(metadata: TextMetadata, name: string, opacity: () => number): boolean;
  say(message: string): void;
};

export function placeEditableText(point: Point, settings: Settings, ports: Ports) {
  if (ports.blocked()) return;
  const message = settings.message();
  if (!message.trim()) {
    ports.focusText();
    ports.say('Type text in the properties panel first.');
    return;
  }
  const metadata: TextMetadata = {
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
