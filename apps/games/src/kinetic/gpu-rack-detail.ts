import { BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rackGeometry(width: number, height: number) {
  const teeth = Array.from({ length: Math.floor(width / 10) }, (_, i) =>
    new BoxGeometry(5, height, 5).translate(-width / 2 + i * 10 + 5, 0, 0),
  );
  const detail = mergeGeometries(teeth);
  for (const tooth of teeth) tooth.dispose();
  return detail;
}
