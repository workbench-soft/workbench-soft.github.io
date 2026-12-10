import type en from './en.ts';

export default {
  wall: '零件在墙里。请移到空地上。',
  noBuild: '禁建区。斜线区域不能放零件。',
  buildOnly: '只能在标出的区域里放零件。',
  socketOnly: '本任务中零件只能放进凹槽。',
  socketKind: '这个凹槽只接受：{kinds}。',
  socketTaken: '这个凹槽里已有零件。请先移走它。',
  adjustRange: '这个零件只能在标出的范围内转动或滑动。',
  unused: {
    one: '运行前请用上所有零件：还剩 {n} 个。',
    few: '运行前请用上所有零件：还剩 {n} 个。',
    many: '运行前请用上所有零件：还剩 {n} 个。',
    other: '运行前请用上所有零件：还剩 {n} 个。',
  },
  socketEmpty: '运行前请把零件放进标出的凹槽。',
  hazard: '球碰到了危险区。请改变路线后再运行。',
  gateOrder: '球过早穿过了 {gate} 号门。请按顺序通过各门。',
  rejected: '服务器拒绝了这一步：{reason}',
} satisfies typeof en;
