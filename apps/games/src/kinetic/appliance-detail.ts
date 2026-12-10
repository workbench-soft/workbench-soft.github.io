import type { ApplianceProfile } from '../shared/machine-appliance-profile.ts';

const INK = '#182b40';
const HOT = '#ffb347';

function outlet(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.fillRect(x - r * 0.45, y - r * 0.12, r * 0.25, r * 0.25);
  g.fillRect(x + r * 0.2, y - r * 0.12, r * 0.25, r * 0.25);
}

// Marks over the plain body of each G08 appliance. Appliances show their live
// power; a socket shows its rocker.
export function paintAppliance(
  g: CanvasRenderingContext2D,
  profile: ApplianceProfile,
  { w, h }: { w: number; h: number },
  part: { id: string; switchOn?: boolean },
  signals: ReadonlySet<string>,
) {
  const on = profile.mode === 'socket' ? !!part.switchOn : signals.has(part.id);
  g.save();
  g.strokeStyle = INK;
  g.fillStyle = INK;
  g.lineWidth = 2;
  if (profile.mode === 'socket') {
    outlet(g, 0, h * 0.18, w * 0.3);
    g.fillStyle = on ? '#4caf6a' : '#8a93a0';
    g.fillRect(-w * 0.22, -h * 0.4, w * 0.44, h * 0.22);
    g.strokeRect(-w * 0.22, on ? -h * 0.4 : -h * 0.3, w * 0.44, h * 0.12);
  } else if (profile.mode === 'strip') {
    for (let i = -1; i <= 1; i++) outlet(g, i * w * 0.28, 0, h * 0.32);
  } else if (profile.mode === 'lamp') {
    if (on) {
      const light = g.createRadialGradient(0, -h * 0.2, 2, 0, -h * 0.2, profile.glow / 2);
      light.addColorStop(0, 'rgba(255, 236, 150, 0.75)');
      light.addColorStop(1, 'rgba(255, 236, 150, 0)');
      g.fillStyle = light;
      g.fillRect(-profile.glow / 2, -h * 0.2 - profile.glow / 2, profile.glow, profile.glow);
      g.fillStyle = INK;
    }
    g.beginPath();
    g.moveTo(-w * 0.4, -h * 0.05);
    g.lineTo(-w * 0.18, -h * 0.42);
    g.lineTo(w * 0.18, -h * 0.42);
    g.lineTo(w * 0.4, -h * 0.05);
    g.closePath();
    g.stroke();
    g.fillRect(-w * 0.04, -h * 0.05, w * 0.08, h * 0.38);
    g.fillRect(-w * 0.3, h * 0.33, w * 0.6, h * 0.1);
  } else if (profile.mode === 'toaster') {
    g.fillStyle = on ? HOT : INK;
    g.fillRect(-w * 0.32, -h * 0.42, w * 0.64, h * 0.1);
    g.fillStyle = INK;
    g.fillRect(w * 0.4, on ? h * 0.15 : -h * 0.2, w * 0.1, h * 0.12);
  } else if (profile.mode === 'vacuum') {
    g.beginPath();
    g.moveTo(w * 0.5, -h * 0.35);
    g.lineTo(w * 0.62, -h * 0.5);
    g.lineTo(w * 0.62, h * 0.5);
    g.lineTo(w * 0.5, h * 0.35);
    g.stroke();
    for (let i = -2; i <= 1; i++) g.fillRect(i * w * 0.12, -h * 0.3, w * 0.04, h * 0.6);
  } else {
    // A belt-driven mixer shows beaters, the motor shows its coil.
    const count = profile.mode === 'mixer' ? 2 : 6;
    for (let i = 0; i < count; i++) {
      g.beginPath();
      g.arc(0, 0, w * (profile.mode === 'mixer' ? 0.18 + i * 0.12 : 0.12 + i * 0.05), 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
}
