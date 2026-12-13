import type en from './en.ts';

export default {
  connectTo: '连接到 {port}',
  disconnectAll: '断开所选零件的全部连接',
  wires: '导线',
  output: '所选输出',
  drives: '传动',
  ropes: '绳索',
  hoses: '气管',
  welds: '刚性连接',
  overlap: {
    one: '已高亮 {n} 个重叠零件。运行前请检查是否有意外碰撞。',
    few: '已高亮 {n} 个重叠零件。运行前请检查是否有意外碰撞。',
    many: '已高亮 {n} 个重叠零件。运行前请检查是否有意外碰撞。',
    other: '已高亮 {n} 个重叠零件。运行前请检查是否有意外碰撞。',
  },
  hoist: '吊机需要在左右端口下方、按连接长度挂两个不同的负载。',
  rope: '有绳索无效或被拉得超过最大长度。请把两端移近。',
  transmission: '部分齿轮或滑轮超出范围。运行前请调整它们的间距。',
  picker: '所选零件的连接',
  choose: '选择一个连接',
  remove: '移除所选连接',
} satisfies typeof en;
