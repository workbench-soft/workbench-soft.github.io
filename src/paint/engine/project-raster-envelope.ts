const prefix = 'data:image/png;base64,';
const defaultMaxBytes = 64 * 1024 * 1024;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const invalid = /[^A-Za-z0-9+/]/;

function dataHeader(value: string, maxBytes: number) {
  if (!value.startsWith(prefix)) throw Error('Invalid project PNG data.');
  const length = value.length - prefix.length;
  if (length > Math.ceil(maxBytes / 3) * 4)
    throw Error('Project PNG exceeds the ' + maxBytes / (1024 * 1024) + ' MiB limit.');
  if (length < 44 || length % 4) throw Error('Invalid project PNG data.');
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  const bytes = (length / 4) * 3 - padding;
  if (bytes > maxBytes) throw Error('Project PNG exceeds the ' + maxBytes / (1024 * 1024) + ' MiB limit.');
  if (bytes < 33) throw Error('Invalid project PNG header.');
  if (invalid.test(value.slice(-4, padding ? -padding : undefined))) throw Error('Invalid project PNG data.');
  if (padding && alphabet.indexOf(value[value.length - padding - 1]) % (padding === 2 ? 16 : 4))
    throw Error('Invalid project PNG padding.');
  const header = value.slice(prefix.length, prefix.length + 44);
  if (invalid.test(header)) throw Error('Invalid project PNG header.');
  return Uint8Array.from(atob(header), (byte) => byte.charCodeAt(0));
}

export async function readProjectRasterHeader(png: string | Blob, maxBytes = defaultMaxBytes) {
  if (typeof png === 'string') return dataHeader(png, maxBytes);
  if (!(png instanceof Blob) || png.type !== 'image/png') throw Error('Invalid project PNG data.');
  if (png.size > maxBytes) throw Error('Project PNG exceeds the ' + maxBytes / (1024 * 1024) + ' MiB limit.');
  if (png.size < 33) throw Error('Invalid project PNG header.');
  return new Uint8Array(await png.slice(0, 33).arrayBuffer());
}

function yieldValidation() {
  return new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      channel.port2.close();
      resolve();
    };
    channel.port2.postMessage(0);
  });
}

// Check the remaining encoding only after IHDR admission. Bounded chunks keep
// large valid inputs responsive without copying/decoding the complete raster.
export async function validateProjectRasterData(png: string | Blob): Promise<void> {
  if (typeof png !== 'string') return;
  const end = png.length - 4;
  const chunk = 128 * 1024;
  let deadline = performance.now() + 6;
  for (let offset = prefix.length + 44; offset < end; offset += chunk) {
    if (invalid.test(png.slice(offset, Math.min(offset + chunk, end)))) throw Error('Invalid project PNG data.');
    if (offset + chunk < end && performance.now() >= deadline) {
      await yieldValidation();
      deadline = performance.now() + 6;
    }
  }
}
