import { PrismaticJoint, type Body, type World } from 'planck';
import type { PartSpec } from './machine-materials.ts';

export function attachSlide(
  world: World,
  body: Body,
  angle: number,
  slide: NonNullable<PartSpec['slide']>,
  ppm: number,
) {
  const anchor = body.getWorldCenter();
  const ground = world.createBody({ position: anchor });
  const axis = { x: Math.cos(angle), y: Math.sin(angle) };
  world.createJoint(
    new PrismaticJoint(
      {
        enableLimit: true,
        lowerTranslation: 0,
        upperTranslation: slide.travel / ppm,
        enableMotor: slide.speed !== undefined,
        motorSpeed: (slide.speed ?? 0) / ppm,
        maxMotorForce: slide.force ?? 0,
      },
      ground,
      body,
      anchor,
      axis,
    ),
  );
}
