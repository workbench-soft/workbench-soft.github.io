import type { RunnerProfile } from '../shared/machine-runner-profile.ts';

const INK = '#182b40';

function animal(g: CanvasRenderingContext2D, size: number, tail: boolean) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(0, 0, size, size * 0.62, 0, 0, Math.PI * 2);
  g.arc(size * 0.95, -size * 0.35, size * 0.45, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = size * 0.28;
  g.beginPath();
  if (tail) g.arc(-size * 1.1, -size * 0.6, size * 0.7, Math.PI * 0.2, Math.PI * 1.4);
  else {
    g.moveTo(-size, 0);
    g.lineTo(-size * 1.9, size * 0.3);
  }
  g.stroke();
}

function blades(g: CanvasRenderingContext2D, count: number, length: number, width: number) {
  g.fillStyle = INK;
  for (let i = 0; i < count; i++) {
    g.save();
    g.rotate((i * Math.PI * 2) / count);
    g.beginPath();
    g.ellipse(length / 2, 0, length / 2, width, 0.25, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}

// Marks drawn over the round rotor. The animal stays upright while its wheel turns.
export function paintRunner(g: CanvasRenderingContext2D, profile: RunnerProfile, w: number, angle: number) {
  g.save();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  if (profile.mode === 'runner' || profile.mode === 'bump') {
    g.beginPath();
    g.arc(0, 0, w * 0.4, 0, Math.PI * 2);
    g.stroke();
    g.rotate(-angle);
    g.translate(0, w * (profile.mode === 'runner' ? 0.22 : 0.08));
    animal(g, w * (profile.mode === 'runner' ? 0.11 : 0.13), profile.mode === 'runner');
  } else if (profile.mode === 'treadmill') {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(Math.cos(a) * w * 0.38, Math.sin(a) * w * 0.38);
      g.lineTo(Math.cos(a) * w * 0.48, Math.sin(a) * w * 0.48);
      g.stroke();
    }
  } else if (profile.mode === 'windmill') {
    blades(g, 4, w * 0.46, w * 0.08);
  } else if (profile.mode === 'fan') {
    blades(g, 3, w * 0.38, w * 0.1);
    g.rotate(-angle);
    g.fillStyle = '#eef6fb';
    g.fillRect(w * 0.3, -2, w * 0.28, 4);
  } else if (profile.mode === 'crank') {
    g.fillStyle = INK;
    g.fillRect(0, -3, w * 0.42, 6);
    g.beginPath();
    g.arc(w * 0.42, 0, 5, 0, Math.PI * 2);
    g.fill();
  } else if (profile.mode === 'generator') {
    g.rotate(-angle);
    g.fillStyle = INK;
    g.fillRect(-w * 0.22, -w * 0.16, w * 0.44, w * 0.32);
    g.strokeStyle = '#f2d36b';
    g.beginPath();
    g.moveTo(2, -w * 0.12);
    g.lineTo(-4, 1);
    g.lineTo(4, -1);
    g.lineTo(-2, w * 0.12);
    g.stroke();
  }
  g.restore();
}
