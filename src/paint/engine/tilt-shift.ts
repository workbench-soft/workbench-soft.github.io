import { blurTiltShiftPixels } from './tilt-shift-blur.js';

export const tiltShiftFields = {
  amount: { min: 0, max: 100, initial: 55 },
  position: { min: 0, max: 100, initial: 50 },
  width: { min: 5, max: 80, initial: 25 },
  angle: { min: -90, max: 90, initial: 0 },
};
export type TiltShiftSettings = Record<keyof typeof tiltShiftFields, number>;

export function tiltShiftSize(width: number, height: number, limit: number) {
  const scale = Math.min(1, limit / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function tiltShiftBand(width: number, height: number, settings: TiltShiftSettings) {
  const angle = (settings.angle * Math.PI) / 180;
  const x = -Math.sin(angle);
  const y = Math.cos(angle);
  const span = Math.abs(x) * width + Math.abs(y) * height;
  const offset = (settings.position / 100 - 0.5) * span;
  const half = (settings.width / 200) * span;
  const feather = span * 0.18;
  return { x, y, offset, half, extent: half + feather };
}

function context(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Tilt Shift canvas unavailable.');
  return ctx;
}

function maskBlur(
  blur: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: TiltShiftSettings,
  opacity: number,
) {
  const { x, y, offset, half, extent } = tiltShiftBand(width, height, settings);
  const cx = width / 2 + x * offset;
  const cy = height / 2 + y * offset;
  blur.setTransform(blur.canvas.width / width, 0, 0, blur.canvas.height / height, 0, 0);
  const mask = blur.createLinearGradient(cx - x * extent, cy - y * extent, cx + x * extent, cy + y * extent);
  mask.addColorStop(0, 'black');
  mask.addColorStop((extent - half) / (2 * extent), 'transparent');
  mask.addColorStop((extent + half) / (2 * extent), 'transparent');
  mask.addColorStop(1, 'black');
  blur.globalAlpha = opacity;
  blur.globalCompositeOperation = 'destination-in';
  blur.fillStyle = mask;
  blur.fillRect(0, 0, width, height);
}

export function paintTiltShift(
  target: HTMLCanvasElement,
  source: HTMLCanvasElement,
  size: { width: number; height: number },
  settings: TiltShiftSettings,
  makeCanvas: () => HTMLCanvasElement,
) {
  const { width, height } = size;
  target.width = width;
  target.height = height;
  const output = context(target);
  output.drawImage(source, 0, 0, width, height);
  if (!settings.amount) return;
  const scratch = makeCanvas();
  const sample = tiltShiftSize(width, height, 768);
  scratch.width = sample.width;
  scratch.height = sample.height;
  try {
    const blur = context(scratch);
    blur.imageSmoothingQuality = 'high';
    blur.drawImage(source, 0, 0, sample.width, sample.height);
    const frame = blur.getImageData(0, 0, sample.width, sample.height);
    const radius = (Math.min(sample.width, sample.height) * settings.amount) / 2500;
    blurTiltShiftPixels(frame, Math.max(1, Math.round(radius)));
    blur.putImageData(frame, 0, 0);
    maskBlur(blur, width, height, settings, Math.min(1, radius));
    output.globalCompositeOperation = 'source-atop';
    output.imageSmoothingQuality = 'high';
    output.drawImage(scratch, 0, 0, width, height);
    output.globalCompositeOperation = 'source-over';
  } finally {
    scratch.width = scratch.height = 0;
  }
}
