import { PARTS, type Part } from '../shared/machine.ts';
import { surfaceClass } from './gpu-surface-finish.ts';

type GradientContext = Pick<CanvasRenderingContext2D, 'createLinearGradient'>;

function mix(color: string, target: number, amount: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const rgb = Number.parseInt(color.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => Math.round(((rgb >> shift) & 255) * (1 - amount) + target * amount));
  return '#' + channels.map((value) => value.toString(16).padStart(2, '0')).join('');
}

// Cache only colour strings: a CanvasGradient captures the current transform.
const polish = new Map<Part['kind'], { light: string; dark: string }>();

function polishedColors(p: Part) {
  let colors = polish.get(p.kind);
  if (!colors) {
    const finish = surfaceClass(p.kind);
    const tint = PARTS[p.kind].color;
    const shine = finish === 'glass' ? 0.8 : finish === 'metal' ? 0.66 : 0.22;
    const shade = finish === 'metal' ? 0.48 : finish === 'glass' ? 0.3 : 0.16;
    colors = { light: mix(tint, 255, shine), dark: mix(tint, 0, shade) };
    polish.set(p.kind, colors);
  }
  return colors;
}

export function surfaceFill(g: GradientContext, p: Part): string | CanvasGradient {
  const d = PARTS[p.kind];
  const finish = surfaceClass(p.kind);
  const receiver = p.id.startsWith('challenge-receiver');
  if (!receiver && (finish === 'wood' || finish === 'soft')) return d.color;
  const gradient = g.createLinearGradient(-d.w / 2, -d.h / 2, d.w / 2, d.h / 2);
  if (receiver || finish === 'standard') {
    gradient.addColorStop(0, '#e7f0fc');
    gradient.addColorStop(0.22, receiver ? '#a9f3ba' : d.color);
    gradient.addColorStop(0.8, receiver ? '#68dca0' : d.color);
    gradient.addColorStop(1, '#536273');
    return gradient;
  }
  const colors = polishedColors(p);
  gradient.addColorStop(0, colors.light);
  gradient.addColorStop(finish === 'glass' ? 0.12 : 0.25, d.color);
  gradient.addColorStop(0.8, d.color);
  gradient.addColorStop(1, colors.dark);
  return gradient;
}

export function sphereGlint(p: Part) {
  const d = PARTS[p.kind];
  const finish = surfaceClass(p.kind);
  if (!d.sphere) return undefined;
  if (p.id.startsWith('challenge-receiver') || finish === 'standard') return { rx: 6, ry: 3, color: '#fff9' };
  if (finish === 'wood' || finish === 'soft') return undefined;
  const width = finish === 'glass' ? 0.1 : finish === 'rubber' ? 0.12 : 0.15;
  return {
    rx: Math.min(8, d.w * width),
    ry: Math.min(4, d.h * width * 0.5),
    color: finish === 'rubber' ? '#fff5' : '#fff9',
  };
}
