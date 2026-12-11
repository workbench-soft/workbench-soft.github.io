import type { PartSpec } from '../shared/machine-materials.ts';
import type { PropProfile } from '../shared/machine-prop-profile.ts';

const INK = '#182b40';
const GLASS = '#f1faffaa';

// Chevrons along the channel show which way a rush pipe blows.
function flowArrows(g: CanvasRenderingContext2D, w: number, flip: boolean) {
  g.strokeStyle = '#e9f8ff';
  g.lineWidth = 3;
  const sign = flip ? -1 : 1;
  for (let x = -w / 2 + 24; x < w / 2 - 12; x += 36) {
    g.beginPath();
    g.moveTo(x - 6 * sign, -8);
    g.lineTo(x + 6 * sign, 0);
    g.lineTo(x - 6 * sign, 8);
    g.stroke();
  }
}

function studs(g: CanvasRenderingContext2D, radius: number) {
  g.fillStyle = INK;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    g.beginPath();
    g.arc(Math.cos(a) * radius * 0.55, Math.sin(a) * radius * 0.55, 3, 0, Math.PI * 2);
    g.fill();
  }
}

// Two light streaks read as glass on aquariums and vases.
function glass(g: CanvasRenderingContext2D, w: number, h: number) {
  g.strokeStyle = GLASS;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-w * 0.3, -h * 0.3);
  g.lineTo(-w * 0.15, h * 0.2);
  g.moveTo(-w * 0.18, -h * 0.32);
  g.lineTo(-w * 0.08, -h * 0.05);
  g.stroke();
}

function bars(g: CanvasRenderingContext2D, w: number, h: number) {
  g.strokeStyle = INK;
  g.lineWidth = 2;
  for (let x = -w / 2 + w / 6; x < w / 2; x += w / 6) {
    g.beginPath();
    g.moveTo(x, -h / 2);
    g.lineTo(x, h / 2);
    g.stroke();
  }
}

/** 2D marks of a G04 part, drawn over its outline in part space. */
export function paintProp(g: CanvasRenderingContext2D, prop: PropProfile, spec: PartSpec, flip = false) {
  if (prop.mode === 'pipe' && prop.flow) flowArrows(g, spec.w, flip);
  if (prop.mode === 'scatter') studs(g, spec.w / 2);
  if (prop.mode === 'fragile' && spec.fixed) bars(g, spec.w, spec.h);
  else if (prop.mode === 'fragile') glass(g, spec.w, spec.h);
}
