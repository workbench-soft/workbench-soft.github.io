import type en from './en.ts';

export default {
  summary: '排列所选',
  selected: '已选 {n} 个。连接保留原有设置和静止长度。',
  align: '对齐零件',
  alignNote: '将两个或更多零件对齐到所选范围的边缘或中心。',
  spaced: '中心等距分布',
  horizontal: '水平',
  vertical: '垂直',
  spacedNote: '至少选择三个零件。首尾两个中心保持不动。',
  rotationNote: '旋转会整体移动所选内容。只要有零件离开工作区，整个操作就会被拒绝。',
  cancelled: '所选内容已变化，未提交的旋转已取消。',
  rotateLeft: '将所选内容逆时针旋转 15 度',
  rotateRight: '将所选内容顺时针旋转 15 度',
  badAngle: '请输入不含千位分隔符的有限十进制角度。',
  limited: '角度已限制为 {deg}°。',
  angle: '旋转角度（度）',
  rotate: '旋转所选',
  rotateHelp:
    '围绕所选中心旋转。R：顺时针 15°；Shift+R：逆时针 15°。小数角度限制在 −360°…360°。在画布上拖动圆形手柄；按住 Shift 以 15° 步进。Esc 取消。',
} satisfies typeof en;
