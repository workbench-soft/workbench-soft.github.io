import type en from './en.ts';

export default {
  missing: '零件缺失',
  hoseOut: '出气软管连到 {name}',
  hoseIn: '进气软管来自 {name}',
  wireTo: '导线连到 {name}',
  wireFrom: '导线来自 {name}',
  hoistLeft: '左侧吊装端口连到 {name}',
  hoistRight: '右侧吊装端口连到 {name}',
  weld: '刚性连接到 {name}',
  rack: '齿条驱动连到 {name}',
  rope: '绳索（{length} px）连到 {name}',
  gear: '齿轮连到 {name}',
  belt: '皮带连到 {name}',
  spring: '弹簧连到 {name}',
  choose: '选择要移除的连接。',
} satisfies typeof en;
