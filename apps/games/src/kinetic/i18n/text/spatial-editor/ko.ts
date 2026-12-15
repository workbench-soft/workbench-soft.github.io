import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const ko: SpatialEditorText = {
  viewMenu: '입체 보기',
  views: { perspective: '원근', front: '앞', top: '위', side: '옆' },
  viewHint: '원근 보기에서는 카메라가 자유롭게 돕니다. 투영 보기에서는 드래그하면 그 평면 안에서만 부품이 움직입니다.',
  refusals: {
    part: '{name}과(와) 겹칩니다. 옮기거나 다른 자리를 고르세요.',
    wall: '미션 벽 안으로 들어갑니다. 다른 자리를 고르세요.',
    bounds: '조립 공간 밖입니다. 가운데 쪽으로 옮기세요.',
  },
  fields: { x: 'X', y: 'Y', z: 'Z(깊이)', yaw: '요', pitch: '피치', roll: '롤' },
  fieldErrors: { number: '숫자를 입력하세요.', range: '{min}에서 {max} 사이의 값을 입력하세요.' },
  heightHandle: '선택한 부품의 X, Y 또는 Z를 드래그하면 한 축을 따라 이동합니다. Shift + 휠로 높이를 바꿉니다.',
  depthCut: '깊이 단면',
  describe: '{name}: 높이 {height}, 깊이 {depth}, {direction} 방향.',
  upright: '수직 위 또는 아래',
  directions: ['북', '북동', '동', '남동', '남', '남서', '서', '북서'],
  keys: '화살표 키로 X와 Z 방향으로 옮깁니다. Page Up과 Page Down으로 높이를 바꿉니다. R, T, Y로 X, Y, Z축을 중심으로 돌리고, Shift는 반대로 돌리며, Alt는 15° 단위를 해제합니다.',
};

export default ko;
