import { describe, expect, it } from 'vitest';
import { bodies, type Kind, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { contacted } from './machine-contacts.ts';

function simulate(parts: Part[], ticks = 90) {
  const live = bodies({ parts, links: [] });
  for (let i = 0; i < ticks; i++) step(live, []);
  return live;
}

const piece = (id: string, kind: Kind, x: number, y: number, a = 0): Part => ({ id, kind, x, y, a });

describe('Powered mechanisms', () => {
  it('attracts steel but not nonmagnetic brass, and records field interaction', () => {
    const magnet = piece('m', 'magnet', 550, 200);
    const steel = simulate([piece('challenge-ball', 'steel', 400, 150), magnet], 30);
    const brass = simulate([piece('challenge-ball', 'ball', 400, 150), magnet], 30);
    expect(steel[0].x).toBeGreaterThan(420);
    expect(contacted(steel, 'challenge-ball', 'magnet')).toBe(true);
    expect(brass[0].x).toBeCloseTo(400, 1);
    expect(contacted(brass, 'challenge-ball', 'magnet')).toBe(false);
  });
  it('blows only in the direction of its nozzle', () => {
    const ball = piece('challenge-ball', 'ball', 410, 130);
    const forward = simulate([ball, piece('f', 'fan', 310, 165)], 30);
    const backward = simulate([ball, piece('f', 'fan', 310, 165, Math.PI)], 30);
    expect(forward[0].x).toBeGreaterThan(430);
    expect(backward[0].x).toBeCloseTo(410, 1);
  });
  it('turns a lever under off-centre load while holding its pivot in place', () => {
    const live = simulate([piece('challenge-ball', 'ball', 530, 110), piece('l', 'lever', 480, 285)], 120);
    expect(live[1].x).toBeCloseTo(480, 1);
    expect(live[1].y).toBeCloseTo(285, 1);
    expect(Math.abs(live[1].a)).toBeGreaterThan(0.2);
  });
  it('drives the two conveyors in opposite directions', () => {
    const crate = piece('challenge-ball', 'crate', 480, 180);
    const right = simulate([crate, piece('c', 'conveyor', 480, 300)], 65);
    const left = simulate([crate, piece('c', 'reverseBelt', 480, 300)], 65);
    expect(right[0].x).toBeGreaterThan(490);
    expect(left[0].x).toBeLessThan(470);
  });
});
