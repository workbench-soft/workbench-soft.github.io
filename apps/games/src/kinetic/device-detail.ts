import type { Part } from '../shared/machine.ts';
import type { PartSpec } from '../shared/machine-materials.ts';
import { paintToy } from './toy-detail.ts';
import { paintRunner } from './runner-detail.ts';
import { paintAppliance } from './appliance-detail.ts';
import { paintProp } from './prop-detail.ts';
import { paintLight } from './light-detail.ts';
import { paintAir } from './air-detail.ts';
import { paintAnimal } from './animal-detail.ts';

// Marks of the toy and W18 device families, drawn over the part's plain body.
export function paintDevice(g: CanvasRenderingContext2D, d: PartSpec, p: Part, signals: ReadonlySet<string>) {
  if (d.toy) paintToy(g, d.toy);
  if (d.runner) paintRunner(g, d.runner, d.w, p.a);
  if (d.appliance) paintAppliance(g, d.appliance, d, p, signals);
  if (d.prop) paintProp(g, d.prop, d, p.flip);
  if (d.light) paintLight(g, d.light, d, p, signals);
  if (d.air) paintAir(g, d.air, d);
  if (d.animal) paintAnimal(g, d.animal, d, p.flip);
}
