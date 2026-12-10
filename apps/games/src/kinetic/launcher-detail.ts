import { PARTS, type Part } from '../shared/machine.ts';

/** Cartoon markings for G02 launchers and G03 strikers in the 2D view. Each barrel and fist faces local +x. */
export function paintLauncherDetail(g: CanvasRenderingContext2D, p: Part) {
  const { w, h } = PARTS[p.kind];
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#2f2a28';
  g.fillStyle = '#2f2a28';
  if (p.kind === 'cannon') {
    for (const x of [-w / 6, w / 6]) g.strokeRect(x - 2, -h / 2, 4, h);
    g.beginPath();
    g.arc(w / 2 - 3, 0, h / 2 - 5, 0, Math.PI * 2);
    g.fill();
    g.fillRect(-w / 2 + 6, -h / 2 - 3, 5, 4);
  } else if (p.kind === 'toyGun') {
    g.fillStyle = '#f6d66b';
    g.fillRect(w / 2 - 8, -h / 2 + 3, 8, h - 6);
    g.beginPath();
    g.arc(-w / 6, h / 2, 6, 0, Math.PI);
    g.stroke();
  } else if (p.kind === 'springGlove') {
    g.beginPath();
    for (let i = 0; i <= 6; i++) g.lineTo(-w / 2 + (i * w) / 12, i % 2 ? -h / 6 : h / 6);
    g.stroke();
    g.fillStyle = '#f3efe6';
    g.fillRect(w / 2 - 8, -h / 2 + 4, 6, h - 8);
  } else if (p.kind === 'latchHammer') {
    g.fillStyle = '#6d7480';
    g.fillRect(w / 2 - 24, -h / 2 - 8, 22, h + 16);
    g.beginPath();
    g.arc(-w / 2 + 10, 0, 4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
