import type { PneumaticProfile } from '../shared/machine-pneumatic-profile.ts';

export function paintPneumatic(g: CanvasRenderingContext2D, profile: PneumaticProfile) {
  if (profile.role === 'source') {
    g.beginPath();
    g.arc(0, -3, 14, 0, Math.PI * 2);
    g.moveTo(0, -3);
    g.lineTo(8, -10);
    g.stroke();
    g.font = 'bold 9px system-ui';
    g.textAlign = 'center';
    g.fillText(profile.pressure + ' kPa', 0, 20);
  } else if (profile.role === 'valve') {
    g.beginPath();
    g.moveTo(-15, -10);
    g.lineTo(15, 10);
    g.lineTo(15, -10);
    g.lineTo(-15, 10);
    g.closePath();
    g.stroke();
  } else {
    g.strokeRect(-10, -22, 20, 44);
    g.fillRect(-4, -18, 8, 36);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(20, 0);
    g.lineTo(14, -5);
    g.moveTo(20, 0);
    g.lineTo(14, 5);
    g.stroke();
  }
}
