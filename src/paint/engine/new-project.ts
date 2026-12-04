type Ports = {
  busy(): boolean;
  generation(): unknown;
  requestSize(): Promise<{ width: unknown; height: unknown } | null>;
  maxPixels: number;
  confirmDiscard(message: string): Promise<boolean>;
  create(width: number, height: number, name: string): void;
  refreshRecent(): Promise<unknown>;
  recoveryError(): void;
  say(message: string): void;
};

export async function createBlankProject(ports: Ports) {
  if (ports.busy()) return false;
  const generation = ports.generation();
  const current = () => generation === ports.generation() && !ports.busy();
  const fields = await ports.requestSize();
  if (!fields || !current()) return false;
  const width = Number(fields.width);
  const height = Number(fields.height);
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width * height > ports.maxPixels ||
    width > 8192 ||
    height > 8192
  ) {
    ports.say('Enter a valid size, up to 8 megapixels.');
    return false;
  }
  if (!(await ports.confirmDiscard('Create a blank image? Unsaved changes will be lost.')) || !current()) return false;
  ports.create(width, height, 'Untitled ' + width + ' × ' + height);
  try {
    await ports.refreshRecent();
  } catch {
    ports.recoveryError();
  }
  return true;
}
