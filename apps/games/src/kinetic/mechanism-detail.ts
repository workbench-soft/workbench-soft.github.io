import { PARTS, type Part } from '../shared/machine.ts';
import { circuitLabel } from '../shared/machine-circuit-label.ts';
import { paintHamster } from './hamster-detail.ts';
import { paintFieldRange } from './field-range.ts';
import { paintMagnet } from './magnetic-detail.ts';
import { paintRotor } from './transmission-detail.ts';
import { paintBalloon } from './balloon-detail.ts';
import { paintPneumatic } from './pneumatic-detail.ts';
import { paintPivot } from './pivot-detail.ts';
import { canvasLabelCopy } from './canvas-label-copy.ts';

export function mechanismDetail(g: CanvasRenderingContext2D, p: Part, selected: boolean) {
  if (p.kind === 'hamster' || p.kind === 'switchedHamster') {
    paintHamster(g, p.a);
    return;
  }
  const d = PARTS[p.kind];
  g.save();
  g.strokeStyle = '#203b4e';
  g.fillStyle = '#203b4e';
  g.lineWidth = 2;
  const label = circuitLabel(d.signal, d.countTarget);
  if (d.pneumatic) {
    paintPneumatic(g, d.pneumatic);
  } else if (d.buoyancy) {
    paintBalloon(g, d.w / 2);
  } else if (label) {
    g.font = 'bold 13px system-ui';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 0, 0);
  } else if (d.signal === 'sensor' && d.rockAngle === undefined) {
    g.setLineDash(d.sensorMode ? [] : [4, 3]);
    g.beginPath();
    g.moveTo(-d.w / 2 + 5, 0);
    g.lineTo(d.w / 2 - 5, 0);
    g.stroke();
    g.setLineDash([]);
    if (d.sensorMode === 'pressure' || d.sensorMode === 'limit') {
      g.font = 'bold 10px system-ui';
      g.textAlign = 'center';
      g.fillText(d.sensorMode === 'pressure' ? d.sensorMass + ' kg' : canvasLabelCopy().limit, 0, -3);
    }
  } else if (d.signal === 'timer') {
    g.beginPath();
    g.arc(0, 0, 12, 0, Math.PI * 2);
    g.moveTo(0, -8);
    g.lineTo(0, 0);
    g.lineTo(6, 4);
    g.stroke();
  } else if (d.belt !== undefined) {
    for (let x = -d.w / 2 + 14; x < d.w / 2; x += 20) {
      const dir = Math.sign(d.belt);
      g.beginPath();
      g.moveTo(x - 4 * dir, -6);
      g.lineTo(x + 4 * dir, 0);
      g.lineTo(x - 4 * dir, 6);
      g.stroke();
    }
  } else if (p.kind === 'liftingBlock' || d.hoistRatio || d.winch || d.spring) {
    for (const x of d.winch || d.spring ? [0] : [-48, 48]) {
      g.beginPath();
      g.arc(x, 0, d.winch ? 14 : 7, 0, Math.PI * 2);
      g.stroke();
      if (d.winch?.payout) {
        g.beginPath();
        g.arc(0, 0, 7, 0, Math.PI * 2);
        g.stroke();
      }
    }
  } else if (d.weldMount) {
    g.strokeRect(-9, -6, 18, 12);
    g.fillRect(-3, -3, 6, 6);
  } else if (d.rack) {
    for (let x = -d.w / 2 + 5; x < d.w / 2; x += 10) g.fillRect(x, -d.h / 2, 5, d.h);
  } else if (d.slide) {
    g.beginPath();
    g.moveTo(-d.w / 2 + 4, 0);
    g.lineTo(d.w / 2 - 4, 0);
    g.stroke();
  } else if (d.pivot) {
    paintPivot(g, d);
  } else if (d.field === 'magnet') {
    paintMagnet(g, p.kind);
  } else if (d.field === 'fan') {
    g.beginPath();
    g.arc(0, 0, 18, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.rotate((Math.PI * 2) / 3);
      g.fillRect(-3, -15, 6, 15);
    }
    g.rotate(-Math.PI * 2);
  }
  if (selected && d.field) paintFieldRange(g, p.kind);
  paintRotor(g, p);
  g.restore();
}
