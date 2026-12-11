import type { LightProfile } from '../shared/machine-light-profile.ts';

type Size = { w: number; h: number };
type Live = { id: string; switchOn?: boolean };

// Marks over the plain body of each G10 part: lens, bulb, panes, glass, eye or cells.
export function paintLight(
  g: CanvasRenderingContext2D,
  light: LightProfile,
  { w, h }: Size,
  part: Live,
  signals: ReadonlySet<string>,
) {
  const on = light.mode === 'torch' ? !!part.switchOn : signals.has(part.id);
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#26323f';
  g.fillStyle = on ? '#fff2a8' : '#5b6672';
  g.beginPath();
  if (light.mode === 'laser') g.arc(w / 2 - 6, 0, h * 0.25, 0, Math.PI * 2);
  else if (light.mode === 'torch') {
    g.ellipse(w / 2 - 5, 0, 4, h * 0.38, 0, 0, Math.PI * 2);
    g.rect(-w * 0.1, -h / 2, w * 0.2, h * 0.18);
  } else if (light.mode === 'sun') {
    g.fillStyle = '#fff6c9';
    g.rect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    g.moveTo(0, -h / 2 + 3);
    g.lineTo(0, h / 2 - 3);
  } else if (light.mode === 'mirror') {
    g.strokeStyle = '#f8fdff';
    g.moveTo(-w / 2 + 4, -h / 4);
    g.lineTo(w / 2 - 4, -h / 4);
  } else if (light.mode === 'prism') {
    g.fillStyle = 'rgba(255, 255, 255, 0.35)';
    g.moveTo(0, -h / 2 + 4);
    g.lineTo(w / 2 - 4, h / 2 - 4);
    g.lineTo(-w / 2 + 4, h / 2 - 4);
    g.closePath();
  } else if (light.mode === 'lens') {
    g.fillStyle = 'rgba(255, 255, 255, 0.4)';
    g.ellipse(0, 0, w / 2 - 3, h / 2 - 2, 0, 0, Math.PI * 2);
  } else if (w > h * 2) {
    for (let x = -w / 2 + 6; x < w / 2 - 6; x += 12) g.rect(x, -h / 2 + 3, 10, h - 6);
  } else g.arc(0, 0, Math.min(w, h) * 0.3, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}
