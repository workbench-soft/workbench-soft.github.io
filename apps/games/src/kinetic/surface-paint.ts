import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { materialOf, type MaterialClass } from './gpu-model-family.ts';

type GradientContext = Pick<CanvasRenderingContext2D, 'createLinearGradient'>;
type Palette = { material: MaterialClass; light: string; dark: string };

function mix(color: string, target: number, amount: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const rgb = Number.parseInt(color.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => Math.round(((rgb >> shift) & 255) * (1 - amount) + target * amount));
  return '#' + channels.map((value) => value.toString(16).padStart(2, '0')).join('');
}

const matte = (material: MaterialClass) => material === 'wood' || material === 'foam' || material === 'stone';
const glossy = (material: MaterialClass) => material === 'glass' || material === 'ice';
const metallic = (material: MaterialClass) => material === 'metal' || material === 'brass';

// Cache classification and colour strings, never a transform-dependent CanvasGradient.
const palettes = new Map<Kind, Palette>();

function palette(kind: Kind): Palette {
  let colors = palettes.get(kind);
  if (!colors) {
    const material = materialOf(kind);
    const tint = PARTS[kind].color;
    const shine = glossy(material) ? 0.8 : metallic(material) ? 0.66 : 0.22;
    const shade = metallic(material) ? 0.48 : glossy(material) ? 0.3 : 0.16;
    colors = { material, light: mix(tint, 255, shine), dark: mix(tint, 0, shade) };
    palettes.set(kind, colors);
  }
  return colors;
}

export function surfaceFill(g: GradientContext, p: Part, d = shapedSpec(p)): string | CanvasGradient {
  const colors = palette(p.kind);
  const { material } = colors;
  const receiver = p.id.startsWith('challenge-receiver');
  if (!receiver && matte(material)) return d.color;
  const gradient = g.createLinearGradient(-d.w / 2, -d.h / 2, d.w / 2, d.h / 2);
  if (receiver || material === 'plastic') {
    gradient.addColorStop(0, '#e7f0fc');
    gradient.addColorStop(0.22, receiver ? '#a9f3ba' : d.color);
    gradient.addColorStop(0.8, receiver ? '#68dca0' : d.color);
    gradient.addColorStop(1, '#536273');
    return gradient;
  }
  gradient.addColorStop(0, colors.light);
  gradient.addColorStop(glossy(material) ? 0.12 : 0.25, d.color);
  gradient.addColorStop(0.8, d.color);
  gradient.addColorStop(1, colors.dark);
  return gradient;
}

export function sphereGlint(p: Part) {
  const d = PARTS[p.kind];
  if (!d.sphere) return undefined;
  const { material } = palette(p.kind);
  if (p.id.startsWith('challenge-receiver') || material === 'plastic') return { rx: 6, ry: 3, color: '#fff9' };
  if (matte(material)) return undefined;
  const width = glossy(material) ? 0.1 : material === 'rubber' ? 0.12 : 0.15;
  return {
    rx: Math.min(8, d.w * width),
    ry: Math.min(4, d.h * width * 0.5),
    color: material === 'rubber' ? '#fff5' : '#fff9',
  };
}
