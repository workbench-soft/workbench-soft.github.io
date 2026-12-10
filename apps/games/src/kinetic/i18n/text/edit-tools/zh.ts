import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: '向左旋转 15°',
  rotateRight: '向右旋转 15°',
  gridSnap: '网格吸附',
  off: '关',
  gearSnap: '齿轮/齿条吸附',
  gearTitle: '附近齿轮和齿条的间距优先于网格。',
  gearHelp: '对齐附近的齿轮或齿条；连接需单独进行。',
  selected: {
    one: '已选择 {n} 个零件',
    few: '已选择 {n} 个零件',
    many: '已选择 {n} 个零件',
    other: '已选择 {n} 个零件',
  },
  primaryNamed: '主零件：{name}',
  primary: '主零件',
  selectAll: '全选可编辑零件',
  clearSelection: '清除选择',
  selectMultiple: '选择多个零件',
  partsInSelection: '已选零件',
  groupHelp:
    '可一起移动、复制、创建副本或删除所选零件。若要旋转、更改设置或编辑连接，请只选择一个零件。下方属性显示主零件的信息。',
} satisfies EditToolsText;
