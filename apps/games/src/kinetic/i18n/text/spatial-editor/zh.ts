import type { SpatialEditorText } from '../../../spatial/spatial-copy.ts';

const zh: SpatialEditorText = {
  viewMenu: '立体视图',
  views: { perspective: '透视', front: '正视', top: '俯视', side: '侧视' },
  viewHint: '透视视图中相机可自由旋转。在投影视图中，拖动只会在该平面内移动零件。',
  refusals: {
    part: '与{name}重叠。请移动它或换个位置。',
    wall: '伸进了任务墙壁。请换个位置。',
    bounds: '超出搭建空间。请移近中心。',
  },
  fields: { x: 'X', y: 'Y', z: 'Z（深度）', yaw: '偏航', pitch: '俯仰', roll: '横滚' },
  fieldErrors: { number: '请输入数字。', range: '请输入 {min} 到 {max} 之间的值。' },
  heightHandle: '拖动选中零件的 X、Y 或 Z 手柄即可沿单轴移动。Shift + 滚轮调整高度。',
  depthCut: '深度剖切',
  describe: '{name}：高度 {height}，深度 {depth}，朝向{direction}。',
  upright: '竖直向上或向下',
  directions: ['北', '东北', '东', '东南', '南', '西南', '西', '西北'],
  keys: '方向键沿 X 和 Z 移动。Page Up 和 Page Down 改变高度。R、T、Y 绕 X、Y、Z 旋转；按 Shift 反向旋转，按 Alt 取消 15° 步长。',
};

export default zh;
